import { Router } from 'express';
import { TicketRepository } from '../../db/repositories/ticket.repository';
import { TicketService } from './ticket.service';
import { TicketController } from './ticket.controller';
import { UserRepository } from '../../db/repositories/user.repository';
import { AuthService } from '../auth/auth.service';
import { AuthRepository } from '../auth/auth.repository';
import { authenticate } from '../auth/auth.middleware';
import { requireRole } from '../../middlewares/rbac.middleware';
import { Role } from '@prisma/client';

const router = Router();

const ticketRepository = new TicketRepository();
const userRepository = new UserRepository();
const ticketService = new TicketService(ticketRepository, userRepository);
const ticketController = new TicketController(ticketService);

const authRepository = new AuthRepository();
const authService = new AuthService(authRepository);
const authenticateMiddleware = authenticate(authService);

// All ticket routes require authentication
router.use(authenticateMiddleware);

// RBAC enforcement
router.post('/', requireRole(Role.USER), ticketController.createTicket);
router.get('/', requireRole(Role.USER, Role.ADMIN), ticketController.listTickets);
router.get('/:id', requireRole(Role.USER, Role.ADMIN), ticketController.getTicketById);
router.patch('/:id', requireRole(Role.USER, Role.ADMIN), ticketController.updateTicket);

// Admin-only routes
router.post('/:id/assign', requireRole(Role.ADMIN), ticketController.assignTicket);
router.post('/:id/resolve', requireRole(Role.ADMIN), ticketController.resolveTicket);
router.post('/:id/close', requireRole(Role.ADMIN), ticketController.closeTicket);

export default router;


