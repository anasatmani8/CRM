import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import type { DataSource } from 'typeorm';
import {
  createTestApp,
  resetDatabase,
  signIn,
  TEST_PASSWORD,
} from './test-app.js';

describe('Authentication (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  const api = () => request(app.getHttpServer());
  const email = 'employee@first.test';

  beforeAll(async () => {
    app = await createTestApp();
  });

  beforeEach(async () => {
    dataSource = await resetDatabase(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it('signs in with an HttpOnly cookie and returns the user', async () => {
    const response = await api()
      .post('/api/auth/sign-in')
      .send({ email: ' EMPLOYEE@first.test ', password: TEST_PASSWORD })
      .expect(200);

    // toEqual also proves that no password hash is returned
    expect(response.body).toEqual({
      id: 2,
      name: 'Employee',
      email,
      role: 'employee',
      organizationId: 1,
      organizationName: 'First',
    });
    const cookie = response.get('Set-Cookie')![0];
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const wrongPassword = await api()
      .post('/api/auth/sign-in')
      .send({ email, password: 'wrong' })
      .expect(401);
    const unknownEmail = await api()
      .post('/api/auth/sign-in')
      .send({ email: 'nobody@first.test', password: 'wrong' })
      .expect(401);

    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });

  it('rejects an incomplete sign-in with 400', async () => {
    await api().post('/api/auth/sign-in').send({ email }).expect(400);
  });

  it('knows the current user until they sign out', async () => {
    const cookie = await signIn(app, email);
    await api().get('/api/auth/me').set('Cookie', cookie).expect(200);

    await api().post('/api/auth/sign-out').set('Cookie', cookie).expect(204);
    // The old cookie is useless, even if somebody kept a copy
    await api().get('/api/auth/me').set('Cookie', cookie).expect(401);
  });

  it('locks out a deleted user immediately', async () => {
    const cookie = await signIn(app, email);
    await dataSource.query('DELETE FROM users WHERE email = $1', [email]);
    await api().get('/api/auth/me').set('Cookie', cookie).expect(401);
  });

  it('refuses writes sent from another website', async () => {
    const cookie = await signIn(app, email);
    await api()
      .post('/api/auth/sign-out')
      .set('Cookie', cookie)
      .set('Origin', 'https://evil.example')
      .expect(403);
    await api()
      .post('/api/auth/sign-out')
      .set('Cookie', cookie)
      .set('Origin', 'http://localhost:5173')
      .expect(204);
  });

  it.each([
    ['get', '/api/auth/me'],
    ['get', '/api/customers'],
    ['get', '/api/customers/1'],
    ['post', '/api/customers'],
    ['patch', '/api/customers/1'],
    ['delete', '/api/customers/1'],
  ] as const)('needs a signed-in user: %s %s', async (method, path) => {
    await api()[method](path).expect(401);
  });
});
