import { Router } from 'express';
import { AppointmentController } from './appointment.controller';
import { authenticate } from '../../shared/middleware/auth.middleware';
import { authorize } from '../../shared/middleware/authorize.middleware';
import { validate } from '../../shared/middleware/validate.middleware';
import { UserRole } from '../../shared/types';
import {
  bookAppointmentValidation,
  cancelAppointmentValidation,
  appointmentIdValidation,
  listAppointmentsValidation,
} from './appointment.validator';

const router = Router();
const appointmentController = new AppointmentController();

/**
 * @swagger
 * /appointments:
 *   post:
 *     tags: [Appointments]
 *     summary: Book a new appointment
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [doctorId, date, startTime, endTime, reason]
 *             properties:
 *               doctorId:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2026-06-15"
 *               startTime:
 *                 type: string
 *                 example: "10:00"
 *               endTime:
 *                 type: string
 *                 example: "10:30"
 *               type:
 *                 type: string
 *                 enum: [first-visit, follow-up, consultation]
 *               reason:
 *                 type: string
 *                 example: "Regular checkup"
 *     responses:
 *       201:
 *         description: Appointment booked successfully
 *       409:
 *         description: Time slot conflict
 */
router.post(
  '/',
  authenticate,
  authorize(UserRole.PATIENT),
  bookAppointmentValidation,
  validate,
  appointmentController.bookAppointment,
);

/**
 * @swagger
 * /appointments:
 *   get:
 *     tags: [Appointments]
 *     summary: List appointments (filtered by role)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, confirmed, completed, cancelled, no-show]
 *       - in: query
 *         name: fromDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: toDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Appointments retrieved successfully
 */
router.get(
  '/',
  authenticate,
  listAppointmentsValidation,
  validate,
  appointmentController.listAppointments,
);

/**
 * @swagger
 * /appointments/upcoming:
 *   get:
 *     tags: [Appointments]
 *     summary: Get upcoming appointments
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Upcoming appointments retrieved
 */
router.get('/upcoming', authenticate, appointmentController.getUpcoming);

/**
 * @swagger
 * /appointments/stats:
 *   get:
 *     tags: [Appointments]
 *     summary: Get appointment statistics (Admin only)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics retrieved
 */
router.get('/stats', authenticate, authorize(UserRole.ADMIN), appointmentController.getStats);

/**
 * @swagger
 * /appointments/{id}:
 *   get:
 *     tags: [Appointments]
 *     summary: Get appointment details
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
 *         description: Appointment retrieved
 */
router.get('/:id', authenticate, appointmentIdValidation, validate, appointmentController.getAppointmentById);

/**
 * @swagger
 * /appointments/{id}/confirm:
 *   patch:
 *     tags: [Appointments]
 *     summary: Confirm appointment (Doctor only)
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
 *         description: Appointment confirmed
 */
router.patch(
  '/:id/confirm',
  authenticate,
  authorize(UserRole.DOCTOR),
  appointmentIdValidation,
  validate,
  appointmentController.confirmAppointment,
);

/**
 * @swagger
 * /appointments/{id}/complete:
 *   patch:
 *     tags: [Appointments]
 *     summary: Mark appointment as completed (Doctor only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Appointment completed
 */
router.patch(
  '/:id/complete',
  authenticate,
  authorize(UserRole.DOCTOR),
  appointmentIdValidation,
  validate,
  appointmentController.completeAppointment,
);

/**
 * @swagger
 * /appointments/{id}/cancel:
 *   patch:
 *     tags: [Appointments]
 *     summary: Cancel appointment
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Appointment cancelled
 */
router.patch(
  '/:id/cancel',
  authenticate,
  cancelAppointmentValidation,
  validate,
  appointmentController.cancelAppointment,
);

export default router;
