import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ResponseService } from '../../response/response.service';
import { ResponseDto } from '../../common/dto/response.dto';
import { CommentDto, EpisodePlaybackDto, ListCommentsDto } from '../dto/engagement.dto';
import { Prisma } from '@prisma/client';
import { PaginatedDto } from '../../common/dto/paginated.dto';
import { AddCommentDto } from '../dto/add-comment.dto';
import { ReportDto } from '../dto/report.dto';

@Injectable()
export class EngagementService {
  constructor(
    private prisma: PrismaService,
    private response: ResponseService,
  ) {}

  async likeEpisode(userId: number, episodeId: number): Promise<ResponseDto<object>> {
    await this.prisma.episodeLike.create({
      data: { userId, episodeId },
    });

    return this.response.success<object>({}, 'Episode liked');
  }

  async unlikeEpisode(userId: number, episodeId: number): Promise<ResponseDto<object>> {
    await this.prisma.episodeLike.delete({
      where: {
        episodeId_userId: {
          episodeId,
          userId,
        },
      },
    });

    return this.response.success({}, 'Episode unliked');
  }

  async followChannel(userId: number, podcastId: number): Promise<ResponseDto<object>> {
    await this.prisma.podcastFollow.create({
      data: { userId, podcastId },
    });

    return this.response.success({}, 'Channel followed');
  }

  async unfollowChannel(userId: number, podcastId: number): Promise<ResponseDto<object>> {
    await this.prisma.podcastFollow.delete({
      where: {
        podcastId_userId: {
          podcastId,
          userId,
        },
      },
    });

    return this.response.success({}, 'Channel unfollowed');
  }

  async trackPlayback(
    userId: number,
    episodeId: number,
    position: number,
  ): Promise<ResponseDto<object>> {
    const episode = await this.prisma.podcastEpisode.findUnique({
      where: { id: episodeId },
      select: { duration: true },
    });

    if (!episode) {
      throw new NotFoundException('Episode not found');
    }

    const duration = episode.duration ?? 0;

    let completed = false;
    let finalPosition = position;

    if (duration > 0 && duration - position <= 15) {
      completed = true;
      finalPosition = duration;
    }

    await this.prisma.episodePlayback.upsert({
      where: {
        episodeId_userId: {
          episodeId,
          userId,
        },
      },
      update: {
        position: finalPosition,
        completed,
        lastPlayedAt: new Date(),
      },
      create: {
        episodeId,
        userId,
        position: finalPosition,
        completed,
      },
    });

    return this.response.success({}, 'Playback tracked');
  }

  async getPlaybackPosition(
    userId: number,
    episodeId: number,
  ): Promise<ResponseDto<EpisodePlaybackDto>> {
    const playback = await this.prisma.episodePlayback.findUnique({
      where: {
        episodeId_userId: {
          episodeId,
          userId,
        },
      },
    });

    if (!playback) {
      return this.response.success(
        {
          episodeId,
          userId,
          position: 0,
          completed: false,
        },
        'Position retrieved.',
      );
    }

    return this.response.success(playback, 'Position retrieved.');
  }

  async addComment(
    userId: number,
    episodeId: number,
    dto: AddCommentDto,
  ): Promise<ResponseDto<CommentDto>> {
    const { message, parentId } = dto;
    const comment = await this.prisma.episodeComment.create({
      data: {
        userId,
        episodeId,
        message,
        parentId,
      },
    });

    return this.response.success<CommentDto>(comment, 'Comment added');
  }

  async getComments(
    episodeId: number,
    query: ListCommentsDto,
  ): Promise<ResponseDto<PaginatedDto<CommentDto>>> {
    const { page = 1, limit = 20, search, parentId } = query;

    const skip = (page - 1) * limit;

    const where: Prisma.EpisodeCommentWhereInput = {
      episodeId,
      ...(search && {
        message: { contains: search, mode: Prisma.QueryMode.insensitive },
      }),
      ...(parentId && { parentId }),
      ...(!parentId && { parentId: null }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.episodeComment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { replies: true, likes: true } } },
      }),
      this.prisma.episodeComment.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return this.response.success<PaginatedDto<CommentDto>>(
      {
        items: data,
        meta: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      },
      'Comments fetched',
    );
  }

  async reportChannel(
    userId: number,
    podcastId: number,
    dto: ReportDto,
  ): Promise<ResponseDto<object>> {
    const podcast = await this.prisma.podcastChannel.findUnique({
      where: { id: podcastId },
    });

    if (!podcast) {
      throw new NotFoundException('Channel not found');
    }

    await this.prisma.contentReport.create({
      data: {
        userId,
        podcastId,
        reason: dto.reason,
      },
    });

    return this.response.success({}, 'Channel reported successfully');
  }

  async reportEpisode(
    userId: number,
    episodeId: number,
    dto: ReportDto,
  ): Promise<ResponseDto<object>> {
    const episode = await this.prisma.podcastEpisode.findUnique({
      where: { id: episodeId },
    });

    if (!episode) {
      throw new NotFoundException('Episode not found');
    }

    await this.prisma.contentReport.create({
      data: {
        userId,
        episodeId,
        reason: dto.reason,
      },
    });

    return this.response.success({}, 'Episode reported successfully');
  }
}
