import {
  IsString,
  IsDateString,
  IsInt,
  IsOptional,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateConversationMetricDTO {
  @ApiProperty({ description: 'Site ID' })
  @IsString()
  siteId: string;

  @ApiProperty({ description: 'Date in YYYY-MM-DD format' })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({ description: 'Number of conversations', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  conversationCount?: number;

  @ApiPropertyOptional({
    description: 'Average duration in seconds',
    default: 0,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  avgDuration?: number;

  @ApiPropertyOptional({ description: 'Number of handoffs', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  handoffCount?: number;
}
