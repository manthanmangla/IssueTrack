import request from 'supertest';
import { createApp } from '../src/app';
import { prisma, connectDatabase, disconnectDatabase } from '../src/config/database';
import { Role, TicketStatus } from '@prisma/client';

const app = createApp();

async function createUser(email: string, password: string, role: Role) {
  // Try register; if exists, ensure role in DB
  await request(app).post('/api/auth/register').send({ email, password }).ok(() => true);
  await prisma.user.updateMany({ where: { email }, data: { role } });

  const loginRes = await request(app).post('/api/auth/login').send({ email, password });
  return loginRes.body.data.tokens.accessToken as string;
}

describe('RBAC and ticket flows', () => {
  let userToken: string;
  let adminToken: string;

  beforeAll(async () => {
    await connectDatabase();
    await prisma.ticket.deleteMany({});
    await prisma.user.deleteMany({ where: { email: { in: ['test-user@test.com', 'test-admin@test.com'] } } });

    userToken = await createUser('test-user@test.com', 'Password123!', Role.USER);
    adminToken = await createUser('test-admin@test.com', 'Password123!', Role.ADMIN);
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('enforces USER vs ADMIN access and ticket lifecycle', async () => {
    // USER creates ticket
    const createRes = await request(app)
      .post('/tickets')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ title: 'RBAC Test', description: 'Test ticket lifecycle' })
      .expect(201);

    const ticketId = createRes.body.data.ticket.id as string;

    // USER cannot assign
    await request(app)
      .post(`/tickets/${ticketId}/assign`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ assignedToId: (await prisma.user.findFirstOrThrow({ where: { email: 'test-admin@test.com' } })).id })
      .expect(403);

    // ADMIN can assign -> IN_PROGRESS
    const admin = await prisma.user.findFirstOrThrow({ where: { email: 'test-admin@test.com' } });
    const assignRes = await request(app)
      .post(`/tickets/${ticketId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assignedToId: admin.id })
      .expect(200);
    expect(assignRes.body.data.ticket.status).toBe(TicketStatus.IN_PROGRESS);

    // ADMIN resolve -> RESOLVED
    const resolveRes = await request(app)
      .post(`/tickets/${ticketId}/resolve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(resolveRes.body.data.ticket.status).toBe(TicketStatus.RESOLVED);

    // ADMIN close -> CLOSED
    const closeRes = await request(app)
      .post(`/tickets/${ticketId}/close`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(closeRes.body.data.ticket.status).toBe(TicketStatus.CLOSED);

    // Pagination + filtering as ADMIN
    const listRes = await request(app)
      .get('/tickets?status=OPEN&page=1&limit=2')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(listRes.body.pagination).toEqual(
      expect.objectContaining({ page: 1, limit: 2, total: expect.any(Number), totalPages: expect.any(Number) })
    );
  });

  it('returns structured errors for 403 and 404', async () => {
    const otherUser = await prisma.user.findFirstOrThrow({ where: { email: 'test-admin@test.com' } });

    // Create a ticket owned by admin
    const ticket = await prisma.ticket.create({
      data: {
        title: 'Ownership test',
        description: 'Ownership enforcement',
        status: TicketStatus.OPEN,
        createdById: otherUser.id,
      },
    });

    // USER cannot view admin-owned ticket
    const forbiddenRes = await request(app)
      .get(`/tickets/${ticket.id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .expect(403);

    expect(forbiddenRes.body).toEqual({
      success: false,
      error: {
        code: 'AUTHORIZATION_ERROR',
        message: 'You do not have permission to view this ticket',
      },
    });

    // 404 for non-existent ticket
    const notFoundRes = await request(app)
      .get('/tickets/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(404);

    expect(notFoundRes.body).toEqual({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Ticket not found',
      },
    });
  });
});
