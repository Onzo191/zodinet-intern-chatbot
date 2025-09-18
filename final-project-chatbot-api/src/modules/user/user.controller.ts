import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDTO } from './dto/create-user.dto';
import { UpdateUserDTO } from './dto/update-user.dto';
import { UserDTO } from './dto/user.dto';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { GetUserId } from 'src/common/decorators/get-user-id.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminUpdateUserDTO } from './dto/admin-update-user.dto';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { RolesGuard } from '../auth/guards/role-auth.guard';
import { UserRole } from 'src/common/enums/user-role.enum';
import { Roles } from 'src/common/decorators/roles.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { IJwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { GetUser } from '../../common/decorators/get-user.decorator';
import { UserStatsDTO } from './dto/user-stats.dto';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({
  path: '/users',
  version: '1',
})
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.SUPERADMIN)
  @ApiOperation({ summary: 'Create new user (Auth required)' })
  @ApiBody({ type: CreateUserDTO })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    type: UserDTO,
  })
  @ApiResponse({ status: 500, description: 'Failed to create user' })
  public async create(@Body() createUserData: CreateUserDTO): Promise<UserDTO> {
    return await this.userService.create(createUserData);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Get all users with pagination (Auth required)' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Limit per page (default: 5)',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({ name: 'name', required: false, type: String })
  @ApiQuery({ name: 'email', required: false, type: String })
  @ApiQuery({ name: 'role', required: false, enum: UserRole })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  @ApiResponse({ status: 200, description: 'Users fetched successfully' })
  @ApiResponse({ status: 500, description: 'Failed to fetch users' })
  public async findAll(
    @Paginate() query: PaginateQuery,
    @GetUser() user: IJwtPayload,
  ) {
    return this.userService.findAll(query, user);
  }

  @Get('me')
  @ApiOperation({
    summary: 'Get the currently authenticated user (Auth required)',
  })
  @ApiResponse({
    status: 200,
    description: 'User fetched successfully',
    type: UserDTO,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getProfile(@GetUserId() userId: string): Promise<Partial<UserDTO>> {
    return this.userService.getProfile(userId);
  }

  @Patch('me')
  @ApiOperation({
    summary: 'Update the currently authenticated user (Auth required)',
  })
  @ApiBody({ type: UpdateUserDTO })
  @ApiResponse({
    status: 200,
    description: 'User updated successfully',
    type: UserDTO,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 500, description: 'Failed to update user' })
  public async updateMe(
    @GetUserId() userId: string,
    @Body() updateData: UpdateUserDTO,
  ): Promise<UserDTO> {
    return await this.userService.update(userId, updateData);
  }

  @Get('stats')
  @UseGuards(RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @ApiOperation({
    summary: 'Get user statistics (Auth required)',
  })
  @ApiResponse({
    status: 200,
    description: 'User statistics fetched successfully',
    type: UserStatsDTO,
  })
  public async getUserStats(
    @GetUser() user: IJwtPayload,
  ): Promise<UserStatsDTO> {
    return await this.userService.getUserStats(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a user by ID' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'User ID',
    example: 'user_123',
  })
  @ApiResponse({
    status: 200,
    description: 'User fetched successfully',
    type: UserDTO,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  public async findOne(@Param('id') id: string): Promise<UserDTO> {
    return await this.userService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.SUPERADMIN)
  @ApiOperation({ summary: 'Update a user by ID (SUPERADMIN only)' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'User ID',
    example: 'user_123',
  })
  @ApiBody({ type: AdminUpdateUserDTO })
  @ApiResponse({
    status: 200,
    description: 'User updated successfully',
    type: UserDTO,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 500, description: 'Failed to update user' })
  public async update(
    @Param('id') id: string,
    @Body() updateData: AdminUpdateUserDTO,
  ): Promise<UserDTO> {
    return await this.userService.adminUpdate(id, updateData);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.SUPERADMIN)
  @ApiOperation({ summary: 'Delete a user by ID (SUPERADMIN only)' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'User ID',
    example: 'user_123',
  })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 500, description: 'Failed to delete user' })
  public async remove(@Param('id') id: string): Promise<{ id: string }> {
    return await this.userService.remove(id);
  }

  @Patch('me/avatar')
  @UseInterceptors(FileInterceptor('avatar'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: 'multipart/form-data' })
  async uploadAvatar(
    @GetUserId() userId: string,
    @UploadedFile() avatar: Express.Multer.File,
  ) {
    const updatedUser = await this.userService.updateAvatar(userId, avatar);

    return updatedUser;
  }
}
