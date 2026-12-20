
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateInvitationDto {
  @IsEmail()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  email: string;
}
