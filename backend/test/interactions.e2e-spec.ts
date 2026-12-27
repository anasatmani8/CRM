import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import type { DataSource } from 'typeorm';
import { CustomerEntity } from './../src/customers/customer.entity.js';
import { InteractionEntity } from './../src/interactions/interaction.entity.js';
import { createTestApp, resetDatabase, signIn } from './test-app.js';

// Customer 1 belongs to organization 1, customer 2 to organization 2
const customers = [1, 2].map((organizationId) => ({
  organizationId,
  firstName: 'Max',
  lastName: 'Mustermann',
  email: 'max@example.com',
  phone: '+49123456789',
}));

const url = '/api/customers/1/interactions';
const call = { type: 'call', description: 'Asked about prices.' };

describe('Interactions (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let cookie: string;

  const as = (sessionCookie: string) =>
    request.agent(app.getHttpServer()).set('Cookie', sessionCookie);
  const api = () => as(cookie);
  const count = () => dataSource.getRepository(InteractionEntity).count();

  beforeAll(async () => {
    app = await createTestApp();
  });

  // Requests are sent as the employee of organization 1 unless stated otherwise
  beforeEach(async () => {
    dataSource = await resetDatabase(app);
    await dataSource.getRepository(CustomerEntity).insert(customers);
    cookie = await signIn(app, 'employee@first.test');
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST logs an interaction at the chosen time, returned in UTC', async () => {
    const { body } = await api()
      .post(url)
      .send({
        type: 'meeting',
        description: '  First line\nSecond line  ',
        occurredAt: '2026-12-22T10:30:00+01:00',
      })
      .expect(201);

    // toEqual also proves that no internal IDs are returned
    expect(body).toEqual({
      id: 1,
      type: 'meeting',
      description: 'First line\nSecond line',
      occurredAt: '2026-12-22T09:30:00.000Z',
      loggedBy: 'Employee',
    });
    const list = await api().get(url).expect(200);
    expect(list.body).toEqual([body]);
  });

  it('POST uses the current time when no date is sent', async () => {
    const before = Date.now();
    const { body } = await api().post(url).send(call).expect(201);
    const occurredAt = Date.parse(body.occurredAt);
    expect(occurredAt).toBeGreaterThanOrEqual(before);
    expect(occurredAt).toBeLessThanOrEqual(Date.now());
  });

  it('GET lists the newest first, whatever the order of entry', async () => {
    for (const [description, occurredAt] of [
      ['middle', '2026-11-02T10:00:00Z'],
      ['newest', '2026-11-03T10:00:00Z'],
      ['oldest', '2026-11-01T10:00:00Z'],
      ['middle, entered later', '2026-11-02T10:00:00Z'],
    ]) {
      await api()
        .post(url)
        .send({ type: 'note', description, occurredAt })
        .expect(201);
    }

    const { body } = await api().get(url).expect(200);
    expect(body.map((i: { description: string }) => i.description)).toEqual([
      'newest',
      'middle, entered later',
      'middle',
      'oldest',
    ]);
  });

  it('GET returns an empty list for a customer without history', async () => {
    await api().get(url).expect(200, []);
  });

  it.each(['call', 'meeting', 'email', 'note'])(
    'accepts the type %s',
    async (type) => {
      await api()
        .post(url)
        .send({ ...call, type })
        .expect(201);
    },
  );

  it.each([
    ['an unknown type', { type: 'fax' }, 'type'],
    ['a missing type', { type: undefined }, 'type'],
    ['a blank description', { description: ' \n ' }, 'description'],
    ['a long description', { description: 'a'.repeat(5001) }, 'description'],
    ['a NUL character', { description: 'a\u0000b' }, 'description'],
    ['a date that is no date', { occurredAt: 'yesterday' }, 'occurredAt'],
    ['30 February', { occurredAt: '2026-02-30T10:00:00Z' }, 'occurredAt'],
    ['a missing time zone', { occurredAt: '2026-01-01T10:00' }, 'occurredAt'],
    ['the year 0202', { occurredAt: '0202-01-01T10:00:00Z' }, 'occurredAt'],
    ['a null date', { occurredAt: null }, 'occurredAt'],
    [
      'a future date',
      { occurredAt: new Date(Date.now() + 60_000).toISOString() },
      'occurredAt',
    ],
    ['a chosen organization', { organizationId: 2 }, 'organizationId'],
    ['a chosen customer', { customerId: 2 }, 'customerId'],
    ['a chosen author', { createdById: 1 }, 'createdById'],
  ])('POST rejects %s', async (_case, change, field) => {
    const { body } = await api()
      .post(url)
      .send({ ...call, ...change })
      .expect(400);
    expect(body.message.join()).toContain(field);
    expect(await count()).toBe(0);
  });

  it('answers 404 for an unknown customer and 400 for an invalid ID', async () => {
    await api().get('/api/customers/999/interactions').expect(404);
    await api().post('/api/customers/999/interactions').send(call).expect(404);
    await api().get('/api/customers/abc/interactions').expect(400);
    await api().post('/api/customers/abc/interactions').send(call).expect(400);
  });

  it('requires a signed-in user', async () => {
    await request(app.getHttpServer()).get(url).expect(401);
    await request(app.getHttpServer()).post(url).send(call).expect(401);
    expect(await count()).toBe(0);
  });

  it("answers 404 for another organization's customer", async () => {
    await api().post(url).send(call).expect(201);

    const other = await signIn(app, 'admin@second.test');
    await as(other).get(url).expect(404);
    await as(other).post(url).send(call).expect(404);
    expect(await count()).toBe(1);
  });

  it('keeps the histories of two customers with the same name and email apart', async () => {
    const other = await signIn(app, 'admin@second.test');
    await api().post(url).send(call).expect(201);
    await as(other)
      .post('/api/customers/2/interactions')
      .send({ type: 'note', description: 'Only for organization 2' })
      .expect(201);

    const first = await api().get(url).expect(200);
    expect(first.body).toHaveLength(1);
    expect(first.body[0].description).toBe(call.description);

    const second = await as(other)
      .get('/api/customers/2/interactions')
      .expect(200);
    expect(second.body).toHaveLength(1);
    expect(second.body[0].description).toBe('Only for organization 2');
  });

  it('has a database that refuses a mix of two organizations', async () => {
    // Bypasses the API: organization 2 with a customer of organization 1
    const insert = dataSource.getRepository(InteractionEntity).insert({
      ...call,
      type: 'call',
      occurredAt: new Date(),
      organizationId: 2,
      customerId: 1,
      createdById: 3,
    });
    await expect(insert).rejects.toThrow('FK_interactions_customer');
  });

  it('keeps a customer who has a history from being deleted', async () => {
    await api().post(url).send(call).expect(201);

    const admin = await signIn(app, 'admin@first.test');
    const { body } = await as(admin).delete('/api/customers/1').expect(409);
    expect(body.message).toContain('interaction history');
    await api().get('/api/customers/1').expect(200);
    expect(await count()).toBe(1);
  });
});
