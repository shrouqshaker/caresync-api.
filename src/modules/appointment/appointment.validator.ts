import { body, param, query } from 'express-validator';
import { AppointmentType } from '../../shared/types';

export const bookAppointmentValidation = [
  body('doctorId')
    .notEmpty()
    .withMessage('Doctor ID is required')
    .isMongoId()
    .withMessage('Invalid doctor ID format'),
  body('date')
    .notEmpty()
    .withMessage('Date is required')
    .isISO8601()
    .withMessage('Date must be a valid date (YYYY-MM-DD)'),
  body('startTime')
    .notEmpty()
    .withMessage('Start time is required')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Start time must be in HH:mm format'),
  body('endTime')
    .notEmpty()
    .withMessage('End time is required')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('End time must be in HH:mm format'),
  body('type')
    .optional()
    .isIn(Object.values(AppointmentType))
    .withMessage('Invalid appointment type'),
  body('reason')
    .trim()
    .notEmpty()
    .withMessage('Reason for visit is required')
    .isLength({ max: 500 })
    .withMessage('Reason cannot exceed 500 characters'),
];

export const cancelAppointmentValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid appointment ID'),
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Cancellation reason cannot exceed 500 characters'),
];

export const appointmentIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid appointment ID format'),
];

export const listAppointmentsValidation = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('status').optional().isIn(['pending', 'confirmed', 'completed', 'cancelled', 'no-show']),
  query('fromDate').optional().isISO8601().withMessage('fromDate must be valid'),
  query('toDate').optional().isISO8601().withMessage('toDate must be valid'),
];
