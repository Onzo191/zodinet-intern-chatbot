import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { CreateOrganizationDTO } from './dto/create-organization.dto';
import { UpdateOrganizationDTO } from './dto/update-organization.dto';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { RolesGuard } from '../auth/guards/role-auth.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/common/enums/user-role.enum';
import { OrganizationDTO } from './dto/organization.dto';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { GetUser } from '../../common/decorators/get-user.decorator';
import { IJwtPayload } from '../../common/interfaces/jwt-payload.interface';

@ApiTags('Organizations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller({
  path: '/organizations',
  version: '1',
})
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Post()
  @Roles(UserRole.SUPERADMIN)
  @ApiOperation({
    summary: 'Create a new organization',
    description:
      'Creates a new organization. Only users with the SUPERADMIN role are allowed to perform this action.',
  })
  @ApiBody({ type: CreateOrganizationDTO })
  @ApiResponse({
    status: 201,
    description: 'The organization was created successfully.',
    type: OrganizationDTO,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only SUPERADMIN users can create organizations.',
  })
  public async create(
    @Body() dto: CreateOrganizationDTO,
  ): Promise<OrganizationDTO> {
    return await this.organizationService.create(dto);
  }

  @Get()
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({
    summary: 'Get all organizations with pagination',
    description:
      'Retrieves a paginated list of organizations. Supports filtering and sorting by various fields.',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page (default: 5)',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number to retrieve (default: 1)',
  })
  @ApiQuery({
    name: 'name',
    required: false,
    type: String,
    description: 'Filter by organization name',
  })
  @ApiQuery({
    name: 'slug',
    required: false,
    type: String,
    description: 'Filter by organization slug',
  })
  @ApiQuery({
    name: 'sites.name',
    required: false,
    type: String,
    description: 'Filter by associated site name',
  })
  @ApiQuery({
    name: 'users.name',
    required: false,
    type: String,
    description: 'Filter by associated user name',
  })
  @ApiQuery({
    name: 'users.email',
    required: false,
    type: String,
    description: 'Filter by associated user email',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    type: String,
    description: 'Sort by specific field (e.g., name, createdAt)',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    enum: ['ASC', 'DESC'],
    description: 'Sort order: ASC for ascending, DESC for descending',
  })
  @ApiResponse({
    status: 200,
    description: 'List of organizations retrieved successfully.',
    type: [OrganizationDTO],
  })
  public async findAll(
    @Paginate() query: PaginateQuery,
    @GetUser() user: IJwtPayload,
  ) {
    return await this.organizationService.findAll(query, user);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get organization by ID',
    description: 'Fetches a single organization by its unique identifier.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'The unique ID of the organization',
    example: 'org_123',
  })
  @ApiResponse({
    status: 200,
    description: 'Organization retrieved successfully.',
    type: OrganizationDTO,
  })
  @ApiResponse({
    status: 404,
    description: 'Organization not found.',
  })
  public async findOne(@Param('id') id: string): Promise<OrganizationDTO> {
    return await this.organizationService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.SUPERADMIN)
  @ApiOperation({
    summary: 'Update an organization by ID',
    description:
      'Updates details of an existing organization. Only SUPERADMIN users are allowed to perform this action.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'The unique ID of the organization',
    example: 'org_123',
  })
  @ApiBody({ type: UpdateOrganizationDTO })
  @ApiResponse({
    status: 200,
    description: 'Organization updated successfully.',
    type: OrganizationDTO,
  })
  @ApiResponse({
    status: 404,
    description: 'Organization not found.',
  })
  public async update(
    @Param('id') id: string,
    @Body() updateData: UpdateOrganizationDTO,
  ): Promise<OrganizationDTO> {
    return await this.organizationService.update(id, updateData);
  }

  @Delete(':id')
  @Roles(UserRole.SUPERADMIN)
  @ApiOperation({
    summary: 'Delete an organization by ID',
    description:
      'Deletes an organization permanently. Only SUPERADMIN users are allowed to perform this action.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'The unique ID of the organization',
    example: 'org_123',
  })
  @ApiResponse({
    status: 200,
    description: 'Organization deleted successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Organization not found.',
  })
  public async remove(@Param('id') id: string): Promise<{ id: string }> {
    return await this.organizationService.remove(id);
  }
}
