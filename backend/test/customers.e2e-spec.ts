import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { CustomerEntity } from './../src/customers/customer.entity.js';
import { createTestApp, resetDatabase, signIn } from './test-app.js';

const existing = [
  {
    organizationId: 1,
    firstName: 'Max',
    lastName: 'Mustermann',
    email: 'max@example.com',
    phone: '+49123456789',
  },
  {
    organizationId: 1,
    firstName: 'Sarah',
    lastName: 'Schmidt',
    email: 'sarah@example.com',
    phone: '+49987654321',
  },
  {
    organizationId: 2,
    firstName: 'Julia',
    lastName: 'Weber',
    email: 'julia@example.com',
    phone: '+49301234567',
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
  let cookie: string;

  // Requests are sent as the admin of organization 1 unless stated otherwise
  const as = (sessionCookie: string) =>
    request.agent(app.getHttpServer()).set('Cookie', sessionCookie);
  const api = () => as(cookie);

  beforeAll(async () => {
    app = await createTestApp();
  });

  // Every test starts with the same data, so tests stay independent.
  beforeEach(async () => {
    const dataSource = await resetDatabase(app);
    await dataSource.getRepository(CustomerEntity).insert(existing);
    cookie = await signIn(app, 'admin@first.test');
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

    expect(body).toEqual({ id: 4, ...newCustomer, stage: 'lead' });
    await api().get('/api/customers/4').expect(200, body);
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
    ['an unknown stage', { ...newCustomer, stage: 'maybe' }, 'stage'],
    ['a client-supplied ID', { ...newCustomer, id: 1 }, 'id'],
    [
      'a client-supplied organization',
      { ...newCustomer, organizationId: 2 },
      'organizationId',
    ],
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
    ['a changed organization', { organizationId: 2 }],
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

  describe('pipeline stage', () => {
    const changes = '/api/customers/1/stage-changes';

    it('can be chosen on creation', async () => {
      const { body } = await api()
        .post('/api/customers')
        .send({ ...newCustomer, stage: 'proposal' })
        .expect(201);
      expect(body.stage).toBe('proposal');
    });

    it('logs who moved a customer, newest first', async () => {
      await api().patch('/api/customers/1').send({ stage: 'contacted' });
      await api().patch('/api/customers/1').send({ stage: 'won' }).expect(200);

      const { body } = await api().get(changes).expect(200);
      expect(body).toEqual([
        {
          id: 2,
          fromStage: 'contacted',
          toStage: 'won',
          changedBy: 'Admin',
          changedAt: expect.any(String),
        },
        {
          id: 1,
          fromStage: 'lead',
          toStage: 'contacted',
          changedBy: 'Admin',
          changedAt: expect.any(String),
        },
      ]);
    });

    it('is neither reset nor logged when other fields change', async () => {
      await api().patch('/api/customers/1').send({ stage: 'won' });
      const { body } = await api()
        .patch('/api/customers/1')
        .send({ phone: '12345' })
        .expect(200);
      expect(body.stage).toBe('won');
      expect((await api().get(changes)).body).toHaveLength(1);
    });

    it('logs simultaneous changes as one unbroken chain', async () => {
      await Promise.all(
        ['contacted', 'proposal', 'won'].map((stage) =>
          api().patch('/api/customers/1').send({ stage }).expect(200),
        ),
      );
      const { body } = await api().get(changes).expect(200);
      const chain = body as { fromStage: string }[];
      expect(chain.filter((c) => c.fromStage === 'lead')).toHaveLength(1);
      expect(new Set(chain.map((c) => c.fromStage)).size).toBe(3);
    });

    it('does not keep a customer from being deleted', async () => {
      await api().patch('/api/customers/1').send({ stage: 'lost' });
      await api().delete('/api/customers/1').expect(204);
    });

    it("answers 404 for another organization's customer", async () => {
      await api().get('/api/customers/3/stage-changes').expect(404);
      await request(app.getHttpServer()).get(changes).expect(401);
    });
  });

  describe('organization isolation', () => {
    it('lists only customers of the own organization', async () => {
      const first = await api().get('/api/customers').expect(200);
      expect(first.body.map((c: { id: number }) => c.id)).toEqual([1, 2]);

      const other = await signIn(app, 'admin@second.test');
      const second = await as(other).get('/api/customers').expect(200);
      expect(second.body.map((c: { id: number }) => c.id)).toEqual([3]);
    });

    it("answers 404 for another organization's customer and leaves it unchanged", async () => {
      await api().get('/api/customers/3').expect(404);
      await api()
        .patch('/api/customers/3')
        .send({ phone: '99999' })
        .expect(404);
      await api().delete('/api/customers/3').expect(404);

      const other = await signIn(app, 'admin@second.test');
      const { body } = await as(other).get('/api/customers/3').expect(200);
      expect(body.phone).toBe('+49301234567');
    });

    it('allows the same customer email in two organizations', async () => {
      const other = await signIn(app, 'admin@second.test');
      await as(other)
        .post('/api/customers')
        .send({ ...newCustomer, email: 'max@example.com' })
        .expect(201);
    });
  });

  describe('employee permissions', () => {
    beforeEach(async () => {
      cookie = await signIn(app, 'employee@first.test');
    });

    it('may view, create and edit customers', async () => {
      await api().get('/api/customers').expect(200);
      await api().post('/api/customers').send(newCustomer).expect(201);
      await api()
        .patch('/api/customers/1')
        .send({ phone: '12345' })
        .expect(200);
    });

    it('may not delete customers', async () => {
      await api().delete('/api/customers/1').expect(403);
      await api().get('/api/customers/1').expect(200);
    });
  });
});
