import { Test, TestingModule } from '@nestjs/testing';
import { KnowledgeBaseChunkController } from './knowledge-base-chunk.controller';
import { KnowledgeBaseChunkService } from './services/knowledge-base-chunk.service';

describe('KnowledgeBaseChunkController', () => {
  let controller: KnowledgeBaseChunkController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [KnowledgeBaseChunkController],
      providers: [KnowledgeBaseChunkService],
    }).compile();

    controller = module.get<KnowledgeBaseChunkController>(
      KnowledgeBaseChunkController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
