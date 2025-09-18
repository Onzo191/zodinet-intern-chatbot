import { AutoMap } from '@automapper/classes';
import { EmbeddingStatus } from '../../../common/enums/document-embedding-status.enum';
import { DocumentStatus } from '../../../common/enums/document-status.enum';
import { KnowledgeBaseChunk } from '../../knowledge-base-chunk/entities/knowledge-base-chunk.entity';
import { Site } from '../../site/entities/site.entity';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
  OneToMany,
  UpdateDateColumn,
  ManyToMany,
} from 'typeorm';
import { Notification } from '../../notification/entities/notification.entity';
import { ProductCard } from '../../product-card/entities/product-card.entity';

@Entity({ name: 'documents', synchronize: true })
export class Document {
  @PrimaryGeneratedColumn('uuid')
  @AutoMap()
  id: string;

  @Column({ name: 'title' })
  @AutoMap()
  title: string;

  @Column({ name: 'type' })
  @AutoMap()
  type: string;

  @Column({ name: 'file_path', nullable: true })
  @AutoMap()
  filePath?: string;

  @Column({
    type: 'varchar',
    enum: DocumentStatus,
    default: DocumentStatus.PENDING,
    name: 'status',
  })
  @AutoMap()
  status: DocumentStatus;

  @Column({
    type: 'varchar',
    enum: EmbeddingStatus,
    default: EmbeddingStatus.PENDING,
    name: 'embedding_status',
  })
  @AutoMap()
  embeddingStatus: EmbeddingStatus;

  @Column({ name: 'site_id' })
  siteId: string;

  @ManyToOne(() => Site, (site) => site.documents, { onDelete: 'CASCADE' })
  @AutoMap(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @OneToMany(() => KnowledgeBaseChunk, (chunk) => chunk.document, {
    cascade: true,
  })
  @AutoMap(() => KnowledgeBaseChunk)
  chunks: KnowledgeBaseChunk[];

  @OneToMany(() => Notification, (n) => n.document, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  notifications: Notification[];

  @CreateDateColumn({ name: 'uploaded_at' })
  @AutoMap()
  uploadedAt: Date;

  @Column({ type: 'timestamptz', name: 'processed_at', nullable: true })
  processedAt?: Date;

  @ManyToMany(() => ProductCard, (p) => p.documents)
  products: ProductCard[];

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  @AutoMap()
  readonly createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  readonly updatedAt!: Date;
}
