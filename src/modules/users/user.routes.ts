import { Router } from 'express';
import { UserRepository } from '../../db/repositories/user.repository';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { AuthService } from '../auth/auth.service';
import { AuthRepository } from '../auth/auth.repository';
import { authenticate } from '../auth/auth.middleware';
import { requireRole } from '../../middlewares/rbac.middleware';
import { Role } from '@prisma/client';

const router = Router();

const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

const authRepository = new AuthRepository();
const authService = new AuthService(authRepository);
const authenticateMiddleware = authenticate(authService);

// All user routes require authentication
router.use(authenticateMiddleware);

// RBAC enforcement
router.get('/', requireRole(Role.ADMIN), userController.listUsers);
router.get('/:id', requireRole(Role.ADMIN), userController.getUserById);

// POST /users - temporarily open (will be admin-only in production)
router.post('/', userController.createUser);

export default router;

