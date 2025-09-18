import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UpdateMessageDTO } from './dto/update-message.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Message } from './entities/message.entity';
import { DeepPartial, MoreThan, Repository } from 'typeorm';
import { CreateMessageDTO } from './dto/create-message.dto';
import {
  paginate,
  Paginated,
  PaginateQuery,
  PaginationType,
} from 'nestjs-paginate';
import { encryptMessage } from 'src/common/utils/encrypt.util';
import { ConversationService } from '../conversation/services/conversation.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SOCKET_EVENTS } from '../../common/constants/socket-constants';
import { TokenUsageStatDTO } from './dto/token-usage-stat.dto';

type Period = 'daily' | 'weekly' | 'monthly';

@Injectable()
export class MessageService {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    @Inject(forwardRef(() => ConversationService))
    private readonly conversationService: ConversationService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async getTokenUsageStats(): Promise<TokenUsageStatDTO> {
    const result = await this.messageRepository
      .createQueryBuilder('m')
      .select("SUM((m.metadata->>'totalTokenUsage')::int)", 'total')
      .addSelect('COUNT(m.id)', 'count')
      .getRawOne<{ total: string; count: string }>();

    const totalTokenUsage = Number(result?.total) || 0;
    const messageCount = Number(result?.count) || 0;
    const avgTokenPerMessage =
      messageCount > 0 ? totalTokenUsage / messageCount : 0;

    return {
      totalTokenUsage,
      messageCount,
      avgTokenPerMessage,
    };
  }

  async getTokenUsageByConversation(conversationId: string) {
    const result = await this.messageRepository
      .createQueryBuilder('m')
      .select("SUM((m.metadata->>'totalTokenUsage')::int)", 'total')
      .addSelect('COUNT(m.id)', 'count')
      .where('m.conversationId = :conversationId', { conversationId })
      .getRawOne<{ total: string; count: string }>();

    return {
      totalTokenUsage: Number(result?.total) || 0,
      messageCount: Number(result?.count) || 0,
    };
  }

  async getTokenUsageByPeriod(period: Period, siteId?: string) {
    let dateTrunc: string;

    switch (period) {
      case 'daily':
        dateTrunc = "DATE_TRUNC('day', m.created_at AT TIME ZONE 'UTC')";
        break;
      case 'weekly':
        dateTrunc = "DATE_TRUNC('week', m.created_at AT TIME ZONE 'UTC')";
        break;
      case 'monthly':
        dateTrunc = "DATE_TRUNC('month', m.created_at AT TIME ZONE 'UTC')";
        break;
      default:
        throw new Error('Invalid period, must be daily, weekly, or monthly');
    }

    const query = this.messageRepository
      .createQueryBuilder('m')
      .select(`${dateTrunc}::timestamptz`, 'period')
      .addSelect(
        "SUM((m.metadata->>'totalTokenUsage')::int)",
        'totalTokenUsage',
      )
      .addSelect('COUNT(m.id)', 'messageCount')
      .leftJoin('m.conversation', 'c');

    if (siteId) {
      query.where('c.site_id = :siteId', { siteId });
    }

    query.groupBy('period').orderBy('period', 'ASC');

    const result = await query.getRawMany<{
      period: string;
      totalTokenUsage: string;
      messageCount: string;
    }>();

    return result.map((r) => ({
      period: r.period,
      totalTokenUsage: Number(r.totalTokenUsage) || 0,
      messageCount: Number(r.messageCount) || 0,
      avgTokenPerMessage:
        Number(r.messageCount) > 0
          ? Number(r.totalTokenUsage) / Number(r.messageCount)
          : 0,
    }));
  }

  public async create(dto: CreateMessageDTO) {
    // const encryptedContent = encryptMessage(dto.content);

    const messageData: DeepPartial<Message> = {
      content: dto.content,
      senderType: dto.senderType,
      senderId: dto.senderId ?? null,
      metadata: dto.metadata ?? null,
      conversation: { id: dto.conversationId },
    };

    const message = this.messageRepository.create(messageData);
    return this.messageRepository.save(message);
  }

  public async findByConversationId(conversationId: string) {
    // const conversationInfo =
    //   await this.conversationService.findById(conversationId);
    const messages = await this.messageRepository.find({
      where: { conversation: { id: conversationId } },
      order: { createdAt: 'ASC' },
    });
    if (messages.length === 0) {
      return [];
    }
    return messages;
  }

