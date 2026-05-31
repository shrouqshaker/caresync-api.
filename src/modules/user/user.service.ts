import { UserRepository } from './user.repository';
import { IUser, UserRole } from '../../shared/types';
import { AppError } from '../../shared/errors/AppError';
import { ErrorCodes } from '../../shared/errors/errorCodes';
import { FilterQuery } from 'mongoose';

/**
 * User Service
 * Contains business logic for user operations
 * Depends on UserRepository for data access (Dependency Inversion)
 */
export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  /**
   * Get user profile by ID
   */
  async getProfile(userId: string): Promise<IUser> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw AppError.notFound('User');
    }
    return user;
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, updateData: Partial<IUser>): Promise<IUser> {
    // Prevent updating sensitive fields
    delete updateData.password;
    delete updateData.role;
    delete updateData.email;
    delete updateData.isEmailVerified;
    delete updateData.isActive;

    const user = await this.userRepository.updateById(userId, updateData);
    if (!user) {
      throw AppError.notFound('User');
    }
    return user;
  }

  /**
   * Update user avatar
   */
  async updateAvatar(userId: string, avatarPath: string): Promise<IUser> {
    const user = await this.userRepository.updateById(userId, { avatar: avatarPath });
    if (!user) {
      throw AppError.notFound('User');
    }
    return user;
  }

  /**
   * Deactivate user account (soft delete)
   */
  async deactivateAccount(userId: string): Promise<void> {
    const user = await this.userRepository.deactivate(userId);
    if (!user) {
      throw AppError.notFound('User');
    }
  }

  /**
   * List all users (Admin)
   */
  async listUsers(
    filters: { role?: UserRole; isActive?: boolean; search?: string },
    skip: number,
    limit: number,
  ): Promise<{ users: IUser[]; total: number }> {
    const filter: FilterQuery<IUser> = {};

    if (filters.role) {
      filter.role = filters.role;
    }
    if (filters.isActive !== undefined) {
      filter.isActive = filters.isActive;
    }
    if (filters.search) {
      filter.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { email: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      this.userRepository.findAll(filter, skip, limit),
      this.userRepository.count(filter),
    ]);

    return { users, total };
  }

  /**
   * Get user by ID (Admin)
   */
  async getUserById(userId: string): Promise<IUser> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw AppError.notFound('User');
    }
    return user;
  }

  /**
   * Update user status (Admin)
   */
  async updateUserStatus(userId: string, isActive: boolean): Promise<IUser> {
    const user = isActive
      ? await this.userRepository.activate(userId)
      : await this.userRepository.deactivate(userId);

    if (!user) {
      throw AppError.notFound('User');
    }
    return user;
  }
}
