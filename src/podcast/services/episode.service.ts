import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PodcastRepository } from '../repositories/podcast.repository';
import { ResponseService } from '../../response/response.service';
import { CreateEpisodeDto } from '../dto/create-episode.dto';
import { UpdateEpisodeDto } from '../dto/update-episode.dto';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { ResponseDto } from '../../common/dto/response.dto';
import { PodcastEpisodeDto } from '../dto/podcast-channel.dto';
import { PaginatedDto } from '../../common/dto/paginated.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

@Injectable()
export class EpisodeService {
  constructor(
    private repo: PodcastRepository,
    private response: ResponseService,
    @InjectQueue('podcast-transcode')
    private queue: Queue,
  ) {}

  async createEpisode(dto: CreateEpisodeDto): Promise<ResponseDto<PodcastEpisodeDto>> {
    const episode = await this.repo.createEpisode(dto);

    await this.queue.add('transcode', { episodeId: episode.uuid });

    return this.response.success(episode, 'Episode created');
  }

  async updateEpisode(id: number, dto: UpdateEpisodeDto): Promise<ResponseDto<PodcastEpisodeDto>> {
    const exists = await this.repo.getEpisode(id);
    if (!exists) {
      throw new NotFoundException(`Episode with id ${id} not exist`);
    }

    if (dto.podcastId && dto.podcastId !== exists.podcastId) {
      throw new BadRequestException(`Podcast id mismatch`);
    }

    const episode = await this.repo.updateEpisode(id, dto);

    // trigger processing of file if audioPath changed
    if (dto.audioPath && dto.audioPath !== exists.audioPath) {
      await this.queue.add('transcode', { episodeId: exists.uuid });
    }

    return this.response.success(episode, 'Episode updated');
  }

  async getEpisodes(
    podcastId: number,
    query: PaginationQueryDto,
  ): Promise<ResponseDto<PaginatedDto<PodcastEpisodeDto>>> {
    const { page = 1, limit = 20 } = query;
    const { data, total } = await this.repo.listEpisodes(podcastId, query);

    const totalPages = Math.ceil(total / limit);

    return this.response.success<PaginatedDto<PodcastEpisodeDto>>(
      {
        items: data,
        meta: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      },
      'Episodes fetched',
    );
  }

  async getEpisode(id: number): Promise<ResponseDto<PodcastEpisodeDto>> {
    const episode = await this.repo.getEpisode(id);

    if (!episode) {
      throw new NotFoundException(['Episode not found']);
    }

    return this.response.success(episode, 'Episode fetched');
  }

  async getFeed(query: PaginationQueryDto): Promise<ResponseDto<PaginatedDto<PodcastEpisodeDto>>> {
    const { page = 1, limit = 20 } = query;

    const { data, total } = await this.repo.listFeed(query);

    const totalPages = Math.ceil(total / limit);

    return this.response.success<PaginatedDto<PodcastEpisodeDto>>(
      {
        items: data,
        meta: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      },
      'Feed fetched',
    );
  }

  async getTrending(
    query: PaginationQueryDto,
  ): Promise<ResponseDto<PaginatedDto<PodcastEpisodeDto>>> {
    const { page = 1, limit = 10 } = query;

    const { data, total } = await this.repo.listTrending(query);

    const totalPages = Math.ceil(total / limit);

    return this.response.success<PaginatedDto<PodcastEpisodeDto>>(
      {
        items: data,
        meta: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      },
      'Trending fetched',
    );
  }
}
