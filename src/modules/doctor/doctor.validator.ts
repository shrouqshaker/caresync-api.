import { body, param, query } from 'express-validator';
import { DayOfWeek } from '../../shared/types';

export const createDoctorProfileValidation = [
  body('specialization').trim().notEmpty().withMessage('Specialization is required'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isIn(['Professor', 'Consultant', 'Specialist', 'Resident', 'General Practitioner'])
    .withMessage('Invalid title'),
  body('bio').optional().trim().isLength({ max: 1000 }).withMessage('Bio cannot exceed 1000 characters'),
  body('experience')
    .isInt({ min: 0 })
    .withMessage('Experience must be a non-negative integer'),
  body('consultationFee')
    .isFloat({ min: 0 })
    .withMessage('Consultation fee must be a non-negative number'),
  body('education').optional().isArray().withMessage('Education must be an array'),
  body('education.*.degree').optional().trim().notEmpty().withMessage('Degree is required'),
  body('education.*.institution').optional().trim().notEmpty().withMessage('Institution is required'),
  body('education.*.year').optional().isInt({ min: 1950, max: new Date().getFullYear() }).withMessage('Invalid year'),
  body('location.city').trim().notEmpty().withMessage('City is required'),
  body('location.area').trim().notEmpty().withMessage('Area is required'),
  body('location.clinicName').trim().notEmpty().withMessage('Clinic name is required'),
  body('location.clinicAddress').trim().notEmpty().withMessage('Clinic address is required'),
];

export const updateDoctorProfileValidation = [
  body('specialization').optional().trim().notEmpty().withMessage('Specialization cannot be empty'),
  body('title')
    .optional()
    .trim()
    .isIn(['Professor', 'Consultant', 'Specialist', 'Resident', 'General Practitioner'])
    .withMessage('Invalid title'),
  body('bio').optional().trim().isLength({ max: 1000 }),
  body('experience').optional().isInt({ min: 0 }),
  body('consultationFee').optional().isFloat({ min: 0 }),
  body('education').optional().isArray(),
  body('location.city').optional().trim(),
  body('location.area').optional().trim(),
  body('location.clinicName').optional().trim(),
  body('location.clinicAddress').optional().trim(),
];

export const setAvailabilityValidation = [
  body('slots').isArray({ min: 1 }).withMessage('At least one availability slot is required'),
  body('slots.*.day')
    .isIn(Object.values(DayOfWeek))
    .withMessage('Invalid day of week'),
  body('slots.*.startTime')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Start time must be in HH:mm format'),
  body('slots.*.endTime')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('End time must be in HH:mm format'),
  body('slots.*.slotDuration')
    .optional()
    .isInt({ min: 15, max: 120 })
    .withMessage('Slot duration must be between 15 and 120 minutes'),
];

export const searchDoctorsValidation = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('specialization').optional().trim(),
  query('city').optional().trim(),
  query('minRating').optional().isFloat({ min: 0, max: 5 }),
  query('maxFee').optional().isFloat({ min: 0 }),
  query('sortBy').optional().isIn(['rating', 'experience', 'fee', 'name']),
  query('order').optional().isIn(['asc', 'desc']),
  query('search').optional().trim(),
];

export const doctorIdValidation = [
  param('id').isMongoId().withMessage('Invalid doctor ID format'),
];
