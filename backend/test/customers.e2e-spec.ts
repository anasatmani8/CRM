import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { configureApp } from './../src/app.setup.js';
import { CustomerEntity } from './../src/customers/customer.entity.js';
import { CustomersModule } from './../src/customers/customers.module.js';
import { getDatabaseOptions } from './../src/database/database.options.js';

const existing = [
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
];

const newCustomer = {
  firstName: 'Anna',
  lastName: 'Becker',
  email: 'anna@example.com',
  phone: '+49 (0)30 123456',
};

describe('Customers (e2e)', () => {
  let app: INestApplication<App>;
  const api = () => request(app.getHttpServer());

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [TypeOrmModule.forRoot(getDatabaseOptions()), CustomersModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  // Every test starts with the same two customers, so tests stay independent.
  beforeEach(async () => {
    const dataSource = app.get(DataSource);
    // This deletes all customers, so make sure it is the test database
    expect(dataSource.options.database).toMatch(/_test$/);
    await dataSource.query('TRUNCATE customers RESTART IDENTITY');
    await dataSource.getRepository(CustomerEntity).insert(existing);
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET lists all customers', async () => {
    const { body } = await api().get('/api/customers').expect(200);
    expect(body).toHaveLength(2);
  });

  it('GET by ID returns one customer', async () => {
    const { body } = await api().get('/api/customers/1').expect(200);
    expect(body).toMatchObject({ id: 1, firstName: 'Max' });
  });

  it('POST creates a customer with a generated ID', async () => {
    const { body } = await api()
      .post('/api/customers')
      .send({ ...newCustomer, firstName: '  Anna  ' })
      .expect(201);

    expect(body).toEqual({ id: 3, ...newCustomer });
    await api().get('/api/customers/3').expect(200, body);
  });

  it('PATCH changes only the fields that were sent', async () => {
    const before = await api().get('/api/customers/1');
    const { body } = await api()
      .patch('/api/customers/1')
      .send({ phone: '030 555555' })
      .expect(200);

    expect(body).toEqual({ ...before.body, phone: '030 555555' });
    await api().get('/api/customers/1').expect(200, body);
  });

  it('DELETE removes the customer', async () => {
    await api().delete('/api/customers/1').expect(204);
    await api().get('/api/customers/1').expect(404);
    const { body } = await api().get('/api/customers');
    expect(body).toHaveLength(1);
  });

  it.each([
    ['a missing field', { ...newCustomer, email: undefined }, 'email'],
    ['a blank name', { ...newCustomer, firstName: '   ' }, 'firstName'],
    ['a NUL character', { ...newCustomer, lastName: 'a\u0000b' }, 'lastName'],
    ['an invalid email', { ...newCustomer, email: 'nope' }, 'email'],
    ['an invalid phone', { ...newCustomer, phone: 'abc' }, 'phone'],
    ['a client-supplied ID', { ...newCustomer, id: 1 }, 'id'],
  ])('POST rejects %s', async (_case, payload, field) => {
    const { body } = await api()
      .post('/api/customers')
      .send(payload)
      .expect(400);
    expect(body.message.join()).toContain(field);
  });

  it.each([
    ['an empty body', {}],
    ['a null field', { firstName: null }],
    ['a changed ID', { id: 99 }],
  ])('PATCH rejects %s', async (_case, payload) => {
    await api().patch('/api/customers/1').send(payload).expect(400);
  });

  it('answers 404 for an unknown ID', async () => {
    await api().get('/api/customers/999').expect(404);
    await api()
      .patch('/api/customers/999')
      .send({ phone: '12345' })
      .expect(404);
    await api().delete('/api/customers/999').expect(404);
  });

  it.each(['abc', '1.5', '0', '99999999999'])(
    'answers 400 for the invalid ID %s',
    async (id) => {
      await api().get(`/api/customers/${id}`).expect(400);
    },
  );

  it('answers 409 when the email is already in use', async () => {
    await api()
      .post('/api/customers')
      .send({ ...newCustomer, email: 'MAX@example.com' })
      .expect(409);
    await api()
      .patch('/api/customers/2')
      .send({ email: 'max@example.com' })
      .expect(409);
    // Saving a customer with its own, unchanged email is fine
    await api()
      .patch('/api/customers/1')
      .send({ email: 'max@example.com' })
      .expect(200);
  });

  it('lets only one of two simultaneous identical requests succeed', async () => {
    const responses = await Promise.all([
      api().post('/api/customers').send(newCustomer),
      api().post('/api/customers').send(newCustomer),
    ]);
    expect(responses.map((r) => r.status).sort((a, b) => a - b)).toEqual([
      201, 409,
    ]);
  });
});
