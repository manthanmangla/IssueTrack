import request from 'supertest';
import { createApp } from '../src/app';
import { prisma, connectDatabase, disconnectDatabase } from '../src/config/database';

const app = createApp();

describe('Auth integration', () => {
  beforeAll(async () => {
    await connectDatabase();
    await prisma.user.deleteMany({ where: { email: { in: ['auth-user@test.com', 'auth-admin@test.com'] } } });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: { in: ['auth-user@test.com', 'auth-admin@test.com'] } } });
    await disconnectDatabase();
  });

  it('registers and logs in a user, returning tokens', async () => {
    const email = 'auth-user@test.com';
    const password = 'Password123!';

    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({ email, password })
      .expect(201);

    expect(registerRes.body.success).toBe(true);
    expect(registerRes.body.data.user.email).toBe(email);
    expect(typeof registerRes.body.data.tokens.accessToken).toBe('string');

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email, password })
      .expect(200);

    expect(loginRes.body.success).toBe(true);
    expect(loginRes.body.data.user.email).toBe(email);
    expect(typeof loginRes.body.data.tokens.accessToken).toBe('string');
  });
});
