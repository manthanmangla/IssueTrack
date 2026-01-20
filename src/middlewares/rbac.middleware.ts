import { Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { AuthenticatedRequest } from '../core/types';
import { AuthenticationError, AuthorizationError } from '../utils/httpErrors';

/**
 * RBAC middleware factory that returns a middleware function
 * to enforce role-based access control.
 *
 * @param allowedRoles - One or more roles that are allowed to access the route
 * @returns Express middleware function
 *
 * @example
 * // Single role
 * router.get('/admin', requireRole(Role.ADMIN), controller.adminOnly);
 *
 * @example
 * // Multiple roles
 * router.get('/users', requireRole(Role.ADMIN, Role.USER), controller.listUsers);
 */
export function requireRole(...allowedRoles: Role[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    // Check if user is authenticated
    if (!req.user) {
      return next(new AuthenticationError('Authentication required'));
    }

    // Check if user's role is in the allowed roles list
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AuthorizationError('Insufficient permissions'));
    }

    next();
  };
}

