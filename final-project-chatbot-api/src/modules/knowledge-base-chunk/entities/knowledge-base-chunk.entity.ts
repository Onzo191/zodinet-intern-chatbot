import { Exclude } from 'class-transformer';
import { Document } from '../../document/entities/document.entity';
import { Site } from '../../site/entities/site.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Notification } from '../../notification/entities/notification.entity';
import { ProductCard } from '../../product-card/entities/product-card.entity';

@Entity({ name: 'knowledge_base_chunks', synchronize: true })
export class KnowledgeBaseChunk {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'document_id', nullable: true })
  documentId?: string;

  @Column({ type: 'text', name: 'content', nullable: true })
  content?: string;

  // @VectorColumn()
  // embedding: number[];
  @Exclude()
  @Column({
    type: 'text',
    transformer: {
      to: (value: number[]) => (value ? `[${value.join(',')}]` : null),
      from: (value: string) =>
        value
          ? value
              .replace(/^\[|\]$/g, '')
              .split(',')
              .map(Number)
          : null,
    },
  })
  embedding: number[];

  @Column({ type: 'jsonb', name: 'metadata', nullable: true })
  metadata?: Record<string, any>;

  @Column({ type: 'int', name: 'chunk_index', nullable: true })
  chunkIndex?: number;

  @Column({ name: 'site_id' })
  siteId: string;

  @ManyToOne(() => Site, (site) => site.chunks, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @ManyToOne(() => Document, (doc) => doc.chunks, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'document_id' })
  document: Document;

  @OneToMany(() => Notification, (n) => n.knowledgeBaseChunk, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  notifications: Notification[];

  @ManyToOne(() => ProductCard, (p) => p.kbChunks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: ProductCard;

  @Column('uuid', { nullable: true })
  productId: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  readonly createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  readonly updatedAt!: Date;
}
