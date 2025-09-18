import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  JoinTable,
} from 'typeorm';

import { Organization } from '../../organization/entities/organization.entity';
import { Site } from '../../site/entities/site.entity';
import { User } from '../../user/entities/user.entity';
import { Document } from '../../document/entities/document.entity';
import { KnowledgeBaseChunk } from '../../knowledge-base-chunk/entities/knowledge-base-chunk.entity';
import { Notification } from '../../notification/entities/notification.entity';

@Entity({ name: 'product_cards', synchronize: true })
export class ProductCard {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'organization_id' })
  organizationId: string;

  @ManyToOne(() => Organization, (org) => org.productCards, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @Column({ type: 'uuid', name: 'site_id' })
  siteId: string;

  @ManyToOne(() => Site, (site) => site.productCards, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column()
  name: string;

  @Column('text')
  description: string;

  @Column('jsonb', { nullable: true })
  specs: Record<string, any>;

  @Column('decimal', { precision: 12, scale: 2 })
  price: string;

  @Column({ length: 3, default: 'USD' })
  currency: string;

  @Column({ name: 's3_key' })
  s3Key: string;

  @Column({ unique: true, name: 'product_url' })
  productUrl: string;

  @Column({ default: true, name: 'is_active' })
  isActive: boolean;

  @Column('uuid', { nullable: true, name: 'created_by_id' })
  createdById: string | null;

  @ManyToOne(() => User, (u) => u.createdProductCards, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'created_by_id' })
  createdBy?: User | null;

  @Column('uuid', { nullable: true, name: 'updated_by_id' })
  updatedById: string | null;

  @ManyToOne(() => User, (u) => u.updatedProductCards, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'update_by_id' })
  updatedBy?: User | null;

  @ManyToMany(() => Document, (doc) => doc.products, {
    cascade: ['insert', 'update'],
  })
  @JoinTable({
    name: 'product_documents',
    joinColumn: { name: 'product_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'document_id', referencedColumnName: 'id' },
  })
  documents: Document[];

  @OneToMany(() => KnowledgeBaseChunk, (chunk) => chunk.product, {
    cascade: false,
  })
  kbChunks: KnowledgeBaseChunk[];

  @OneToMany(() => Notification, (n) => n.product)
  notifications: Notification[];

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;
}