  public async getUnsummarizedMessages(conversationId: string) {
    const conversation =
      await this.conversationService.findById(conversationId);
    const conversationLastSummarizeTime = conversation.lastSummarizedAt;

    // If never summarized, return all messages for this conversation
    if (!conversationLastSummarizeTime) {
      return this.messageRepository.find({
        where: { conversation: { id: conversationId } },
        order: { createdAt: 'ASC' },
      });
    }

    // Return messages created after the last summarization time for this conversation
    return this.messageRepository.find({
      where: {
        conversation: { id: conversationId },
        createdAt: MoreThan(conversationLastSummarizeTime),
      },
      order: { createdAt: 'ASC' },
    });
  }

  public async getConversationMessageCursor(
    conversationId: string,
    query: PaginateQuery,
  ) {
    const result = await paginate<Message>(query, this.messageRepository, {
      sortableColumns: ['id', 'createdAt', 'updatedAt', 'senderType'],
      searchableColumns: ['content'],
      filterableColumns: {
        senderType: true,
        senderId: true,
        'conversation.id': true,
      },
      where: {
        conversationId: conversationId,
      },

      defaultSortBy: [['createdAt', 'DESC']],
      paginationType: PaginationType.CURSOR,
    });
    return result;
  }

  public async findLatestByConversationId(
    conversationId: string,
    limit: number,
  ): Promise<Message[]> {
    return this.messageRepository.find({
      where: { conversation: { id: conversationId } },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  public async findAll(query: PaginateQuery): Promise<Paginated<Message>> {
    const result = await paginate<Message>(query, this.messageRepository, {
      sortableColumns: ['id', 'createdAt', 'updatedAt', 'senderType'],
      searchableColumns: ['content'],
      filterableColumns: {
        senderType: true,
        senderId: true,
        'conversation.id': true,
      },
      defaultSortBy: [['createdAt', 'DESC']],
      // relations: ['conversation'],
    });

    return result;
  }

  public async findOne(id: string): Promise<Message> {
    const message = await this.messageRepository.findOne({
      where: { id },
      relations: ['conversation'],
    });
    if (!message) {
      throw new NotFoundException(`Message with ID ${id} not found`);
    }
    return message;
  }

  public async update(id: string, dto: UpdateMessageDTO) {
    const message = await this.findOne(id);

    // if (dto.conversationId) {
    //   const conversation = await this.conversationService.findOne(
    //     dto.conversationId,
    //   );
    //   if (!conversation) {
    //     throw new NotFoundException(
    //       `Conversation with ID ${dto.conversationId} not found`,
    //     );
    //   }
    //   message.conversation = conversation;
    // }

    if (dto.content) {
      dto.content = encryptMessage(dto.content);
    }

    Object.assign(message, dto);
    const updated = await this.messageRepository.save(message);
    return updated;
  }

  public async remove(id: string) {
    const message = await this.findOne(id);
    await this.messageRepository.remove(message);
    return id;
  }

  public async handleMessageBinaryFeedback(
    status: 'like' | 'dislike' | 'unlike' | 'undislike',
    messageId: string,
  ) {
    const message = await this.findOne(messageId);
    const currentReaction = (message.metadata?.reaction as {
      like: boolean;
      dislike: boolean;
    }) || { like: false, dislike: false };

    let newReaction = { ...currentReaction };

    switch (status) {
      case 'like':
        // If already liked, toggle off; if disliked, switch to like
        newReaction = currentReaction.like
          ? { like: false, dislike: false }
          : { like: true, dislike: false };
        break;
      case 'dislike':
        // If already disliked, toggle off; if liked, switch to dislike
        newReaction = currentReaction.dislike
          ? { like: false, dislike: false }
          : { like: false, dislike: true };
        break;
      case 'unlike':
      case 'undislike':
        newReaction = { like: false, dislike: false };
        break;
    }

    const rowAffected = await this.messageRepository.update(
      { id: messageId },
      {
        metadata: {
          ...message.metadata,
          reaction: newReaction,
        },
      },
    );
    if ((rowAffected?.affected ?? 0) > 0) {
      this.eventEmitter.emit(SOCKET_EVENTS.CHAT.MESSAGE_REACT, {
        status: status,
        messageId: messageId,
        conversationId: message.conversationId,
      });
    }
  }
}
