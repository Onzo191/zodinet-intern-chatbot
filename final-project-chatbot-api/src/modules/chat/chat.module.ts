import { forwardRef, Module } from '@nestjs/common';
import { ChatService } from './services/chat.service';
import { ChatController } from './chat.controller';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ChatGateway } from './chat.gateway';
import { MessageModule } from '../message/message.module';
import { ConversationModule } from '../conversation/conversation.module';
import { LangchainService } from './services/langchain.service';
import { OpenAIService } from './services/openai.service';
import { NotificationModule } from '../notification/notification.module';
import { KnowledgeBaseChunkModule } from '../knowledge-base-chunk/knowledge-base-chunk.module';
import { UserModule } from '../user/user.module';
import { CacheService } from '../../common/cache/cache.service';
import { AuthModule } from '../auth/auth.module';
import { ProductCardModule } from '../product-card/product-card.module';
import { AwsModule } from '../../common/aws/aws.module';
import { SiteModule } from '../site/site.module';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    forwardRef(() => MessageModule),
    forwardRef(() => ConversationModule),
    NotificationModule,
    KnowledgeBaseChunkModule,
    UserModule,
    AuthModule,
    ProductCardModule,
    AwsModule,
    SiteModule,
  ],
  controllers: [ChatController],
  providers: [
    ChatService,
    ChatGateway,
    LangchainService,
    OpenAIService,
    CacheService,
  ],
  exports: [ChatService, ChatGateway],
})
export class ChatModule {}
