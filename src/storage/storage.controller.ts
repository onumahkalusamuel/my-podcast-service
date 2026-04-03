import { Controller, Post, Body, Inject, Put, Req, Param, Get, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { StorageService, StorageServiceEnum } from './storage.interface';
import { GeturlDto } from './dto/geturl.dto';
import { GeturlResponseDto } from './dto/geturl-response.dto';

import * as fs from 'fs';
import * as path from 'path';
import * as mime from 'mime-types';
import { ResponseDto } from '../common/dto/response.dto';
import { ResponseService } from '../response/response.service';
import { ApiResponseWrapper } from '../common/decorators/api-response.decorator';
import { AuthUser } from '../types';
import { Public } from '../auth/decorators/public.decorator';

@Controller('storage')
export class StorageController {
  constructor(
    @Inject('StorageService')
    private readonly storageService: StorageService,
    private readonly responseService: ResponseService,
  ) {}

  @Post('upload-url')
  @ApiResponseWrapper(GeturlResponseDto, 'Upload URL generated successfully')
  async getUploadUrl(
    @Body() body: GeturlDto,
    @Req() req: { user: AuthUser },
  ): Promise<ResponseDto<GeturlResponseDto>> {
    const prefix = req.user.s3Root || 'generic';
    const url = await this.storageService.getPresignedUploadUrl(body.objectName, prefix);
    return this.responseService.success<GeturlResponseDto>({
      url,
      filePath: `${prefix}/${body.objectName}`,
    });
  }

  @Post('download-url')
  @ApiResponseWrapper(GeturlResponseDto, 'Upload URL generated successfully')
  async getDownloadUrl(
    @Body() body: GeturlDto,
    @Req() req: { user: AuthUser },
  ): Promise<ResponseDto<GeturlResponseDto>> {
    const prefix = req.user.s3Root || 'generic';
    const url = await this.storageService.getPresignedDownloadUrl(body.objectName, prefix);
    return this.responseService.success<GeturlResponseDto>({
      url,
      filePath: `${prefix}/${body.objectName}`,
    });
  }

  @Put('upload/*objectPath')
  @ApiResponseWrapper(Object, 'Upload completed successfully')
  async uploadViaServer(@Param('objectPath') objectPath: string | string[], @Req() req: Request) {
    if (this.storageService.identifier !== StorageServiceEnum.FILESYSTEM) {
      return { message: 'Direct upload expected' };
    }

    const normalized = Array.isArray(objectPath) ? objectPath.join('/') : objectPath;

    const filePath = path.join(this.storageService.getUploadPath(), normalized);

    fs.mkdirSync(path.dirname(filePath), { recursive: true });

    const stream = fs.createWriteStream(filePath);

    req.pipe(stream);

    await new Promise((resolve) => stream.on('finish', () => resolve(null)));

    const mimeType = mime.lookup(filePath) || 'application/octet-stream';

    return this.responseService.success({
      path: normalized,
      mimeType,
    });
  }

  @Public()
  @Get('download/*objectPath')
  streamFile(@Param('objectPath') objectPath: string | string[], @Res() res: Response) {
    if (this.storageService.identifier !== StorageServiceEnum.FILESYSTEM) {
      return { message: 'Direct upload expected' };
    }

    const normalized = Array.isArray(objectPath) ? objectPath.join('/') : objectPath;
    const filePath = path.join(this.storageService.getUploadPath(), normalized);
    res.sendFile(filePath);
  }
}
