import { AutoMap } from '@automapper/classes';
import { ConversationHandoverStatus } from '../../../common/enums/conversation-handover-status.enum';
import { ConversationStatus } from '../../../common/enums/conversation-status.enum';
import { UserDTO } from '../../user/dto/user.dto';
import { SiteDTO } from '../../site/dto/site.dto';
import { Message } from '../../message/entities/message.entity';
import { IConversationFeedback } from '../../../common/interfaces/conversation-feedback.interface';

export class ConversationDTO {
  @AutoMap()
  id: string;

  @AutoMap()
  visitorName: string;

  @AutoMap()
  visitorEmail: string;

  @AutoMap()
  status: ConversationStatus;

  @AutoMap()
  handoverStatus: ConversationHandoverStatus;

  @AutoMap()
  assignedAgentId?: string;

  @AutoMap(() => UserDTO)
  assignedAgent?: UserDTO;

  // @AutoMap()
  //   notifications: Notification[];

  @AutoMap(() => [Message])
  messages: Message[];

  @AutoMap()
  unassignedAt?: Date;

  @AutoMap()
  lastMessageAt?: Date;

  @AutoMap()
  closedAt?: Date;

  @AutoMap()
  archived: boolean;

  @AutoMap()
  archivedAt?: Date;

  @AutoMap()
  summary?: string;

  // @Column({
  //   type: 'varchar',
  //   length: 1000,
  //   name: 'initial_message',
  // })
  // initialMessage: string;

  @AutoMap()
  siteId: string;

  @AutoMap(() => SiteDTO)
  site: SiteDTO;

  @AutoMap()
  feedback?: IConversationFeedback;

  // @AutoMap()
  //   messages: Message[];

  @AutoMap()
  startedAt: Date;

  @AutoMap()
  readonly createdAt!: Date;

  @AutoMap()
  readonly updatedAt!: Date;
}
