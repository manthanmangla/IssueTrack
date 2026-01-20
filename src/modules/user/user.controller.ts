import { Response, NextFunction } from 'express';
import { UserService } from './user.service';
import { updateProfileSchema, updateUserSchema, paginationSchema } from './user.validation';
import { AuthenticatedRequest } from '../../core/types';
import { config } from '../../config';

export class UserController {
  constructor(private userService: UserService) {}

  getProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('User ID not found in request');
      }

      const user = await this.userService.getProfile(req.userId);

      res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  };

  getUserById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId || !req.userRole) {
        throw new Error('User ID or role not found in request');
      }

      const user = await this.userService.getUserById(req.params.id, req.userRole);

      res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  };

  getAllUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userRole) {
        throw new Error('User role not found in request');
      }

      const pagination = paginationSchema.parse(req.query);
      const result = await this.userService.getAllUsers(
        {
          page: pagination.page,
          pageSize: pagination.pageSize || config.pagination.defaultPageSize,
        },
        req.userRole
      );

      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };

  updateProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('User ID not found in request');
      }

      const validatedData = updateProfileSchema.parse(req.body);
      const user = await this.userService.updateProfile(req.userId, validatedData);

      res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  };

  updateUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userRole) {
        throw new Error('User role not found in request');
      }

      const validatedData = updateUserSchema.parse(req.body);
      const user = await this.userService.updateUser(req.params.id, validatedData, req.userRole);

      res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userRole) {
        throw new Error('User role not found in request');
      }

      await this.userService.deleteUser(req.params.id, req.userRole);

      res.status(200).json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}

