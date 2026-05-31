import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import { envConfig } from '../../config/env.config';
import { logger } from '../utils/logger';

/**
 * Global error handling middleware
 * Catches all errors and returns standardized error responses
 * Handles Mongoose, JWT, and custom errors
 */
export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let errorCode = 'INTERNAL_ERROR';

  // Custom AppError
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errorCode = err.errorCode;
  }

  // Mongoose Validation Error
  else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = err.message;
    errorCode = 'VALIDATION_ERROR';
  }

  // Mongoose Cast Error (Invalid ObjectId)
  else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
    errorCode = 'INVALID_OBJECT_ID';
  }

  // Mongoose Duplicate Key Error
  else if ((err as unknown as Record<string, unknown>).code === 11000) {
    statusCode = 409;
    const duplicateErr = err as unknown as Record<string, unknown>;
    const keyValue = duplicateErr.keyValue as Record<string, unknown> | undefined;
    const field = keyValue ? Object.keys(keyValue)[0] : 'field';
    message = `${field} already exists`;
    errorCode = 'CONFLICT';
  }

  // JWT Errors
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
    errorCode = 'TOKEN_INVALID';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token has expired';
    errorCode = 'TOKEN_EXPIRED';
  }

  // Multer Errors (File Upload)
  else if (err.name === 'MulterError') {
    statusCode = 400;
    const multerErr = err as unknown as Record<string, unknown>;
    if (multerErr.code === 'LIMIT_FILE_SIZE') {
      message = 'File is too large';
      errorCode = 'FILE_TOO_LARGE';
    } else {
      message = `File upload error: ${err.message}`;
      errorCode = 'FILE_UPLOAD_FAILED';
    }
  }

  // Log error
  if (statusCode >= 500) {
    logger.error(`${errorCode}: ${message}`, { stack: err.stack });
  } else {
    logger.warn(`${errorCode}: ${message}`);
  }

  // Build response
  const response: Record<string, unknown> = {
    success: false,
    message,
    errorCode,
  };

  // Include stack trace in development
  if (envConfig.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

/**
 * 404 Not Found handler
 * Catches requests to undefined routes
 */
export const notFoundHandler = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  next(AppError.notFound(`Route ${req.originalUrl}`));
};
