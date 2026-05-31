import { ReviewRepository } from './review.repository';
import { AppointmentRepository } from '../appointment/appointment.repository';
import { DoctorRepository } from '../doctor/doctor.repository';
import { AppError } from '../../shared/errors/AppError';
import { ErrorCodes } from '../../shared/errors/errorCodes';
import { IReview, AppointmentStatus, IUser } from '../../shared/types';
import mongoose from 'mongoose';

export class ReviewService {
  private reviewRepository: ReviewRepository;
  private appointmentRepository: AppointmentRepository;
  private doctorRepository: DoctorRepository;

  constructor() {
    this.reviewRepository = new ReviewRepository();
    this.appointmentRepository = new AppointmentRepository();
    this.doctorRepository = new DoctorRepository();
  }

  /**
   * Submit a review for a completed appointment
   */
  async createReview(
    patientId: string,
    data: { appointmentId: string; rating: number; comment?: string },
  ): Promise<IReview> {
    // Verify appointment exists and is completed
    const appointment = await this.appointmentRepository.findById(data.appointmentId);
    if (!appointment) {
      throw AppError.notFound('Appointment');
    }

    if (appointment.status !== AppointmentStatus.COMPLETED) {
      throw AppError.badRequest(
        'You can only review completed appointments',
        ErrorCodes.REVIEW_NO_COMPLETED_APPOINTMENT,
      );
    }

    // Verify the patient owns this appointment
    const appointmentPatientId = (appointment.patient as IUser)._id.toString();
    if (appointmentPatientId !== patientId) {
      throw AppError.forbidden('You can only review your own appointments');
    }

    // Check if review already exists
    const existing = await this.reviewRepository.findByAppointment(data.appointmentId);
    if (existing) {
      throw AppError.conflict('You have already reviewed this appointment', ErrorCodes.REVIEW_ALREADY_EXISTS);
    }

    const doctorId = (appointment.doctor as any)._id.toString();

    const review = await this.reviewRepository.create({
      patient: patientId as any,
      doctor: doctorId as any,
      appointment: data.appointmentId as any,
      rating: data.rating,
      comment: data.comment,
    });

    // Update doctor's average rating
    await this.updateDoctorRating(doctorId);

    return this.reviewRepository.findById(review._id.toString()) as Promise<IReview>;
  }

  /**
   * Get reviews for a doctor
   */
  async getDoctorReviews(
    doctorId: string,
    skip: number,
    limit: number,
  ): Promise<{ reviews: IReview[]; total: number }> {
    const [reviews, total] = await Promise.all([
      this.reviewRepository.findByDoctorId(doctorId, skip, limit),
      this.reviewRepository.countByDoctorId(doctorId),
    ]);
    return { reviews, total };
  }

  /**
   * Get reviews by the current patient
   */
  async getMyReviews(
    patientId: string,
    skip: number,
    limit: number,
  ): Promise<{ reviews: IReview[]; total: number }> {
    const [reviews, total] = await Promise.all([
      this.reviewRepository.findByPatientId(patientId, skip, limit),
      this.reviewRepository.countByPatientId(patientId),
    ]);
    return { reviews, total };
  }

  /**
   * Update own review
   */
  async updateReview(
    reviewId: string,
    patientId: string,
    data: { rating?: number; comment?: string },
  ): Promise<IReview> {
    const review = await this.reviewRepository.findById(reviewId);
    if (!review) {
      throw AppError.notFound('Review');
    }

    if ((review.patient as IUser)._id.toString() !== patientId) {
      throw AppError.forbidden('You can only update your own reviews');
    }

    const updated = await this.reviewRepository.updateById(reviewId, data);
    const doctorId = (review.doctor as any)._id.toString();
    await this.updateDoctorRating(doctorId);

    return updated!;
  }

  /**
   * Delete own review
   */
  async deleteReview(reviewId: string, patientId: string): Promise<void> {
    const review = await this.reviewRepository.findById(reviewId);
    if (!review) {
      throw AppError.notFound('Review');
    }

    if ((review.patient as IUser)._id.toString() !== patientId) {
      throw AppError.forbidden('You can only delete your own reviews');
    }

    const doctorId = (review.doctor as any)._id.toString();
    await this.reviewRepository.deleteById(reviewId);
    await this.updateDoctorRating(doctorId);
  }

  /**
   * Toggle review visibility (Admin)
   */
  async toggleVisibility(reviewId: string): Promise<IReview> {
    const review = await this.reviewRepository.findById(reviewId);
    if (!review) {
      throw AppError.notFound('Review');
    }

    const updated = await this.reviewRepository.updateById(reviewId, {
      isVisible: !review.isVisible,
    });

    const doctorId = (review.doctor as any)._id.toString();
    await this.updateDoctorRating(doctorId);

    return updated!;
  }

  /**
   * Recalculate and update doctor's average rating
   */
  private async updateDoctorRating(doctorId: string): Promise<void> {
    const { average, count } = await this.reviewRepository.calculateAverageRating(
      new mongoose.Types.ObjectId(doctorId) as any,
    );
    await this.doctorRepository.updateRating(doctorId, average, count);
  }
}
