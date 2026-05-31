import { Response } from 'express';

/**
 * Standardized API response format
 * Ensures all API responses follow a consistent structure
 */
interface ApiResponseOptions<T> {
  res: Response;
  statusCode?: number;
  success?: boolean;
  message: string;
  data?: T;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/**
 * Send a standardized success response
 */
export const sendResponse = <T>({
  res,
  statusCode = 200,
  success = true,
  message,
  data,
  pagination,
}: ApiResponseOptions<T>): Response => {
  const response: Record<string, unknown> = {
    success,
    message,
  };

  if (data !== undefined) {
    response.data = data;
  }

  if (pagination) {
    response.pagination = pagination;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send a standardized error response
 */
export const sendErrorResponse = (
  res: Response,
  statusCode: number,
  message: string,
  errorCode?: string,
  details?: Record<string, unknown>,
): Response => {
  const response: Record<string, unknown> = {
    success: false,
    message,
  };

  if (errorCode) {
    response.errorCode = errorCode;
  }

  if (details) {
    response.details = details;
  }

  return res.status(statusCode).json(response);
};
