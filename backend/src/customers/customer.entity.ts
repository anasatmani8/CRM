import {
  Check,
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { OrganizationEntity } from '../organizations/organization.entity.js';
import type { Customer, CustomerStage } from './custumers.interface.js';

// Maps this class to the `customers` table. After changing it, generate a
// migration: the table is never altered automatically (synchronize is off).
// Two organizations may have the same customer, one organization may not have
// them twice. The database enforces this, so it holds for parallel requests.
@Entity('customers')
@Check(
  'CHK_customers_stage',
  `"stage" IN ('lead', 'contacted', 'proposal', 'won', 'lost')`,
)
@Unique('UQ_customers_organization_email', ['organizationId', 'email'])
// Always true, since id alone is unique, but PostgreSQL requires it before the
// foreign key of `interactions` may point to both columns.
@Unique('UQ_customers_organization_id', ['organizationId', 'id'])
export class CustomerEntity implements Customer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  organizationId: number;

  @ManyToOne(() => OrganizationEntity, { nullable: false })
  organization: OrganizationEntity;

  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  @Column({ type: 'varchar', length: 254 })
  email: string;

  @Column({ type: 'varchar', length: 30 })
  phone: string;

  @Column({ type: 'varchar', length: 20, default: 'lead' })
  stage: CustomerStage;
}
