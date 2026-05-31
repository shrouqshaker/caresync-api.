import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import { verifyAccessToken } from '../utils/token';
import { ErrorCodes } from '../errors/errorCodes';

/**
 * Authentication middleware
 * Verifies JWT token from Authorization header
 * Attaches decoded user payload to request object
 */
export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw AppError.unauthorized('Access token is required', ErrorCodes.TOKEN_MISSING);
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      throw AppError.unauthorized('Access token is required', ErrorCodes.TOKEN_MISSING);
    }

    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }

    // Handle JWT-specific errors
    const err = error as Error;
    if (err.name === 'TokenExpiredError') {
      next(AppError.unauthorized('Access token has expired', ErrorCodes.TOKEN_EXPIRED));
      return;
    }
    if (err.name === 'JsonWebTokenError') {
      next(AppError.unauthorized('Invalid access token', ErrorCodes.TOKEN_INVALID));
      return;
    }

    next(AppError.unauthorized('Authentication failed', ErrorCodes.UNAUTHORIZED));
  }
};

/**
 * Optional authentication middleware
 * Attaches user info if token is present, but doesn't require it
 */
export const optionalAuth = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      if (token) {
        const decoded = verifyAccessToken(token);
        req.user = decoded;
      }
    }
    next();
  } catch {
    // If token verification fails, just continue without user info
    next();
  }
};
