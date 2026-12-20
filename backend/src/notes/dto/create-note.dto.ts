
import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

export class CreateNoteDto {
  @ApiProperty({
    example: 'My JavaScript Learning Notes',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiProperty({
    example: 'Review promises, async/await, try/catch, and import/export.',
  })
  @IsString()
  @IsNotEmpty()
  content: string;
}
