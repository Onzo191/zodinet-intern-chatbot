import { BadRequestException, Injectable } from '@nestjs/common';
import { ConversationService } from 'src/modules/conversation/services/conversation.service';
import { MessageService } from 'src/modules/message/message.service';
import { AIMessage, BaseMessage, HumanMessage } from '@langchain/core/messages';
import { ConversationState, LangchainService } from './langchain.service';
import { CreateMessageDTO } from 'src/modules/message/dto/create-message.dto';
import { SenderType } from 'src/common/enums/sender-type.enum';
import { ConversationHandoverStatus } from 'src/common/enums/conversation-handover-status.enum';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SOCKET_EVENTS } from 'src/common/constants/socket-constants';
import { CacheService } from '../../../common/cache/cache.service';
import { UserService } from 'src/modules/user/user.service';
import { NotificationService } from 'src/modules/notification/notification.service';
import * as crypto from 'crypto';
import { UserDTO } from '../../user/dto/user.dto';
import { PaginateQuery } from 'nestjs-paginate';
import { OpenAIService } from './openai.service';
import { AwsS3Service } from '../../../common/aws/aws.service';

type imageMetadata = {
  filename: string;
  key: string;
  url: string;
};

@Injectable()
export class ChatService {
  constructor(
    private readonly conversationService: ConversationService,
    private readonly messageService: MessageService,
    private readonly langchainService: LangchainService,
    private readonly eventEmitter: EventEmitter2,
    private readonly cacheService: CacheService,
    private readonly userService: UserService,
    private readonly notificationService: NotificationService,
    private readonly openAIService: OpenAIService,
    private readonly awsS3Service: AwsS3Service,
  ) {}

  public async generateBotResponse(conversationId: string) {
    this.eventEmitter.emit(
      SOCKET_EVENTS.CHATBOT.START_THINKING,
      conversationId,
    );
    const conversationInfo =
      await this.conversationService.getConversationInfoById(conversationId);
    const summarizedConversation = conversationInfo.summary ?? null;
    const unsummarizedMessages =
      await this.messageService.getUnsummarizedMessages(conversationId);
    console.log('Unsummarized:::', unsummarizedMessages);

    // Find the latest human message with an image
    const latestHumanMessageWithImage = [...unsummarizedMessages]
      .reverse()
      .find(
        (msg) =>
          (msg.senderType === SenderType.VISITOR ||
            msg.senderType === SenderType.AGENT) &&
          msg.metadata &&
          msg.metadata.image,
      );

    const baseMessages = await Promise.all(
      unsummarizedMessages.map(async (msg, index) => {
        if (
          msg.senderType === SenderType.VISITOR ||
          msg.senderType === SenderType.AGENT
        ) {
          // Only include image for the latest human message with image
          if (
            msg.metadata &&
            msg.metadata.image &&
            msg === latestHumanMessageWithImage
          ) {
            const imageData = msg.metadata.image as imageMetadata;

            if (!imageData.key || imageData.key.trim() === '') {
              console.error('Image key is missing or empty:', imageData);
              return new HumanMessage(msg.content);
            }

            try {
              const imageUrl = await this.awsS3Service.getPresignedUrl(
                imageData.key.trim(),
              );
              return new HumanMessage({
                content: [
                  {
                    type: 'text',
                    text: msg.content,
                  },
                  {
                    type: 'image_url',
                    image_url: {
                      url: imageUrl,
                    },
                  },
                ],
              });
            } catch (error) {
              console.error('Failed to generate presigned URL:', error);
              return new HumanMessage(msg.content);
            }
          }
          // For all other human messages, return text-only
          return new HumanMessage(msg.content);
        } else {
          // For AI messages, always return only content (no image metadata)
          return new AIMessage(msg.content);
        }
      }),
    );

    const conversationState: ConversationState = {
      visitorName: conversationInfo.visitorName,
      messages: baseMessages,
      conversationId: conversationId,
      siteId: conversationInfo.siteId,
      conversationHandoverStatus: conversationInfo.handoverStatus,
      knowledgeBase: [],
      userIntent: '',
      tokenUsage: 0,
      conversationSummarization: summarizedConversation ?? '',
      productsToRetrieve: [],
      botError: false,
    };
    console.log('Created conversation state');

    // const messages =
    //   await this.messageService.findByConversationId(conversationId);

    // const lastUserMsg = messages
    //   .reverse()
    //   .find(
    //     (msg) =>
    //       msg.senderType === SenderType.VISITOR ||
    //       msg.senderType === SenderType.AGENT,
    //   );
    // const lastUserMessage = lastUserMsg?.content || '';

    // // === CACHE LOGIC ===
    // const cacheKey = `bot_response:${conversationId}:${this.hashText(lastUserMessage)}`;
    // const cached = await this.cacheService.get<string>(cacheKey);

    // if (cached) {
    //   console.log('[CACHE HIT]', cacheKey);
    //   const message: CreateMessageDTO = {
    //     senderType: SenderType.BOT,
    //     content: cached,
    //     conversationId: conversationId,
    //     metadata: {
    //       totalTokenUsage: 0,
    //     },
    //   };
    //   await this.messageService.create(message);

    //   return message;
    // }

    // === PROCESS MESSAGE ===
    const updatedState =
      await this.langchainService.processMessage(conversationState);

    if (
      updatedState.conversationHandoverStatus !==
        ConversationHandoverStatus.BOT &&
      updatedState.conversationId &&
      updatedState.conversationId !== ''
    ) {
      await this.conversationService.updateConversationHandoverStatus(
        updatedState.conversationId,
        updatedState.conversationHandoverStatus,
      );

      if (
        updatedState.conversationHandoverStatus ===
        ConversationHandoverStatus.UNASSIGNED
      ) {
        this.eventEmitter.emit(SOCKET_EVENTS.CONVERSATION.UNASSIGNED, {
          conversationId: updatedState.conversationId,
          message: 'Customer requested human agent',
        });
      }
    }

    const lastMsg = updatedState.messages[updatedState.messages.length - 1];
    if (lastMsg instanceof AIMessage) {
      console.log('Updated state token:::', updatedState.tokenUsage);
      const fullContent =
        typeof lastMsg.content === 'string'
          ? lastMsg.content
          : JSON.stringify(lastMsg.content);

      // if (fullContent.trim()) {
      //   await this.cacheService.set(cacheKey, fullContent, 300); // 5 mins
      //   console.log('[CACHE SET]', cacheKey, fullContent.slice(0, 30));
      // }

      const message: CreateMessageDTO = {
        senderType: SenderType.BOT,
        content: fullContent,
        conversationId: conversationId,
        metadata: {
          totalTokenUsage: updatedState.tokenUsage,
        },
      };
      const result = await this.messageService.create(message);

      this.eventEmitter.emit(
        SOCKET_EVENTS.MESSAGE.BOTSEND,
        conversationId,
        result,
      );

      if (updatedState.messages.length >= 10) {
        this.summarizeConversation(updatedState.conversationId);
      }
      return result;
    }
  }

