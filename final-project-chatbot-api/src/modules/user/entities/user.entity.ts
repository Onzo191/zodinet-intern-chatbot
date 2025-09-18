import { AutoMap } from '@automapper/classes';
import { UserRole } from '../../../common/enums/user-role.enum';
import { Conversation } from '../../conversation/entities/conversation.entity';
import { Organization } from '../../organization/entities/organization.entity';
import { SiteDTO } from '../../site/dto/site.dto';
import { Site } from '../../site/entities/site.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { AgentAvailabilityStatus } from '../../../common/enums/agent-availability-status.enum';
import { Notification } from '../../notification/entities/notification.entity';
import { ProductCard } from '../../product-card/entities/product-card.entity';

@Entity({
  name: 'users',
  synchronize: true,
})
export class User {
  @PrimaryGeneratedColumn('uuid')
  @AutoMap()
  id: string;

  @Column({
    type: 'varchar',
    length: 255,
    name: 'name',
  })
  @AutoMap()
  name: string;

  @Column({
    type: 'varchar',
    length: 255,
    unique: true,
    name: 'email',
  })
  @AutoMap()
  email: string;

  @Column({
    type: 'varchar',
    length: 255,
    name: 'password',
  })
  password: string;

  @Column({
    type: 'varchar',
    enum: UserRole,
    default: UserRole.CUSTOMER,
    name: 'role',
  })
  @AutoMap()
  role: UserRole;

  @Column({ type: 'simple-array', default: '', name: 'skill_tags' })
  skillTags: string[];

  @Column({
    type: 'varchar',
    enum: AgentAvailabilityStatus,
    default: AgentAvailabilityStatus.OFFLINE,
  })
  @AutoMap()
  availabilityStatus: AgentAvailabilityStatus;

  @OneToMany(() => Conversation, (c) => c.assignedAgent)
  assignedConversations: Conversation[];

  @OneToMany(() => Site, (site) => site.owner, {
    onDelete: 'CASCADE',
    cascade: true,
  })
  @AutoMap(() => [SiteDTO])
  sites?: Site[];

  @ManyToOne(() => Organization, (organization) => organization.users, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'organization_id' })
  @AutoMap(() => Organization)
  organization?: Organization | null;

  @Column({ name: 'organization_id', nullable: true })
  // @AutoMap()
  @AutoMap(() => String)
  organizationId?: string | null;

  @OneToMany(() => Notification, (n) => n.recipient, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  notifications: Notification[];

  @Column({ default: false, name: 'is_on_break' })
  isOnBreak: boolean;

  @Column({ default: false, name: 'two_factor_enabled' })
  twoFactorEnabled: boolean;

  @Column({ type: 'varchar', name: 'two_factor_secret', nullable: true })
  twoFactorSecret?: string;

  @Column({ type: 'varchar', length: 255, name: 'avatar', nullable: true })
  @AutoMap()
  avatar?: string;

  @Column({ type: 'text', name: 'bio', nullable: true })
  @AutoMap()
  bio?: string;

  @OneToMany(() => ProductCard, (p) => p.createdBy)
  createdProductCards: ProductCard[];

  @OneToMany(() => ProductCard, (p) => p.updatedBy)
  updatedProductCards: ProductCard[];

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  readonly createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  readonly updatedAt!: Date;
}
