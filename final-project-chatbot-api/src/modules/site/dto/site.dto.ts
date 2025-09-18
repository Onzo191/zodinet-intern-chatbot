import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import { KnowledgeBaseStatus } from '../../../common/enums/knowledge-base-status.enum';
import { OrganizationDTO } from '../../organization/dto/organization.dto';
import { UserDTO } from '../../user/dto/user.dto';
import { IBusinessHours } from 'src/common/interfaces/business-hours.interface';
import { IContactInfo } from 'src/common/interfaces/contact-info.interface';

export class SiteDTO {
  @ApiProperty({ example: 1, description: 'Site ID' })
  @AutoMap()
  id: string;

  @ApiProperty({ example: 'Main Site', description: 'Site Name' })
  @AutoMap()
  name: string;

  @ApiProperty({ example: 'https://example.com', description: 'URL' })
  @AutoMap()
  url: string;

  @ApiProperty({ type: () => UserDTO, description: 'Site Owner' })
  @AutoMap(() => UserDTO)
  owner: UserDTO;

  @ApiProperty({ type: () => OrganizationDTO, description: 'Organization' })
  @AutoMap(() => OrganizationDTO)
  organization: OrganizationDTO;

  @ApiProperty({
    enum: KnowledgeBaseStatus,
    description: 'Knowledge Base Status',
  })
  @AutoMap()
  knowledgeBaseStatus: KnowledgeBaseStatus;

  @ApiProperty({
    description: 'Enable/Disable chatbot',
  })
  @AutoMap()
  enable: boolean;

  @ApiProperty({
    example: 'This site offers eco-friendly products.',
    description: 'Description of the site',
  })
  @AutoMap()
  description?: string | null;

  @ApiProperty({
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
    description: 'Business operating hours as JSON object',
  })
  @AutoMap()
  businessHours?: IBusinessHours | null;

  @ApiProperty({
    example: 'support@example.com | +1-234-567-890',
    description: 'Contact information (email, phone)',
  })
  @AutoMap()
  contactInfo?: IContactInfo | null;

  @ApiProperty({
    example:
      'Always offer friendly support. Direct refund > $100 to human agent.',
    description: 'Instructions for chatbot behavior',
  })
  @AutoMap()
  chatbotInstructions?: string | null;

  @ApiProperty({
    example: 'logo.png',
    description: `Site's Logo`,
  })
  @AutoMap()
  logo?: string | null;

  @ApiProperty({
    example: 'Asia/Ho_Chi_Minh',
    description:
      'Timezone of the site, e.g., for scheduling or timestamp display',
  })
  @AutoMap()
  timezone: string;

  @ApiProperty({
    example: '2024-01-01T12:00:00Z',
    description: 'Created Time',
    type: String,
    format: 'date-time',
  })
  @AutoMap()
  createdAt: Date;

  @ApiProperty({
    example: '2024-01-02T12:00:00Z',
    description: 'Updated Time',
    type: String,
    format: 'date-time',
  })
  @AutoMap()
  updatedAt: Date;
}
