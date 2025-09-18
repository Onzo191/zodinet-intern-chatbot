import { Notification } from '../../notification/entities/notification.entity';
import { SenderType } from '../../../common/enums/sender-type.enum';
import { Conversation } from '../../conversation/entities/conversation.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

@Entity({ name: 'messages', synchronize: true })
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text', { name: 'content' })
  content: string;

  @Column({
    type: 'varchar',
    enum: SenderType,
    name: 'sender_type',
  })
  senderType: SenderType;

  @Column({ type: 'varchar', name: 'sender_id', nullable: true })
  senderId?: string | null;

  @Column({ type: 'json', name: 'metadata', nullable: true })
  metadata?: Record<string, unknown> | null;

  @Column({ name: 'conversation_id' })
  conversationId: string;

  @ManyToOne(() => Conversation, (conversation) => conversation.messages, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'conversation_id' })
  conversation: Conversation;

  @OneToMany(() => Notification, (n) => n.message, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  notifications: Notification[];

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  readonly createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  readonly updatedAt!: Date;
}
