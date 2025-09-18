import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ConversationMetricService } from './conversation-metric.service';
import { CreateConversationMetricsDTO } from '../conversation/dto/create-conversation.dto';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/role-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/common/enums/user-role.enum';
import { UpdateConversationMetricDTO } from './dto/update-conversation-metric.dto';

interface DailyAnalytics {
  date: string;
  conversationCount: number;
  avgDuration: number;
  handoffCount: number;
  handoffRate: number;
  aiResolvedCount: number;
  aiResolvedRate: number;
}

@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.AGENT)
@ApiTags('Conversation Metrics')
@Controller({
  path: '/conversation-metrics',
  version: '1',
})
export class ConversationMetricController {
  constructor(
    private readonly conversationMetricService: ConversationMetricService,
  ) {}

  @Get(':siteId/analytics')
  @ApiOperation({
    summary: 'Get daily conversation analytics for a site',
    description:
      'Returns daily conversation statistics (count, avg duration, handoff rate, etc.) for the specified site over a given number of days.',
  })
  @ApiParam({
    name: 'siteId',
    description: 'ID of the site to retrieve analytics for',
    example: 'site_123',
  })
  @ApiQuery({
    name: 'days',
    description: 'Number of days to include in the analytics (default: 30)',
    required: false,
    example: 7,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Daily analytics data',
    schema: {
      example: [
        {
          date: '2025-08-10',
          conversationCount: 15,
          avgDuration: 320,
          handoffRate: 20,
        },
        {
          date: '2025-08-11',
          conversationCount: 22,
          avgDuration: 280,
          handoffRate: 15,
        },
      ],
    },
  })
  public async getAnalytics(
    @Param('siteId') siteId: string,
    @Query('days') days?: string,
  ): Promise<DailyAnalytics[]> {
    const numDays = parseInt(days || '30', 10);
    const data = await this.conversationMetricService.getDailySiteAnalytics(
      siteId,
      numDays,
    );

    return data;
  }

  @Post()
  @ApiOperation({ summary: 'Create new conversation metrics' })
  @ApiResponse({
    status: 201,
    description: 'Conversation metrics created successfully',
    type: CreateConversationMetricsDTO,
  })
  public async create(@Body() dto: CreateConversationMetricsDTO) {
    return await this.conversationMetricService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all conversation metrics' })
  @ApiResponse({
    status: 200,
    description: 'List of conversation metrics',
    type: [CreateConversationMetricsDTO],
  })
  public async findAll(@Paginate() query: PaginateQuery) {
    return await this.conversationMetricService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get conversation metrics by ID' })
  @ApiParam({
    name: 'id',
    description: 'UUID of the conversation metrics',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Conversation metrics details',
    type: CreateConversationMetricsDTO,
  })
  @ApiResponse({ status: 404, description: 'Conversation metrics not found' })
  public async findOne(@Param('id') id: string) {
    return await this.conversationMetricService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update conversation metrics by ID' })
  @ApiParam({
    name: 'id',
    description: 'UUID of the conversation metrics to update',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Conversation metrics updated successfully',
    type: UpdateConversationMetricDTO,
  })
  @ApiResponse({ status: 404, description: 'Conversation metrics not found' })
  public async update(
    @Param('id') id: string,
    @Body() dto: UpdateConversationMetricDTO,
  ) {
    return await this.conversationMetricService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete conversation metrics by ID' })
  @ApiParam({
    name: 'id',
    description: 'UUID of the conversation metrics to delete',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Conversation metrics deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Conversation metrics not found' })
  public async remove(@Param('id') id: string) {
    return await this.conversationMetricService.remove(id);
  }
}
