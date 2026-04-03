import { Controller, Get, Param, Res, Header } from '@nestjs/common';
import { Response } from 'express';
import { StreamService } from './stream.service';
import * as mime from 'mime-types';
import { Public } from '../auth/decorators/public.decorator';

@Public()
@Controller('stream')
export class StreamController {
  constructor(private readonly streamService: StreamService) {}

  @Get(':episodeUUID/index.m3u8')
  @Header('Content-Type', 'application/vnd.apple.mpegurl')
  async streamPlaylist(@Param('episodeUUID') episodeUUID: string, @Res() res: Response) {
    const result = await this.streamService.resolvePlaylist(episodeUUID);

    if (result.type === 'redirect') return res.redirect(302, result.url);

    res.sendFile(result.path);
  }

  @Get(':episodeUUID/:segment')
  async streamSegment(
    @Param('episodeUUID') episodeUUID: string,
    @Param('segment') segment: string,
    @Res() res: Response,
  ) {
    const result = await this.streamService.resolveSegment(episodeUUID, segment);

    if (result.type === 'redirect') return res.redirect(302, result.url);

    const mimeType = mime.lookup(result.path) || 'application/octet-stream';
    res.setHeader('Content-Type', mimeType);
    res.sendFile(result.path);
  }
}
