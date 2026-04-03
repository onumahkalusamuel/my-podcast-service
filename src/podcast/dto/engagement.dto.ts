import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { IsInt, IsOptional } from 'class-validator';

export class CommentDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  episodeId: number;

  @ApiProperty()
  userId: number;

  @ApiProperty()
  message: string;

  @ApiProperty()
  createdAt: Date;
}

export class EpisodePlaybackDto {
  @ApiProperty()
  episodeId: number;

  @ApiProperty()
  userId: number;

  @ApiProperty()
  completed: boolean;
}

export class ListCommentsDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'The parent comment, if this is a reply' })
  @IsOptional()
  @IsInt()
  parentId?: number;
}
