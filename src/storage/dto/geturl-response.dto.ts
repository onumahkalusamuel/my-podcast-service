import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GeturlResponseDto {
  @ApiProperty({ description: 'The url for the object.' })
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiProperty({ description: 'The url for the object.' })
  @IsString()
  @IsNotEmpty()
  filePath: string;
}
