import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import { ErrorCodes } from '../errors/errorCodes';
import { UserRole } from '../types';

/**
 * Authorization middleware factory
 * Checks if the authenticated user has the required role(s)
 * Must be used AFTER the authenticate middleware
 *
 * @param roles - Allowed roles for the endpoint
 * @returns Express middleware function
 *
 * @example
 * router.get('/admin-only', authenticate, authorize(UserRole.ADMIN), controller.method);
 * router.get('/doctor-or-admin', authenticate, authorize(UserRole.DOCTOR, UserRole.ADMIN), controller.method);
 */
export const authorize = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(AppError.unauthorized('Authentication required', ErrorCodes.UNAUTHORIZED));
      return;
    }

    if (!roles.includes(req.user.role as UserRole)) {
      next(
        AppError.forbidden(
          'You do not have permission to perform this action',
          ErrorCodes.INSUFFICIENT_PERMISSIONS,
        ),
      );
      return;
    }

    next();
  };
};
