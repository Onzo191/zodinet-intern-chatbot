import { Notification } from '../../notification/entities/notification.entity';
import { ConversationHandoverStatus } from '../../../common/enums/conversation-handover-status.enum';
import { ConversationStatus } from '../../../common/enums/conversation-status.enum';
import { Message } from '../../message/entities/message.entity';
import { Site } from '../../site/entities/site.entity';
import { User } from '../../user/entities/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { IConversationFeedback } from '../../../common/interfaces/conversation-feedback.interface';
import { AutoMap } from '@automapper/classes';

@Entity({ name: 'conversations', synchronize: true })
export class Conversation {
  @PrimaryGeneratedColumn('uuid')
  @AutoMap()
  id: string;

  @Column({ name: 'visitor_name' })
  @AutoMap()
  visitorName: string;

  @Column({ name: 'visitor_email' })
  @AutoMap()
  visitorEmail: string;

  @Column({
    name: 'status',
    type: 'varchar',
    enum: ConversationStatus,
    default: ConversationStatus.ACTIVE,
  })
  @AutoMap()
  status: ConversationStatus;

  @Column({
    name: 'handover_status',
    type: 'varchar',
    enum: ConversationHandoverStatus,
    default: ConversationHandoverStatus.BOT,
  })
  @AutoMap()
  handoverStatus: ConversationHandoverStatus;

  @Column({ name: 'assigned_agent_id', nullable: true })
  @AutoMap()
  assignedAgentId?: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assigned_agent_id' })
  @AutoMap(() => User)
  assignedAgent?: User | null;

  @OneToMany(() => Notification, (n) => n.conversation, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  // @AutoMap()
  notifications: Notification[];

  @Column({ type: 'timestamptz', name: 'unassigned_at', nullable: true })
  @AutoMap()
  unassignedAt?: Date;

  @Column({ type: 'timestamptz', name: 'last_message_at', nullable: true })
  @AutoMap()
  lastMessageAt?: Date;

  @Column({ type: 'timestamptz', name: 'closed_at', nullable: true })
  @AutoMap()
  closedAt?: Date;

  @Column({ name: 'archived', default: false })
  @AutoMap()
  archived: boolean;

  @Column({ name: 'last_summarized_at', nullable: true })
  lastSummarizedAt?: Date;

  @Column({ type: 'timestamptz', name: 'archived_at', nullable: true })
  @AutoMap()
  archivedAt?: Date;

  @Column({ type: 'text', name: 'summary', nullable: true })
  @AutoMap()
  summary?: string;

  @Column({ type: 'json', name: 'feedback', nullable: true })
  @AutoMap()
  feedback?: IConversationFeedback;

  // @Column({
  //   type: 'varchar',
  //   length: 1000,
  //   name: 'initial_message',
  // })
  // initialMessage: string;

  @Column({ name: 'site_id' })
  @AutoMap()
  siteId: string;

  @ManyToOne(() => Site, (site) => site.conversations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'site_id' })
  @AutoMap(() => Site)
  site: Site;

  @OneToMany(() => Message, (message) => message.conversation)
  @AutoMap(() => [Message])
  messages: Message[];

  @Column('simple-array', { default: '', name: 'topic_tags' })
  topicTags: string[];

  @CreateDateColumn({ type: 'timestamptz', name: 'started_at' })
  @AutoMap()
  startedAt: Date;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  @AutoMap()
  readonly createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  @AutoMap()
  readonly updatedAt!: Date;
}
