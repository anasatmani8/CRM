import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CustomerEntity } from '../customers/customer.entity.js';
import { UserEntity } from '../users/user.entity.js';
import type { InteractionType } from './interaction.interface.js';

@Entity('interactions')
@Check(
  'CHK_interactions_type',
  `"type" IN ('call', 'meeting', 'email', 'note')`,
)
// Matches the history query: one customer's rows, already sorted by time
@Index('IDX_interactions_history', [
  'organizationId',
  'customerId',
  'occurredAt',
  'id',
])
export class InteractionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  organizationId: number;

  @Column({ type: 'integer' })
  customerId: number;

  // The foreign key covers both columns, so the database itself refuses an
  // interaction whose organization differs from its customer's organization.
  @ManyToOne(() => CustomerEntity, { nullable: false })
  @JoinColumn([
    {
      name: 'organizationId',
      referencedColumnName: 'organizationId',
      foreignKeyConstraintName: 'FK_interactions_customer',
    },
    {
      name: 'customerId',
      referencedColumnName: 'id',
      foreignKeyConstraintName: 'FK_interactions_customer',
    },
  ])
  customer: CustomerEntity;

  @Column({ type: 'integer' })
  createdById: number;

  @ManyToOne(() => UserEntity, { nullable: false })
  createdBy: UserEntity;

  @Column({ type: 'varchar', length: 20 })
  type: InteractionType;

  @Column({ type: 'text' })
  description: string;

  // When it happened, chosen by the user. timestamptz stores an exact moment.
  @Column({ type: 'timestamptz' })
  occurredAt: Date;

  // When it was entered, always set by the database
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
