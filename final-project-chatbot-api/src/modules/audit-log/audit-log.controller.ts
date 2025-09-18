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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuditLogService } from './audit-log.service';
import { CreateAuditLogDTO } from './dto/create-audit-log.dto';
import { UpdateAuditLogDTO } from './dto/update-audit-log.dto';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/role-auth.guard';
import { UserRole } from 'src/common/enums/user-role.enum';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags('Audit Logs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPERADMIN)
@Controller({
  path: '/audit-logs',
  version: '1',
})
export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new audit log entry' })
  @ApiResponse({
    status: 201,
    description: 'Audit log created successfully',
    type: CreateAuditLogDTO,
  })
  public async create(@Body() dto: CreateAuditLogDTO) {
    return await this.auditLogService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve paginated list of audit logs' })
  @ApiResponse({
    status: 200,
    description: 'List of audit logs with pagination metadata',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number for pagination (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Number of items per page (default: 10)',
  })
  public async findAll(@Paginate() query: PaginateQuery) {
    return await this.auditLogService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get audit log details by ID' })
  @ApiParam({
    name: 'id',
    description: 'UUID of the audit log',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Audit log details',
    type: CreateAuditLogDTO,
  })
  @ApiResponse({ status: 404, description: 'Audit log not found' })
  public async findOne(@Param('id') id: string) {
    return await this.auditLogService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing audit log by ID' })
  @ApiParam({
    name: 'id',
    description: 'UUID of the audit log to update',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Audit log updated successfully',
    type: CreateAuditLogDTO,
  })
  @ApiResponse({ status: 404, description: 'Audit log not found' })
  public async update(@Param('id') id: string, @Body() dto: UpdateAuditLogDTO) {
    return await this.auditLogService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an audit log by ID' })
  @ApiParam({
    name: 'id',
    description: 'UUID of the audit log to delete',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Audit log deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Audit log not found' })
  public async remove(@Param('id') id: string) {
    return await this.auditLogService.remove(id);
  }
}
