import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ReportDto {
  @ApiProperty({ example: 'Inappropriate content', description: 'The reason for reporting' })
  @IsNotEmpty()
  @IsString()
  reason: string;
}
