"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt_1 = __importDefault(require("bcrypt"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12', 10);
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
    // Create admin user
    const adminPasswordHash = await bcrypt_1.default.hash('Admin123!', BCRYPT_ROUNDS);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            passwordHash: adminPasswordHash,
            firstName: 'Admin',
            lastName: 'User',
            role: client_1.UserRole.ADMIN,
        },
    });
    console.log('Created admin user:', admin.email);
    // Create regular users
    const user1PasswordHash = await bcrypt_1.default.hash('User123!', BCRYPT_ROUNDS);
    const user1 = await prisma.user.upsert({
        where: { email: 'user1@example.com' },
        update: {},
        create: {
            email: 'user1@example.com',
            passwordHash: user1PasswordHash,
            firstName: 'John',
            lastName: 'Doe',
            role: client_1.UserRole.USER,
        },
    });
    const user2PasswordHash = await bcrypt_1.default.hash('User123!', BCRYPT_ROUNDS);
    const user2 = await prisma.user.upsert({
        where: { email: 'user2@example.com' },
        update: {},
        create: {
            email: 'user2@example.com',
            passwordHash: user2PasswordHash,
            firstName: 'Jane',
            lastName: 'Smith',
            role: client_1.UserRole.USER,
        },
    });
    console.log('Created regular users:', user1.email, user2.email);
    // Create sample tickets
    const ticket1 = await prisma.ticket.create({
        data: {
            title: 'Unable to access dashboard',
            description: 'I am unable to log in to the dashboard. Getting a 403 error.',
            status: client_1.TicketStatus.OPEN,
            priority: client_1.TicketPriority.HIGH,
            createdById: user1.id,
            assignedToId: user2.id,
        },
    });
    const ticket2 = await prisma.ticket.create({
        data: {
            title: 'Feature request: Dark mode',
            description: 'It would be great to have a dark mode option in the settings.',
            status: client_1.TicketStatus.IN_PROGRESS,
            priority: client_1.TicketPriority.MEDIUM,
            createdById: user2.id,
            assignedToId: admin.id,
        },
    });
    const ticket3 = await prisma.ticket.create({
        data: {
            title: 'Bug: Button not clickable',
            description: 'The submit button on the form page is not responding to clicks.',
            status: client_1.TicketStatus.RESOLVED,
            priority: client_1.TicketPriority.LOW,
            createdById: user1.id,
        },
    });
    console.log('Created sample tickets');
    // Create sample comments
    await prisma.comment.create({
        data: {
            content: 'I have checked the logs and found the issue. Working on a fix.',
            ticketId: ticket1.id,
            userId: user2.id,
        },
    });
    await prisma.comment.create({
        data: {
            content: 'This is a great idea! I will add it to the roadmap.',
            ticketId: ticket2.id,
            userId: admin.id,
        },
    });
    await prisma.comment.create({
        data: {
            content: 'Fixed in the latest deployment. Please verify.',
            ticketId: ticket3.id,
            userId: admin.id,
        },
    });
    console.log('Created sample comments');
    console.log('Seeding completed!');
}
main()
    .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map