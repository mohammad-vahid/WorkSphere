
import {
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  ArrayMinSize,
  ArrayUnique,
  MaxLength,
} from 'class-validator';

import { ConversationType } from '../conversation.entity.js';

export class CreateConversationDto {
  @IsEnum(ConversationType)
  type!: ConversationType;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsInt({ each: true })
  participantIds!: number[];

  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;
}
