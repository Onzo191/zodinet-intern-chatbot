import { ApiProperty } from '@nestjs/swagger';

export class SendTranscriptDTO {
  @ApiProperty({ example: 'conv_123', description: 'Conversation ID' })
  conversationId: string;

  @ApiProperty({
    example: 'something@domain.com',
    description: 'Email address',
  })
  email: string;
}
