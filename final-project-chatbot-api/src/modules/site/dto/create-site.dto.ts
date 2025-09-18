import {
  IsString,
  IsUrl,
  IsOptional,
  IsNotEmpty,
  IsObject,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IBusinessHours } from 'src/common/interfaces/business-hours.interface';
import { IContactInfo } from 'src/common/interfaces/contact-info.interface';

export class CreateSiteDTO {
  @ApiProperty({
    example: 'Main Site',
    description: 'Site Name (Minimum 3 characters)',
    minLength: 3,
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'https://example.com',
    description: 'Site URL',
  })
  @IsUrl({}, { message: 'URL must be a valid format' })
  url: string;

  @ApiProperty({
    example: 'user-uuid-1234',
    description: 'Owner ID (UUID)',
  })
  @IsString()
  @IsNotEmpty()
  ownerId: string;

  @ApiProperty({
    example: 'org-uuid-5678',
    description: 'Organization ID (UUID)',
  })
  @IsString()
  @IsNotEmpty()
  organizationId: string;

  @ApiProperty({
    description: 'Business operating hours for each day',
    required: false,
    type: Object,
    example: {
      monday: { open: '09:00', close: '18:00' },
      tuesday: { open: '09:00', close: '18:00' },
      wednesday: { open: '09:00', close: '18:00' },
      thursday: { open: '09:00', close: '18:00' },
      friday: { open: '09:00', close: '18:00' },
      saturday: { open: '10:00', close: '14:00' },
      sunday: { open: '00:00', close: '00:00' },
      timezone: 'Asia/Ho_Chi_Minh',
    },
  })
  @IsObject()
  @IsOptional()
  @ValidateNested()
  @Type(() => Object)
  businessHours?: IBusinessHours | null;

  @ApiProperty({
    example: { email: 'support@example.com', phone: '+1-234-567-890' },
    description: 'Contact information (email, phone)',
    required: false,
  })
  @IsOptional()
  @IsObject()
  contactInfo?: IContactInfo | null;

  @ApiProperty({
    example: 'This site offers eco-friendly office supplies...',
    description: 'Brief description of the site',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: 'Always mention our free return policy. Use friendly tone.',
    description: 'Instructions for chatbot behavior',
    required: false,
  })
  @IsString()
  @IsOptional()
  chatbotInstructions?: string;

  @ApiProperty({
    example: 'logo.png',
    description: `Site's Logo`,
    required: false,
  })
  logo?: string;

  @ApiProperty({
    example: 'Asia/Ho_Chi_Minh',
    description: 'Timezone for the site',
    required: false,
  })
  @IsString()
  @IsOptional()
  timezone?: string;
}
