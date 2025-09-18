import { MailerService } from '@nestjs-modules/mailer';
import { InjectQueue } from '@nestjs/bull';
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Queue } from 'bull';
import { paginate, Paginated, PaginateQuery } from 'nestjs-paginate';
import { AgentAvailabilityStatus } from 'src/common/enums/agent-availability-status.enum';
import { ConversationHandoverStatus } from 'src/common/enums/conversation-handover-status.enum';
import { ConversationStatus } from 'src/common/enums/conversation-status.enum';
import { SenderType } from 'src/common/enums/sender-type.enum';
import { UserRole } from 'src/common/enums/user-role.enum';
import { IJwtPayload } from 'src/common/interfaces/jwt-payload.interface';
import { decryptMessage } from 'src/common/utils/encrypt.util';
import { MessageService } from 'src/modules/message/message.service';
import { SiteService } from 'src/modules/site/site.service';
import { UserService } from 'src/modules/user/user.service';
import {
  Brackets,
  DataSource,
  FindOptionsWhere,
  ILike,
  Repository,
} from 'typeorm';
import {
  MQ_JOB_NAMES,
  MQ_QUEUE_NAMES,
} from '../../../common/constants/mq.constants';
import { IConversationFeedback } from '../../../common/interfaces/conversation-feedback.interface';
import { UserDTO } from '../../user/dto/user.dto';
import { User } from '../../user/entities/user.entity';
import { SendTranscriptDTO } from '../dto/send-transcript.dto';
import { UpdateConversationDTO } from '../dto/update-conversation.dto';
import { Conversation } from '../entities/conversation.entity';
import { ConversationDTO } from '../dto/conversation.dto';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { ConversationStatsDTO } from '../dto/conversation-stats.dto';
interface ConversationRow {
  id: string;
  assigned_agent_id: string | null;
  handover_status: string;
}

