import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NotificationType } from 'src/common/enums/notification-type.enum';

export class CreateNotificationDTO {
  @ApiProperty({
    enum: NotificationType,
    example: NotificationType.MESSAGE,
    description: 'Type of notification',
  })
  type: NotificationType;

  @ApiProperty({
    example: 'You have a new message',
    description: 'Content of the notification',
  })
  content: string;

  @ApiProperty({
    example: 'user-123',
    description: 'ID of the recipient user',
  })
  recipientId: string;

  @ApiPropertyOptional({
    example: 'conv-456',
    description: 'Optional conversation ID linked to this notification',
  })
  conversationId?: string;

  @ApiPropertyOptional({
    example: 'msg-789',
    description: 'Optional message ID linked to this notification',
  })
  messageId?: string;

  @ApiPropertyOptional({
    example: 'doc-101',
    description: 'Optional document ID linked to this notification',
  })
  documentId?: string;

  @ApiPropertyOptional({
    example: 'kb-202',
    description: 'Optional knowledge base chunk ID linked to this notification',
  })
  knowledgeBaseChunkId?: string;

  @ApiPropertyOptional({
    example: 'org-303',
    description: 'Optional organization ID linked to this notification',
  })
  organizationId?: string;

  @ApiPropertyOptional({
    example: 'site-404',
    description: 'Optional site ID linked to this notification',
  })
  siteId?: string;
}
