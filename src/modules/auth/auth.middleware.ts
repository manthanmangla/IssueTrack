import { Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { AuthenticationError, AuthorizationError } from '../../utils/httpErrors';
import { AuthenticatedRequest } from '../../core/types';
import { Role } from '@prisma/client';

export function authenticate(authService: AuthService) {
  return async (req: AuthenticatedRequest, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new AuthenticationError('Authorization header missing or invalid');
      }

      const token = authHeader.substring(7);
      const payload = authService.verifyAccessToken(token);

      // Set req.user for RBAC middleware
      req.user = {
        id: payload.userId,
        role: payload.role as Role,
      };

      // Legacy support (for backward compatibility)
      req.userId = payload.userId;
      req.userRole = payload.role as Role;

      next();
    } catch (error) {
      next(error);
    }
  };
}

// Note: RBAC middleware has been moved to src/middlewares/rbac.middleware.ts
// This function is kept for backward compatibility but should use the new RBAC middleware
export function requireRole(...allowedRoles: Role[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AuthenticationError('Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AuthorizationError('Insufficient permissions'));
    }

    next();
  };
}

