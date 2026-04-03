import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ResponseService } from '../../response/response.service';
import { ResponseDto } from '../../common/dto/response.dto';
import { AnalyticsDto } from '../dto/analytics.dto';

@Injectable()
export class AnalyticsService {
  constructor(
    private prisma: PrismaService,
    private response: ResponseService,
  ) {}

  async getPodcastAnalytics(userId: number, podcastId: number): Promise<ResponseDto<AnalyticsDto>> {
    // Ensure the podcast exists
    const podcast = await this.prisma.podcastChannel.findUnique({
      where: { id: podcastId, ownerId: userId },
    });

    if (!podcast) {
      throw new NotFoundException('Podcast not found');
    }

    // Total episodes
    const totalEpisodes = await this.prisma.podcastEpisode.count({
      where: { podcastId },
    });

    // Total followers
    const totalFollowers = await this.prisma.podcastFollow.count({
      where: { podcastId },
    });

    // Total plays & average listen time
    const playbackAggregate = await this.prisma.episodePlayback.aggregate({
      where: {
        episode: { podcastId }, // filter all playbacks for episodes of this podcast
      },
      _count: { id: true },
      _avg: { position: true }, // assuming `position` represents listen time in seconds
    });

    // Top 5 episodes by plays
    const topEpisodes = await this.prisma.podcastEpisode.findMany({
      where: { podcastId },
      select: {
        id: true,
        title: true,
        _count: { select: { plays: true } },
      },
      orderBy: { plays: { _count: 'desc' } },
      take: 5,
    });

    const analytics = {
      totalPlays: playbackAggregate._count.id || 0,
      totalFollowers: totalFollowers,
      totalEpisodes: totalEpisodes,
      averageListenTime: playbackAggregate._avg.position || 0,
      topEpisodes: topEpisodes.map((ep) => ({
        id: ep.id,
        title: ep.title,
        plays: ep._count.plays,
      })),
    };

    return this.response.success<AnalyticsDto>(analytics, 'Analytics fetched');
  }
}
