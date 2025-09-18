import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  Res,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { IJwtPayload } from 'src/common/interfaces/jwt-payload.interface';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { UpdateTopicTagsDTO } from './dto/update-topic-tags.dto';
import { IConversationState } from 'src/common/interfaces/conversation-state.interface';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { Conversation } from './entities/conversation.entity';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/common/enums/user-role.enum';
import { RolesGuard } from '../auth/guards/role-auth.guard';
import { ConversationService } from './services/conversation.service';
import { SendTranscriptDTO } from './dto/send-transcript.dto';
import { IConversationFeedback } from '../../common/interfaces/conversation-feedback.interface';
import { ConversationStatsDTO } from './dto/conversation-stats.dto';

@ApiTags('Conversations')
@Controller({
  path: '/conversations',
  version: '1',
})
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  @Get('stats')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({
    summary: 'Get conversation statistics (Auth required)',
  })
  @ApiResponse({
    status: 200,
    description: 'Conversation statistics fetched successfully',
    type: ConversationStatsDTO,
  })
  public async getConversationStats(
    @GetUser() user: IJwtPayload,
  ): Promise<ConversationStatsDTO> {
    return await this.conversationService.getConversationsStats(user);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  @Get()
  @ApiOperation({ summary: 'Get paginated list of conversations' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 1,
    description: 'Page number (starting from 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 10,
    description: 'Number of items per page',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    type: String,
    example: 'createdAt:DESC',
    description: 'Sort format: field:direction',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search term for visitorName, visitorEmail, etc.',
  })
  @ApiResponse({
    status: 200,
    description: 'Paginated list of conversations',
    type: [Conversation],
  })
  public async findAll(
    @Paginate() query: PaginateQuery,
    @GetUser() user: IJwtPayload,
  ) {
    return await this.conversationService.findAll(query, user);
  }

  @Get(':id/handover-status')
  @ApiOperation({ summary: 'Get conversation handoverstatus by ID' })
  @ApiParam({
    name: 'id',
    description: 'Conversation identifier',
    example: 'conv_123',
  })
  public async getConversationHandoverStatus(@Param('id') id: string) {
    return await this.conversationService.getConversationHandoverStatus(id);
  }
  @Get(':id/status')
  @ApiOperation({ summary: 'Get conversation handoverstatus by ID' })
  @ApiParam({
    name: 'id',
    description: 'Conversation identifier',
    example: 'conv_123',
  })
  public async getConversationStatus(@Param('id') id: string) {
    return await this.conversationService.getConversationStatus(id);
  }

  // findOne
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  @Get(':id')
  @ApiOperation({ summary: 'Get conversation by ID' })
  @ApiParam({
    name: 'id',
    description: 'Conversation identifier',
    example: 'conv_123',
  })
  public async findOne(@Param('id') id: string) {
    return await this.conversationService.findOne(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  @Get('search')
  @ApiOperation({ summary: 'Search conversations by text' })
  @ApiQuery({ name: 'query', required: true, example: 'customer complaint' })
  @ApiResponse({
    status: 200,
    description: 'List of conversations matching the query',
    schema: {
      example: [
        { id: 'conv1', visitorName: 'John', lastMessage: 'Hello' },
        { id: 'conv2', visitorName: 'Alice', lastMessage: 'Need help' },
      ],
    },
  })
  public async searchConversations(@Query('query') query: string) {
    return await this.conversationService.searchConversations(query);
  }

  @Get('site/:siteId')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Get all conversations for a site' })
  @ApiParam({
    name: 'siteId',
    description: 'Site identifier',
    example: 'site_123',
  })
  @ApiResponse({
    status: 200,
    description: 'List of conversations for the specified site',
  })
  public async getAllForSite(
    @Param('siteId') siteId: string,
    @GetUser() user: IJwtPayload,
  ) {
    return await this.conversationService.findAllConversations(siteId, user);
  }

  @Post()
  @ApiOperation({ summary: 'Create new conversation' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        visitorName: { type: 'string', example: 'John Doe' },
        visitorEmail: { type: 'string', example: 'john@example.com' },
        siteId: { type: 'string', example: 'site_123' },
      },
      required: ['visitorName', 'visitorEmail', 'siteId'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Conversation created successfully',
  })
  public async createConversation(
    @Body()
    body: {
      visitorName: string;
      visitorEmail: string;
      siteId: string;
    },
  ) {
    return await this.conversationService.createConversation(body);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  @Get(':id/export')
  @ApiOperation({ summary: 'Export conversation as JSON or CSV' })
  @ApiParam({
    name: 'id',
    description: 'Conversation identifier',
    example: 'conv_123',
  })
  @ApiQuery({
    name: 'format',
    description: 'Export file format',
    enum: ['json', 'csv'],
    required: false,
    example: 'json',
  })
  @ApiResponse({ status: 200, description: 'File download' })
  public async exportConversation(
    @Param('id') id: string,
    @Query('format') format: 'json' | 'csv' = 'json',
    @Res() res: Response,
  ) {
    const { fileName, contentType, fileContent } =
      await this.conversationService.exportConversation(id, format);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
    res.send(Buffer.from(fileContent, 'utf-8'));
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  @Patch(':id/topic-tags')
  @ApiOperation({ summary: 'Update conversation topic tags' })
  @ApiParam({
    name: 'id',
    description: 'Conversation identifier',
    example: 'conv_123',
  })
  @ApiBody({ type: UpdateTopicTagsDTO })
  @ApiResponse({
    status: 200,
    description: 'Topic tags updated successfully',
  })
  public async updateTopicTags(
    @Param('id') id: string,
    @Body() dto: UpdateTopicTagsDTO,
  ) {
    return await this.conversationService.updateTopicTags(id, dto.topicTags);
  }

  @Post('simulate')
  @ApiOperation({ summary: 'Simulate conversation state for testing' })
  @ApiBody({
    schema: {
      example: {
        messages: [],
        state: {},
      },
    },
  })
  public simulate(@Body() state: IConversationState) {
    return state;
  }

  @Post(':id/end')
  @ApiOperation({ summary: 'Close conversation and generate summary' })
  @ApiParam({
    name: 'id',
    description: 'Conversation identifier',
    example: 'conv_123',
  })
  public async closeAndSummarize(@Param('id') id: string) {
    return await this.conversationService.closeConversationAndSummarize(id);
  }

  @Post('/transcript/send')
  @ApiOperation({ summary: 'Close conversation and generate summary' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        conversationId: { type: 'string', example: 'conv_123' },
        email: { type: 'string', example: 'something@domain.com' },
      },
      required: ['conversationId', 'email'],
    },
  })
  public async sendTranscript(@Body() dto: SendTranscriptDTO) {
    this.conversationService.receiveTranscriptSendingInformation(dto);
    return {
      message: 'Your email request has been accepted for processing.',
    };
  }

  // Controller
  @Patch(':id/feedback')
  updateFeedback(
    @Param('id') id: string,
    @Body() feedback: IConversationFeedback,
  ): Promise<Conversation> {
    return this.conversationService.updateFeedback(id, feedback);
  }
}
