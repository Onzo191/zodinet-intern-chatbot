import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  action: string;

  @Column()
  entity: string;

  @Column({ nullable: true, name: 'entity_id' })
  entityId: string;

  @Column('jsonb', { nullable: true, name: 'old_value' })
  oldValue: any;

  @Column('jsonb', { nullable: true, name: 'new_value' })
  newValue: any;

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt: Date;
}
