import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { CategoryType } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateChannelDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  coverImage?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @ApiProperty({
    type: () => CreateChannelCategoryMapDto,
    isArray: true,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateChannelCategoryMapDto)
  categories?: CreateChannelCategoryMapDto[];
}

export class CreateChannelCategoryMapDto {
  @ApiProperty({ description: 'Category ID' })
  @IsNotEmpty()
  @IsInt()
  categoryId: number;

  @ApiProperty({ enum: CategoryType, description: 'Category type', default: CategoryType.PRIMARY })
  @IsEnum(CategoryType)
  @IsNotEmpty()
  type: CategoryType;
}
