import { CommentRepository } from './comment.repository';
import { TicketRepository } from '../ticket/ticket.repository';
import { NotFoundError, AuthorizationError } from '../../core/errors';
import { PaginationParams, PaginatedResponse } from '../../core/types';
import { UserRole } from '@prisma/client';

export interface CreateCommentData {
  content: string;
  ticketId: string;
}

export interface UpdateCommentData {
  content: string;
}

export class CommentService {
  constructor(
    private commentRepository: CommentRepository,
    private ticketRepository: TicketRepository
  ) {}

  async createComment(
    data: CreateCommentData,
    userId: string,
    requesterRole: UserRole
  ): Promise<Comment> {
    // Verify ticket exists
    const ticket = await this.ticketRepository.findById(data.ticketId);
    if (!ticket) {
      throw new NotFoundError('Ticket');
    }

    // Users can only comment on tickets they created or are assigned to
    // Admins can comment on any ticket
    if (
      requesterRole !== UserRole.ADMIN &&
      ticket.createdById !== userId &&
      ticket.assignedToId !== userId
    ) {
      throw new AuthorizationError('You do not have permission to comment on this ticket');
    }

    return this.commentRepository.create({
      content: data.content,
      ticketId: data.ticketId,
      userId,
    });
  }

  async getCommentById(
    commentId: string,
    requesterId: string,
    requesterRole: UserRole
  ): Promise<Comment> {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new NotFoundError('Comment');
    }

    // Verify ticket access
    const ticket = await this.ticketRepository.findById(comment.ticketId);
    if (!ticket) {
      throw new NotFoundError('Ticket');
    }

    // Users can only view comments on tickets they created or are assigned to
    // Admins can view all comments
    if (
      requesterRole !== UserRole.ADMIN &&
      ticket.createdById !== requesterId &&
      ticket.assignedToId !== requesterId
    ) {
      throw new AuthorizationError('You do not have permission to view this comment');
    }

    return comment;
  }

  async getCommentsByTicketId(
    ticketId: string,
    pagination: PaginationParams,
    requesterId: string,
    requesterRole: UserRole
  ): Promise<PaginatedResponse<Comment>> {
    // Verify ticket exists and access
    const ticket = await this.ticketRepository.findById(ticketId);
    if (!ticket) {
      throw new NotFoundError('Ticket');
    }

    // Users can only view comments on tickets they created or are assigned to
    // Admins can view all comments
    if (
      requesterRole !== UserRole.ADMIN &&
      ticket.createdById !== requesterId &&
      ticket.assignedToId !== requesterId
    ) {
      throw new AuthorizationError('You do not have permission to view comments for this ticket');
    }

    const { comments, total } = await this.commentRepository.findAllByTicketId(ticketId, pagination);

    return {
      data: comments,
      pagination: {
        page: pagination.page,
        pageSize: pagination.pageSize,
        total,
        totalPages: Math.ceil(total / pagination.pageSize),
      },
    };
  }

  async updateComment(
    commentId: string,
    data: UpdateCommentData,
    requesterId: string,
    requesterRole: UserRole
  ): Promise<Comment> {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new NotFoundError('Comment');
    }

    // Only comment authors and admins can update comments
    if (requesterRole !== UserRole.ADMIN && comment.userId !== requesterId) {
      throw new AuthorizationError('You do not have permission to update this comment');
    }

    return this.commentRepository.update(commentId, data);
  }

  async deleteComment(
    commentId: string,
    requesterId: string,
    requesterRole: UserRole
  ): Promise<void> {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new NotFoundError('Comment');
    }

    // Only comment authors and admins can delete comments
    if (requesterRole !== UserRole.ADMIN && comment.userId !== requesterId) {
      throw new AuthorizationError('You do not have permission to delete this comment');
    }

    await this.commentRepository.delete(commentId);
  }
}

