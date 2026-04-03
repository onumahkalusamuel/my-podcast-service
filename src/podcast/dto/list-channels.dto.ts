import { IsOptional, IsInt, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class ListChannelsDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by category IDs',
    type: [Number],
  })
  @IsOptional()
  @Type(() => Number)
  @IsArray()
  @IsInt({ each: true })
  categoryIds?: number[];
}
