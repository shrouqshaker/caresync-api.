import { Router } from 'express';
import { MedicalRecordController } from './medical-record.controller';
import { authenticate } from '../../shared/middleware/auth.middleware';
import { authorize } from '../../shared/middleware/authorize.middleware';
import { validate } from '../../shared/middleware/validate.middleware';
import { UserRole } from '../../shared/types';
import {
  createMedicalRecordValidation,
  updateMedicalRecordValidation,
  medicalRecordIdValidation,
  listMedicalRecordsValidation,
} from './medical-record.validator';

const router = Router();
const controller = new MedicalRecordController();

/**
 * @swagger
 * /medical-records:
 *   post:
 *     tags: [Medical Records]
 *     summary: Create a medical record (Doctor only)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [appointmentId, diagnosis]
 *             properties:
 *               appointmentId:
 *                 type: string
 *               diagnosis:
 *                 type: string
 *               symptoms:
 *                 type: array
 *                 items:
 *                   type: string
 *               prescriptions:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     medication:
 *                       type: string
 *                     dosage:
 *                       type: string
 *                     frequency:
 *                       type: string
 *                     duration:
 *                       type: string
 *               vitalSigns:
 *                 type: object
 *                 properties:
 *                   bloodPressure:
 *                     type: string
 *                   heartRate:
 *                     type: integer
 *                   temperature:
 *                     type: number
 *                   weight:
 *                     type: number
 *               doctorNotes:
 *                 type: string
 *               followUpDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Record created successfully
 */
router.post(
  '/',
  authenticate,
  authorize(UserRole.DOCTOR),
  createMedicalRecordValidation,
  validate,
  controller.createRecord,
);

/**
 * @swagger
 * /medical-records:
 *   get:
 *     tags: [Medical Records]
 *     summary: List medical records
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Records retrieved
 */
router.get('/', authenticate, listMedicalRecordsValidation, validate, controller.listRecords);

/**
 * @swagger
 * /medical-records/{id}:
 *   get:
 *     tags: [Medical Records]
 *     summary: Get medical record details
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Record retrieved
 */
router.get('/:id', authenticate, medicalRecordIdValidation, validate, controller.getRecordById);

/**
 * @swagger
 * /medical-records/{id}:
 *   patch:
 *     tags: [Medical Records]
 *     summary: Update medical record (Doctor only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Record updated
 */
router.patch(
  '/:id',
  authenticate,
  authorize(UserRole.DOCTOR),
  updateMedicalRecordValidation,
  validate,
  controller.updateRecord,
);

export default router;
