import { Router } from 'express';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

const router = Router();

const authRepository = new AuthRepository();
const authService = new AuthService(authRepository);
const authController = new AuthController(authService);

// Auth strategy: Option A — stateless JWT, only register and login are exposed here.
router.post('/register', authController.register);
router.post('/login', authController.login);

export default router;

