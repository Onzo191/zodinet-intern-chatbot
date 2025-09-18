import { Controller, Get, Post } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { ConversationArchiveService } from '../conversation/services/conversation.archive.service';
import { ConversationService } from '../conversation/services/conversation.service';

@Controller('debug')
export class DebugController {
  constructor(
    private readonly conversationService: ConversationService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly archiveService: ConversationArchiveService,
  ) {}

  @Get('simulate-conflict')
  async simulateAgentAssignmentConflict() {
    const mockAgents = await this.userRepository.findBy([
      { email: 'danglinh1@gmail.com' },
      { email: 'danglinh2@gmail.com' },
    ]);

    if (mockAgents.length < 2) {
      throw new Error('Không tìm thấy đủ 2 agent trong database!');
    }

    const conversationId = '43588e29-8d34-477a-968e-a203f543a32c';

    const [resultA, resultB] = await Promise.allSettled([
      this.conversationService.assignAgentWithLock(
        conversationId,
        mockAgents[0],
      ),
      this.conversationService.assignAgentWithLock(
        conversationId,
        mockAgents[1],
      ),
    ]);

    return [resultA, resultB].map((res, i) => ({
      agent: mockAgents[i].email,
      status: res.status,
      result:
        res.status === 'fulfilled'
          ? 'Assigned '
          : `Failed : ${
              res.reason &&
              typeof res.reason === 'object' &&
              'message' in res.reason
                ? (res.reason as { message: string }).message
                : res.reason
            }`,
    }));
  }

  @Post('archive-test')
  async triggerArchive() {
    await this.archiveService.archiveOldConversations();
    return { ok: true };
  }
}
