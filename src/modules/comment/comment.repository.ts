import { prisma } from '../../core/database';
import { Comment } from '@prisma/client';
import { PaginationParams } from '../../core/types';

export interface CreateCommentData {
  content: string;
  ticketId: string;
  userId: string;
}

export interface UpdateCommentData {
  content: string;
}

export class CommentRepository {
  async findById(id: string): Promise<Comment | null> {
    return prisma.comment.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        ticket: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  async findAllByTicketId(
    ticketId: string,
    pagination: PaginationParams
  ): Promise<{ comments: Comment[]; total: number }> {
    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where: { ticketId },
        skip: (pagination.page - 1) * pagination.pageSize,
        take: pagination.pageSize,
        orderBy: { createdAt: 'asc' },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      prisma.comment.count({ where: { ticketId } }),
    ]);

    return { comments, total };
  }

  async create(data: CreateCommentData): Promise<Comment> {
    return prisma.comment.create({
      data,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        ticket: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  async update(id: string, data: UpdateCommentData): Promise<Comment> {
    return prisma.comment.update({
      where: { id },
      data,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        ticket: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.comment.delete({
      where: { id },
    });
  }
}

