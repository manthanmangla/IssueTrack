import { User, Role } from '@prisma/client';
import { UserRepository } from '../../db/repositories/user.repository';
import { ConflictError, NotFoundError } from '../../utils/httpErrors';
import { CreateUserInput, ListUsersQuery, PaginatedUsersResponse } from './user.types';

export class UserService {
  constructor(private userRepository: UserRepository) {}

  async createUser(input: CreateUserInput): Promise<User> {
    // Check if user with email already exists
    const existingUser = await this.userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    // Create user via repository
    return this.userRepository.createUser({
      email: input.email,
      passwordHash: input.passwordHash,
      role: input.role || Role.USER,
    });
  }

  async getUserById(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User');
    }
    return user;
  }

  async getUserByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new NotFoundError('User');
    }
    return user;
  }

  async listUsers(query: ListUsersQuery): Promise<PaginatedUsersResponse> {
    const page = query.page ? parseInt(query.page, 10) : 1;
    const limit = query.limit ? parseInt(query.limit, 10) : 20;

    // Enforce pagination limits
    const validatedLimit = Math.min(Math.max(limit, 1), 100);
    const validatedPage = Math.max(page, 1);

    const { users, total } = await this.userRepository.listUsers({
      page: validatedPage,
      limit: validatedLimit,
    });

    const totalPages = Math.ceil(total / validatedLimit);

    return {
      data: users,
      pagination: {
        page: validatedPage,
        limit: validatedLimit,
        total,
        totalPages,
      },
    };
  }
}

