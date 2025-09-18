import { Test, TestingModule } from '@nestjs/testing';
import { ConversationMetricService } from './conversation-metric.service';

describe('ConversationMetricService', () => {
  let service: ConversationMetricService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ConversationMetricService],
    }).compile();

    service = module.get<ConversationMetricService>(ConversationMetricService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
