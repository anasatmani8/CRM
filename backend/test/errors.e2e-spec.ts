import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { vi } from 'vitest';
import { CustomersService } from './../src/customers/customers.service.js';
import { createTestApp, resetDatabase, signIn } from './test-app.js';

// What Chrome sends when an address is opened, and what fetch() sends
const BROWSER =
  'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8';
const FETCH = '*/*';

describe('Error answers (e2e)', () => {
  let app: INestApplication<App>;
  let cookie: string;

  const get = (path: string, accept: string, sessionCookie = cookie) =>
    request(app.getHttpServer())
      .get(path)
      .set('Accept', accept)
      .set('Cookie', sessionCookie);

  beforeAll(async () => {
    app = await createTestApp();
    await resetDatabase(app);
    cookie = await signIn(app, 'admin@first.test');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each([
    [400, '/api/customers/abc/interactions', 'Invalid address'],
    [404, '/api/customers/999/interactions', 'Page not found'],
    [404, '/api/unknown', 'Page not found'],
  ])('shows a %i page in the browser for %s', async (status, path, title) => {
    const response = await get(path, BROWSER).expect(status);
    expect(response.type).toBe('text/html');
    expect(response.text).toContain(`<h1>${title}</h1>`);
  });

  it('shows a 401 page when nobody is signed in', async () => {
    const response = await get('/api/customers/1/interactions', BROWSER, '');
    expect(response.status).toBe(401);
    expect(response.text).toContain('Go to sign in');
  });

  it('shows a 500 page that does not reveal the cause', async () => {
    vi.spyOn(app.get(CustomersService), 'findAll').mockRejectedValue(
      new Error('secret detail'),
    );
    const response = await get('/api/customers', BROWSER).expect(500);
    expect(response.text).toContain('Something went wrong');
    expect(response.text).not.toContain('secret detail');
  });

  it('keeps answering programs with JSON', async () => {
    const { body } = await get('/api/customers/999', FETCH).expect(404);
    expect(body).toMatchObject({
      statusCode: 404,
      message: 'Customer with ID 999 not found',
    });
    const signedOut = await get('/api/customers', FETCH, '').expect(401);
    expect(signedOut.type).toBe('application/json');
  });

  it('still returns data as JSON in the browser', async () => {
    await get('/api/customers', BROWSER).expect(200, []);
  });
});
