import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsIn,
  IsOptional,
  MaxLength,
} from 'class-validator';

export class PromoteEmployeeDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @IsIn([
    'Intern',
    'Junior',
    'Intermediate',
    'Senior',
    'Expert',
  ])
  professionalLevel: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}