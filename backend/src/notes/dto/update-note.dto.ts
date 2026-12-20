import { ApiPropertyOptional } from '@nestjs/swagger';

import {
  IsOptional,
  IsString,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

export class UpdateNoteDto {
  @ApiPropertyOptional({
    example: 'Updated note title',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({
    example: 'Updated note content',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  content?: string;
}