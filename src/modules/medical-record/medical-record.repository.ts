import { FilterQuery } from 'mongoose';
import { MedicalRecord } from './medical-record.model';
import { IMedicalRecord } from '../../shared/types';

export class MedicalRecordRepository {
  async create(data: Partial<IMedicalRecord>): Promise<IMedicalRecord> {
    const record = new MedicalRecord(data);
    return record.save();
  }

  async findById(id: string): Promise<IMedicalRecord | null> {
    return MedicalRecord.findById(id)
      .populate('patient', 'name email phone avatar')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
      .populate('appointment', 'date startTime endTime status')
      .exec();
  }

  async findAll(
    filter: FilterQuery<IMedicalRecord> = {},
    skip: number = 0,
    limit: number = 10,
  ): Promise<IMedicalRecord[]> {
    return MedicalRecord.find(filter)
      .populate('patient', 'name email phone')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .populate('appointment', 'date startTime endTime')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async count(filter: FilterQuery<IMedicalRecord> = {}): Promise<number> {
    return MedicalRecord.countDocuments(filter).exec();
  }

  async updateById(id: string, data: Partial<IMedicalRecord>): Promise<IMedicalRecord | null> {
    return MedicalRecord.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('patient', 'name email phone')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .exec();
  }

  async findByAppointment(appointmentId: string): Promise<IMedicalRecord | null> {
    return MedicalRecord.findOne({ appointment: appointmentId }).exec();
  }
}
