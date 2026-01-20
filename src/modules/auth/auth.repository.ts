import { prisma } from '../../core/database';
import { User } from '@prisma/client';

export interface CreateUserData {
  email: string;
  passwordHash: string;
}

/**
 * AuthRepository
 *
 * Note: Auth strategy is Option A — stateless JWT without refresh tokens.
 * This repository is intentionally limited to user lookups and creation.
 */
export class AuthRepository {
  async findUserByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
  }

  async findUserById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  async createUser(data: CreateUserData): Promise<User> {
    return prisma.user.create({
      data: {
        email: data.email.toLowerCase().trim(),
        passwordHash: data.passwordHash,
      },
    });
  }
}


