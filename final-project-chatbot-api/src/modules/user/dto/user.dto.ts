import { AutoMap } from '@automapper/classes';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../../common/enums/user-role.enum';
import { OrganizationDTO } from '../../organization/dto/organization.dto';
import { Site } from '../../site/entities/site.entity';
import { AgentAvailabilityStatus } from '../../../common/enums/agent-availability-status.enum';

export class UserDTO {
  @ApiProperty({ example: 1, description: 'User ID' })
  @AutoMap()
  id: string;

  @ApiProperty({ example: 'John Doe', description: 'Full name' })
  @AutoMap()
  name: string;

  @ApiProperty({ example: 'user@example.com', description: 'User email' })
  @AutoMap()
  email: string;

  @ApiProperty({
    enum: UserRole,
    example: UserRole.ADMIN,
    description: 'Role of the user',
  })
  @AutoMap()
  role: UserRole;

  @ApiPropertyOptional({ example: 'https://yourhost.com/uploads/avatar.jpg' })
  @AutoMap()
  avatar?: string;

  @ApiPropertyOptional({ example: 'I love programming.' })
  @AutoMap()
  bio?: string;

  @ApiPropertyOptional({
    type: () => [Site],
    description: 'List of sites assigned to this user (if any)',
  })
  @AutoMap(() => Site)
  sites?: Site[];

  @AutoMap(() => OrganizationDTO)
  organization?: OrganizationDTO | null;

  @AutoMap(() => String)
  organizationId?: string | null;

  @AutoMap()
  availabilityStatus: AgentAvailabilityStatus;
}
