import { z } from 'zod';
import { UserRole } from '@prisma/client';

export const updateProfileSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100, 'First name too long').trim().optional(),
  lastName: z.string().min(1, 'Last name is required').max(100, 'Last name too long').trim().optional(),
});

export const updateUserSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100, 'First name too long').trim().optional(),
  lastName: z.string().min(1, 'Last name is required').max(100, 'Last name too long').trim().optional(),
  role: z.nativeEnum(UserRole).optional(),
});

export const paginationSchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().positive()).default('1'),
  pageSize: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().positive().max(100)).default('20'),
});

