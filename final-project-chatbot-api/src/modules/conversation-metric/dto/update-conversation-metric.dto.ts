import { PartialType } from '@nestjs/swagger';
import { CreateConversationMetricDTO } from './create-conversation-metric.dto';

export class UpdateConversationMetricDTO extends PartialType(
  CreateConversationMetricDTO,
) {}
