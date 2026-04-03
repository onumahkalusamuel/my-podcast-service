import {
  Controller,
  Post,
  Patch,
  Get,
  Param,
  Body,
  Req,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ChannelService } from '../services/channel.service';
import { CreateChannelDto } from '../dto/create-channel.dto';
import { UpdateChannelDto } from '../dto/update-channel.dto';
import { AuthUser } from '../../types';
import { ListChannelsDto } from '../dto/list-channels.dto';
import { PodcastChannelDto } from '../dto/podcast-channel.dto';
import { ApiPaginatedResponse } from '../../common/decorators/api-paginated-response.decorator';
import { ResponseDto } from '../../common/dto/response.dto';
import { PaginatedDto } from '../../common/dto/paginated.dto';
import { ApiResponseWrapper } from '../../common/decorators/api-response.decorator';

@ApiTags('Podcast Channels')
@ApiBearerAuth()
@Controller('channels')
export class ChannelController {
  constructor(private service: ChannelService) {}

  @Get()
  @ApiOperation({
    summary: 'List podcast channels',
    description: 'Returns paginated list of podcast channels owned by the authenticated user',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({
    name: 'categoryIds',
    required: false,
    type: [Number],
    description: 'Filter channels by category IDs',
  })
  @ApiPaginatedResponse(PodcastChannelDto, 'Return all channels for the current user.')
  list(
    @Req() req: { user: AuthUser },
    @Query() query: ListChannelsDto,
  ): Promise<ResponseDto<PaginatedDto<PodcastChannelDto>>> {
    return this.service.listChannels(req.user.sub, query);
  }

  @Post()
  @ApiOperation({
    summary: 'Create podcast channel',
    description: 'Creates a new podcast channel for the authenticated user',
  })
  @ApiResponseWrapper(PodcastChannelDto, 'Channel created successfully')
  @ApiResponse({
    status: 409,
    description: 'Channel with given title already exists',
  })
  create(
    @Req() req: { user: AuthUser },
    @Body() dto: CreateChannelDto,
  ): Promise<ResponseDto<PodcastChannelDto>> {
    return this.service.createChannel(req.user.sub, dto);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update podcast channel',
    description: 'Updates an existing podcast channel',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Channel ID',
  })
  @ApiResponseWrapper(PodcastChannelDto, 'Channel updated successfully')
  @ApiResponse({
    status: 404,
    description: 'Channel not found',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateChannelDto,
  ): Promise<ResponseDto<PodcastChannelDto>> {
    return this.service.updateChannel(id, dto);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get podcast channel',
    description: 'Fetch a single podcast channel by ID',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Channel ID',
  })
  @ApiResponseWrapper(PodcastChannelDto, 'Channel fetched successfully')
  @ApiResponse({
    status: 404,
    description: 'Channel not found',
  })
  get(@Param('id', ParseIntPipe) id: number): Promise<ResponseDto<PodcastChannelDto>> {
    return this.service.getChannel(id);
  }
}
