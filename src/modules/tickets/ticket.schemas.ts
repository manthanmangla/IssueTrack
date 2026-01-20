import { z } from 'zod';
import { TicketStatus } from '@prisma/client';

export const createTicketSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title cannot exceed 200 characters').trim(),
  description: z.string().min(1, 'Description is required').trim(),
});

export const listTicketsQuerySchema = z.object({
  page: z
    .union([z.string().regex(/^\d+$/), z.undefined()])
    .transform((val) => (val ? parseInt(val, 10) : 1))
    .pipe(z.number().int().positive('Page must be positive')),
  limit: z
    .union([z.string().regex(/^\d+$/), z.undefined()])
    .transform((val) => (val ? parseInt(val, 10) : 20))
    .pipe(z.number().int().positive('Limit must be positive').max(100, 'Limit cannot exceed 100')),
  status: z.nativeEnum(TicketStatus).optional(),
  assignedToId: z
    .union([z.string().uuid('Invalid user ID format'), z.literal('null'), z.undefined()])
    .transform((val) => {
      if (val === 'null' || val === undefined) return null;
      return val;
    })
    .pipe(z.union([z.string().uuid(), z.null()]))
    .optional(),
});

export const ticketIdParamSchema = z.object({
  id: z.string().uuid('Invalid ticket ID format'),
});

export const assignTicketSchema = z.object({
  assignedToId: z.string().uuid('Invalid user ID format'),
});

export const updateTicketSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title cannot exceed 200 characters').trim().optional(),
  description: z.string().min(1, 'Description is required').trim().optional(),
}).refine((data) => data.title !== undefined || data.description !== undefined, {
  message: 'At least one field (title or description) must be provided',
});
