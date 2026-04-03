import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEpisodeDto } from '../dto/create-episode.dto';
import { UpdateEpisodeDto } from '../dto/update-episode.dto';
import { Prisma } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

@Injectable()
export class PodcastRepository {
  constructor(private prisma: PrismaService) {}

  createChannel(data: Prisma.PodcastChannelUncheckedCreateInput) {
    return this.prisma.podcastChannel.create({ data });
  }

  updateChannel(id: number, data: Prisma.PodcastChannelUncheckedUpdateInput) {
    return this.prisma.podcastChannel.update({
      where: { id },
      data,
    });
  }

  getChannel(id: number) {
    return this.prisma.podcastChannel.findUnique({
      where: { id },
      include: {
        categories: {
          include: { category: true },
        },
        _count: {
          select: { episodes: true, followers: true },
        },
      },
    });
  }

  findChannelByTitle(title: string) {
    return this.prisma.podcastChannel.findUnique({
      where: { title },
    });
  }

  async listChannels(params: {
    page: number;
    limit: number;
    search?: string;
    categoryIds?: number[];
    ownerId?: number; // scope to creator
  }) {
    const { page, limit, search, categoryIds, ownerId } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.PodcastChannelWhereInput = {
      ...(ownerId && { ownerId }),
      ...(search && {
        title: { contains: search, mode: Prisma.QueryMode.insensitive },
      }),
      ...(categoryIds?.length && {
        categories: {
          some: { categoryId: { in: categoryIds } },
        },
      }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.podcastChannel.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          categories: {
            include: { category: true },
          },
          _count: {
            select: { episodes: true, followers: true },
          },
        },
      }),
      this.prisma.podcastChannel.count({ where }),
    ]);

    return { data, total };
  }

  async createEpisode(data: CreateEpisodeDto) {
    const podcast = await this.prisma.podcastChannel.findUnique({ where: { id: data.podcastId } });
    if (!podcast) {
      throw new NotFoundException(`Podcast with id ${data.podcastId} not found`);
    }
    return this.prisma.podcastEpisode.create({ data });
  }

  updateEpisode(id: number, data: UpdateEpisodeDto) {
    return this.prisma.podcastEpisode.update({
      where: { id },
      data,
    });
  }

  getEpisode(id: number) {
    return this.prisma.podcastEpisode.findUnique({
      where: { id },
      include: { _count: { select: { comments: true, likes: true, plays: true } } },
    });
  }

  async listEpisodes(podcastId: number, query: PaginationQueryDto) {
    const { page = 1, limit = 20, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.PodcastEpisodeWhereInput = {
      podcastId,
      ...(search && {
        title: { contains: search, mode: Prisma.QueryMode.insensitive },
      }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.podcastEpisode.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { plays: true } } },
      }),
      this.prisma.podcastEpisode.count({ where }),
    ]);

    return { data, total };
  }

  async listFeed(query: PaginationQueryDto) {
    const { page = 1, limit = 20, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.PodcastEpisodeWhereInput = {
      isPublished: true,
      ...(search && {
        title: { contains: search, mode: Prisma.QueryMode.insensitive },
      }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.podcastEpisode.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          podcast: {
            select: {
              id: true,
              title: true,
              coverImage: true,
            },
          },
          _count: {
            select: {
              plays: true,
              likes: true,
              comments: true,
            },
          },
        },
      }),
      this.prisma.podcastEpisode.count({ where }),
    ]);

    return { data, total };
  }

  async listTrending(query: PaginationQueryDto) {
    const { page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const where: Prisma.PodcastEpisodeWhereInput = {
      isPublished: true,
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.podcastEpisode.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          plays: {
            _count: 'desc',
          },
        },
        include: {
          podcast: {
            select: {
              id: true,
              title: true,
              coverImage: true,
            },
          },
          _count: {
            select: {
              plays: {
                where: {
                  createdAt: { gte: sevenDaysAgo },
                },
              },
              likes: true,
              downloads: true,
            },
          },
        },
      }),
      this.prisma.podcastEpisode.count({ where }),
    ]);

    return { data, total };
  }
}
