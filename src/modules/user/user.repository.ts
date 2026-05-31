import { FilterQuery, UpdateQuery } from 'mongoose';
import { User } from './user.model';
import { IUser } from '../../shared/types';

/**
 * User Repository
 * Handles all database operations for the User model
 * Implements the Repository Pattern for data access abstraction
 */
export class UserRepository {
  /**
   * Create a new user
   */
  async create(userData: Partial<IUser>): Promise<IUser> {
    const user = new User(userData);
    return user.save();
  }

  /**
   * Find user by ID
   */
  async findById(id: string, includePassword: boolean = false): Promise<IUser | null> {
    const query = User.findById(id);
    if (includePassword) {
      query.select('+password');
    }
    return query.exec();
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string, includePassword: boolean = false): Promise<IUser | null> {
    const query = User.findOne({ email: email.toLowerCase() });
    if (includePassword) {
      query.select('+password');
    }
    return query.exec();
  }

  /**
   * Find users with filters, pagination, and sorting
   */
  async findAll(
    filter: FilterQuery<IUser> = {},
    skip: number = 0,
    limit: number = 10,
    sort: Record<string, 1 | -1> = { createdAt: -1 },
  ): Promise<IUser[]> {
    return User.find(filter).sort(sort).skip(skip).limit(limit).exec();
  }

  /**
   * Count documents matching filter
   */
  async count(filter: FilterQuery<IUser> = {}): Promise<number> {
    return User.countDocuments(filter).exec();
  }

  /**
   * Update user by ID
   */
  async updateById(id: string, updateData: UpdateQuery<IUser>): Promise<IUser | null> {
    return User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).exec();
  }

  /**
   * Find user by reset token
   */
  async findByResetToken(token: string): Promise<IUser | null> {
    return User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() },
    })
      .select('+password +passwordResetToken +passwordResetExpires')
      .exec();
  }

  /**
   * Check if email already exists
   */
  async emailExists(email: string): Promise<boolean> {
    const count = await User.countDocuments({ email: email.toLowerCase() }).exec();
    return count > 0;
  }

  /**
   * Deactivate user (soft delete)
   */
  async deactivate(id: string): Promise<IUser | null> {
    return User.findByIdAndUpdate(id, { isActive: false }, { new: true }).exec();
  }

  /**
   * Activate user
   */
  async activate(id: string): Promise<IUser | null> {
    return User.findByIdAndUpdate(id, { isActive: true }, { new: true }).exec();
  }
}
