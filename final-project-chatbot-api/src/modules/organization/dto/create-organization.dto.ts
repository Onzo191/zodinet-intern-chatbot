import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, MaxLength } from 'class-validator';

export class CreateOrganizationDTO {
  @ApiProperty({ example: 'My Organization', description: 'Organization name' })
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  name: string;

  @ApiProperty({
    example: 'my-organization',
    description: 'Unique slug identifier for organization',
  })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  slug: string;
}
