import { ApiProperty } from '@nestjs/swagger';
import { IsUrl, IsUUID } from 'class-validator';

export class CrawlRequestDto {
  @ApiProperty({
    description: 'The ID of the site to crawl',
    type: String,
    format: 'uuid',
  })
  @IsUUID()
  siteId: string;

  @ApiProperty({
    description: 'The URL to crawl',
    type: String,
    default: 'https://zodinet.com',
  })
  @IsUrl()
  url: string;
}
