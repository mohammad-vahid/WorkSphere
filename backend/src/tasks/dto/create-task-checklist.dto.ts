import {
  IsString,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

export class CreateTaskChecklistDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;
}