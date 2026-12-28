import type { INestApplication } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { OrganizationEntity } from './../src/organizations/organization.entity.js';
import { UserEntity } from './../src/users/user.entity.js';

export const TEST_PASSWORD = 'only-used-in-tests';

// Much cheaper than the real setting, which takes about 0.3 s per password
const hasher = new PasswordHasher({ logN: 10 });

// The complete app, including the real sign-in and permission checks
export async function createTestApp(): Promise<INestApplication<App>> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PasswordHasher)
    .useValue(hasher)
    .compile();

  const app: INestApplication<App> = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

// Empties the database, then adds two organizations (IDs 1 and 2) with users.
export async function resetDatabase(app: INestApplication<App>) {
  const dataSource = app.get(DataSource);
  // This deletes everything, so make sure it is the test database
  expect(dataSource.options.database).toMatch(/_test$/);
  await dataSource.query(
    'TRUNCATE organizations, users, customers, interactions, customer_stage_changes RESTART IDENTITY',
  );

  const passwordHash = await hasher.hash(TEST_PASSWORD);
  await dataSource
    .getRepository(OrganizationEntity)
    .insert([{ name: 'First' }, { name: 'Second' }]);
  await dataSource.getRepository(UserEntity).insert([
    {
      organizationId: 1,
      name: 'Admin',
      email: 'admin@first.test',
      role: 'admin',
      passwordHash,
    },
    {
      organizationId: 1,
      name: 'Employee',
      email: 'employee@first.test',
      role: 'employee',
      passwordHash,
    },
    {
      organizationId: 2,
      name: 'Other',
      email: 'admin@second.test',
      role: 'admin',
      passwordHash,
    },
  ]);
  return dataSource;
}

// Signs in through the real route and returns the Cookie header to send.
export async function signIn(
  app: INestApplication<App>,
  email: string,
): Promise<string> {
  const response = await request(app.getHttpServer())
    .post('/api/auth/sign-in')
    .send({ email, password: TEST_PASSWORD })
    .expect(200);
  return response.get('Set-Cookie')![0].split(';')[0];
}
