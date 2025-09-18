import { Test, TestingModule } from '@nestjs/testing';
import { KnowledgeBaseChunkService } from './services/knowledge-base-chunk.service';

describe('KnowledgeBaseChunkService', () => {
  let service: KnowledgeBaseChunkService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [KnowledgeBaseChunkService],
    }).compile();

    service = module.get<KnowledgeBaseChunkService>(KnowledgeBaseChunkService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
