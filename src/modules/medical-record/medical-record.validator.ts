import { body, param, query } from 'express-validator';

export const createMedicalRecordValidation = [
  body('appointmentId').notEmpty().isMongoId().withMessage('Valid appointment ID is required'),
  body('diagnosis').trim().notEmpty().withMessage('Diagnosis is required'),
  body('symptoms').optional().isArray().withMessage('Symptoms must be an array'),
  body('symptoms.*').optional().trim().notEmpty(),
  body('prescriptions').optional().isArray(),
  body('prescriptions.*.medication').optional().trim().notEmpty().withMessage('Medication name is required'),
  body('prescriptions.*.dosage').optional().trim().notEmpty().withMessage('Dosage is required'),
  body('prescriptions.*.frequency').optional().trim().notEmpty().withMessage('Frequency is required'),
  body('prescriptions.*.duration').optional().trim().notEmpty().withMessage('Duration is required'),
  body('vitalSigns.bloodPressure').optional().trim(),
  body('vitalSigns.heartRate').optional().isInt({ min: 0 }),
  body('vitalSigns.temperature').optional().isFloat({ min: 0 }),
  body('vitalSigns.weight').optional().isFloat({ min: 0 }),
  body('doctorNotes').optional().trim().isLength({ max: 2000 }),
  body('followUpDate').optional().isISO8601(),
];

export const updateMedicalRecordValidation = [
  param('id').isMongoId().withMessage('Invalid record ID'),
  body('diagnosis').optional().trim().notEmpty(),
  body('symptoms').optional().isArray(),
  body('prescriptions').optional().isArray(),
  body('doctorNotes').optional().trim().isLength({ max: 2000 }),
  body('followUpDate').optional().isISO8601(),
];

export const medicalRecordIdValidation = [
  param('id').isMongoId().withMessage('Invalid medical record ID'),
];

export const listMedicalRecordsValidation = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('patientId').optional().isMongoId(),
];
