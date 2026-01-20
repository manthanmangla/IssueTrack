import { UserRepository } from './user.repository';
import { NotFoundError, AuthorizationError } from '../../core/errors';
import { PaginationParams, PaginatedResponse } from '../../core/types';
import { User, UserRole } from '@prisma/client';

export interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  role?: UserRole;
}

export class UserService {
  constructor(private userRepository: UserRepository) {}

  async getProfile(userId: string): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }
    return user;
  }

  async getUserById(userId: string, requesterRole: UserRole): Promise<User> {
    if (requesterRole !== UserRole.ADMIN) {
      throw new AuthorizationError('Only admins can view other users');
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }
    return user;
  }

  async getAllUsers(
    pagination: PaginationParams,
    requesterRole: UserRole
  ): Promise<PaginatedResponse<User>> {
    if (requesterRole !== UserRole.ADMIN) {
      throw new AuthorizationError('Only admins can list all users');
    }

    const { users, total } = await this.userRepository.findAll(pagination);

    return {
      data: users,
      pagination: {
        page: pagination.page,
        pageSize: pagination.pageSize,
        total,
        totalPages: Math.ceil(total / pagination.pageSize),
      },
    };
  }

  async updateProfile(userId: string, data: UpdateUserData): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    // Users can only update their own name, not role
    const updateData: UpdateUserData = {
      firstName: data.firstName,
      lastName: data.lastName,
    };

    return this.userRepository.update(userId, updateData);
  }

  async updateUser(
    userId: string,
    data: UpdateUserData,
    requesterRole: UserRole
  ): Promise<User> {
    if (requesterRole !== UserRole.ADMIN) {
      throw new AuthorizationError('Only admins can update other users');
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    return this.userRepository.update(userId, data);
  }

  async deleteUser(userId: string, requesterRole: UserRole): Promise<void> {
    if (requesterRole !== UserRole.ADMIN) {
      throw new AuthorizationError('Only admins can delete users');
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    await this.userRepository.delete(userId);
  }
}

