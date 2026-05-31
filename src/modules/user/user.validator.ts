import { body, param, query } from 'express-validator';
import { Gender, UserRole } from '../../shared/types';

/**
 * Validation rules for updating user profile
 */
export const updateProfileValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9+\-\s()]{7,20}$/)
    .withMessage('Please provide a valid phone number'),
  body('gender')
    .optional()
    .isIn(Object.values(Gender))
    .withMessage('Gender must be male or female'),
  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Date of birth must be a valid date'),
  body('address.city')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('City must be at least 2 characters'),
  body('address.area')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Area must be at least 2 characters'),
  body('address.street')
    .optional()
    .trim(),
];

/**
 * Validation rules for admin user listing
 */
export const listUsersValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('role')
    .optional()
    .isIn(Object.values(UserRole))
    .withMessage('Invalid role'),
  query('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

/**
 * Validation for user ID parameter
 */
export const userIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid user ID format'),
];

/**
 * Validation for user status update
 */
export const updateStatusValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid user ID format'),
  body('isActive')
    .isBoolean()
    .withMessage('isActive must be a boolean value'),
];
