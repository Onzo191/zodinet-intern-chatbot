import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsUrl,
  IsObject,
  ValidateNested,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IBusinessHours } from 'src/common/interfaces/business-hours.interface';
import { IContactInfo } from 'src/common/interfaces/contact-info.interface';

export class UpdateSiteDTO {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ required: false })
  @IsUrl({}, { message: 'URL must be a valid format' })
  @IsOptional()
  url?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  ownerId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  organizationId?: string;

  @ApiProperty({
    description: 'Enable/Disable chatbot',
  })
  @IsOptional()
  @IsBoolean()
  enable: boolean;

  @ApiProperty({ required: false, type: Object })
  @IsObject()
  @IsOptional()
  @ValidateNested()
  @Type(() => Object)
  businessHours?: IBusinessHours | null;

  @ApiProperty({ required: false, type: Object })
  @IsObject()
  @IsOptional()
  contactInfo?: IContactInfo | null;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  chatbotInstructions?: string;

  @ApiProperty({
    example: 'logo.png',
    description: `Site's Logo`,
    required: false,
  })
  logo?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  timezone?: string;
}
