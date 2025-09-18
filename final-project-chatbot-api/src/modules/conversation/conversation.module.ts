import { forwardRef, Module } from '@nestjs/common';

import { ConversationController } from './conversation.controller';
import { Conversation } from './entities/conversation.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SiteModule } from '../site/site.module';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';

import { MessageModule } from '../message/message.module';
import { ConversationArchiveService } from './services/conversation.archive.service';
import { ConversationService } from './services/conversation.service';
import { ChatModule } from '../chat/chat.module';
import { BullModule } from '@nestjs/bull';
import { MQ_QUEUE_NAMES } from '../../common/constants/mq.constants';
import { ConversationProcessingWorker } from './conversation.processor';
import { ConversationProfile } from '../../common/mappers/conversation.profile';
import { MapperModule } from '../../common/mappers/mapper.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Conversation]),
    BullModule.registerQueue({ name: MQ_QUEUE_NAMES.CONVERSATION_TRANSCRIPT }),
    forwardRef(() => MessageModule),
    forwardRef(() => ChatModule),
    SiteModule,
    AuthModule,
    UserModule,
    MapperModule,
  ],
  controllers: [ConversationController],
  providers: [
    ConversationService,
    ConversationArchiveService,
    ConversationProfile,
    ConversationProcessingWorker,
  ],
  exports: [ConversationService, ConversationArchiveService],
})
export class ConversationModule {}
