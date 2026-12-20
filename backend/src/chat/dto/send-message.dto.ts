
import {
  IsInt,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class SendMessageDto {
  @IsInt()
  conversationId!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(10000)
  content!: string;
}
