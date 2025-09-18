/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import {
  SOCKET_EVENTS,
  SOCKET_ROOM_PREFIX,
} from 'src/common/constants/socket-constants';
import { CreateMessageDTO } from '../message/dto/create-message.dto';
import { MessageService } from '../message/message.service';
import { OnEvent } from '@nestjs/event-emitter';
import { IChatbotStreamingChunk } from 'src/common/interfaces/chatbot-streaming-chunk';
import { ConversationService } from '../conversation/services/conversation.service';
import { NotificationService } from '../notification/notification.service';
import { ChatService } from './services/chat.service';
import { ConversationHandoverStatus } from 'src/common/enums/conversation-handover-status.enum';
import { CrawlJobResponseDto } from '../crawler/dto';
import { UserService } from '../user/user.service';
import { IJwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { JwtService } from '@nestjs/jwt';
import { AgentAvailabilityStatus } from '../../common/enums/agent-availability-status.enum';
import { SenderType } from '../../common/enums/sender-type.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { Message } from '../message/entities/message.entity';
import { DeepPartial } from 'typeorm';
import { Conversation } from '../conversation/entities/conversation.entity';

// function getCorsConfig() {
//   const corsService = new CorsService();
//   const allowedOrigins = corsService.getAllowedOrigins();

//   return {
//     origin: allowedOrigins.length > 0 ? allowedOrigins : false,
//     credentials: true,
//   };
// }

interface IClientData {
  user?: IJwtPayload;
}

@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: false,
  },
})
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  constructor(
    private readonly messageService: MessageService,
    private readonly conversationService: ConversationService,
    private readonly chatService: ChatService,
    private readonly userService: UserService,
    private readonly notificationService: NotificationService,
    private readonly jwtService: JwtService,
  ) {}
  private readonly logger = new Logger(ChatGateway.name);
  private onlineUsers: Map<string, Set<string>> = new Map(); // organizationId -> Set<userId>

  @WebSocketServer()
  private server: Server;

  afterInit(server: Server): void {
    this.logger.log('WebSocket Initialized — gateway is active', server);
  }

  // =========  start:connection  ========= //
  async handleConnection(client: Socket) {
    // i think u should have a middleware in @afterInit to verify user instead of here
    // because if user is not valid, u should not let them connect to ws at all
    // and here is too late, the connection is already established
    // u can disconnect them here, but still not a good practice
    // better to do it in middleware before connection is established

    // just fix some logic here
    const accessToken: string | undefined = client.handshake.auth.token;
    if (!accessToken) return;

    try {
      const payload = this.jwtService.verify<IJwtPayload>(accessToken);

      if (!client.data) client.data = {};
      client.data.user = payload;

      await this.addOnlineUser(client, payload);

      this.logger.log(`Client connected: ${client.id}`);
    } catch (err: any) {
      this.logger.warn(`Client ${client.id} failed auth: ${err.message}`);
    }
  }

  async handleDisconnect(client: Socket): Promise<void> {
    const user = (client.data as IClientData)?.user;

    if (!user) return;

    await this.removeOnlineUser(client, user);

    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // helpers
  private async addOnlineUser(client: Socket, payload: IJwtPayload) {
    const user = await this.userService.findOne(payload.id);

    if (!user.organizationId) return;

    const orgId = user.organizationId;
    const userId: string = user.id; // may change to user object later, if we need more info

    // du nut have org in map
    if (!this.onlineUsers.has(orgId)) {
      this.onlineUsers.set(orgId, new Set());
    }
    this.onlineUsers.get(orgId)?.add(userId);

    await client.join(`${SOCKET_ROOM_PREFIX.ORGANIZATION}-${orgId}`);

    await this.userService.updateAvailabilityStatus(
      user.id,
      AgentAvailabilityStatus.ONLINE,
    );

    const onlineUsersArray = Array.from(this.onlineUsers.get(orgId) ?? []);
    this.server
      .to(`${SOCKET_ROOM_PREFIX.ORGANIZATION}-${user.organizationId}`)
      .emit(SOCKET_EVENTS.USER_STATUS.CHANGE, onlineUsersArray);
  }

  private async removeOnlineUser(client: Socket, payload: IJwtPayload) {
    const user = await this.userService.findOne(payload.id);
    if (!user.organizationId) return;

    const orgId = user.organizationId;
    const userId: string = user.id;

    this.onlineUsers.get(orgId)?.delete(userId);
    await client.leave(`${SOCKET_ROOM_PREFIX.ORGANIZATION}-${orgId}`);

    await this.userService.updateAvailabilityStatus(
      user.id,
      AgentAvailabilityStatus.OFFLINE,
    );

    const onlineUsersArray = Array.from(this.onlineUsers.get(orgId) ?? []);
    this.server
      .to(`${SOCKET_ROOM_PREFIX.ORGANIZATION}-${user.organizationId}`)
      .emit(SOCKET_EVENTS.USER_STATUS.CHANGE, onlineUsersArray);
  }
  // =========  end:connection  ========= //

  @SubscribeMessage(SOCKET_EVENTS.USER_STATUS.GET_ONLINE_USERS)
  handleGetOnlineUsers(
    @MessageBody() organizationId: string,
    @ConnectedSocket() client: Socket,
  ) {
    const onlineUsersArray = Array.from(
      this.onlineUsers.get(organizationId) ?? [],
    );
    client.emit(SOCKET_EVENTS.USER_STATUS.GET_ONLINE_USERS, onlineUsersArray);
  }

  @SubscribeMessage(SOCKET_EVENTS.CONVERSATION.NEW)
  async handleNewConversation(@MessageBody() data: { conversationId: any }) {
    const conversation = await this.conversationService.findOne(
      data.conversationId,
    );

    const payload = {
      conversationId: data.conversationId,
      type: SOCKET_EVENTS.CONVERSATION.NEW,
    };

    this.emitToConversationTableOrganization(
      conversation.site.organizationId,
      payload,
    );
  }

  @SubscribeMessage(SOCKET_EVENTS.CONVERSATION.JOIN)
  async handleJoinConversation(
    @MessageBody() conversationId: string,
    @ConnectedSocket() client: Socket,
  ) {
    // const data = client.data as IClientData | undefined;
    console.log('join conv', conversationId);

    await client.join(conversationId);
  }

  @SubscribeMessage(SOCKET_EVENTS.CONVERSATION.LEAVE)
  async handleLeaveConversation(
    @MessageBody() conversationId: string,
    @ConnectedSocket() client: Socket,
  ) {
    console.log('leave conv', conversationId);

    await client.leave(conversationId);
  }

  // =========  start:chat assignment  ========= //
  // agent can take unassigned conversation themself
  // admin can assign any conversation to any agent
  @SubscribeMessage(SOCKET_EVENTS.CONVERSATION.TAKE)
  async handleTakeConversation(
    @MessageBody() conversationId: string,
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.data?.user as IJwtPayload;
    const updatedConversation = await this.conversationService.takeConversation(
      conversationId,
      user.id,
    );

    await this.notifyConversationAssignment(updatedConversation);
  }

  // only admin
  @SubscribeMessage(SOCKET_EVENTS.CONVERSATION.ASSIGN)
  async handleAssignConversation(
    @MessageBody() data: { conversationId: string; agentId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.data?.user as IJwtPayload;
    const hasPermission = ['ADMIN', 'SUPER_ADMIN'].includes(user.role);
    if (!hasPermission) {
      client.emit('error', {
        message: 'Unauthorized to reassign this conversation',
      });
      return;
    }

    const updatedConversation =
      await this.conversationService.assignConversation(
        data.conversationId,
        data.agentId,
      );

    await this.notifyConversationAssignment(updatedConversation);
  }

  @SubscribeMessage(SOCKET_EVENTS.CONVERSATION.REASSIGN)
  async handleReassignConversation(
    @MessageBody() data: { conversationId: string; agentId: string },
    @ConnectedSocket() client: Socket,
  ) {
    await this.handleAssignConversation(data, client);
  }

  //helpers
  private async notifyConversationAssignment(conversation: Conversation) {
    const payload = {
      type: SOCKET_EVENTS.CONVERSATION.ASSIGNED,
      conversationId: conversation.id,
      siteName: conversation.site.name,
      assignedAgentId: conversation.assignedAgentId,
      handoverStatus: ConversationHandoverStatus.AGENT,
      message: 'An agent has assigned the conversation',
    };

    this.server
      .to(conversation.id)
      .emit(SOCKET_EVENTS.CONVERSATION.ASSIGNED, payload);

    this.emitToOrganization(conversation.site.organizationId, payload);

    this.emitToConversationTableOrganization(
      conversation.site.organizationId,
      payload,
    );

    // old handle notification logic
    if (conversation.assignedAgent) {
      await this.notificationService.createAssignmentNotifications(
        [
          {
            id: conversation.assignedAgent.id,
            role: conversation.assignedAgent.role,
          },
        ],
        conversation.id,
        conversation.site.id,
        conversation.site.organizationId,
        `Agent ${conversation.assignedAgent.name} has taken the conversation from site ${conversation.site.name}`,
      );

      await this.notificationService.cleanupNotificationsAfterAssignment(
        conversation.id,
        conversation.assignedAgent.id,
      );
    }
  }
  // =========  end:chat assignment  ========= //

  @SubscribeMessage(SOCKET_EVENTS.CONVERSATION.ENDVISITOR)
  async handleVisitorEndConversation(@MessageBody() conversationId: string) {
    await this.conversationService.closeConversationAndSummarize(
      conversationId,
      SenderType.VISITOR,
    );

    const conversation = await this.conversationService.findOne(conversationId);
    this.server.to(conversationId).emit(SOCKET_EVENTS.CONVERSATION.ENDVISITOR, {
      conversationId,
    });

    const payload = {
      conversationId: conversationId,
      type: SOCKET_EVENTS.CONVERSATION.NEW,
    };

    this.emitToConversationTableOrganization(
      conversation.site.organizationId,
      payload,
    );
  }

  @SubscribeMessage(SOCKET_EVENTS.CONVERSATION.ENDAGENT)
  async handleAgentEndConversation(@MessageBody() conversationId: string) {
    await this.conversationService.closeConversationAndSummarize(
      conversationId,
      SenderType.AGENT,
    );
    const conversation = await this.conversationService.findOne(conversationId);

    this.server.to(conversationId).emit(SOCKET_EVENTS.CONVERSATION.ENDAGENT, {
      conversationId,
    });

    const payload = {
      conversationId: conversationId,
      type: SOCKET_EVENTS.CONVERSATION.NEW,
    };

    this.emitToConversationTableOrganization(
      conversation.site.organizationId,
      payload,
    );
  }

  @OnEvent(SOCKET_EVENTS.MESSAGE.BOTSEND)
  async handleBotSendMessage(
    conversationId: string,
    message: DeepPartial<Message>,
  ) {
    this.server
      .to(conversationId)
      .emit(SOCKET_EVENTS.MESSAGE.BOTRECEIVE, message);

    const conversation = await this.conversationService.findOne(conversationId);

    const payload = { type: SOCKET_EVENTS.CONVERSATION.NEW };
    this.emitToConversationTableOrganization(
      conversation.site.organizationId,
      payload,
    );
  }

  @OnEvent(SOCKET_EVENTS.SITE.UPDATE)
  handleSiteUpdate(event: { enable: boolean; siteId: string }) {
    this.logger.log('Site updated, emitting event to all clients', event);
    this.server.emit(SOCKET_EVENTS.SITE.UPDATE, event);
  }

  @OnEvent(SOCKET_EVENTS.CHATBOT.START_THINKING)
  handleChatbotStartThinking(conversationId: string) {
    this.server
      .to(conversationId)
      .emit(SOCKET_EVENTS.CHATBOT.START_THINKING, conversationId);
  }

  @OnEvent(SOCKET_EVENTS.CHATBOT.STOP_THINKING)
  handleChatbotStopThinking(conversationId: string) {
    this.server
      .to(conversationId)
      .emit(SOCKET_EVENTS.CHATBOT.STOP_THINKING, conversationId);
  }

  @OnEvent(SOCKET_EVENTS.CHATBOT.START_STREAMING)
  handleChatbotStartStreaming(conversationId: string) {
    this.server
      .to(conversationId)
      .emit(SOCKET_EVENTS.CHATBOT.START_STREAMING, conversationId);
  }
  @OnEvent(SOCKET_EVENTS.CHATBOT.STOP_STREAMING)
  handleChatbotStopStreaming(conversationId: string) {
    this.server
      .to(conversationId)
      .emit(SOCKET_EVENTS.CHATBOT.STOP_STREAMING, conversationId);
  }

  @OnEvent(SOCKET_EVENTS.CHATBOT.STREAMING)
  handleChatbotStreaming(payload: IChatbotStreamingChunk) {
    this.server
      .to(payload.conversationId)
      .emit(SOCKET_EVENTS.CHATBOT.STREAMING, payload);
  }

  @OnEvent(SOCKET_EVENTS.CONVERSATION.UNASSIGNED)
  async handleConversationNeedAgent(payload: {
    conversationId: string;
    message: string;
  }) {
    this.logger.log(
      `Conversation ${payload.conversationId} needs agent assignment`,
    );

    this.server
      .to(payload.conversationId)
      .emit(SOCKET_EVENTS.CONVERSATION.UNASSIGNED, payload.conversationId);

    try {
      const conversation = await this.conversationService.findOne(
        payload.conversationId,
      );
      if (conversation.site.organizationId) {
        const organizationId = conversation.site.organizationId;

        const orgUsers =
          await this.userService.findByOrganizationId(organizationId);
        await this.notificationService.createAssignmentNotifications(
          orgUsers.map((user) => ({ id: user.id, role: user.role })),
          conversation.id,
          conversation.site.id,
          organizationId,
          `New conversation from site ${conversation.site.name} needs agent`,
        );

        this.emitToOrganization(organizationId, {
          type: SOCKET_EVENTS.CONVERSATION.UNASSIGNED,
          conversationId: payload.conversationId,
          handoverStatus: ConversationHandoverStatus.UNASSIGNED,
          siteName: conversation.site.name,
          visitorName: conversation.visitorName,
          message: payload.message,
          timestamp: new Date(),
        });

        const tablePayload = {
          conversationId: payload.conversationId,
          type: SOCKET_EVENTS.CONVERSATION.NEW,
        };

        this.emitToConversationTableOrganization(
          conversation.site.organizationId,
          tablePayload,
        );

        this.logger.log(
          `Assignment notification sent to organization ${organizationId} for conversation ${payload.conversationId}`,
        );
      }
    } catch (error: any) {
      this.logger.error('Error handling conversation need agent:', error);
    }
  }

  @SubscribeMessage(SOCKET_EVENTS.CHAT.MESSAGE_REACT)
  async handleMessageReact(
    @MessageBody()
    payload: {
      status: 'like' | 'dislike' | 'unlike' | 'undislike';
      messageId: string;
    },
  ) {
    await this.messageService.handleMessageBinaryFeedback(
      payload.status,
      payload.messageId,
    );
  }

  @SubscribeMessage(SOCKET_EVENTS.NOTIFICATION.JOIN)
  async handleNotificationRoomJoin(
    @MessageBody() organizationId: string,
    @ConnectedSocket() client: Socket,
  ) {
    const tokenUser = client.data?.user as IJwtPayload;

    const user = await this.userService.findOne(tokenUser.id);
    const userId = user.id;
    // const orgRoom = `notification-org-${organizationId}`;
    const orgRoom = `${SOCKET_ROOM_PREFIX.ORGANIZATION}-${organizationId}`;
    const personalRoom = `notification-${userId}`;
    await client.join(orgRoom);
    this.logger.log(
      `User joined organization ${organizationId} notification room`,
    );
    await client.join(personalRoom);
    this.logger.log(`User joined personal notification room`);
  }

  // Join table room
  @SubscribeMessage(SOCKET_EVENTS.TABLE.JOIN_ORG)
  async handleTableJoin(
    @MessageBody() organizationId: string,
    @ConnectedSocket() client: Socket,
  ) {
    const orgRoom = `table-org-${organizationId}`;

    await client.join(orgRoom);
    this.logger.log(
      `Client ${client.id} joined table room for org ${organizationId}`,
    );
  }

  // Emit ne

  // @SubscribeMessage(SOCKET_EVENTS.TABLE.NEW)
  // async handleTableConversationOrganizationRoomJoin(
  //   @MessageBody() organizationId: string,
  //   @ConnectedSocket() client: Socket,
  // ) {
  //   const orgRoom = `table-org-${organizationId}`;

  //   await client.join(orgRoom);
  //   this.logger.log(`User joined organization ${organizationId} table room`);
  // }

  // @SubscribeMessage(SOCKET_EVENTS.NOTIFICATION.MARK_READ)
  // async handleMarkRead(
  //   @MessageBody() notificationId: string,
  //   @ConnectedSocket() client: Socket,
  // ) {
  //   try {
  //     await this.notificationService.markAsRead(notificationId);
  //     client.emit('notification:mark-read:success', { notificationId });
  //   } catch (error: any) {
  //     client.emit('notification:mark-read:error', { error: error.message });
  //   }
  // }

  @SubscribeMessage(SOCKET_EVENTS.MESSAGE.SEND)
  async handleMessageSent(
    @ConnectedSocket() client: Socket,
    @MessageBody() messageDto: CreateMessageDTO,
  ): Promise<void> {
    // 1. Save message
    const result = await this.messageService.create(messageDto);

    // 2. Determine sender type
    const clientUser = client.data?.user as IJwtPayload;
    const senderType = clientUser ? UserRole.AGENT : 'VISITOR';

    // 3. Fetch conversation details
    const conversation = await this.conversationService.findOne(
      messageDto.conversationId,
    );
    const organizationId = conversation.site.organizationId;

    // 4. Emit message to conversation room immediately
    this.server
      .to(messageDto.conversationId)
      .emit(SOCKET_EVENTS.MESSAGE.RECEIVE, result);

    this.logger.log('Message:::', messageDto);

    // 5. Notify assigned agent if visitor sent message (async, non-blocking)
    if (senderType === 'VISITOR' && conversation.assignedAgentId) {
      this.notificationService
        .createNewMessageNotifications(
          [conversation.assignedAgentId || ''],
          messageDto.conversationId,
          result.id,
          conversation.site.name,
          conversation.site.id,
          organizationId,
        )
        .catch((err) => this.logger.error('Notification error', err));

      this.emitToUser(conversation.assignedAgentId || '', {
        type: SOCKET_EVENTS.MESSAGE.NEW,
        conversationId: messageDto.conversationId,
        siteName: conversation.site.name,
        messagePreview: result.content?.substring(0, 50),
        senderType,
        timestamp: new Date(),
      });

      this.logger.log(
        `Message notification sent to user ${conversation.assignedAgentId} for conversation ${messageDto.conversationId}`,
      );
    }

    // 6. Get handover status (can be awaited here)
    const conversationHandoverStatus =
      await this.conversationService.getConversationHandoverStatus(
        messageDto.conversationId,
      );

    // 7. Emit to organization if handover is agent
    if (conversationHandoverStatus === ConversationHandoverStatus.AGENT) {
      if (conversation?.site?.organization) {
        this.emitToOrganization(organizationId, {
          type: SOCKET_EVENTS.MESSAGE.NEW,
          conversationId: messageDto.conversationId,
          siteName: conversation.site.name,
          messagePreview: result.content?.substring(0, 50),
          timestamp: new Date(),
        });
      }
    }

    // 8. Generate bot response if handover is bot (async, non-blocking)
    if (conversationHandoverStatus === ConversationHandoverStatus.BOT) {
      this.chatService
        .generateBotResponse(messageDto.conversationId)
        .then((botResponse) => {
          this.server
            .to(messageDto.conversationId)
            .emit(SOCKET_EVENTS.CHATBOT.STOP_STREAMING, botResponse);
        })
        .catch((err) => this.logger.error('Bot response error', err));
    }

    // 9. Always emit to conversation table organization (immediate)
    this.emitToConversationTableOrganization(organizationId, {
      type: SOCKET_EVENTS.CONVERSATION.NEW,
    });
  }

  @SubscribeMessage('document.event')
  handleNoti(
    @MessageBody() message: string,
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.data.user;

    if (!user) {
      this.logger.warn('User info missing in socket client data');
      return;
    }

    this.logger.log(`User ${user} sent message: ${message}`);

    this.server.emit('document.event', {
      message: 'ok',
    });
  }

  emitToUser(userId: string, payload: any) {
    const room = `notification-${userId}`;
    this.server.to(room).emit(SOCKET_EVENTS.NOTIFICATION.NEW, payload);
    this.logger.log('msg sent to agent');
  }

  emitToOrganization(organizationId: string, payload: any) {
    const room = `${SOCKET_ROOM_PREFIX.ORGANIZATION}-${organizationId}`;
    this.server.to(room).emit(SOCKET_EVENTS.NOTIFICATION.NEW, payload);
  }

  emitToConversationTableOrganization(organizationId: string, payload: any) {
    const room = `table-org-${organizationId}`;
    console.log(`emitting to room: ${room} with payload:`, payload);

    this.server.to(room).emit(SOCKET_EVENTS.TABLE.NEW, payload);
  }

  // ==================================================
  // Crawler Events
  // ==================================================
  @SubscribeMessage(SOCKET_EVENTS.CRAWLER.JOIN)
  async handleCrawlerJoin(
    @MessageBody() data: { siteId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const room = `${SOCKET_ROOM_PREFIX.CRAWLER}-${data.siteId}`;
    this.logger.log(`Crawler:joining room: ${room}`);
    await client.join(room);
  }

  @SubscribeMessage(SOCKET_EVENTS.CRAWLER.LEAVE)
  async handleCrawlerLeave(
    @MessageBody() data: { siteId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const room = `${SOCKET_ROOM_PREFIX.CRAWLER}-${data.siteId}`;
    this.logger.log(`Crawler:leaving room: ${room}`);
    await client.leave(room);
  }

  @SubscribeMessage(SOCKET_EVENTS.CRAWLER.PENDING)
  handleCrawlerPending(@MessageBody() data: CrawlJobResponseDto) {
    const room = `${SOCKET_ROOM_PREFIX.CRAWLER}-${data.jobData.siteId}`;
    this.logger.log(`Crawler:PENDING: ${room}`);
    this.server.to(room).emit(SOCKET_EVENTS.CRAWLER.PENDING, data);
  }

  @SubscribeMessage(SOCKET_EVENTS.CRAWLER.PROCESSING)
  handleCrawlerProcessing(@MessageBody() data: CrawlJobResponseDto) {
    const room = `${SOCKET_ROOM_PREFIX.CRAWLER}-${data.jobData.siteId}`;
    this.logger.log(`Crawler:PROCESSING: ${room}`);
    this.server.to(room).emit(SOCKET_EVENTS.CRAWLER.PROCESSING, data);
  }

  @SubscribeMessage(SOCKET_EVENTS.CRAWLER.COMPLETED)
  handleCrawlerCompleted(@MessageBody() data: CrawlJobResponseDto) {
    const room = `${SOCKET_ROOM_PREFIX.CRAWLER}-${data.jobData.siteId}`;
    this.logger.log(`Crawler:COMPLETED: ${room}`);
    this.server.to(room).emit(SOCKET_EVENTS.CRAWLER.COMPLETED, data);
  }

  @SubscribeMessage(SOCKET_EVENTS.CRAWLER.FAILED)
  handleCrawlerFailed(@MessageBody() data: CrawlJobResponseDto) {
    const room = `${SOCKET_ROOM_PREFIX.CRAWLER}-${data.jobData.siteId}`;
    this.logger.log(`Crawler:FAILED: ${room}`);
    this.server.to(room).emit(SOCKET_EVENTS.CRAWLER.FAILED, data);
  }
}
