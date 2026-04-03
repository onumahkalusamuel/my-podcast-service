import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CategoryResponseDto {
  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  id: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ nullable: true })
  @IsOptional()
  @IsString()
  slug: string;

  @ApiProperty({ nullable: true })
  @IsOptional()
  @IsString()
  parentId: number | null;
}
