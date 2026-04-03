import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DiscoveryService } from '../services/discovery.service';
import { ListChannelsDto } from '../dto/list-channels.dto';
import { ApiPaginatedResponse } from '../../common/decorators/api-paginated-response.decorator';
import { PodcastChannelDto, PodcastEpisodeDto } from '../dto/podcast-channel.dto';
import { ResponseDto } from '../../common/dto/response.dto';
import { PaginatedDto } from '../../common/dto/paginated.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

@ApiTags('Discovery')
@Controller()
export class DiscoveryController {
  constructor(private service: DiscoveryService) {}

  @Get('feed')
  @ApiPaginatedResponse(PodcastEpisodeDto, 'Feed retrieved successfully')
  feed(@Query() query: PaginationQueryDto): Promise<ResponseDto<PaginatedDto<PodcastEpisodeDto>>> {
    return this.service.getFeed(query);
  }

  @Get('trending')
  @ApiPaginatedResponse(PodcastEpisodeDto, 'Feed retrieved successfully')
  trending(
    @Query() query: PaginationQueryDto,
  ): Promise<ResponseDto<PaginatedDto<PodcastEpisodeDto>>> {
    return this.service.getTrending(query);
  }

  @Get('search')
  @ApiPaginatedResponse(PodcastChannelDto, 'Retrieved successful.')
  search(@Query() query: ListChannelsDto) {
    return this.service.search(query);
  }
}
