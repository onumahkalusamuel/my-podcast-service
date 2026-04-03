import { ApiProperty } from '@nestjs/swagger';
import { CategoryResponseDto } from '../../categories/dto/category-response.dto';
import { CategoryType } from '@prisma/client';

export class PodcastCategoryMapDto {
  @ApiProperty()
  id: number;

  @ApiProperty({ enum: CategoryType })
  type: CategoryType;

  @ApiProperty({ type: CategoryResponseDto })
  category: CategoryResponseDto;
}

export class PodcastChannelDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  title: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  coverImage: string | null;

  @ApiProperty()
  language: string | null;

  @ApiProperty({ type: [PodcastCategoryMapDto] })
  categories?: PodcastCategoryMapDto[];

  @ApiProperty()
  createdAt: Date;
}

export class PodcastEpisodeDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  description: string | null;

  @ApiProperty()
  title: string;

  @ApiProperty()
  uuid: string;

  @ApiProperty()
  thumbnail: string | null;

  @ApiProperty()
  isPublished: boolean | null;

  @ApiProperty()
  duration: number | null;

  @ApiProperty()
  season: number | null;

  @ApiProperty()
  episodeNo: number | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  podcastId: number;
}
