import { z } from 'zod';
import { Role } from '@prisma/client';

export const createUserSchema = z.object({
  email: z
    .string()
    .email('Invalid email format')
    .toLowerCase()
    .trim()
    .min(1, 'Email is required')
    .max(255, 'Email too long'),
  passwordHash: z
    .string()
    .min(1, 'Password hash is required')
    .max(255, 'Password hash too long'),
  role: z.nativeEnum(Role).optional(),
});

export const paginationSchema = z.object({
  page: z
    .union([z.string().regex(/^\d+$/), z.undefined()])
    .transform((val) => (val ? parseInt(val, 10) : 1))
    .pipe(z.number().int().positive('Page must be positive')),
  limit: z
    .union([z.string().regex(/^\d+$/), z.undefined()])
    .transform((val) => (val ? parseInt(val, 10) : 20))
    .pipe(z.number().int().positive('Limit must be positive').max(100, 'Limit cannot exceed 100')),
});

export const userIdParamSchema = z.object({
  id: z.string().uuid('Invalid user ID format'),
});

