import type { DataSourceOptions } from 'typeorm';
import { z } from 'zod';
import { CustomerStageChangeEntity } from '../customers/customer-stage-change.entity.js';
import { CustomerEntity } from '../customers/customer.entity.js';
import { InteractionEntity } from '../interactions/interaction.entity.js';
import { OrganizationEntity } from '../organizations/organization.entity.js';
import { UserEntity } from '../users/user.entity.js';
import { CreateCustomers1798334758344 } from './migrations/1798334758344-CreateCustomers.js';
import { AddOrganizationToCustomers1798411822361 } from './migrations/1798411822361-AddOrganizationToCustomers.js';
import { CreateOrganizationsAndUsers1798411776865 } from './migrations/1798411776865-CreateOrganizationsAndUsers.js';
import { CreateInteractions1798413649456 } from './migrations/1798413649456-CreateInteractions.js';
import { AddCustomerStage1798416171788 } from './migrations/1798416171788-AddCustomerStage.js';

const envSchema = z.object({
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive(),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_NAME: z.string().min(1),
});

// Used by the app, the TypeORM command line, the seed script and the tests.
export function getDatabaseOptions(): DataSourceOptions {
  const env = envSchema.safeParse(process.env);

  if (!env.success) {
    throw new Error(
      `Invalid database settings, check backend/.env:\n${z.prettifyError(env.error)}`,
    );
  }

  return {
    type: 'postgres',
    host: env.data.DB_HOST,
    port: env.data.DB_PORT,
    username: env.data.DB_USER,
    password: env.data.DB_PASSWORD,
    database: env.data.DB_NAME,
    entities: [
      CustomerEntity,
      CustomerStageChangeEntity,
      InteractionEntity,
      OrganizationEntity,
      UserEntity,
    ],
    migrations: [
      // Add new migrations at the end
      CreateCustomers1798334758344,
      CreateOrganizationsAndUsers1798411776865,
      AddOrganizationToCustomers1798411822361,
      CreateInteractions1798413649456,
      AddCustomerStage1798416171788,
    ],
    // Apply pending migrations when the app starts
    migrationsRun: true,
    // true would alter tables to match the entities, and can delete data
    synchronize: false,
  };
}
