import { Router } from 'express';
import { DoctorController } from './doctor.controller';
import { authenticate } from '../../shared/middleware/auth.middleware';
import { authorize } from '../../shared/middleware/authorize.middleware';
import { validate } from '../../shared/middleware/validate.middleware';
import { UserRole } from '../../shared/types';
import {
  createDoctorProfileValidation,
  updateDoctorProfileValidation,
  setAvailabilityValidation,
  searchDoctorsValidation,
  doctorIdValidation,
} from './doctor.validator';

const router = Router();
const doctorController = new DoctorController();

// ============================================
// Public Routes
// ============================================

/**
 * @swagger
 * /doctors:
 *   get:
 *     tags: [Doctors]
 *     summary: Search and list doctors
 *     parameters:
 *       - in: query
 *         name: specialization
 *         schema:
 *           type: string
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *       - in: query
 *         name: minRating
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxFee
 *         schema:
 *           type: number
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [rating, experience, fee]
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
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
 *         description: Doctors retrieved successfully
 */
router.get('/', searchDoctorsValidation, validate, doctorController.searchDoctors);

/**
 * @swagger
 * /doctors/specializations:
 *   get:
 *     tags: [Doctors]
 *     summary: Get all available specializations
 *     responses:
 *       200:
 *         description: Specializations retrieved
 */
router.get('/specializations', doctorController.getSpecializations);

/**
 * @swagger
 * /doctors/{id}:
 *   get:
 *     tags: [Doctors]
 *     summary: Get doctor details by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Doctor retrieved successfully
 *       404:
 *         description: Doctor not found
 */
router.get('/:id', doctorIdValidation, validate, doctorController.getDoctorById);

/**
 * @swagger
 * /doctors/{id}/available-slots:
 *   get:
 *     tags: [Doctors]
 *     summary: Get available time slots for a specific date
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *           example: "2026-06-15"
 *     responses:
 *       200:
 *         description: Available slots retrieved
 */
router.get('/:id/available-slots', doctorIdValidation, validate, doctorController.getAvailableSlots);

// ============================================
// Doctor Routes (Authenticated)
// ============================================

/**
 * @swagger
 * /doctors/profile:
 *   post:
 *     tags: [Doctors]
 *     summary: Create doctor profile
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [specialization, title, experience, consultationFee, location]
 *             properties:
 *               specialization:
 *                 type: string
 *                 example: "Cardiology"
 *               title:
 *                 type: string
 *                 enum: [Professor, Consultant, Specialist, Resident, General Practitioner]
 *               bio:
 *                 type: string
 *               experience:
 *                 type: integer
 *                 example: 10
 *               consultationFee:
 *                 type: number
 *                 example: 300
 *               location:
 *                 type: object
 *                 properties:
 *                   city:
 *                     type: string
 *                   area:
 *                     type: string
 *                   clinicName:
 *                     type: string
 *                   clinicAddress:
 *                     type: string
 *     responses:
 *       201:
 *         description: Doctor profile created
 */
router.post(
  '/profile',
  authenticate,
  authorize(UserRole.DOCTOR),
  createDoctorProfileValidation,
  validate,
  doctorController.createProfile,
);

/**
 * @swagger
 * /doctors/profile:
 *   patch:
 *     tags: [Doctors]
 *     summary: Update doctor profile
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.patch(
  '/profile',
  authenticate,
  authorize(UserRole.DOCTOR),
  updateDoctorProfileValidation,
  validate,
  doctorController.updateProfile,
);

/**
 * @swagger
 * /doctors/availability:
 *   put:
 *     tags: [Doctors]
 *     summary: Set doctor availability slots
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [slots]
 *             properties:
 *               slots:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     day:
 *                       type: string
 *                       enum: [sunday, monday, tuesday, wednesday, thursday, friday, saturday]
 *                     startTime:
 *                       type: string
 *                       example: "09:00"
 *                     endTime:
 *                       type: string
 *                       example: "17:00"
 *                     slotDuration:
 *                       type: integer
 *                       example: 30
 *     responses:
 *       200:
 *         description: Availability updated
 */
router.put(
  '/availability',
  authenticate,
  authorize(UserRole.DOCTOR),
  setAvailabilityValidation,
  validate,
  doctorController.setAvailability,
);

export default router;
