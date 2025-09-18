import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Conversation } from '../../conversation/entities/conversation.entity';
import { Document } from '../../document/entities/document.entity';
import { Organization } from '../../organization/entities/organization.entity';
import { Site } from '../../site/entities/site.entity';
import { NotificationType } from '../../../common/enums/notification-type.enum';
import { Message } from '../../../modules/message/entities/message.entity';
import { KnowledgeBaseChunk } from '../../../modules/knowledge-base-chunk/entities/knowledge-base-chunk.entity';
import { ProductCard } from '../../product-card/entities/product-card.entity';

@Entity({ name: 'notifications', synchronize: true })
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: NotificationType })
  type: NotificationType;

  @Column({ type: 'text' })
  content: string;

  @Column({ default: false, name: 'is_read' })
  isRead: boolean;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'recipient_id' })
  recipient: User;

  @Column({ name: 'recipient_id' })
  recipientId: string;

  @ManyToOne(() => Conversation, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'conversation_id' })
  conversation?: Conversation;

  @Column({ nullable: true })
  conversationId: string;

  @ManyToOne(() => Message, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'message_id' })
  message?: Message;

  @Column({ nullable: true, name: 'message_id' })
  messageId: string;

  @ManyToOne(() => Document, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'document_id' })
  document?: Document;

  @Column({ nullable: true, name: 'document_id' })
  documentId: string;

  @ManyToOne(() => KnowledgeBaseChunk, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'knowledge_base_chunk_id' })
  knowledgeBaseChunk?: KnowledgeBaseChunk;

  @Column({ nullable: true, name: 'knowledge_base_chunk_id' })
  knowledgeBaseChunkId: string;

  @ManyToOne(() => Organization, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization?: Organization;

  @Column({ nullable: true, name: 'organization_id' })
  organizationId: string;

  @ManyToOne(() => Site, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'site_id' })
  site?: Site;

  @Column({ nullable: true, name: 'site_id' })
  siteId: string;

  @ManyToOne(() => ProductCard, (p) => p.notifications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: ProductCard;

  @Column('uuid', { nullable: true, name: 'product_id' })
  productId: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
