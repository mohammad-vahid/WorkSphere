
import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsOptional,
  IsDateString,
  IsIn,
  MaxLength,
} from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsInt()
  projectId: number;

  @IsInt()
  employeeId: number;

  @IsOptional()
  @IsIn(['Low', 'Medium', 'High'])
  priority?: string;

  @IsOptional()
  @IsIn(['To Do', 'In Progress', 'Completed'])
  status?: string;

    @IsOptional()
  @IsDateString()
  dueDate?: string | null;
}
