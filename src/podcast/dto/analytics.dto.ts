import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ValidateNested } from 'class-validator';

export class TopEpisodeDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  title: string;

  @ApiProperty()
  plays: number;
}

export class AnalyticsDto {
  @ApiProperty()
  totalPlays: number;

  @ApiProperty()
  totalFollowers: number;

  @ApiProperty()
  totalEpisodes: number;

  @ApiProperty()
  averageListenTime: number;

  @ApiProperty({ type: () => TopEpisodeDto, isArray: true })
  @IsArray()
  @ValidateNested({ each: true })
  topEpisodes: TopEpisodeDto[];
}