  private hashText(text: string): string {
    return crypto.createHash('sha1').update(text).digest('hex').slice(0, 10);
  }

  public async assignAgentByAdmin(
    conversationId: string,
    agentId: string,
    adminUser: UserDTO,
  ) {
    // Get conversation details
    const conversation = await this.conversationService.findById(
      conversationId,
      {
        relations: ['assignedAgent', 'site'],
      },
    );

    if (!conversation) {
      throw new Error('Conversation not found');
    }

    // Get target agent details
    const targetAgent = await this.userService.findUserById(agentId);
    if (!targetAgent) {
      throw new Error('Target agent not found');
    }

    // Check if conversation is already assigned to the same agent
    if (conversation.assignedAgent?.id === agentId) {
      throw new Error('Conversation is already assigned to this agent');
    }

    // Assign the agent
    const updatedConversation =
      await this.conversationService.assignConversation(
        conversationId,
        targetAgent.id,
        // adminUser,
      );

    if (updatedConversation && updatedConversation.assignedAgent) {
      // Cleanup notifications after assignment
      await this.notificationService.cleanupNotificationsAfterAssignment(
        conversationId,
        updatedConversation.assignedAgent.id,
      );

      // Create specific notification for the assigned agent
      await this.notificationService.createAssignmentNotifications(
        [
          {
            id: updatedConversation.assignedAgent.id,
            role: updatedConversation.assignedAgent.role,
          },
        ],
        conversationId,
        conversation.site.id,
        conversation.site.organizationId,
        `You have been assigned to a conversation from ${conversation.site.name} by admin ${adminUser.name || adminUser.email}`,
      );
    }

    return {
      conversation,
      updatedConversation,
      targetAgent,
    };
  }

  public async summarizeConversation(conversationId: string) {
    const conversation =
      await this.conversationService.findById(conversationId);
    if (!conversation) {
      throw new BadRequestException('Invalid conversation ID');
    }
    const previousSummarization =
      conversation.summary != '' ? conversation.summary : undefined;
    const unsummarizedMessages =
      await this.messageService.getUnsummarizedMessages(conversationId);
    if (unsummarizedMessages.length < 10) {
      return;
    }
    const baseMessages = unsummarizedMessages.map((msg) =>
      msg.senderType === SenderType.VISITOR ||
      msg.senderType === SenderType.AGENT
        ? new HumanMessage(msg.content)
        : new AIMessage(msg.content),
    );
    // Ensure UTC timestamp
    const utcNow = new Date();
    utcNow.setTime(utcNow.getTime() + utcNow.getTimezoneOffset() * 60000);

    const conversationSummarization =
      await this.openAIService.summarizeConversation(
        baseMessages,
        previousSummarization,
      );
    await this.conversationService.updateConversation(conversationId, {
      summary: conversationSummarization,
      lastSummarizedAt: utcNow,
    });
  }
}
