import { z } from 'zod';

export const createCommentSchema = z.object({
  content: z.string().min(1, 'Content is required').max(2000, 'Content too long').trim(),
  ticketId: z.string().uuid('Invalid ticket ID'),
});

export const updateCommentSchema = z.object({
  content: z.string().min(1, 'Content is required').max(2000, 'Content too long').trim(),
});

export const paginationSchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().positive()).default('1'),
  pageSize: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().positive().max(100)).default('20'),
});

