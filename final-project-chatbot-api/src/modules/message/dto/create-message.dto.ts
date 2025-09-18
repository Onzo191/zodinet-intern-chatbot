import {
  IsString,
  IsOptional,
  IsEnum,
  IsUUID,
  IsObject,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SenderType } from 'src/common/enums/sender-type.enum';

export class CreateMessageDTO {
  @ApiProperty({ example: 'conv_123', description: 'Conversation ID' })
  @IsUUID()
  conversationId: string;

  @ApiProperty({
    example: 'Hello, I need help',
    description: 'Message content',
  })
  @IsString()
  content: string;

  @ApiProperty({
    enum: SenderType,
    example: SenderType.AGENT,
    description: 'Sender type',
  })
  @IsEnum(SenderType)
  senderType: SenderType;

  @ApiPropertyOptional({
    example: 'user_123',
    description: 'Sender user ID, optional',
  })
  @IsOptional()
  @IsString()
  senderId?: string | null;

  @ApiPropertyOptional({
    example: { key: 'value' },
    description: 'Optional metadata object',
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown> | null;
}
