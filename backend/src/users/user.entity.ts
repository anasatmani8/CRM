import {
  Check,
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OrganizationEntity } from '../organizations/organization.entity.js';
import type { UserRole } from './user.interface.js';

@Entity('users')
@Check('CHK_users_role', `"role" IN ('admin', 'employee')`)
export class UserEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  organizationId: number;

  @ManyToOne(() => OrganizationEntity, { nullable: false })
  organization: OrganizationEntity;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  // Unique across all organizations, because it identifies who is signing in
  @Column({ type: 'varchar', length: 254, unique: true })
  email: string;

  // select: false keeps the hash out of every query that doesn't ask for it
  @Column({ type: 'varchar', length: 255, select: false })
  passwordHash: string;

  @Column({ type: 'varchar', length: 20 })
  role: UserRole;
}
