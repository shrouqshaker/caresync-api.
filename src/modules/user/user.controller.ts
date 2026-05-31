import { Request, Response, NextFunction } from 'express';
import { UserService } from './user.service';
import { sendResponse } from '../../shared/utils/response';
import { parsePagination, createPaginationMeta } from '../../shared/utils/pagination';
import { UserRole } from '../../shared/types';
import { AppError } from '../../shared/errors/AppError';

/**
 * User Controller
 * Handles HTTP requests for user-related operations
 * Single Responsibility: Only deals with request/response handling
 */
export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  /**
   * GET /api/v1/users/profile
   * Get the authenticated user's profile
   */
  getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await this.userService.getProfile(req.user!.userId);
      sendResponse({ res, message: 'Profile retrieved successfully', data: user });
    } catch (error) {
      next(error);
    }
  };

  /**
   * PATCH /api/v1/users/profile
   * Update the authenticated user's profile
   */
  updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await this.userService.updateProfile(req.user!.userId, req.body);
      sendResponse({ res, message: 'Profile updated successfully', data: user });
    } catch (error) {
      next(error);
    }
  };

  /**
   * PATCH /api/v1/users/avatar
   * Upload/update user avatar
   */
  updateAvatar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.file) {
        throw AppError.badRequest('Please upload an image file');
      }
      const avatarPath = req.file.path;
      const user = await this.userService.updateAvatar(req.user!.userId, avatarPath);
      sendResponse({ res, message: 'Avatar updated successfully', data: user });
    } catch (error) {
      next(error);
    }
  };

  /**
   * DELETE /api/v1/users/account
   * Deactivate the authenticated user's account
   */
  deactivateAccount = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.userService.deactivateAccount(req.user!.userId);
      sendResponse({ res, message: 'Account deactivated successfully' });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/v1/users
   * List all users (Admin only)
   */
  listUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const filters = {
        role: req.query.role as UserRole | undefined,
        isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
        search: req.query.search as string | undefined,
      };

      const { users, total } = await this.userService.listUsers(filters, skip, limit);
      const pagination = createPaginationMeta(total, { page, limit, skip });

      sendResponse({ res, message: 'Users retrieved successfully', data: users, pagination });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/v1/users/:id
   * Get user by ID (Admin only)
   */
  getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await this.userService.getUserById(String(req.params.id));
      sendResponse({ res, message: 'User retrieved successfully', data: user });
    } catch (error) {
      next(error);
    }
  };

  /**
   * PATCH /api/v1/users/:id/status
   * Activate/Deactivate user (Admin only)
   */
  updateUserStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await this.userService.updateUserStatus(String(req.params.id), req.body.isActive);
      sendResponse({
        res,
        message: `User ${req.body.isActive ? 'activated' : 'deactivated'} successfully`,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };
}
