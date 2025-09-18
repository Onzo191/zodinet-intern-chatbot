import { Site } from '../../site/entities/site.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'conversation_metrics', synchronize: true })
@Unique(['site', 'date'])
export class ConversationMetrics {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'site_id' })
  siteId: string;

  @ManyToOne(() => Site, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ type: 'date', name: 'date' })
  date: string;

  @Column({ type: 'int', default: 0, name: 'conversation_count' })
  conversationCount: number;

  @Column({ type: 'int', default: 0, name: 'avg_duration' }) // in seconds
  avgDuration: number;

  @Column({ type: 'int', default: 0, name: 'handoff_count' })
  handoffCount: number;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  readonly createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  readonly updatedAt!: Date;
}
