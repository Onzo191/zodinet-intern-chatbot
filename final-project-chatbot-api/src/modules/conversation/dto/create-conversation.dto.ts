import { ApiProperty } from '@nestjs/swagger';

export class CreateConversationMetricsDTO {
  @ApiProperty({ example: 'site_123', description: 'Site ID' })
  siteId: string;

  @ApiProperty({
    example: '2025-08-13',
    description: 'Metrics date (YYYY-MM-DD)',
  })
  date: string;

  @ApiProperty({ example: 15, description: 'Number of conversations' })
  conversationCount: number;

  @ApiProperty({
    example: 120,
    description: 'Average conversation duration (seconds)',
  })
  avgDuration: number;

  @ApiProperty({ example: 3, description: 'Number of handoffs' })
  handoffCount: number;
}
