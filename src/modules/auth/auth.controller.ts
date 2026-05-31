import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { sendResponse } from '../../shared/utils/response';

/**
 * Auth Controller
 * Handles authentication-related HTTP requests
 */
export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { user, tokens } = await this.authService.register(req.body);
      sendResponse({ res, statusCode: 201, message: 'Registration successful', data: { user, ...tokens } });
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { user, tokens } = await this.authService.login(req.body);
      sendResponse({ res, message: 'Login successful', data: { user, ...tokens } });
    } catch (error) {
      next(error);
    }
  };

  refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tokens = await this.authService.refreshToken(req.body.refreshToken);
      sendResponse({ res, message: 'Token refreshed successfully', data: tokens });
    } catch (error) {
      next(error);
    }
  };

  forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.authService.forgotPassword(req.body.email);
      sendResponse({ res, message: 'If an account with that email exists, a password reset link has been sent' });
    } catch (error) {
      next(error);
    }
  };

  resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.authService.resetPassword(String(req.params.token), req.body.password);
      sendResponse({ res, message: 'Password reset successful. You can now login with your new password' });
    } catch (error) {
      next(error);
    }
  };

  changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.authService.changePassword(req.user!.userId, req.body.currentPassword, req.body.newPassword);
      sendResponse({ res, message: 'Password changed successfully' });
    } catch (error) {
      next(error);
    }
  };

  getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await this.authService.getMe(req.user!.userId);
      sendResponse({ res, message: 'User profile retrieved', data: user });
    } catch (error) {
      next(error);
    }
  };
}
