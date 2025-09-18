import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import { SiteDTO } from '../../site/dto/site.dto';
import { UserDTO } from '../../user/dto/user.dto';

export class OrganizationDTO {
  @AutoMap()
  @ApiProperty({
    description: 'Unique identifier of the organization',
    example: 'a1b2c3d4',
  })
  id: string;

  @AutoMap()
  @ApiProperty({
    description: 'Name of the organization',
    example: 'OpenAI Corp',
  })
  name: string;

  @AutoMap()
  @ApiProperty({
    description: 'Slugified unique name used in URLs',
    example: 'openai-corp',
  })
  slug: string;

  @AutoMap(() => [SiteDTO])
  @ApiProperty({
    description: 'List of sites belonging to the organization',
    type: [SiteDTO],
  })
  sites: SiteDTO[];

  @AutoMap(() => [UserDTO])
  @ApiProperty({
    description: 'List of users associated with the organization',
    type: [UserDTO],
  })
  users: UserDTO[];

  @AutoMap()
  @ApiProperty({
    description: 'Date when the organization was created',
    example: '2025-08-11T10:20:30Z',
  })
  createdAt: Date;

  @AutoMap()
  @ApiProperty({
    description: 'Date when the organization was last updated',
    example: '2025-08-11T10:20:30Z',
  })
  updatedAt: Date;
}
