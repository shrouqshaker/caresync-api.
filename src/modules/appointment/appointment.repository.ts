import { FilterQuery, UpdateQuery } from 'mongoose';
import { Appointment } from './appointment.model';
import { IAppointment, AppointmentStatus } from '../../shared/types';

/**
 * Appointment Repository
 * Data access layer for Appointment model
 */
export class AppointmentRepository {
  async create(data: Partial<IAppointment>): Promise<IAppointment> {
    const appointment = new Appointment(data);
    return appointment.save();
  }

  async findById(id: string): Promise<IAppointment | null> {
    return Appointment.findById(id)
      .populate('patient', 'name email phone avatar')
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email phone avatar' },
      })
      .exec();
  }

  async findAll(
    filter: FilterQuery<IAppointment> = {},
    skip: number = 0,
    limit: number = 10,
    sort: Record<string, 1 | -1> = { date: -1, startTime: -1 },
  ): Promise<IAppointment[]> {
    return Appointment.find(filter)
      .populate('patient', 'name email phone avatar')
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email phone avatar' },
      })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async count(filter: FilterQuery<IAppointment> = {}): Promise<number> {
    return Appointment.countDocuments(filter).exec();
  }

  async updateById(id: string, data: UpdateQuery<IAppointment>): Promise<IAppointment | null> {
    return Appointment.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('patient', 'name email phone avatar')
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email phone avatar' },
      })
      .exec();
  }

  /**
   * Check for conflicting appointments
   * A conflict exists if another non-cancelled appointment overlaps
   */
  async findConflict(
    doctorId: string,
    date: Date,
    startTime: string,
    endTime: string,
    excludeId?: string,
  ): Promise<IAppointment | null> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const filter: FilterQuery<IAppointment> = {
      doctor: doctorId,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $nin: [AppointmentStatus.CANCELLED] },
      $or: [
        // New slot starts during an existing slot
        { startTime: { $lte: startTime }, endTime: { $gt: startTime } },
        // New slot ends during an existing slot
        { startTime: { $lt: endTime }, endTime: { $gte: endTime } },
        // New slot completely contains an existing slot
        { startTime: { $gte: startTime }, endTime: { $lte: endTime } },
      ],
    };

    if (excludeId) {
      filter._id = { $ne: excludeId };
    }

    return Appointment.findOne(filter).exec();
  }

  /**
   * Find appointments for a specific doctor on a date (non-cancelled)
   */
  async findByDoctorAndDate(doctorId: string, date: Date): Promise<IAppointment[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return Appointment.find({
      doctor: doctorId,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $nin: [AppointmentStatus.CANCELLED] },
    })
      .sort({ startTime: 1 })
      .exec();
  }

  /**
   * Check if patient already has a pending/confirmed appointment with doctor on same date
   */
  async findDuplicate(
    patientId: string,
    doctorId: string,
    date: Date,
  ): Promise<IAppointment | null> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return Appointment.findOne({
      patient: patientId,
      doctor: doctorId,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
    }).exec();
  }

  /**
   * Get appointment statistics
   */
  async getStats(): Promise<Record<string, number>> {
    const stats = await Appointment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]).exec();

    const result: Record<string, number> = { total: 0 };
    for (const stat of stats) {
      result[stat._id] = stat.count;
      result.total += stat.count;
    }
    return result;
  }

  /**
   * Find upcoming appointments for a user
   */
  async findUpcoming(
    userId: string,
    role: string,
    limit: number = 10,
  ): Promise<IAppointment[]> {
    const now = new Date();
    const filter: FilterQuery<IAppointment> = {
      date: { $gte: now },
      status: { $in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
    };

    if (role === 'patient') {
      filter.patient = userId;
    } else if (role === 'doctor') {
      // For doctor, we need to find their doctor profile ID first
      // This will be handled in the service layer
      filter.doctor = userId;
    }

    return Appointment.find(filter)
      .populate('patient', 'name email phone avatar')
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email phone avatar' },
      })
      .sort({ date: 1, startTime: 1 })
      .limit(limit)
      .exec();
  }
}
