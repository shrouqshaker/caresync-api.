import { PaginationMeta } from './response';

/**
 * Parse pagination query parameters
 */
export interface PaginationQuery {
  page?: string | number;
  limit?: string | number;
}

export interface PaginationOptions {
  page: number;
  limit: number;
  skip: number;
}

/**
 * Parse and validate pagination query parameters
 * @param query - The query parameters from the request
 * @param defaultLimit - Default number of items per page (default: 10)
 * @param maxLimit - Maximum allowed items per page (default: 50)
 * @returns Parsed pagination options with page, limit, and skip values
 */
export const parsePagination = (
  query: PaginationQuery,
  defaultLimit: number = 10,
  maxLimit: number = 50,
): PaginationOptions => {
  let page = parseInt(String(query.page || '1'), 10);
  let limit = parseInt(String(query.limit || defaultLimit), 10);

  // Ensure valid values
  if (isNaN(page) || page < 1) {
    page = 1;
  }
  if (isNaN(limit) || limit < 1) {
    limit = defaultLimit;
  }
  if (limit > maxLimit) {
    limit = maxLimit;
  }

  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

/**
 * Create pagination metadata from total count and current pagination options
 */
export const createPaginationMeta = (
  total: number,
  options: PaginationOptions,
): PaginationMeta => {
  const totalPages = Math.ceil(total / options.limit);

  return {
    page: options.page,
    limit: options.limit,
    total,
    totalPages,
    hasNextPage: options.page < totalPages,
    hasPrevPage: options.page > 1,
  };
};
