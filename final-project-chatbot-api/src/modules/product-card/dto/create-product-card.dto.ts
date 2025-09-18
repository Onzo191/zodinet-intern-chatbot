import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  IsBoolean,
} from 'class-validator';

export class CreateProductCardDTO {
  @ApiProperty({ example: 'iPhone 16 Pro' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Latest Apple iPhone with A18 chip' })
  @IsString()
  description: string;

  @ApiPropertyOptional({
    example: { storage: '256GB', color: 'Titanium Blue' },
    type: Object,
  })
  @IsOptional()
  specs?: Record<string, any>;

  @ApiProperty({ example: 1299.99 })
  @IsNumber()
  price: number;

  @ApiProperty({ example: 'USD' })
  @IsOptional()
  @IsString()
  // currency?: string = 'USD';
  currency?: string;

  // @ApiPropertyOptional()
  // @IsOptional()
  // imageFile?: Express.Multer.File;

  @ApiProperty({ example: 'https://example.com/iphone16pro' })
  @IsUrl()
  productUrl: string;

  @ApiProperty()
  @IsUUID()
  organizationId: string;

  @ApiProperty()
  @IsUUID()
  siteId: string;

  @ApiPropertyOptional({
    type: [String],
    example: ['doc-uuid-1', 'doc-uuid-2'],
  })
  @IsOptional()
  @IsUUID('all', { each: true })
  documentIds?: string[];

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  createdById?: string | null;
}