@Injectable()
export class ConversationService {
  constructor(
    @InjectRepository(Conversation)
    private readonly conversationRepository: Repository<Conversation>,
    @Inject(forwardRef(() => MessageService))
    private readonly messageService: MessageService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => SiteService))
    private readonly siteService: SiteService,
    private readonly jwtService: JwtService,
    private readonly dataSource: DataSource,
    private readonly eventEmitter: EventEmitter2,
    private readonly mailerService: MailerService,
    @InjectQueue(MQ_QUEUE_NAMES.CONVERSATION_TRANSCRIPT)
    private readonly transcriptQueue: Queue,
    @InjectMapper() private readonly mapper: Mapper,
  ) {}

  // public async findAll(query: PaginateQuery): Promise<Paginated<Conversation>> {
  //   return paginate<Conversation>(query, this.conversationRepository, {
  //     sortableColumns: [
  //       'id',
  //       'visitorName',
  //       'visitorEmail',
  //       'status',
  //       'handoverStatus',
  //       'lastMessageAt',
  //       'closedAt',
  //       'archived',
  //       'archivedAt',
  //       'startedAt',
  //       'createdAt',
  //       'updatedAt',
  //     ],
  //     searchableColumns: [
  //       'visitorName',
  //       'visitorEmail',
  //       'summary',
  //       'topicTags',
  //     ],
  //     filterableColumns: {
  //       id: true,
  //       visitorName: true,
  //       visitorEmail: true,
  //       status: true,
  //       handoverStatus: true,
  //       archived: true,
  //       'site.name': true,
  //       'assignedAgent.name': true,
  //       'assignedAgent.email': true,
  //     },
  //     defaultSortBy: [['createdAt', 'DESC']],
  //     relations: ['site', 'assignedAgent', 'messages'],
  //   });
  // }

  public async findAll(
    query: PaginateQuery,
    userToken: IJwtPayload,
    // siteId?: string,
  ): Promise<Paginated<ConversationDTO>> {
    const user: UserDTO = await this.userService.findOne(userToken.id);

    const qb = this.conversationRepository
      .createQueryBuilder('conversation')
      .leftJoinAndSelect('conversation.site', 'site')
      .leftJoinAndSelect('site.organization', 'organization')
      .leftJoinAndSelect('conversation.assignedAgent', 'assignedAgent')
      .leftJoinAndSelect('conversation.messages', 'messages');

    // --- FILTER THEO ROLE ---
    if (user.role === UserRole.ADMIN) {
      if (!user.organization?.id) {
        throw new Error('ADMIN must have organizationId');
      }
      qb.andWhere('organization.id = :orgId', {
        orgId: user.organizationId,
      });
    }

    if (user.role === UserRole.AGENT) {
      if (!user.organization?.id) {
        throw new Error('AGENT must have organizationId');
      }
      qb.andWhere('organization.id = :orgId', {
        orgId: user.organizationId,
      });

      qb.andWhere(
        new Brackets((qb2) => {
          qb2
            .where(
              'conversation.assignedAgent IS NULL AND conversation.handoverStatus = :unassigned',
              { unassigned: 'UNASSIGNED' },
            )
            .orWhere('conversation.assignedAgent.id = :agentId', {
              agentId: user.id,
            });
        }),
      );
    }

    // --- OPTIONAL FILTER THEO SITE ---
    // if (siteId) {
    //   qb.andWhere('conversation.siteId = :siteId', { siteId });
    // }

    const result = await paginate<Conversation>(query, qb, {
      sortableColumns: [
        'id',
        'visitorName',
        'visitorEmail',
        'status',
        'handoverStatus',
        'lastMessageAt',
        'closedAt',
        'archived',
        'archivedAt',
        'startedAt',
        'createdAt',
        'updatedAt',
      ],
      searchableColumns: [
        'visitorName',
        'visitorEmail',
        'summary',
        'topicTags',
      ],
      filterableColumns: {
        id: true,
        visitorName: true,
        visitorEmail: true,
        status: true,
        handoverStatus: true,
        archived: true,
        'site.name': true,
        'assignedAgent.name': true,
        'assignedAgent.email': true,
      },
      defaultSortBy: [['startedAt', 'DESC']],
      relations: ['site', 'assignedAgent', 'messages'],
      defaultLimit: 10000,
    });

    return {
      ...result,
      data: await Promise.all(
        result.data.map(async (conversation): Promise<ConversationDTO> => {
          const dto = this.mapper.map(
            conversation,
            Conversation,
            ConversationDTO,
          );

          // if (conversation.assignedAgent?.avatar) {
          //   dto.assignedAgent.avatar = await this.awsS3Service.getPresignedUrl(
          //     conversation.assignedAgent.avatar,
          //   );
          // }

          return dto;
        }),
      ),
    } as Paginated<ConversationDTO>;
  }

  // public async findAll(
  //   query: PaginateQuery,
  //   userToken: IJwtPayload,
  // ): Promise<Paginated<Conversation>> {
  //   const user: UserDTO = await this.userService.findOne(userToken.id);

  //   const queryBuilder = this.conversationRepository
  //     .createQueryBuilder('conversation')
  //     .leftJoinAndSelect('conversation.site', 'site')
  //     .leftJoinAndSelect('site.organization', 'organization')
  //     .leftJoinAndSelect('conversation.assignedAgent', 'assignedAgent')
  //     .leftJoinAndSelect('conversation.messages', 'messages');

  //   if (user.role === UserRole.AGENT || user.role === UserRole.ADMIN) {
  //     if (!user.organization?.id) {
  //       throw new Error('AGENT/ADMIN user must have organizationId');
  //     }
  //     queryBuilder.andWhere('organization.id = :orgId', {
  //       orgId: user.organizationId,
  //     });
  //   }

  //   // else if (user.role === UserRole.ADMIN) {
  //   //   const siteIds = user.sites?.map((s) => s.id) || [];
  //   //   if (siteIds.length > 0) {
  //   //     queryBuilder.andWhere('conversation.siteId IN (:...siteIds)', {
  //   //       siteIds,
  //   //     });
  //   //   } else {
  //   //     queryBuilder.andWhere('1=0');
  //   //   }
  //   // }
  //   return paginate<Conversation>(query, queryBuilder, {
  //     sortableColumns: [
  //       'id',
  //       'visitorName',
  //       'visitorEmail',
  //       'status',
  //       'handoverStatus',
  //       'lastMessageAt',
  //       'closedAt',
  //       'archived',
  //       'archivedAt',
  //       'startedAt',
  //       'createdAt',
  //       'updatedAt',
  //     ],
  //     searchableColumns: [
  //       'visitorName',
  //       'visitorEmail',
  //       'summary',
  //       'topicTags',
  //     ],
  //     filterableColumns: {
  //       id: true,
  //       visitorName: true,
  //       visitorEmail: true,
  //       status: true,
  //       handoverStatus: true,
  //       archived: true,
  //       'site.name': true,
  //       'assignedAgent.name': true,
  //       'assignedAgent.email': true,
  //     },
  //     defaultSortBy: [['createdAt', 'DESC']],
  //     relations: ['site', 'assignedAgent', 'messages'],
  //     defaultLimit: 10000,
  //   });
  // }

  public async searchConversations(query: string): Promise<Conversation[]> {
    return this.conversationRepository.find({
      where: [
        { visitorEmail: ILike(`%${query}%`) },
        { visitorName: ILike(`%${query}%`) },
      ],
      order: { closedAt: 'DESC' },
      take: 50,
    });
  }

  public async createConversation(body: {
    visitorName: string;
    visitorEmail: string;
    siteId: string;
    // initialMessage: string;
  }) {
    const site = await this.siteService.findOne(body.siteId);

    if (!site) {
      throw new NotFoundException('Site not found');
    }

    const conversation = await this.conversationRepository.save({
      visitorName: body.visitorName,
      visitorEmail: body.visitorEmail,
      status: ConversationStatus.ACTIVE,
      handoverStatus: ConversationHandoverStatus.BOT,
      site,
      // initialMessage: body.initialMessage,
      lastMessageAt: new Date(),
    });

    // if (body.initialMessage) {
    //   const encryptedContent = encryptMessage(body.initialMessage);
    //   await this.messageService.create({
    //     conversationId: conversation.id,
    //     content: encryptedContent,
    //     senderType: SenderType.VISITOR,
    //     senderId: null,
    //     metadata: { senderEmail: body.visitorEmail },
    //   });
    // }

    // const token = this.jwtService.sign({
    //   conversationId: conversation.id,
    //   visitorEmail: body.visitorEmail,
    //   siteId: body.siteId,
    // });

    return {
      conversationId: conversation.id,
      // token,
      status: conversation.handoverStatus,
    };
  }

  public async findAllConversations(siteId: string, currentUser: IJwtPayload) {
    const qb = this.conversationRepository
      .createQueryBuilder('c')
      .select([
        'c.id AS id',
        'c.visitor_name AS "visitor_name"',
        'c.visitor_email AS "visitor_email"',
        'c.status AS "status"',
        'c.handover_status AS "handover_status"',
        'c.started_at AS "started_at"',
        'c.assigned_agent_id AS "assigned_agent_id"',
        'c.site_id AS "site_id"',
      ])
      .where('c.site_id = :siteId', { siteId });

    if (currentUser.role === UserRole.AGENT) {
      qb.andWhere(
        new Brackets((qb2) => {
          qb2
            .where(
              'c.assigned_agent_id IS NULL AND c.handover_status = :unassigned',
              {
                unassigned: 'UNASSIGNED',
              },
            )
            .orWhere('c.assigned_agent_id = :agentId', {
              agentId: currentUser.id,
            });
        }),
      );
    }

    qb.orderBy('c.started_at', 'DESC');

    const raw = await qb.getRawMany();
    return raw as Conversation[];
  }

  private safeDecryptMessage(encryptedText?: string): string {
    try {
      return decryptMessage(encryptedText ?? '');
    } catch {
      return '[Decryption failed]';
    }
  }

  private convertToCSV(
    messages: { timestamp: string; sender: string; content: string }[],
  ): string {
    const headers = ['timestamp', 'sender', 'content'];
    const csvRows = [
      headers.join(','),
      ...messages.map((m) =>
        [m.timestamp, m.sender, JSON.stringify(m.content)].join(','),
      ),
    ];
    return csvRows.join('\n');
  }

  public async exportConversation(
    conversationId: string,
    format: 'json' | 'csv' = 'json',
  ): Promise<{ fileName: string; contentType: string; fileContent: string }> {
    const conversation = await this.conversationRepository.findOne({
      where: { id: conversationId },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const messages =
      await this.messageService.findByConversationId(conversationId);

    const formattedMessages = messages.map((msg) => ({
      timestamp: msg.createdAt.toISOString(),
      sender: msg.senderType,
      // content: this.safeDecryptMessage(msg.content),
      content: msg.content,
      metadata: msg.metadata,
    }));

    if (format === 'csv') {
      const csv = this.convertToCSV(formattedMessages);
      return {
        fileName: `conversation-${conversationId}.csv`,
        contentType: 'text/csv; charset=utf-8',
        fileContent: '\uFEFF' + csv,
      };
    }

    return {
      fileName: `conversation-${conversationId}.json`,
      contentType: 'application/json',
      fileContent: JSON.stringify(
        { id: conversationId, messages: formattedMessages },
        null,
        2,
      ),
    };
  }

  public async updateTopicTags(convoId: string, topicTags: string[]) {
    const convo = await this.conversationRepository.findOneBy({ id: convoId });
    if (!convo) throw new NotFoundException('Conversation not found');

    convo.topicTags = topicTags;
    await this.conversationRepository.save(convo);

    if (!convo.assignedAgent) {
      await this.assignBestAgent(convoId);
    }

    return { success: true, topicTags };
  }

  public async assignBestAgent(convoId: string): Promise<void> {
    const convo = await this.conversationRepository.findOne({
      where: { id: convoId },
      relations: ['site', 'site.organization'],
    });
    if (!convo) {
      throw new NotFoundException('Conversation not found');
    }

    const topicTags = convo.topicTags;

    const availableAgents =
      await this.userService.findAvailableAgentsBySkillTags(topicTags);

    if (!availableAgents.length) return;

    const agentLoads = await Promise.all(
      availableAgents.map(async (agent) => {
        const count = await this.conversationRepository.countBy({
          assignedAgent: { id: agent.id },
          status: ConversationStatus.ACTIVE,
        });
        return { agent, count };
      }),
    );

    agentLoads.sort((a, b) => a.count - b.count);

    convo.assignedAgent = agentLoads[0].agent;
    convo.handoverStatus = ConversationHandoverStatus.AGENT;
    await this.conversationRepository.save(convo);
  }

  public async closeConversationAndSummarize(id: string, type?: SenderType) {
    const messages = await this.messageService.findLatestByConversationId(
      id,
      3,
    );

    const summary = messages
      .slice()
      .reverse()
      .map((msg) => {
        // const content = decryptMessage(msg.content);
        // const content = this.safeDecryptMessage(msg.content);
        const content = msg.content;
        return `[${msg.senderType}] ${content}`;
      })
      .join('\n');

    const conversation = await this.conversationRepository.findOne({
      where: { id },
      relations: ['assignedAgent', 'site', 'site.organization'],
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    if (type === SenderType.VISITOR) {
      await this.conversationRepository.update(id, {
        status: ConversationStatus.CLOSEDBYVISITOR,
        summary,
        closedAt: new Date(),
      });
    } else {
      await this.conversationRepository.update(id, {
        status: ConversationStatus.CLOSEDBYAGENT,
        summary,
        closedAt: new Date(),
      });
    }

    // // Emit conversation closed event
    // this.eventEmitter.emit(
    //   'conversation.closed',
    //   new ConversationClosedEvent(
    //     conversation.id,
    //     conversation.visitorName,
    //     summary,
    //     conversation.site.id,
    //     conversation.site.organization?.id || '',
    //   ),
    // );

    if (conversation.assignedAgent) {
      const agent = conversation.assignedAgent;

      const activeCount = await this.conversationRepository.count({
        where: {
          assignedAgent: { id: agent.id },
          status: ConversationStatus.ACTIVE,
        },
      });

      let newStatus: AgentAvailabilityStatus = AgentAvailabilityStatus.OFFLINE;
      if (activeCount >= 3) newStatus = AgentAvailabilityStatus.BUSY;
      else if (activeCount > 0) newStatus = AgentAvailabilityStatus.ONLINE;

      await this.userService.updateAvailabilityStatus(agent.id, newStatus);

      // this.eventEmitter.emit('agent.status.updated', {
      //   agentId: agent.id,
      //   email: agent.email,
      //   siteId: conversation.site.id,
      //   status: newStatus,
      // });
    }

    return { message: 'Conversation closed and summary saved.' };
  }

  public async assignAgentWithLock(conversationId: string, agent: IJwtPayload) {
    // const delay = (ms: number) =>
    //   new Promise((resolve) => setTimeout(resolve, ms));

    // await delay(2000);

    return await this.dataSource.transaction(async (manager) => {
      const rawResult: ConversationRow[] = await manager.query(
        `SELECT id, assigned_agent_id, "handover_status" FROM conversations WHERE id = $1 FOR UPDATE`,
        [conversationId],
      );

      const row = rawResult[0];

      if (!row) {
        throw new NotFoundException('Conversation not found');
      }

      if (
        row.assigned_agent_id !== null ||
        (row.handover_status !== 'UNASSIGNED' && row.handover_status !== 'BOT')
      ) {
        throw new Error('Conversation already assigned');
      }

      await manager.query(
        `UPDATE conversations SET assigned_agent_id = $1, "handover_status" = $2 WHERE id = $3`,
        [agent.id, 'AGENT', conversationId],
      );

      const updated = await manager.findOne(Conversation, {
        where: { id: conversationId },
        relations: ['assignedAgent', 'site'],
      });

      return updated;
    });
  }

  public async getDailySiteAnalytics(
    siteId: string,
    days: number,
    timezone = 'Asia/Ho_Chi_Minh',
  ) {
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - (days - 1));

    return this.conversationRepository
      .createQueryBuilder('c')
      .select(`DATE_TRUNC('day', c.started_at AT TIME ZONE :tz)`, 'date')
      .addSelect('COUNT(*)::int', 'conversationCount')
      .addSelect(
        `AVG(EXTRACT(EPOCH FROM (c.closed_at - c.started_at)))`,
        'avgDuration',
      )
      .addSelect(
        `SUM(CASE WHEN c.handover_status IN ('AGENT', 'UNASSIGNED') THEN 1 ELSE 0 END)::int`,
        'handoffCount',
      )
      .addSelect(
        `ARRAY_AGG(c.feedback) FILTER (WHERE c.feedback IS NOT NULL)`,
        'feedbacks',
      )
      .where('c.site_id = :siteId', { siteId })
      .andWhere('c.started_at >= :start', { start: startDate.toISOString() })
      .setParameter('tz', timezone)
      .groupBy(`DATE_TRUNC('day', c.started_at AT TIME ZONE :tz)`)
      .orderBy('date', 'DESC')
      .getRawMany();
  }

  public async findOne(id: string): Promise<Conversation> {
    const conversation = await this.conversationRepository.findOne({
      where: { id },
      relations: ['messages', 'assignedAgent', 'site'],
    });

    if (!conversation) {
      throw new NotFoundException(`Conversation with ID ${id} not found`);
    }

    return conversation;
  }

  async getConversationHandoverStatus(conversationId: string) {
    const result = await this.conversationRepository.findOne({
      where: {
        id: conversationId,
      },
      select: ['handoverStatus'],
    });
    if (!result) {
      throw new BadRequestException('Invalid conversation ID');
    }
    return result.handoverStatus;
  }

  async getConversationStatus(conversationId: string) {
    const result = await this.conversationRepository.findOne({
      where: {
        id: conversationId,
      },
      select: ['status'],
    });
    if (!result) {
      throw new BadRequestException('Invalid conversation ID');
    }
    return result.status;
  }

  async getConversationInfoById(conversationId: string) {
    const conversation = await this.conversationRepository.findOne({
      where: {
        id: conversationId,
      },
    });
    if (!conversation) throw new BadRequestException('Invalid conversation ID');
    return conversation;
  }

  async updateConversationHandoverStatus(
    conversationId: string,
    status: ConversationHandoverStatus,
  ) {
    const result = await this.conversationRepository.update(
      { id: conversationId },
      { handoverStatus: status },
    );
    if (result.affected === 0) {
      throw new NotFoundException('Conversation not found');
    }
    return { success: true, handoverStatus: status };
  }

  async findAgentByEmail(email: string): Promise<User> {
    const agent = await this.userService.findByEmail(email);
    if (!agent) {
      throw new NotFoundException('Agent not found');
    }
    return agent;
  }

  // =========  start:assign agent  ========= //
  // this one for admin assign agent to conversation
  async assignConversation(conversationId: string, agentId: string) {
    const conversation = await this.conversationRepository.findOne({
      where: { id: conversationId },
      relations: ['assignedAgent', 'site'],
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const agent = await this.userService.findOne(agentId);

    conversation.assignedAgentId = agent.id;
    conversation.handoverStatus = ConversationHandoverStatus.AGENT;

    return this.conversationRepository.save(conversation);
  }

  // this one for agent self-assign conversation to themselves
  async takeConversation(conversationId: string, agentId: string) {
    const conversation = await this.conversationRepository.findOne({
      where: { id: conversationId },
      relations: ['site'],
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    if (conversation.assignedAgentId) {
      throw new BadRequestException('Conversation already assigned');
    }

    const agent = await this.userService.findOne(agentId);

    conversation.assignedAgentId = agent.id;
    conversation.handoverStatus = ConversationHandoverStatus.AGENT;

    return this.conversationRepository.save(conversation);
  }
  // =========  end:assign agent  ========= //

  async findById(id: string, options?: any) {
    const conversation = await this.conversationRepository.findOne({
      where: { id },
      ...options,
    });
    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }
    return conversation;
  }

  async receiveTranscriptSendingInformation(dto: SendTranscriptDTO) {
    await this.transcriptQueue.add(MQ_JOB_NAMES.SEND_TRANSCRIPT, {
      email: dto.email,
      conversationId: dto.conversationId,
    });
  }

  async sendConversationTranscriptViaEmail(
    conversationId: string,
    email: string,
  ) {
    const conversation = await this.conversationRepository.findOne({
      where: { id: conversationId },
      relations: ['messages'],
    });

    if (!conversation) {
      throw new BadRequestException('Invalid conversation ID');
    }

    // Build HTML transcript
    const htmlTranscript = `
    <h2>Conversation Transcript</h2>
    <p><strong>ID:</strong> ${conversation.id}</p>
    <p><strong>Visitor Name:</strong> ${conversation.visitorName}</p>
    <p><strong>Visitor Email:</strong> ${conversation.visitorEmail}</p>
    <p><strong>Status:</strong> ${conversation.status}</p>
    <p><strong>Started At:</strong> ${conversation.startedAt}</p>
    <hr>
    <h3>Messages</h3>
    <ul>
      ${conversation.messages
        .map(
          (msg) => `
          <li>
            <strong>${msg.senderType}</strong> [${msg.createdAt}]:<br>
            ${msg.content}
          </li>
        `,
        )
        .join('')}
    </ul>
  `;

    try {
      const result = await this.mailerService.sendMail({
        to: email,
        subject: `Conversation ID: ${conversationId}`,
        html: htmlTranscript,
      });
    } catch (error) {
      throw error;
    }
  }

  public async updateConversation(
    conversationId: string,
    updateData: UpdateConversationDTO,
  ): Promise<Conversation> {
    // Check if conversation exists
    const existingConversation = await this.conversationRepository.findOne({
      where: { id: conversationId },
      relations: ['assignedAgent', 'site'],
    });

    if (!existingConversation) {
      throw new NotFoundException(
        `Conversation with ID ${conversationId} not found`,
      );
    }

    // Prepare the update payload
    const updatePayload: any = {
      ...updateData,
      updatedAt: new Date(),
    };

    // Handle assignedAgent relation update
    if (updateData.assignedAgentId !== undefined) {
      if (updateData.assignedAgentId) {
        // Verify the agent exists
        const agent = await this.userService.findOne(
          updateData.assignedAgentId,
        );
        if (!agent) {
          throw new NotFoundException('Assigned agent not found');
        }
        updatePayload.assignedAgent = { id: updateData.assignedAgentId };
      } else {
        updatePayload.assignedAgent = null;
      }
      delete updatePayload.assignedAgentId;
    }

    // Handle site relation update
    if (updateData.siteId !== undefined) {
      if (updateData.siteId) {
        // Verify the site exists
        const site = await this.siteService.findOne(updateData.siteId);
        if (!site) {
          throw new NotFoundException('Site not found');
        }
        updatePayload.site = { id: updateData.siteId };
      } else {
        updatePayload.site = null;
      }
      delete updatePayload.siteId;
    }

    // Update the conversation
    const result = await this.conversationRepository.update(
      { id: conversationId },
      updatePayload,
    );

    if (result.affected === 0) {
      throw new BadRequestException('Failed to update conversation');
    }

    // Return the updated conversation with relations
    const updatedConversation = await this.conversationRepository.findOne({
      where: { id: conversationId },
      relations: ['assignedAgent', 'site', 'messages'],
    });

    return updatedConversation!;
  }

  // Service
  async updateFeedback(
    id: string,
    feedback: IConversationFeedback,
  ): Promise<Conversation> {
    const conversation = await this.conversationRepository.findOne({
      where: { id },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    conversation.feedback = feedback;
    return this.conversationRepository.save(conversation);
  }

  async exist(
    where: FindOptionsWhere<Conversation> | FindOptionsWhere<Conversation>[],
  ): Promise<boolean> {
    return this.conversationRepository.exist({ where });
  }

  async getConversationsStats(
    user: IJwtPayload,
  ): Promise<ConversationStatsDTO> {
    const currentUser = await this.userService.findOne(user.id);

    if (!currentUser) {
      throw new NotFoundException('User not found');
    }

    if (!currentUser.organizationId) {
      throw new BadRequestException('User is not assigned to any organization');
    }

    const conversations = await this.findByOrganizationId(
      currentUser.organizationId,
    );
    const totalConversations = conversations.length;
    const unassigned = conversations.filter(
      (conv) =>
        conv.handoverStatus === ConversationHandoverStatus.UNASSIGNED &&
        conv.status === ConversationStatus.ACTIVE,
    ).length;
    const active = conversations.filter(
      (conv) => conv.status === ConversationStatus.ACTIVE,
    ).length;
    const closed = conversations.filter(
      (conv) =>
        conv.status === ConversationStatus.CLOSEDBYAGENT ||
        conv.status === ConversationStatus.CLOSEDBYVISITOR,
    ).length;
    const botHandled = conversations.filter(
      (conv) => conv.handoverStatus === ConversationHandoverStatus.BOT,
    ).length;
    const agentAssigned = conversations.filter(
      (conv) => conv.handoverStatus === ConversationHandoverStatus.AGENT,
    ).length;

    return {
      totalConversations,
      unassigned,
      active,
      closed,
      botHandled,
      agentAssigned,
    };
  }

  private async findByOrganizationId(
    organizationId: string,
  ): Promise<Conversation[]> {
    try {
      return await this.conversationRepository
        .createQueryBuilder('conversation')
        .leftJoinAndSelect('conversation.site', 'site')
        .leftJoinAndSelect('site.organization', 'organization')
        .where('organization.id = :organizationId', { organizationId })
        .getMany();
    } catch (error) {
      console.error('Failed to find conversations by organization:', error);
      return [];
    }
  }
}
