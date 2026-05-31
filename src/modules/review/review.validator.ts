import { body, param, query } from 'express-validator';

export const createReviewValidation = [
  body('appointmentId').notEmpty().isMongoId().withMessage('Valid appointment ID is required'),
  body('rating')
    .notEmpty()
    .withMessage('Rating is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Comment cannot exceed 500 characters'),
];

export const updateReviewValidation = [
  param('id').isMongoId().withMessage('Invalid review ID'),
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim().isLength({ max: 500 }),
];

export const reviewIdValidation = [
  param('id').isMongoId().withMessage('Invalid review ID'),
];

export const doctorReviewsValidation = [
  param('doctorId').isMongoId().withMessage('Invalid doctor ID'),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
];
