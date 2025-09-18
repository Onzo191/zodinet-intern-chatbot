import { IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDocumentDTO {
  @ApiProperty({
    description: 'The title of the document',
    example: 'Privacy Policy',
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiPropertyOptional({
    description: 'The type or category of the document',
    example: 'PDF',
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({
    description: 'The file path where the document is stored',
    example: '/uploads/documents/privacy-policy.pdf',
  })
  @IsOptional()
  @IsString()
  filePath?: string;

  @ApiProperty({
    description: 'The ID of the site to which the document belongs',
    example: 'c3f7b9f1-9f4b-4c2a-9d92-1b2f3a2a1d9f',
  })
  @IsNotEmpty()
  siteId: string;
}
