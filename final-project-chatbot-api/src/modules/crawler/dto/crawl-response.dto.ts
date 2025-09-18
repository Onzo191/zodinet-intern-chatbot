import { ApiProperty } from '@nestjs/swagger';

export class CrawlResponseDto {
  @ApiProperty()
  url: string;

  @ApiProperty({ required: false })
  title?: string;

  @ApiProperty({ required: false })
  description?: string;

  @ApiProperty({ required: false })
  text?: string;

  @ApiProperty({ required: false, type: [String] })
  links?: string[];

  @ApiProperty({ required: false, type: [String] })
  images?: string[];

  @ApiProperty({ required: false })
  pdfS3Key?: string;

  @ApiProperty({ required: false })
  pdfSize?: number;

  @ApiProperty({ required: false })
  error?: string;
}
