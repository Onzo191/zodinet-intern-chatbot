import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';

import { QUEUE } from 'src/common/constants/mq.constants';
import { ChatModule } from '../chat/chat.module';
import { DocumentModule } from '../document/document.module';
import { KnowledgeBaseChunkModule } from '../knowledge-base-chunk/knowledge-base-chunk.module';
import { CrawlerController } from './crawler.controller';
import { CrawlerProcessor } from './crawler.processor';
import { CrawlerService } from './crawler.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: QUEUE.CRAWLER,
    }),
    ChatModule,
    DocumentModule,
    KnowledgeBaseChunkModule,
  ],
  controllers: [CrawlerController],
  providers: [CrawlerService, CrawlerProcessor],
})
export class CrawlerModule {}
