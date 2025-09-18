import { forwardRef, Module } from '@nestjs/common';
import { KnowledgeBaseChunkService } from './services/knowledge-base-chunk.service';
import { KnowledgeBaseChunkController } from './knowledge-base-chunk.controller';
import { KnowledgeBaseChunk } from './entities/knowledge-base-chunk.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SiteModule } from '../site/site.module';
import { DocumentModule } from '../document/document.module';
import { VectorStoreService } from './services/vector-store.service';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([KnowledgeBaseChunk]),
    SiteModule,
    forwardRef(() => DocumentModule),
    UserModule,
  ],
  controllers: [KnowledgeBaseChunkController],
  providers: [KnowledgeBaseChunkService, VectorStoreService],
  exports: [KnowledgeBaseChunkService, VectorStoreService],
})
export class KnowledgeBaseChunkModule {}
