import {
  IsEmail,
  IsString,
  MinLength,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../../common/enums/user-role.enum';

export class CreateUserDTO {
  @ApiProperty({
    example: 'John Doe',
    description: 'User Name',
  })
  @IsString({ message: 'Name is not valid' })
  name: string;

  @ApiProperty({
    example: 'user@example.com',
    description: 'Email',
  })
  @IsEmail({})
  email: string;

  @ApiProperty({
    example: 'strongPassword123',
    description: 'Password (Minimum 8 characters)',
    minLength: 8,
  })
  @IsString()
  @MinLength(8, { message: 'Password (Minimum 8 characters)' })
  password: string;

  // if want a strong password

  // @ApiProperty({
  //   example: 'StrongPassw0rd!',
  //   description: 'Mật khẩu mạnh (tối thiểu 10 ký tự, gồm chữ hoa, chữ thường, số, ký tự đặc biệt)',
  //   minLength: 10,
  // })
  //   @IsStrongPassword({
  //   minLength: 8,
  //   minLowercase: 1,
  //   minUppercase: 1,
  //   minNumbers: 1,
  //   minSymbols: 1,
  // })
  // password: string;

  @ApiPropertyOptional({
    enum: UserRole,
    description: 'User Role',
    example: UserRole.CUSTOMER,
  })
  @IsOptional()
  @IsEnum(UserRole, { message: 'Role is not valid' })
  role: UserRole;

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
