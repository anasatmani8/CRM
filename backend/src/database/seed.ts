import { CustomerEntity } from '../customers/customer.entity.js';
import dataSource from './data-source.js';

// Adds the two demo customers. Safe to run repeatedly: existing emails are skipped.
await dataSource.initialize();
try {
  await dataSource.runMigrations();
  await dataSource
    .createQueryBuilder()
    .insert()
    .into(CustomerEntity)
    .values([
      {
        firstName: 'Max',
        lastName: 'Mustermann',
        email: 'max@example.com',
        phone: '+49123456789',
      },
      {
        firstName: 'Sarah',
        lastName: 'Schmidt',
        email: 'sarah@example.com',
        phone: '+49987654321',
      },
    ])
    .orIgnore()
    .execute();
  console.log('Demo customers are in the database.');
} finally {
  await dataSource.destroy();
}
