import { Controller, Post, Patch, Get, Param, Body, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { EpisodeService } from '../services/episode.service';
import { CreateEpisodeDto } from '../dto/create-episode.dto';
import { UpdateEpisodeDto } from '../dto/update-episode.dto';
import { ApiResponseWrapper } from '../../common/decorators/api-response.decorator';
import { PodcastEpisodeDto } from '../dto/podcast-channel.dto';
import { ResponseDto } from '../../common/dto/response.dto';
import { ApiPaginatedResponse } from '../../common/decorators/api-paginated-response.decorator';
import { PaginatedDto } from '../../common/dto/paginated.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

@ApiTags('Podcast Episodes')
@Controller('episodes')
export class EpisodeController {
  constructor(private service: EpisodeService) {}

  @Post()
  @ApiResponseWrapper(PodcastEpisodeDto, 'Episode created successfully')
  create(@Body() dto: CreateEpisodeDto): Promise<ResponseDto<PodcastEpisodeDto>> {
    return this.service.createEpisode(dto);
  }

  @Patch(':id')
  @ApiResponseWrapper(PodcastEpisodeDto, 'Episode updated successfully')
  update(@Param('id') id: string, @Body() dto: UpdateEpisodeDto) {
    return this.service.updateEpisode(Number(id), dto);
  }

  @Get('podcast/:podcastId')
  @ApiPaginatedResponse(PodcastEpisodeDto, 'Podcast episodes retrieved successfully')
  list(
    @Param('podcastId') id: string,
    @Query() query: PaginationQueryDto,
  ): Promise<ResponseDto<PaginatedDto<PodcastEpisodeDto>>> {
    return this.service.getEpisodes(Number(id), query);
  }

  @Get(':id')
  @ApiResponseWrapper(PodcastEpisodeDto, 'Episode retrieved successfully')
  get(@Param('id') id: string): Promise<ResponseDto<PodcastEpisodeDto>> {
    return this.service.getEpisode(Number(id));
  }
}
