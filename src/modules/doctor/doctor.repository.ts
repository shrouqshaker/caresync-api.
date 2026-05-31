import { FilterQuery, UpdateQuery } from 'mongoose';
import { Doctor } from './doctor.model';
import { IDoctor } from '../../shared/types';

/**
 * Doctor Repository
 * Data access layer for Doctor model
 */
export class DoctorRepository {
  async create(data: Partial<IDoctor>): Promise<IDoctor> {
    const doctor = new Doctor(data);
    return doctor.save();
  }

  async findById(id: string): Promise<IDoctor | null> {
    return Doctor.findById(id).populate('user', 'name email phone avatar gender').exec();
  }

  async findByUserId(userId: string): Promise<IDoctor | null> {
    return Doctor.findOne({ user: userId }).populate('user', 'name email phone avatar gender').exec();
  }

  async findAll(
    filter: FilterQuery<IDoctor> = {},
    skip: number = 0,
    limit: number = 10,
    sort: Record<string, 1 | -1> = { averageRating: -1 },
  ): Promise<IDoctor[]> {
    return Doctor.find(filter)
      .populate('user', 'name email phone avatar gender')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async count(filter: FilterQuery<IDoctor> = {}): Promise<number> {
    return Doctor.countDocuments(filter).exec();
  }

  async updateById(id: string, data: UpdateQuery<IDoctor>): Promise<IDoctor | null> {
    return Doctor.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('user', 'name email phone avatar gender')
      .exec();
  }

  async updateByUserId(userId: string, data: UpdateQuery<IDoctor>): Promise<IDoctor | null> {
    return Doctor.findOneAndUpdate({ user: userId }, data, { new: true, runValidators: true })
      .populate('user', 'name email phone avatar gender')
      .exec();
  }

  async existsByUserId(userId: string): Promise<boolean> {
    const count = await Doctor.countDocuments({ user: userId }).exec();
    return count > 0;
  }

  async getDistinctSpecializations(): Promise<string[]> {
    return Doctor.distinct('specialization').exec();
  }

  async updateRating(doctorId: string, averageRating: number, totalReviews: number): Promise<void> {
    await Doctor.findByIdAndUpdate(doctorId, { averageRating, totalReviews }).exec();
  }

  /**
   * Search doctors with text search
   */
  async search(
    searchQuery: string,
    filter: FilterQuery<IDoctor> = {},
    skip: number = 0,
    limit: number = 10,
  ): Promise<IDoctor[]> {
    const query: FilterQuery<IDoctor> = {
      ...filter,
      $text: { $search: searchQuery },
    };

    return Doctor.find(query)
      .populate('user', 'name email phone avatar gender')
      .sort({ score: { $meta: 'textScore' } })
      .skip(skip)
      .limit(limit)
      .exec();
  }
}
