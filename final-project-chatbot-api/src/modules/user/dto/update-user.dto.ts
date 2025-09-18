import {
  IsEmail,
  IsOptional,
  IsString,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDTO {
  @ApiPropertyOptional({
    example: 'John Doe',
    description: 'User Name',
  })
  @IsString({ message: 'User Name is not valid' })
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    example: 'newuser@example.com',
    description: 'New Email',
  })
  @IsEmail({}, { message: 'Email is not valid' })
  @IsOptional()
  email?: string;

  @ApiProperty({
    example: 'strongPassword123',
    description: 'Password (Minimum 10 characters)',
    minLength: 10,
  })
  @ValidateIf(
    (o: UpdateUserDTO) => o.password !== undefined && o.password !== '',
  )
  @IsString()
  @MinLength(10, { message: 'Password (Minimum 10 characters)' })
  password?: string;

  @ApiProperty({
    example: 'strongPassword123',
    description: 'Old Password (Minimum 10 characters)',
    minLength: 10,
  })
  @ValidateIf(
    (o: UpdateUserDTO) => o.password !== undefined && o.password !== '',
  )
  @IsString()
  @MinLength(10, { message: 'Old Password (Minimum 10 characters)' })
  oldPassword?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'https://yourhost.com/uploads/avatar.jpg' })
  avatar?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'Hello, I am Linh.' })
  bio?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Organization ID',
  })
  @IsOptional()
  @ApiPropertyOptional({
    example: 1,
    description: 'Organization ID (null to remove)',
  })
  organizationId?: string;
}
