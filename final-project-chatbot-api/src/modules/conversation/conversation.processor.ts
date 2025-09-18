import { InjectQueue, Process, Processor } from '@nestjs/bull';

import {
  MQ_JOB_NAMES,
  MQ_QUEUE_NAMES,
} from '../../common/constants/mq.constants';
import { Injectable } from '@nestjs/common';
import { ConversationService } from './services/conversation.service';
import { Job } from 'bull';

@Processor(MQ_QUEUE_NAMES.CONVERSATION_TRANSCRIPT)
@Injectable()
export class ConversationProcessingWorker {
  constructor(private readonly conversationService: ConversationService) {}

  @Process(MQ_JOB_NAMES.SEND_TRANSCRIPT)
  public async transcode(job: Job<{ email: string; conversationId: string }>) {
    await this.conversationService.sendConversationTranscriptViaEmail(
      job.data.conversationId,
      job.data.email,
    );
    await job.progress(100);
    return {};
  }
}
