import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ResponseService } from '../../response/response.service';
import { CategoriesService } from '../../categories/categories.service';
import { ResponseDto } from '../../common/dto/response.dto';
import { CategoryResponseDto } from '../../categories/dto/category-response.dto';
import { ListChannelsDto } from '../dto/list-channels.dto';
import { ChannelService } from './channel.service';
import { PaginatedDto } from '../../common/dto/paginated.dto';
import { PodcastChannelDto, PodcastEpisodeDto } from '../dto/podcast-channel.dto';
import { EpisodeService } from './episode.service';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

@Injectable()
export class DiscoveryService {
  constructor(
    private prisma: PrismaService,
    private response: ResponseService,
    private categoriesService: CategoriesService,
    private channelService: ChannelService,
    private episodeService: EpisodeService,
  ) {}

  async getFeed(query: PaginationQueryDto): Promise<ResponseDto<PaginatedDto<PodcastEpisodeDto>>> {
    return this.episodeService.getFeed(query);
  }

  async getTrending(
    query: PaginationQueryDto,
  ): Promise<ResponseDto<PaginatedDto<PodcastEpisodeDto>>> {
    return this.episodeService.getTrending(query);
  }

  async search(query: ListChannelsDto): Promise<ResponseDto<PaginatedDto<PodcastChannelDto>>> {
    return this.channelService.searchChannels(query);
  }
}
