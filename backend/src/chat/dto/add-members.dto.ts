import {
  IsArray,
  IsInt,
  ArrayMinSize,
  ArrayUnique,
} from 'class-validator';

export class AddMembersDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsInt({ each: true })
  employeeIds!: number[];
}