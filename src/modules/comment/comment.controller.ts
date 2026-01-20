import { Response, NextFunction } from 'express';
import { CommentService } from './comment.service';
import { createCommentSchema, updateCommentSchema, paginationSchema } from './comment.validation';
import { AuthenticatedRequest } from '../../core/types';
import { config } from '../../config';

export class CommentController {
  constructor(private commentService: CommentService) {}

  createComment = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId || !req.userRole) {
        throw new Error('User ID or role not found in request');
      }

      const validatedData = createCommentSchema.parse(req.body);
      const comment = await this.commentService.createComment(
        validatedData,
        req.userId,
        req.userRole
      );

      res.status(201).json({
        success: true,
        data: { comment },
      });
    } catch (error) {
      next(error);
    }
  };

  getCommentById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId || !req.userRole) {
        throw new Error('User ID or role not found in request');
      }

      const comment = await this.commentService.getCommentById(req.params.id, req.userId, req.userRole);

      res.status(200).json({
        success: true,
        data: { comment },
      });
    } catch (error) {
      next(error);
    }
  };

  getCommentsByTicketId = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.userId || !req.userRole) {
        throw new Error('User ID or role not found in request');
      }

      const pagination = paginationSchema.parse(req.query);
      const result = await this.commentService.getCommentsByTicketId(
        req.params.ticketId,
        {
          page: pagination.page,
          pageSize: pagination.pageSize || config.pagination.defaultPageSize,
        },
        req.userId,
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

  updateComment = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId || !req.userRole) {
        throw new Error('User ID or role not found in request');
      }

      const validatedData = updateCommentSchema.parse(req.body);
      const comment = await this.commentService.updateComment(
        req.params.id,
        validatedData,
        req.userId,
        req.userRole
      );

      res.status(200).json({
        success: true,
        data: { comment },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteComment = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId || !req.userRole) {
        throw new Error('User ID or role not found in request');
      }

      await this.commentService.deleteComment(req.params.id, req.userId, req.userRole);

      res.status(200).json({
        success: true,
        message: 'Comment deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}

