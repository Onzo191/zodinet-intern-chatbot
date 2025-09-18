import { AutoMap } from '@automapper/classes';
import { Conversation } from '../../conversation/entities/conversation.entity';
import { DocumentDTO } from '../../document/dto/document.dto';
import { Document } from '../../document/entities/document.entity';
import { KnowledgeBaseChunk } from '../../knowledge-base-chunk/entities/knowledge-base-chunk.entity';
import { Organization } from '../../organization/entities/organization.entity';
import { User } from '../../user/entities/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { KnowledgeBaseStatus } from '../../../common/enums/knowledge-base-status.enum';
import { IBusinessHours } from '../../../common/interfaces/business-hours.interface';
import { IContactInfo } from '../../../common/interfaces/contact-info.interface';
import { Notification } from '../../notification/entities/notification.entity';
import { ProductCard } from '../../product-card/entities/product-card.entity';

@Entity({
  name: 'sites',
  synchronize: true,
})
export class Site {
  @PrimaryGeneratedColumn('uuid')
  @AutoMap()
  id: string;

  @Column({
    type: 'varchar',
    length: 150,
    name: 'name',
  })
  @AutoMap()
  name: string;

  @Column({
    type: 'varchar',
    length: 255,
    name: 'url',
  })
  @AutoMap()
  url: string;

  @Column({
    type: 'jsonb',
    name: 'business_hours',
    nullable: true,
  })
  @AutoMap()
  businessHours?: IBusinessHours | null;

  @Column({
    type: 'jsonb',
    name: 'contact_info',
    nullable: true,
  })
  @AutoMap()
  contactInfo?: IContactInfo | null;

  @Column({
    type: 'text',
    name: 'description',
    nullable: true,
  })
  @AutoMap()
  description?: string | null;

  @Column({
    type: 'text',
    name: 'chatbot_instructions',
    nullable: true,
  })
  @AutoMap()
  chatbotInstructions?: string | null;

  @Column({
    type: 'varchar',
    length: 100,
    default: 'Asia/Ho_Chi_Minh',
    name: 'timezone',
  })
  @AutoMap()
  timezone: string;

  @Column({ type: 'varchar', length: 255, name: 'logo', nullable: true })
  @AutoMap()
  logo?: string | null;

  @Column({ name: 'owner_id' })
  ownerId: string;

  @ManyToOne(() => User, (user) => user.sites, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'owner_id' })
  @AutoMap(() => User)
  owner: User;

  @OneToMany(() => Document, (document) => document.site, {
    onDelete: 'CASCADE',
    cascade: true,
  })
  @AutoMap(() => [DocumentDTO])
  documents?: Document[];

  @Column({
    type: 'varchar',
    enum: KnowledgeBaseStatus,
    default: KnowledgeBaseStatus.READY,
  })
  @AutoMap()
  knowledgeBaseStatus: KnowledgeBaseStatus;

  @Column({
    type: 'boolean',
    default: true,
  })
  @AutoMap()
  enable: boolean;

  @OneToMany(() => KnowledgeBaseChunk, (chunk) => chunk.site, {
    cascade: true,
  })
  chunks: KnowledgeBaseChunk[];

  @OneToMany(() => Notification, (n) => n.site, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  notifications: Notification[];

  @Column({ name: 'organization_id' })
  organizationId: string;

  @ManyToOne(() => Organization, (organization) => organization.sites, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'organization_id' })
  @AutoMap(() => Organization)
  organization: Organization;

  @OneToMany(() => Conversation, (conversation) => conversation.site, {
    cascade: true,
  })
  conversations: Conversation[];

  @OneToMany(() => ProductCard, (p) => p.site)
  productCards: ProductCard[];

  @Column({ nullable: true })
  chatbotCSSKey?: string;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  readonly createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  readonly updatedAt!: Date;
}
