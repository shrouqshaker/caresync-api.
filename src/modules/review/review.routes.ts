import { Router } from 'express';
import { ReviewController } from './review.controller';
import { authenticate } from '../../shared/middleware/auth.middleware';
import { authorize } from '../../shared/middleware/authorize.middleware';
import { validate } from '../../shared/middleware/validate.middleware';
import { UserRole } from '../../shared/types';
import {
  createReviewValidation,
  updateReviewValidation,
  reviewIdValidation,
  doctorReviewsValidation,
} from './review.validator';

const router = Router();
const controller = new ReviewController();

/**
 * @swagger
 * /reviews:
 *   post:
 *     tags: [Reviews]
 *     summary: Submit a review (Patient only, after completed appointment)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [appointmentId, rating]
 *             properties:
 *               appointmentId:
 *                 type: string
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *     responses:
 *       201:
 *         description: Review submitted
 */
router.post('/', authenticate, authorize(UserRole.PATIENT), createReviewValidation, validate, controller.createReview);

/**
 * @swagger
 * /reviews/my-reviews:
 *   get:
 *     tags: [Reviews]
 *     summary: Get my submitted reviews
 *     security:
 *       - BearerAuth: []
 */
router.get('/my-reviews', authenticate, authorize(UserRole.PATIENT), controller.getMyReviews);

/**
 * @swagger
 * /reviews/doctor/{doctorId}:
 *   get:
 *     tags: [Reviews]
 *     summary: Get reviews for a specific doctor (Public)
 *     parameters:
 *       - in: path
 *         name: doctorId
 *         required: true
 *         schema:
 *           type: string
 */
router.get('/doctor/:doctorId', doctorReviewsValidation, validate, controller.getDoctorReviews);

/**
 * @swagger
 * /reviews/{id}:
 *   patch:
 *     tags: [Reviews]
 *     summary: Update own review
 *     security:
 *       - BearerAuth: []
 */
router.patch('/:id', authenticate, authorize(UserRole.PATIENT), updateReviewValidation, validate, controller.updateReview);

/**
 * @swagger
 * /reviews/{id}:
 *   delete:
 *     tags: [Reviews]
 *     summary: Delete own review
 *     security:
 *       - BearerAuth: []
 */
router.delete('/:id', authenticate, authorize(UserRole.PATIENT), reviewIdValidation, validate, controller.deleteReview);

/**
 * @swagger
 * /reviews/{id}/visibility:
 *   patch:
 *     tags: [Reviews]
 *     summary: Toggle review visibility (Admin only)
 *     security:
 *       - BearerAuth: []
 */
router.patch('/:id/visibility', authenticate, authorize(UserRole.ADMIN), reviewIdValidation, validate, controller.toggleVisibility);

export default router;
