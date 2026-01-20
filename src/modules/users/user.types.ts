import { User, Role } from '@prisma/client';

export interface CreateUserInput {
  email: string;
  passwordHash: string;
  role?: Role;
}

export interface ListUsersQuery {
  page?: string;
  limit?: string;
}

export interface PaginatedUsersResponse {
  data: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

