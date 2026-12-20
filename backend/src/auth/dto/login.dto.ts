import { IsEmail, IsString, IsNotEmpty, MaxLength } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    example: 'ex@mail.com',
    description: 'Employee email address',
  })
  @IsEmail()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  email: string;

  @ApiProperty({
    example: '12345678',
    description: 'Employee password',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(72)
  password: string;
}
