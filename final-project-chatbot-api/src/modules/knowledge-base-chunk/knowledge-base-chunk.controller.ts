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
  ApiBearerAuth,
} from '@nestjs/swagger';
import { KnowledgeBaseChunkService } from './services/knowledge-base-chunk.service';
import { CreateKnowledgeBaseChunkDTO } from './dto/create-knowledge-base-chunk.dto';
import { UpdateKnowledgeBaseChunkDTO } from './dto/update-knowledge-base-chunk.dto';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/role-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/common/enums/user-role.enum';
import { IJwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { GetUser } from '../../common/decorators/get-user.decorator';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiTags('Knowledge Base Chunks')
@Controller({
  path: '/knowledge-base-chunks',
  version: '1',
})
export class KnowledgeBaseChunkController {
  constructor(
    private readonly knowledgeBaseChunkService: KnowledgeBaseChunkService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new knowledge base chunk' })
  @ApiResponse({
    status: 201,
    description: 'Knowledge base chunk created successfully',
    type: CreateKnowledgeBaseChunkDTO,
  })
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  public async create(
    @Body() createKnowledgeBaseChunkDTO: CreateKnowledgeBaseChunkDTO,
  ) {
    return await this.knowledgeBaseChunkService.create(
      createKnowledgeBaseChunkDTO,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get paginated list of knowledge base chunks' })
  @ApiResponse({
    status: 200,
    description: 'List of knowledge base chunks',
    type: [CreateKnowledgeBaseChunkDTO],
  })
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  public async findAll(
    @Paginate() query: PaginateQuery,
    @GetUser() user: IJwtPayload,
  ) {
    return await this.knowledgeBaseChunkService.findAll(query, user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a knowledge base chunk by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the knowledge base chunk',
    example: 'chunk_123',
  })
  @ApiResponse({
    status: 200,
    description: 'Knowledge base chunk details',
    type: CreateKnowledgeBaseChunkDTO,
  })
  @ApiResponse({ status: 404, description: 'Knowledge base chunk not found' })
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  public async findOne(@Param('id') id: string) {
    return await this.knowledgeBaseChunkService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a knowledge base chunk by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the knowledge base chunk to update',
    example: 'chunk_123',
  })
  @ApiResponse({
    status: 200,
    description: 'Knowledge base chunk updated successfully',
    type: UpdateKnowledgeBaseChunkDTO,
  })
  @ApiResponse({ status: 404, description: 'Knowledge base chunk not found' })
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  public async update(
    @Param('id')
    id: string,
    @Body() updateKnowledgeBaseChunkDTO: UpdateKnowledgeBaseChunkDTO,
  ) {
    return await this.knowledgeBaseChunkService.update(
      id,
      updateKnowledgeBaseChunkDTO,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a knowledge base chunk by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the knowledge base chunk to delete',
    example: 'chunk_123',
  })
  @ApiResponse({
    status: 200,
    description: 'Knowledge base chunk deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Knowledge base chunk not found' })
  @Roles(UserRole.SUPERADMIN)
  public async remove(@Param('id') id: string) {
    return await this.knowledgeBaseChunkService.remove(id);
  }
}
