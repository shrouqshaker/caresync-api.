import { FilterQuery } from 'mongoose';
import { Review } from './review.model';
import { IReview } from '../../shared/types';

export class ReviewRepository {
  async create(data: Partial<IReview>): Promise<IReview> {
    const review = new Review(data);
    return review.save();
  }

  async findById(id: string): Promise<IReview | null> {
    return Review.findById(id)
      .populate('patient', 'name avatar')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .exec();
  }

  async findByDoctorId(
    doctorId: string,
    skip: number = 0,
    limit: number = 10,
  ): Promise<IReview[]> {
    return Review.find({ doctor: doctorId, isVisible: true })
      .populate('patient', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async countByDoctorId(doctorId: string): Promise<number> {
    return Review.countDocuments({ doctor: doctorId, isVisible: true }).exec();
  }

  async findByPatientId(patientId: string, skip: number = 0, limit: number = 10): Promise<IReview[]> {
    return Review.find({ patient: patientId })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async countByPatientId(patientId: string): Promise<number> {
    return Review.countDocuments({ patient: patientId }).exec();
  }

  async findByAppointment(appointmentId: string): Promise<IReview | null> {
    return Review.findOne({ appointment: appointmentId }).exec();
  }

  async updateById(id: string, data: Partial<IReview>): Promise<IReview | null> {
    return Review.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('patient', 'name avatar')
      .exec();
  }

  async deleteById(id: string): Promise<void> {
    await Review.findByIdAndDelete(id).exec();
  }

  /**
   * Calculate average rating for a doctor
   */
  async calculateAverageRating(doctorId: string): Promise<{ average: number; count: number }> {
    const result = await Review.aggregate([
      { $match: { doctor: doctorId as any, isVisible: true } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
        },
      },
    ]).exec();

    if (result.length === 0) {
      return { average: 0, count: 0 };
    }

    return {
      average: Math.round(result[0].averageRating * 10) / 10,
      count: result[0].totalReviews,
    };
  }
}
