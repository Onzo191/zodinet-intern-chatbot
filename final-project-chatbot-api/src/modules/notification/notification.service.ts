import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateNotificationDTO } from './dto/create-notification.dto';
import { Notification } from './entities/notification.entity';
import { NotificationType } from 'src/common/enums/notification-type.enum';
import { UserRole } from '../../common/enums/user-role.enum';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
  ) {}

  async create(data: CreateNotificationDTO): Promise<Notification> {
    try {
      this.logger.debug(
        `Creating notification for user ${data.recipientId}: ${data.content}`,
      );
      const notification: Notification = this.notificationRepo.create(data);
      const saved = await this.notificationRepo.save(notification);
      this.logger.debug(
        `Successfully created notification ${saved.id} for user ${data.recipientId}`,
      );
      return saved;
    } catch (error: any) {
      this.logger.error(
        `Failed to create notification for user ${data.recipientId}:`,
        error,
      );
      throw error;
    }
  }

  async findByUser(userId: string): Promise<Notification[]> {
    return this.notificationRepo.find({
      where: { recipientId: userId },
      order: { createdAt: 'DESC' },
    });
  }

  async markAsRead(notificationId: string): Promise<Notification> {
    const notif: Notification | null = await this.notificationRepo.findOne({
      where: { id: notificationId },
    });
    if (!notif) throw new NotFoundException('Notification not found');
    notif.isRead = true;
    return this.notificationRepo.save(notif);
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepo.update(
      { recipientId: userId, isRead: false },
      { isRead: true },
    );
  }

  async delete(notificationId: string): Promise<void> {
    await this.notificationRepo.delete(notificationId);
  }

  async deleteAllByUser(userId: string): Promise<void> {
    await this.notificationRepo.delete({
      recipientId: userId,
    });
  }

  async createNewMessageNotifications(
    orgMembers: string[],
    conversationId: string,
    messageId: string,
    siteName: string,
    siteId: string,
    organizationId: string,
  ): Promise<Notification[]> {
    try {
      const notificationPromises = orgMembers.map((userId) =>
        this.create({
          type: NotificationType.MESSAGE,
          content: `New message from ${siteName}`,
          recipientId: userId,
          conversationId,
          messageId,
          siteId,
          organizationId,
        }),
      );

      const notifications = await Promise.all(notificationPromises);

      this.logger.log(
        `Created ${notifications.length} new message notifications for conversation ${conversationId}`,
      );

      return notifications;
    } catch (error) {
      this.logger.error('Error creating new message notifications:', error);
      throw error;
    }
  }

  async createAssignmentNotifications(
    recipients: { id: string; role: UserRole }[],
    conversationId: string,
    siteId: string,
    organizationId: string,
    content: string,
  ): Promise<Notification[]> {
    try {
      this.logger.debug('Recipients:', JSON.stringify(recipients));

      const filteredRecipients = recipients.filter(
        (user) => user.role === UserRole.ADMIN || user.role === UserRole.AGENT,
      );

      this.logger.debug(
        'Filtered recipients:',
        JSON.stringify(filteredRecipients),
      );

      const notificationPromises = filteredRecipients.map((user) =>
        this.create({
          type: NotificationType.CONVERSATION,
          content,
          recipientId: user.id,
          conversationId,
          siteId,
          organizationId,
        }),
      );

      const notifications = await Promise.all(notificationPromises);

      this.logger.log(
        `Created ${notifications.length} assignment notification(s) for conversation ${conversationId} (admin/agent only)`,
      );

      return notifications;
    } catch (error) {
      this.logger.error('Error creating assignment notifications:', error);
      throw error;
    }
  }

  async cleanupNotificationsAfterAssignment(
    conversationId: string,
    assignedAgentId: string,
  ): Promise<void> {
    try {
      const result = await this.notificationRepo
        .createQueryBuilder()
        .delete()
        .from(Notification)
        .where('conversationId = :conversationId', { conversationId })
        .andWhere('recipientId != :assignedAgentId', { assignedAgentId })
        .andWhere('type = :type', { type: NotificationType.CONVERSATION })
        .execute();

      this.logger.log(
        `Cleaned up ${result.affected || 0} notifications for conversation ${conversationId}, kept notifications for agent ${assignedAgentId}`,
      );
    } catch (error: any) {
      this.logger.error(
        'Error cleaning up notifications after assignment:',
        error,
      );
      throw error;
    }
  }
}
