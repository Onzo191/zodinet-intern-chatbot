import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Delete,
  Patch,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CreateNotificationDTO } from './dto/create-notification.dto';
import { Notification } from './entities/notification.entity';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';

@ApiTags('Notifications')
@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new notification' })
  @ApiBody({ type: CreateNotificationDTO })
  @ApiResponse({
    status: 201,
    description: 'Notification created successfully',
    type: Notification,
  })
  async create(@Body() body: CreateNotificationDTO): Promise<Notification> {
    return this.notificationService.create(body);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get all notifications by userId' })
  @ApiParam({ name: 'userId', type: String })
  @ApiResponse({
    status: 200,
    description: 'List of notifications',
    type: [Notification],
  })
  async findByUser(@Param('userId') userId: string): Promise<Notification[]> {
    return this.notificationService.findByUser(userId);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({
    status: 200,
    description: 'Notification marked as read',
    type: Notification,
  })
  async markAsRead(@Param('id') id: string): Promise<Notification> {
    return this.notificationService.markAsRead(id);
  }

  @Patch('user/:userId/read-all')
  @ApiOperation({ summary: 'Mark all notifications of a user as read' })
  @ApiParam({ name: 'userId', type: String })
  @ApiResponse({
    status: 200,
    description: 'All notifications marked as read',
    schema: { example: { success: true } },
  })
  async markAllAsRead(
    @Param('userId') userId: string,
  ): Promise<{ success: true }> {
    await this.notificationService.markAllAsRead(userId);
    return { success: true };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete notification by id' })
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({
    status: 200,
    description: 'Notification deleted',
    schema: { example: { success: true } },
  })
  async delete(@Param('id') id: string): Promise<{ success: true }> {
    await this.notificationService.delete(id);
    return { success: true };
  }

  @Delete('user/:userId/all')
  @ApiOperation({ summary: 'Delete all notifications of a user' })
  @ApiParam({ name: 'userId', type: String })
  @ApiResponse({
    status: 200,
    description: 'All notifications deleted',
    schema: { example: { success: true } },
  })
  async deleteAllByUser(
    @Param('userId') userId: string,
  ): Promise<{ success: true }> {
    await this.notificationService.deleteAllByUser(userId);
    return { success: true };
  }
}
