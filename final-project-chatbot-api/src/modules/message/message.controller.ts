import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { MessageService } from './message.service';
import { CreateMessageDTO } from './dto/create-message.dto';
import { UpdateMessageDTO } from './dto/update-message.dto';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/role-auth.guard';
import { UserRole } from 'src/common/enums/user-role.enum';

@ApiTags('Messages')
@ApiBearerAuth()
@Controller({
  path: 'messages',
  version: '1',
})
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @Get('token-usage/stats')
  getTokenUsageStats() {
    return this.messageService.getTokenUsageStats();
  }

  @Get('token-usage/conversation/:conversationId')
  getTokenUsageByConversation(@Param('conversationId') id: string) {
    return this.messageService.getTokenUsageByConversation(id);
  }

  @Get('token-usage/period')
  getTokenUsageByPeriod(
    @Query('period') period: 'daily' | 'weekly' | 'monthly',
    @Query('siteId') siteId?: string,
  ) {
    return this.messageService.getTokenUsageByPeriod(period, siteId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new message' })
  @ApiBody({ type: CreateMessageDTO })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Message created successfully.',
    type: CreateMessageDTO,
  })
  public async create(@Body() dto: CreateMessageDTO) {
    return await this.messageService.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Get paginated list of messages' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of all messages.',
    type: [CreateMessageDTO],
  })
  public async findAll(@Paginate() query: PaginateQuery) {
    return await this.messageService.findAll(query);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Get a message by ID' })
  @ApiParam({ name: 'id', type: String, example: 'msg_123' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Message retrieved successfully.',
    type: CreateMessageDTO,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Message not found.',
  })
  public async findOne(@Param('id') id: string) {
    return await this.messageService.findOne(id);
  }

  @Get('conversation/:conversationId')
  // @UseGuards(RolesGuard)
  // @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Get all messages in a conversation' })
  @ApiParam({ name: 'conversationId', type: String, example: 'conv_123' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of messages in the conversation.',
    type: [CreateMessageDTO],
  })
  public async findByConversationId(
    @Param('conversationId') conversationId: string,
  ) {
    return await this.messageService.findByConversationId(conversationId);
  }

  @Get('conversation/:conversationId/cursor')
  @ApiOperation({
    summary: 'Get messages in a conversation with cursor-based pagination',
  })
  @ApiParam({ name: 'conversationId', type: String, example: 'conv_123' })
  @ApiQuery({
    name: 'cursor',
    required: false,
    type: String,
    description: 'Cursor for pagination (message ID)',
    example: 'msg_123',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of messages to return',
    example: 20,
  })
  @ApiQuery({
    name: 'direction',
    required: false,
    enum: ['forward', 'backward'],
    description: 'Pagination direction',
    example: 'forward',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Messages retrieved successfully with cursor pagination.',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/CreateMessageDTO' },
        },
        meta: {
          type: 'object',
          properties: {
            hasNextPage: { type: 'boolean' },
            hasPreviousPage: { type: 'boolean' },
            startCursor: { type: 'string' },
            endCursor: { type: 'string' },
            totalCount: { type: 'number' },
          },
        },
      },
    },
  })
  public async getConversationMessagesCursor(
    @Param('conversationId') conversationId: string,
    @Paginate() query: PaginateQuery,
  ) {
    return await this.messageService.getConversationMessageCursor(
      conversationId,
      query,
    );
  }

  @Get('conversation/:conversationId/latest/:limit')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Get latest messages in a conversation' })
  @ApiParam({ name: 'conversationId', type: String, example: 'conv_123' })
  @ApiParam({ name: 'limit', type: Number, example: 10 })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of latest messages.',
    type: [CreateMessageDTO],
  })
  public async findLatestByConversationId(
    @Param('conversationId') conversationId: string,
    @Param('limit') limit: number,
  ) {
    return await this.messageService.findLatestByConversationId(
      conversationId,
      limit,
    );
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN)
  @ApiOperation({ summary: 'Update a message' })
  @ApiParam({ name: 'id', type: String, example: 'msg_123' })
  @ApiBody({ type: UpdateMessageDTO })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Message updated successfully.',
    type: UpdateMessageDTO,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Message not found.',
  })
  public async update(@Param('id') id: string, @Body() dto: UpdateMessageDTO) {
    return await this.messageService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN)
  @ApiOperation({ summary: 'Delete a message' })
  @ApiParam({ name: 'id', type: String, example: 'msg_123' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Message deleted successfully.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Message not found.',
  })
  public async remove(@Param('id') id: string) {
    return await this.messageService.remove(id);
  }
}
