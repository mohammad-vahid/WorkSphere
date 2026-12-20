
import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsPositive,
} from 'class-validator';

export class CreateBookmarkDto {
  @ApiProperty({
    example: 5,
    description: 'ID of the task or project to bookmark',
  })
  @IsInt()
  @IsPositive()
  targetId: number;
}
