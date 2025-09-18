import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { SiteService } from './site.service';
import { CreateSiteDTO } from './dto/create-site.dto';
import { UpdateSiteDTO } from './dto/update-site.dto';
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
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserRole } from 'src/common/enums/user-role.enum';
import { Roles } from 'src/common/decorators/roles.decorator';
import { SiteDTO } from './dto/site.dto';
import { KnowledgeBaseStatus } from 'src/common/enums/knowledge-base-status.enum';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { RolesGuard } from '../auth/guards/role-auth.guard';
import { GetUser } from '../../common/decorators/get-user.decorator';
import { IJwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { FileInterceptor } from '@nestjs/platform-express';
import { AppearanceColor } from '../../common/enums/appearance-color.enum';
import { AppearancePosition } from '../../common/enums/appearance-position';

@ApiTags('Sites')
@ApiBearerAuth()
@Controller({
  path: '/sites',
  version: '1',
})
export class SiteController {
  constructor(private readonly siteService: SiteService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('logo'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateSiteDTO })
  public async create(
    @UploadedFile() file: Express.Multer.File,
    @Body() createSiteDTO: CreateSiteDTO,
  ): Promise<SiteDTO> {
    return await this.siteService.create(createSiteDTO, file);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Get all sites with pagination (SUPERADMIN only)' })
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
  @ApiQuery({ name: 'url', required: false, type: String })
  @ApiQuery({
    name: 'knowledgeBaseStatus',
    required: false,
    enum: KnowledgeBaseStatus,
  })
  @ApiQuery({ name: 'organization.name', required: false, type: String })
  @ApiQuery({ name: 'owner.name', required: false, type: String })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'] })
  @ApiResponse({
    status: 200,
    description: 'Sites fetched successfully',
    type: [SiteDTO],
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only SUPERADMIN can access.',
  })
  @ApiResponse({ status: 500, description: 'Failed to fetch sites' })
  public async findAll(
    @Paginate() query: PaginateQuery,
    @GetUser() user: IJwtPayload,
  ) {
    return await this.siteService.findAll(query, user);
  }

  @Get('domain')
  async findByDomain(@Query('url') url: string) {
    const site = await this.siteService.findByDomain(url);
    return site.id;
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a site by ID' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Site ID',
    example: 'site_123',
  })
  @ApiResponse({
    status: 200,
    description: 'Site fetched successfully',
    type: SiteDTO,
  })
  @ApiResponse({ status: 404, description: 'Site not found' })
  public async findOne(@Param('id') id: string): Promise<SiteDTO> {
    return await this.siteService.findOne(id);
  }

  @Get('/info/:id')
  @ApiOperation({ summary: 'Get a site by ID' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Site ID',
    example: 'site_123',
  })
  @ApiResponse({
    status: 200,
    description: 'Site fetched successfully',
    type: SiteDTO,
  })
  @ApiResponse({ status: 404, description: 'Site not found' })
  public async getInfo(@Param('id') id: string): Promise<SiteDTO> {
    return await this.siteService.findInfo(id);
  }

  @Get('/enable/:id')
  @ApiOperation({ summary: 'Get enable site by ID' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Site ID',
    example: 'site_123',
  })
  @ApiResponse({
    status: 200,
    description: 'Site fetched successfully',
    type: SiteDTO,
  })
  @ApiResponse({ status: 404, description: 'Site not found' })
  public async isEnable(@Param('id') id: string): Promise<boolean> {
    return await this.siteService.isEnable(id);
  }

  @Patch('/enable/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @ApiOperation({
    summary: 'Update a enabled/disabled site by ID (SUPERADMIN only)',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Site ID',
    example: 'site_123',
  })
  @ApiBody({ type: UpdateSiteDTO })
  @ApiResponse({
    status: 200,
    description: 'Site updated successfully',
    type: SiteDTO,
  })
  @ApiResponse({ status: 404, description: 'Site not found' })
  public async updateEnableDisable(
    @Param('id') id: string,
    @Body() updateSiteDTO: UpdateSiteDTO,
  ): Promise<SiteDTO> {
    return await this.siteService.updateEnableDisable(id, updateSiteDTO);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update a site by ID (SUPERADMIN only)' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Site ID',
    example: 'site_123',
  })
  @ApiBody({ type: UpdateSiteDTO })
  @ApiResponse({
    status: 200,
    description: 'Site updated successfully',
    type: SiteDTO,
  })
  @ApiResponse({ status: 404, description: 'Site not found' })
  public async update(
    @Param('id') id: string,
    @Body() updateSiteDTO: UpdateSiteDTO,
  ): Promise<SiteDTO> {
    return await this.siteService.update(id, updateSiteDTO);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete a site by ID (SUPERADMIN only)' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Site ID',
    example: 'site_123',
  })
  @ApiResponse({ status: 200, description: 'Site deleted successfully' })
  @ApiResponse({ status: 404, description: 'Site not found' })
  public async remove(@Param('id') id: string): Promise<{ id: string }> {
    return await this.siteService.remove(id);
  }

  @Post(':id/chatbot-appearance')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Upload chatbot appearance CSS to S3',
    description:
      'Creates and uploads a custom CSS file for chatbot widget appearance customization',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Site ID',
    example: 'site_123',
  })
  @ApiBody({
    description: 'Chatbot appearance configuration',
    schema: {
      type: 'object',
      properties: {
        color: {
          type: 'string',
          enum: ['default', 'red', 'green', 'blue'],
          description:
            'Primary color theme for the chatbot widget. Use "default" for no custom color.',
          example: 'blue',
        },
        position: {
          type: 'string',
          enum: ['default', 'bottom-left', 'bottom-right'],
          description:
            'Position of the chatbot widget on the page. Use "default" for no custom position.',
          example: 'bottom-right',
        },
      },
      required: ['color', 'position'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Chatbot appearance CSS uploaded successfully',
    schema: {
      type: 'object',
      properties: {
        s3Key: {
          type: 'string',
          description: 'S3 key for the uploaded CSS file',
          example: 'css/site_123-chatbot-appearance.css',
        },
        presignedUrl: {
          type: 'string',
          description: 'Presigned URL to access the CSS file',
          example:
            'https://bucket-name.s3.amazonaws.com/css/site_123-chatbot-appearance.css?X-Amz-Algorithm=...',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request payload',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin or SuperAdmin role required',
  })
  @ApiResponse({
    status: 404,
    description: 'Site not found',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error - Failed to upload CSS to S3',
  })
  public async addChatbotAppearance(
    @Param('id') siteId: string,
    @Body()
    payload: {
      color: AppearanceColor;
      position: AppearancePosition;
    },
  ) {
    return await this.siteService.uploadChatbotAppearanceCSSToS3(
      siteId,
      payload.color,
      payload.position,
    );
  }
}
