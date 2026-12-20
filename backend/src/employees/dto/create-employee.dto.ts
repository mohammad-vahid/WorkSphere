
import { Transform } from 'class-transformer';

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsIn,
  MaxLength,
} from 'class-validator';

export class CreateEmployeeDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @IsIn([
    'Intern',
    'Junior',
    'Intermediate',
    'Senior',
    'Expert',
  ])
  professionalLevel?: string;
}
