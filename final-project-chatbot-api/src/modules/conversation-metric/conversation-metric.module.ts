import { Module } from '@nestjs/common';
import { ConversationMetricService } from './conversation-metric.service';
import { ConversationMetricController } from './conversation-metric.controller';
import { SiteModule } from '../site/site.module';
import { ConversationModule } from '../conversation/conversation.module';
import { ConversationMetrics } from './entities/conversation-metric.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([ConversationMetrics]),
    SiteModule,
    ConversationModule,
  ],
  controllers: [ConversationMetricController],
  providers: [ConversationMetricService],
})
export class ConversationMetricModule {}
