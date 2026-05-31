/**
 * Custom application error class
 * Extends the native Error class with HTTP status codes and error codes
 * Used throughout the application for consistent error handling
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errorCode: string;
  public readonly isOperational: boolean;
  public readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    statusCode: number,
    errorCode: string = 'INTERNAL_ERROR',
    isOperational: boolean = true,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = isOperational;
    this.details = details;

    // Maintain proper stack trace
    Error.captureStackTrace(this, this.constructor);

    Object.setPrototypeOf(this, AppError.prototype);
  }

  /**
   * Factory method for 400 Bad Request
   */
  static badRequest(message: string, errorCode: string = 'BAD_REQUEST'): AppError {
    return new AppError(message, 400, errorCode);
  }

  /**
   * Factory method for 401 Unauthorized
   */
  static unauthorized(message: string = 'Unauthorized', errorCode: string = 'UNAUTHORIZED'): AppError {
    return new AppError(message, 401, errorCode);
  }

  /**
   * Factory method for 403 Forbidden
   */
  static forbidden(message: string = 'Forbidden', errorCode: string = 'FORBIDDEN'): AppError {
    return new AppError(message, 403, errorCode);
  }

  /**
   * Factory method for 404 Not Found
   */
  static notFound(resource: string = 'Resource'): AppError {
    return new AppError(`${resource} not found`, 404, 'NOT_FOUND');
  }

  /**
   * Factory method for 409 Conflict
   */
  static conflict(message: string, errorCode: string = 'CONFLICT'): AppError {
    return new AppError(message, 409, errorCode);
  }

  /**
   * Factory method for 422 Unprocessable Entity
   */
  static unprocessable(message: string, errorCode: string = 'UNPROCESSABLE'): AppError {
    return new AppError(message, 422, errorCode);
  }

  /**
   * Factory method for 429 Too Many Requests
   */
  static tooManyRequests(message: string = 'Too many requests'): AppError {
    return new AppError(message, 429, 'TOO_MANY_REQUESTS');
  }

  /**
   * Factory method for 500 Internal Server Error
   */
  static internal(message: string = 'Internal server error'): AppError {
    return new AppError(message, 500, 'INTERNAL_ERROR', false);
  }
}
