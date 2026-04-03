import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GeturlDto {
  @ApiProperty({ description: 'The name of the object.' })
  @IsString()
  @IsNotEmpty()
  objectName: string;
}
