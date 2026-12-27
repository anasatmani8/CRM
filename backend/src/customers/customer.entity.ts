import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { Customer } from './custumers.interface.js';

// Maps this class to the `customers` table. After changing it, generate a
// migration: the table is never altered automatically (synchronize is off).
@Entity('customers')
export class CustomerEntity implements Customer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  // The database enforces uniqueness, so it holds even for parallel requests.
  @Column({ type: 'varchar', length: 254, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 30 })
  phone: string;
}
