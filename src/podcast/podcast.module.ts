import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';

import { PodcastRepository } from './repositories/podcast.repository';

import { ChannelService } from './services/channel.service';
import { EpisodeService } from './services/episode.service';
import { EngagementService } from './services/engagement.service';
import { DiscoveryService } from './services/discovery.service';
import { AnalyticsService } from './services/analytics.service';

import { ChannelController } from './controllers/channel.controller';
import { EpisodeController } from './controllers/episode.controller';
import { EngagementController } from './controllers/engagement.controller';
import { DiscoveryController } from './controllers/discovery.controller';
import { AnalyticsController } from './controllers/analytics.controller';
import { CategoriesModule } from '../categories/categories.module';

@Module({
  imports: [PrismaModule, CategoriesModule],
  controllers: [
    ChannelController,
    EpisodeController,
    EngagementController,
    DiscoveryController,
    AnalyticsController,
  ],
  providers: [
    PodcastRepository,
    ChannelService,
    EpisodeService,
    EngagementService,
    DiscoveryService,
    AnalyticsService,
  ],
})
export class PodcastModule {}
