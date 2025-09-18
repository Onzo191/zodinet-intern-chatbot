import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from 'src/common/enums/user-role.enum';

export class AdminUpdateUserDTO {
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
  @IsString()
  @MinLength(10, { message: 'Password (Minimum 10 characters)' })
  password: string;

  @ApiPropertyOptional({
    example: 'ADMIN',
    description: 'User Role',
    enum: UserRole,
  })
  @IsEnum(UserRole, { message: 'Role is not valid' })
  @IsOptional()
  role?: UserRole;

  @ApiPropertyOptional({
    example: 2,
    description: 'Organization ID to assign',
  })
  @IsOptional()
  organizationId?: string;

  @ApiPropertyOptional({
    example: 'StrongPassword123!',
    description: 'New Password (min 8 characters)',
    minLength: 8,
  })
  @IsString()
  @IsOptional()
  bio?: string;
}
