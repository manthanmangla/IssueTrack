import { PrismaClient, User, Role } from '@prisma/client';
import { prisma } from '../../config/database';

export interface CreateUserData {
  email: string;
  passwordHash: string;
  role?: Role;
}

export interface ListUsersParams {
  page: number;
  limit: number;
}

export class UserRepository {
  private client: PrismaClient;

  constructor() {
    this.client = prisma;
  }

  async createUser(data: CreateUserData): Promise<User> {
    return this.client.user.create({
      data: {
        email: data.email.toLowerCase().trim(),
        passwordHash: data.passwordHash,
        role: data.role || Role.USER,
      },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.client.user.findUnique({
      where: {
        email: email.toLowerCase().trim(),
      },
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.client.user.findUnique({
      where: { id },
    });
  }

  async listUsers(params: ListUsersParams): Promise<{ users: User[]; total: number }> {
    const skip = (params.page - 1) * params.limit;

    const [users, total] = await Promise.all([
      this.client.user.findMany({
        skip,
        take: params.limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.client.user.count(),
    ]);

    return { users, total };
  }
}

