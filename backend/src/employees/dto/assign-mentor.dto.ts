import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class AssignMentorDto {
  @IsBoolean()
  isMentor: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}