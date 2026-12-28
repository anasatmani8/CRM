import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserEntity } from '../users/user.entity.js';
import { CustomerEntity } from './customer.entity.js';
import type { CustomerStage } from './custumers.interface.js';

// One row each time a customer moves to another pipeline stage. Written by the
// service only, there is no route to create one.
@Entity('customer_stage_changes')
@Index('IDX_customer_stage_changes_history', [
  'organizationId',
  'customerId',
  'changedAt',
])
export class CustomerStageChangeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  organizationId: number;

  @Column({ type: 'integer' })
  customerId: number;

  // Covers both columns, like the foreign key of `interactions`. CASCADE:
  // unlike an interaction, a stage change is no reason to keep a customer.
  @ManyToOne(() => CustomerEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn([
    {
      name: 'organizationId',
      referencedColumnName: 'organizationId',
      foreignKeyConstraintName: 'FK_customer_stage_changes_customer',
    },
    {
      name: 'customerId',
      referencedColumnName: 'id',
      foreignKeyConstraintName: 'FK_customer_stage_changes_customer',
    },
  ])
  customer: CustomerEntity;

  @Column({ type: 'integer' })
  changedById: number;

  @ManyToOne(() => UserEntity, { nullable: false })
  changedBy: UserEntity;

  @Column({ type: 'varchar', length: 20 })
  fromStage: CustomerStage;

  @Column({ type: 'varchar', length: 20 })
  toStage: CustomerStage;

  @CreateDateColumn({ type: 'timestamptz' })
  changedAt: Date;
}
