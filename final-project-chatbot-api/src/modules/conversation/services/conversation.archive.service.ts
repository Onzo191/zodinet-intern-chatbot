import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import * as dotenv from 'dotenv';
import { Conversation } from '../entities/conversation.entity';
dotenv.config();

@Injectable()
export class ConversationArchiveService {
  private readonly logger = new Logger(ConversationArchiveService.name);

  constructor(
    @InjectRepository(Conversation)
    private readonly conversationRepo: Repository<Conversation>,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  public async archiveOldConversations() {
    const archiveAfterDays = parseInt(
      process.env.CONVERSATION_ARCHIVE_AFTER_DAYS || '30',
      10,
    );

    const threshold = new Date();
    threshold.setDate(threshold.getDate() - archiveAfterDays);

    const conversations = await this.conversationRepo.find({
      where: {
        archived: false,
        lastMessageAt: LessThan(threshold),
      },
    });

    for (const conv of conversations) {
      conv.archived = true;
      conv.archivedAt = new Date();
      await this.conversationRepo.save(conv);

      this.logger.log(`Archived conversation #${conv.id}`);
    }

    this.logger.log(`Archived ${conversations.length} conversations`);
  }
}
