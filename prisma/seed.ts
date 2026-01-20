import { PrismaClient, Role, TicketStatus } from '@prisma/client';
import bcrypt from 'bcrypt';
import { config } from '../src/config';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  // Hash passwords using same rounds as auth service
  const adminPasswordHash = await bcrypt.hash('Admin123!', config.bcrypt.rounds);
  const userPasswordHash = await bcrypt.hash('Password123!', config.bcrypt.rounds);

  // Create or find users
  console.log('👤 Creating users...');
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@test.com' },
    update: {},
    create: {
      email: 'admin@test.com',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });
  console.log(`   ✅ Admin user: ${adminUser.email} (${adminUser.id})`);

  const regularUser = await prisma.user.upsert({
    where: { email: 'user@test.com' },
    update: {},
    create: {
      email: 'user@test.com',
      passwordHash: userPasswordHash,
      role: Role.USER,
    },
  });
  console.log(`   ✅ Regular user: ${regularUser.email} (${regularUser.id})\n`);

  // Sample tickets data
  const sampleTickets = [
    {
      title: 'Unable to access dashboard',
      description: 'I am unable to log in to the dashboard. Getting a 403 error when trying to access the admin panel.',
      status: TicketStatus.OPEN,
      createdById: regularUser.id,
      assignedToId: null,
    },
    {
      title: 'Password reset not working',
      description: 'The password reset email link is not working. Clicking the link returns a 404 error.',
      status: TicketStatus.IN_PROGRESS,
      createdById: regularUser.id,
      assignedToId: adminUser.id,
    },
    {
      title: 'Database connection timeout',
      description: 'Experiencing intermittent database connection timeouts during peak hours. This affects user login functionality.',
      status: TicketStatus.RESOLVED,
      createdById: regularUser.id,
      assignedToId: adminUser.id,
    },
    {
      title: 'API rate limiting too strict',
      description: 'The API rate limiting is too strict for our mobile app. Users are getting blocked after just a few requests.',
      status: TicketStatus.RESOLVED,
      createdById: regularUser.id,
      assignedToId: adminUser.id,
    },
    {
      title: 'Email notifications not sending',
      description: 'Ticket assignment and status change notifications are not being sent to users via email.',
      status: TicketStatus.OPEN,
      createdById: regularUser.id,
      assignedToId: null,
    },
  ];

  console.log('🎫 Creating sample tickets...');
  
  let createdCount = 0;
  let skippedCount = 0;

  for (const ticketData of sampleTickets) {
    // Check if ticket with same title and createdBy already exists
    const existingTicket = await prisma.ticket.findFirst({
      where: {
        title: ticketData.title,
        createdById: ticketData.createdById,
      },
    });

    if (existingTicket) {
      console.log(`   ⏭️  Skipped: "${ticketData.title}" (already exists)`);
      skippedCount++;
    } else {
      const ticket = await prisma.ticket.create({
        data: ticketData,
      });
      console.log(`   ✅ Created: "${ticket.title}" (${ticket.status})`);
      createdCount++;
    }
  }

  console.log(`\n📊 Summary:`);
  console.log(`   Users: 2 (admin@test.com, user@test.com)`);
  console.log(`   Tickets created: ${createdCount}`);
  console.log(`   Tickets skipped: ${skippedCount}`);
  console.log(`\n✨ Seed completed successfully!`);
}

main()
  .catch((error) => {
    console.error('❌ Error during seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
