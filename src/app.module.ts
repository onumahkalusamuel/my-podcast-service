import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { AtGuard } from './auth/guards/at.guard';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { CustomExceptionFilter } from './common/exceptions/custom-filter.exception';
import { ResponseModule } from './response/response.module';
import { StorageModule } from './storage/storage.module';
import { StreamModule } from './stream/stream.module';
import { PodcastModule } from './podcast/podcast.module';
import { TranscodeModule } from './transcode/transcode.module';
import { QueueModule } from './queue/queue.module';
import { CategoriesModule } from './categories/categories.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    ResponseModule,
    HealthModule,
    CategoriesModule,
    PodcastModule,
    StorageModule,
    QueueModule,
    TranscodeModule,
    StreamModule,
    PrismaModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AtGuard,
    },
    {
      provide: APP_FILTER,
      useClass: CustomExceptionFilter,
    },
  ],
})
export class AppModule {}
