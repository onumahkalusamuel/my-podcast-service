import { Controller, Post, Delete, Param, Body, Req, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { EngagementService } from '../services/engagement.service';
import { AuthUser } from '../../types';
import { ApiResponseWrapper } from '../../common/decorators/api-response.decorator';
import { ResponseDto } from '../../common/dto/response.dto';
import { PaginatedDto } from '../../common/dto/paginated.dto';
import { ApiPaginatedResponse } from '../../common/decorators/api-paginated-response.decorator';
import { CommentDto, EpisodePlaybackDto, ListCommentsDto } from '../dto/engagement.dto';
import { AddCommentDto } from '../dto/add-comment.dto';
import { ReportDto } from '../dto/report.dto';

@ApiTags('Engagement')
@Controller()
export class EngagementController {
  constructor(private service: EngagementService) {}

  @Post('episodes/:id/like')
  @ApiResponseWrapper(Object, 'Episode liked successfully')
  like(@Req() req: { user: AuthUser }, @Param('id') id: string) {
    return this.service.likeEpisode(req.user.sub, Number(id));
  }

  @Delete('episodes/:id/like')
  @ApiResponseWrapper(Object, 'Episode unliked successfully')
  unlike(@Req() req: { user: AuthUser }, @Param('id') id: string) {
    return this.service.unlikeEpisode(req.user.sub, Number(id));
  }

  @Post('channels/:id/follow')
  @ApiResponseWrapper(Object, 'Channel followed successfully')
  follow(@Req() req: { user: AuthUser }, @Param('id') id: string) {
    return this.service.followChannel(req.user.sub, Number(id));
  }

  @Delete('channels/:id/follow')
  @ApiResponseWrapper(Object, 'Channel unfollowed successfully')
  unfollow(@Req() req: { user: AuthUser }, @Param('id') id: string) {
    return this.service.unfollowChannel(req.user.sub, Number(id));
  }

  @Post('episodes/:id/playback')
  @ApiResponseWrapper(Object, 'Episode playback saved successfully')
  playback(
    @Req() req: { user: AuthUser },
    @Param('id') id: string,
    @Body() body: { position: number },
  ) {
    return this.service.trackPlayback(req.user.sub, Number(id), body.position);
  }

  @Get('episodes/:id/playback')
  @ApiResponseWrapper(EpisodePlaybackDto, 'Episode liked successfully')
  getPlaybackPosition(
    @Req() req: { user: AuthUser },
    @Param('id') id: string,
  ): Promise<ResponseDto<EpisodePlaybackDto>> {
    return this.service.getPlaybackPosition(req.user.sub, Number(id));
  }

  @Post('episodes/:id/comments')
  @ApiResponseWrapper(CommentDto, 'Episode comment saved successfully')
  comment(
    @Req() req: { user: AuthUser },
    @Param('id') id: string,
    @Body() dto: AddCommentDto,
  ): Promise<ResponseDto<CommentDto>> {
    return this.service.addComment(req.user.sub, Number(id), dto);
  }

  @Get('episodes/:id/comments')
  @ApiPaginatedResponse(CommentDto, 'Comment list retrieved successfully')
  comments(
    @Param('id') id: string,
    @Query() query: ListCommentsDto,
  ): Promise<ResponseDto<PaginatedDto<CommentDto>>> {
    return this.service.getComments(Number(id), query);
  }

  @Get('episodes/:id/comments/:commentId/replies')
  @ApiPaginatedResponse(CommentDto, 'Comment replies retrieved successfully')
  getCommentReplies(
    @Param('id') id: string,
    @Param('commentId') commentId: string,
    @Query() query: ListCommentsDto,
  ): Promise<ResponseDto<PaginatedDto<CommentDto>>> {
    query.parentId = Number(commentId);
    return this.service.getComments(Number(id), query);
  }

  @Post('channels/:id/report')
  @ApiResponseWrapper(Object, 'Channel reported successfully')
  reportChannel(
    @Req() req: { user: AuthUser },
    @Param('id') id: string,
    @Body() dto: ReportDto,
  ) {
    return this.service.reportChannel(req.user.sub, Number(id), dto);
  }

  @Post('episodes/:id/report')
  @ApiResponseWrapper(Object, 'Episode reported successfully')
  reportEpisode(
    @Req() req: { user: AuthUser },
    @Param('id') id: string,
    @Body() dto: ReportDto,
  ) {
    return this.service.reportEpisode(req.user.sub, Number(id), dto);
  }
}
