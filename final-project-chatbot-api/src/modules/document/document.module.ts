import { forwardRef, Module } from '@nestjs/common';
import { DocumentService } from './document.service';
import { DocumentController } from './document.controller';
import { Document } from './entities/document.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MapperModule } from 'src/common/mappers/mapper.module';
import { SiteModule } from '../site/site.module';
import { DocumentProfile } from 'src/common/mappers/document.profile';
import { BullModule } from '@nestjs/bull';
import { AwsModule } from 'src/common/aws/aws.module';
import { DocumentProcessingWorker } from './document.processor';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ChatModule } from '../chat/chat.module';
import { KnowledgeBaseChunkModule } from '../knowledge-base-chunk/knowledge-base-chunk.module';
import { OpenAIService } from '../chat/services/openai.service';
import { AwsS3Service } from 'src/common/aws/aws.service';
import { UserModule } from '../user/user.module';
import { MQ_QUEUE_NAMES } from '../../common/constants/mq.constants';

@Module({
  imports: [
    TypeOrmModule.forFeature([Document]),
    BullModule.registerQueue({ name: MQ_QUEUE_NAMES.DOCUMENT }),
    MapperModule,
    SiteModule,
    AwsModule,
    forwardRef(() => ChatModule),
    forwardRef(() => KnowledgeBaseChunkModule),
    EventEmitterModule.forRoot(),
    UserModule,
  ],

  controllers: [DocumentController],
  providers: [
    DocumentService,
    DocumentProfile,
    DocumentProcessingWorker,
    OpenAIService,
    AwsS3Service,
  ],
  exports: [DocumentService],
})
export class DocumentModule {}
