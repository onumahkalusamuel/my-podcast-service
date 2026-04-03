import { ApiExtraModels, ApiProperty, getSchemaPath } from '@nestjs/swagger';

export class FileResultDto {
  @ApiProperty({ enum: ['file'], example: 'file' })
  type: 'file';

  @ApiProperty({ example: '/uploads/document.pdf' })
  path: string;
}

export class RedirectResultDto {
  @ApiProperty({ enum: ['redirect'], example: 'redirect' })
  type: 'redirect';

  @ApiProperty({ example: 'https://example.com' })
  url: string;
}

@ApiExtraModels(FileResultDto, RedirectResultDto)
export class ResolveResultDto {
  @ApiProperty({
    oneOf: [{ $ref: getSchemaPath(FileResultDto) }, { $ref: getSchemaPath(RedirectResultDto) }],
  })
  result: FileResultDto | RedirectResultDto;
}
