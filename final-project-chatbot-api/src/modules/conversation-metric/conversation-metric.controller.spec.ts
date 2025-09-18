import { Test, TestingModule } from '@nestjs/testing';
import { ConversationMetricController } from './conversation-metric.controller';
import { ConversationMetricService } from './conversation-metric.service';

describe('ConversationMetricController', () => {
  let controller: ConversationMetricController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ConversationMetricController],
      providers: [ConversationMetricService],
    }).compile();

    controller = module.get<ConversationMetricController>(
      ConversationMetricController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
