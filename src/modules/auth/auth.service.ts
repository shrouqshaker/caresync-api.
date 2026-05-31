import { UserRepository } from '../user/user.repository';
import { AppError } from '../../shared/errors/AppError';
import { ErrorCodes } from '../../shared/errors/errorCodes';
import { IUser, UserRole } from '../../shared/types';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  generateResetToken,
  verifyResetToken,
} from '../../shared/utils/token';
import { sendWelcomeEmail, sendPasswordResetEmail } from '../../shared/utils/email';
import crypto from 'crypto';

/**
 * Auth Service
 * Contains all authentication-related business logic
 */

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  phone?: string;
}

interface LoginData {
  email: string;
  password: string;
}

export class AuthService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  /**
   * Register a new user
   */
  async register(data: RegisterData): Promise<{ user: IUser; tokens: AuthTokens }> {
    // Check if email already exists
    const emailExists = await this.userRepository.emailExists(data.email);
    if (emailExists) {
      throw AppError.conflict('Email already registered', ErrorCodes.EMAIL_ALREADY_EXISTS);
    }

    // Create user
    const user = await this.userRepository.create({
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role || UserRole.PATIENT,
      phone: data.phone,
    });

    // Generate tokens
    const tokens = this.generateTokens(user);

    // Send welcome email (non-blocking)
    sendWelcomeEmail(user.email, user.name).catch(() => {
      // Email failure is logged in the email utility
    });

    return { user, tokens };
  }

  /**
   * Login user
   */
  async login(data: LoginData): Promise<{ user: IUser; tokens: AuthTokens }> {
    // Find user with password
    const user = await this.userRepository.findByEmail(data.email, true);

    if (!user) {
      throw AppError.unauthorized('Invalid email or password', ErrorCodes.INVALID_CREDENTIALS);
    }

    // Check if account is active
    if (!user.isActive) {
      throw AppError.unauthorized('Account is deactivated', ErrorCodes.ACCOUNT_DEACTIVATED);
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(data.password);
    if (!isPasswordValid) {
      throw AppError.unauthorized('Invalid email or password', ErrorCodes.INVALID_CREDENTIALS);
    }

    // Generate tokens
    const tokens = this.generateTokens(user);

    return { user, tokens };
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      const user = await this.userRepository.findById(decoded.userId);

      if (!user || !user.isActive) {
        throw AppError.unauthorized('Invalid refresh token', ErrorCodes.REFRESH_TOKEN_INVALID);
      }

      return this.generateTokens(user);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw AppError.unauthorized('Invalid or expired refresh token', ErrorCodes.REFRESH_TOKEN_INVALID);
    }
  }

  /**
   * Forgot password - send reset email
   */
  async forgotPassword(email: string): Promise<void> {
    const user = await this.userRepository.findByEmail(email);

    // Don't reveal if email exists or not (security best practice)
    if (!user) {
      return;
    }

    // Generate reset token
    const resetToken = generateResetToken(user._id.toString());

    // Hash the token for storage
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Save to user
    await this.userRepository.updateById(user._id.toString(), {
      passwordResetToken: hashedToken,
      passwordResetExpires: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    });

    // Send email
    await sendPasswordResetEmail(user.email, user.name, resetToken);
  }

  /**
   * Reset password using token
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      // Verify JWT reset token
      const decoded = verifyResetToken(token);

      if (decoded.purpose !== 'password-reset') {
        throw AppError.badRequest('Invalid reset token');
      }

      // Hash the token to compare with stored hash
      const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

      // Find user with valid reset token
      const user = await this.userRepository.findByResetToken(hashedToken);
      if (!user) {
        throw AppError.badRequest('Invalid or expired reset token');
      }

      // Update password
      user.password = newPassword;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save();
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw AppError.badRequest('Invalid or expired reset token');
    }
  }

  /**
   * Change password (authenticated)
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.userRepository.findById(userId, true);
    if (!user) {
      throw AppError.notFound('User');
    }

    // Verify current password
    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      throw AppError.badRequest('Current password is incorrect', ErrorCodes.INVALID_CREDENTIALS);
    }

    // Update password
    user.password = newPassword;
    await user.save();
  }

  /**
   * Get current user profile
   */
  async getMe(userId: string): Promise<IUser> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw AppError.notFound('User');
    }
    return user;
  }

  /**
   * Generate access and refresh tokens
   */
  private generateTokens(user: IUser): AuthTokens {
    const payload = {
      userId: user._id.toString(),
      role: user.role,
    };

    return {
      accessToken: generateAccessToken(payload),
      refreshToken: generateRefreshToken(payload),
    };
  }
}
