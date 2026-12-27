import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// A tenant: one company using the CRM. Users and customers belong to it.
@Entity('organizations')
export class OrganizationEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;
}
