import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Site } from '../../site/entities/site.entity';
import { User } from '../../user/entities/user.entity';
import { Notification } from '../../notification/entities/notification.entity';
import { ProductCard } from '../../product-card/entities/product-card.entity';

@Entity({ name: 'organizations', synchronize: true })
@Unique(['slug'])
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  @AutoMap()
  id: string;

  @Column({ type: 'varchar', length: 150, name: 'name' })
  @AutoMap()
  name: string;

  @Column({
    type: 'varchar',
    length: 255,
    unique: true,
    name: 'slug',
  })
  @AutoMap()
  slug: string;

  @OneToMany(() => Site, (site) => site.organization)
  @AutoMap(() => [Site])
  sites: Site[];

  @OneToMany(() => User, (user) => user.organization)
  @AutoMap(() => [User])
  users: User[];

  @OneToMany(() => Notification, (n) => n.organization, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  notifications: Notification[];

  @OneToMany(() => ProductCard, (p) => p.organization)
  // @Column({ name: 'product_cards' })
  productCards: ProductCard[];

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  readonly createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  readonly updatedAt!: Date;
}
