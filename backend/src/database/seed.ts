import { PasswordHasher } from '@nestjs/authentication';
import { CustomerEntity } from '../customers/customer.entity.js';
import { OrganizationEntity } from '../organizations/organization.entity.js';
import { UserEntity } from '../users/user.entity.js';
import type { UserRole } from '../users/user.interface.js';
import dataSource from './data-source.js';

// Demo data for local development. Safe to run repeatedly: existing rows are
// kept, only the demo users' password is reset to SEED_USER_PASSWORD.

const max = {
  firstName: 'Max',
  lastName: 'Mustermann',
  email: 'max@example.com',
  phone: '+49123456789',
};
const sarah = {
  firstName: 'Sarah',
  lastName: 'Schmidt',
  email: 'sarah@example.com',
  phone: '+49987654321',
};
const julia = {
  firstName: 'Julia',
  lastName: 'Weber',
  email: 'julia@example.com',
  phone: '+49301234567',
};

const demo: {
  organization: string;
  users: { name: string; email: string; role: UserRole }[];
  customers: (typeof max)[];
}[] = [
  {
    organization: 'Demo Company',
    users: [
      { name: 'Demo Admin', email: 'admin@demo.example', role: 'admin' },
      {
        name: 'Demo Employee',
        email: 'employee@demo.example',
        role: 'employee',
      },
    ],
    customers: [max, sarah],
  },
  {
    // Shares Max with Demo Company, to show that the data is separate
    organization: 'Second Company',
    users: [
      { name: 'Second Admin', email: 'admin@second.example', role: 'admin' },
    ],
    customers: [max, julia],
  },
];

const password = process.env.SEED_USER_PASSWORD;
if (!password || password.length < 12) {
  throw new Error(
    'Set SEED_USER_PASSWORD (at least 12 characters) in backend/.env',
  );
}
if (process.env.NODE_ENV === 'production') {
  throw new Error('The demo users must not be created in production');
}

const passwordHash = await new PasswordHasher().hash(password);

await dataSource.initialize();
try {
  await dataSource.runMigrations();

  // One transaction: either all demo data is stored or none of it
  await dataSource.transaction(async (manager) => {
    for (const { organization, users, customers } of demo) {
      await manager
        .createQueryBuilder()
        .insert()
        .into(OrganizationEntity)
        .values({ name: organization })
        .orIgnore()
        .execute();
      const { id: organizationId } = await manager.findOneByOrFail(
        OrganizationEntity,
        { name: organization },
      );

      await manager.upsert(
        UserEntity,
        users.map((user) => ({ ...user, organizationId, passwordHash })),
        ['email'],
      );
      await manager
        .createQueryBuilder()
        .insert()
        .into(CustomerEntity)
        .values(customers.map((customer) => ({ ...customer, organizationId })))
        .orIgnore()
        .execute();
    }
  });
  console.log('Demo organizations, users and customers are in the database.');
} finally {
  await dataSource.destroy();
}
