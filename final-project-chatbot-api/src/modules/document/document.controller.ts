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
  UploadedFiles,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
  ApiQuery,
  ApiConsumes,
} from '@nestjs/swagger';
import { DocumentService } from './document.service';
import { CreateDocumentDTO } from './dto/create-document.dto';
import { UpdateDocumentDTO } from './dto/update-document.dto';
import { DocumentDTO } from './dto/document.dto';
import { RolesGuard } from '../auth/guards/role-auth.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserRole } from 'src/common/enums/user-role.enum';
import { Roles } from 'src/common/decorators/roles.decorator';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { DocumentStatus } from 'src/common/enums/document-status.enum';
import { EmbeddingStatus } from '../../common/enums/document-embedding-status.enum';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { GetUser } from '../../common/decorators/get-user.decorator';
import { IJwtPayload } from '../../common/interfaces/jwt-payload.interface';

@ApiTags('Documents')
@ApiBearerAuth()
@Controller({
  path: 'documents',
  version: '1',
})
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @Post('upload')
  @ApiOperation({
    summary: 'Upload multiple documents (SUPERADMIN only)',
    description:
      'Upload one or more files (max 10, 5MB each) for a specific site.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        siteId: { type: 'string', example: 'site_123' },
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
      },
      required: ['siteId', 'files'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Documents uploaded successfully',
    schema: {
      example: [
        { documentId: 'doc_001', filename: 'document1.pdf' },
        { documentId: 'doc_002', filename: 'document2.docx' },
      ],
    },
  })
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  public async uploadDocument(
    @UploadedFiles() files: Express.Multer.File[],
    @Body('siteId') siteId: string,
  ): Promise<{ documentId: string; filename: string }[]> {
    if (!files || files.length === 0) {
      throw new Error('No files uploaded');
    }

    const results: { documentId: string; filename: string }[] = [];
    for (const file of files) {
      const document = await this.documentService.handleUploadDocument(
        file,
        siteId,
      );
      results.push({ documentId: document.id, filename: file.originalname });
    }
    return results;
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new document (SUPERADMIN only)' })
  @ApiBody({ type: CreateDocumentDTO })
  @ApiResponse({
    status: 201,
    description: 'Document created successfully',
    type: DocumentDTO,
  })
  public async create(
    @Body() createDocumentDTO: CreateDocumentDTO,
  ): Promise<DocumentDTO> {
    return await this.documentService.create(createDocumentDTO);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all documents with pagination (Auth required)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Limit per page (default: 5)',
    example: 10,
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'title',
    required: false,
    type: String,
  })
  @ApiQuery({ name: 'type', required: false, type: String, example: 'pdf' })
  @ApiQuery({ name: 'filePath', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: DocumentStatus })
  @ApiQuery({ name: 'embeddingStatus', required: false, enum: EmbeddingStatus })
  @ApiQuery({ name: 'site.name', required: false, type: String })
  @ApiQuery({ name: 'site.url', required: false, type: String })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  @ApiResponse({ status: 200, description: 'Documents fetched successfully' })
  @ApiResponse({ status: 500, description: 'Failed to fetch documents' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  public async findAll(
    @Paginate() query: PaginateQuery,
    @GetUser() user: IJwtPayload,
  ) {
    return await this.documentService.findAll(query, user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a document by ID' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Document ID',
    example: 'doc_123',
  })
  @ApiResponse({
    status: 200,
    description: 'Document fetched successfully',
    type: DocumentDTO,
  })
  @ApiResponse({ status: 404, description: 'Document not found' })
  public async findOne(@Param('id') id: string): Promise<DocumentDTO> {
    return await this.documentService.findOne(id);
  }

  @Get(':id/download')
  async download(@Param('id') id: string) {
    const url = await this.documentService.getDownloadUrl(id);
    return { url };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update a document by ID (SUPERADMIN only)' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Document ID',
    example: 'doc_123',
  })
  @ApiBody({ type: UpdateDocumentDTO })
  @ApiResponse({
    status: 200,
    description: 'Document updated successfully',
    type: DocumentDTO,
  })
  @ApiResponse({ status: 404, description: 'Document not found' })
  public async update(
    @Param('id') id: string,
    @Body() updateDocumentDTO: UpdateDocumentDTO,
  ): Promise<DocumentDTO> {
    return await this.documentService.update(id, updateDocumentDTO);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete a document by ID (SUPERADMIN only)' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Document ID',
    example: 'doc_123',
  })
  @ApiResponse({ status: 200, description: 'Document deleted successfully' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  public async remove(@Param('id') id: string): Promise<{ id: string }> {
    return await this.documentService.remove(id);
  }
}
