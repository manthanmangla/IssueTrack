import { Router } from 'express';
import { UserRepository } from './user.repository';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { AuthService } from '../auth/auth.service';
import { AuthRepository } from '../auth/auth.repository';
import { authenticate, requireRole } from '../auth/auth.middleware';
import { UserRole } from '@prisma/client';

const router = Router();

const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

const authRepository = new AuthRepository();
const authService = new AuthService(authRepository);
const authenticateMiddleware = authenticate(authService);

// All user routes require authentication
router.use(authenticateMiddleware);

// Profile routes (self)
router.get('/profile', userController.getProfile);
router.patch('/profile', userController.updateProfile);

// Admin-only routes
router.get('/', requireRole(UserRole.ADMIN), userController.getAllUsers);
router.get('/:id', requireRole(UserRole.ADMIN), userController.getUserById);
router.patch('/:id', requireRole(UserRole.ADMIN), userController.updateUser);
router.delete('/:id', requireRole(UserRole.ADMIN), userController.deleteUser);

export default router;

