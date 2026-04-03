import { Controller, Get, Param, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AnalyticsService } from '../services/analytics.service';
import { AuthUser } from '../../types';

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private service: AnalyticsService) {}

  @Get('podcast/:id')
  analytics(@Param('id') id: string, @Req() req: { user: AuthUser }) {
    return this.service.getPodcastAnalytics(req.user.sub, Number(id));
  }
}
