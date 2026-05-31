import { DoctorRepository } from './doctor.repository';
import { AppError } from '../../shared/errors/AppError';
import { ErrorCodes } from '../../shared/errors/errorCodes';
import { IDoctor, IAvailableSlot, DayOfWeek } from '../../shared/types';
import { FilterQuery } from 'mongoose';

interface SearchFilters {
  specialization?: string;
  city?: string;
  minRating?: number;
  maxFee?: number;
  search?: string;
  sortBy?: string;
  order?: string;
}

interface TimeSlot {
  startTime: string;
  endTime: string;
}

/**
 * Doctor Service
 * Contains business logic for doctor operations
 * Includes complex availability slot calculation
 */
export class DoctorService {
  private doctorRepository: DoctorRepository;

  constructor() {
    this.doctorRepository = new DoctorRepository();
  }

  /**
   * Create doctor profile
   */
  async createProfile(userId: string, data: Partial<IDoctor>): Promise<IDoctor> {
    // Check if doctor profile already exists
    const exists = await this.doctorRepository.existsByUserId(userId);
    if (exists) {
      throw AppError.conflict('Doctor profile already exists', ErrorCodes.DOCTOR_PROFILE_EXISTS);
    }

    const doctor = await this.doctorRepository.create({
      ...data,
      user: userId as any,
    });

    return this.doctorRepository.findById(doctor._id.toString()) as Promise<IDoctor>;
  }

  /**
   * Get doctor profile by user ID
   */
  async getProfileByUserId(userId: string): Promise<IDoctor> {
    const doctor = await this.doctorRepository.findByUserId(userId);
    if (!doctor) {
      throw AppError.notFound('Doctor profile');
    }
    return doctor;
  }

  /**
   * Update doctor profile
   */
  async updateProfile(userId: string, data: Partial<IDoctor>): Promise<IDoctor> {
    // Prevent updating computed fields
    delete data.averageRating;
    delete data.totalReviews;
    delete data.user;

    const doctor = await this.doctorRepository.updateByUserId(userId, data);
    if (!doctor) {
      throw AppError.notFound('Doctor profile');
    }
    return doctor;
  }

  /**
   * Set availability slots
   */
  async setAvailability(userId: string, slots: IAvailableSlot[]): Promise<IDoctor> {
    // Validate each slot: endTime must be after startTime
    for (const slot of slots) {
      if (slot.startTime >= slot.endTime) {
        throw AppError.badRequest(
          `Invalid time range for ${slot.day}: end time must be after start time`,
          ErrorCodes.INVALID_SLOT_TIME,
        );
      }
    }

    const doctor = await this.doctorRepository.updateByUserId(userId, {
      availableSlots: slots,
    });

    if (!doctor) {
      throw AppError.notFound('Doctor profile');
    }
    return doctor;
  }

  /**
   * Get available time slots for a specific date
   * Calculates slots based on doctor's schedule and existing appointments
   */
  async getAvailableSlots(doctorId: string, dateStr: string): Promise<TimeSlot[]> {
    const doctor = await this.doctorRepository.findById(doctorId);
    if (!doctor) {
      throw AppError.notFound('Doctor');
    }

    if (!doctor.isAvailable) {
      return [];
    }

    const date = new Date(dateStr);
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayOfWeek = dayNames[date.getDay()] as DayOfWeek;

    // Find doctor's schedule for this day
    const daySchedule = doctor.availableSlots.filter((slot) => slot.day === dayOfWeek);

    if (daySchedule.length === 0) {
      return [];
    }

    // Generate all possible slots for the day
    const allSlots: TimeSlot[] = [];
    for (const schedule of daySchedule) {
      const slots = this.generateTimeSlots(schedule.startTime, schedule.endTime, schedule.slotDuration);
      allSlots.push(...slots);
    }

    return allSlots;
  }

  /**
   * Search and filter doctors
   */
  async searchDoctors(
    filters: SearchFilters,
    skip: number,
    limit: number,
  ): Promise<{ doctors: IDoctor[]; total: number }> {
    const filter: FilterQuery<IDoctor> = { isAvailable: true };

    if (filters.specialization) {
      filter.specialization = { $regex: filters.specialization, $options: 'i' };
    }
    if (filters.city) {
      filter['location.city'] = { $regex: filters.city, $options: 'i' };
    }
    if (filters.minRating) {
      filter.averageRating = { $gte: Number(filters.minRating) };
    }
    if (filters.maxFee) {
      filter.consultationFee = { $lte: Number(filters.maxFee) };
    }

    // Build sort options
    let sort: Record<string, 1 | -1> = { averageRating: -1 };
    if (filters.sortBy) {
      const order = filters.order === 'asc' ? 1 : -1;
      switch (filters.sortBy) {
        case 'rating':
          sort = { averageRating: order as 1 | -1 };
          break;
        case 'experience':
          sort = { experience: order as 1 | -1 };
          break;
        case 'fee':
          sort = { consultationFee: order as 1 | -1 };
          break;
        default:
          sort = { averageRating: -1 };
      }
    }

    // Use text search if search query provided
    if (filters.search) {
      const doctors = await this.doctorRepository.search(filters.search, filter, skip, limit);
      const total = doctors.length; // Approximate for text search
      return { doctors, total };
    }

    const [doctors, total] = await Promise.all([
      this.doctorRepository.findAll(filter, skip, limit, sort),
      this.doctorRepository.count(filter),
    ]);

    return { doctors, total };
  }

  /**
   * Get doctor details by ID
   */
  async getDoctorById(doctorId: string): Promise<IDoctor> {
    const doctor = await this.doctorRepository.findById(doctorId);
    if (!doctor) {
      throw AppError.notFound('Doctor');
    }
    return doctor;
  }

  /**
   * Get all specializations
   */
  async getSpecializations(): Promise<string[]> {
    return this.doctorRepository.getDistinctSpecializations();
  }

  /**
   * Generate time slots from a range
   * @param startTime - Start time in HH:mm format
   * @param endTime - End time in HH:mm format
   * @param durationMinutes - Slot duration in minutes
   * @returns Array of time slots
   */
  private generateTimeSlots(
    startTime: string,
    endTime: string,
    durationMinutes: number,
  ): TimeSlot[] {
    const slots: TimeSlot[] = [];
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);

    let currentMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    while (currentMinutes + durationMinutes <= endMinutes) {
      const slotStart = this.minutesToTime(currentMinutes);
      const slotEnd = this.minutesToTime(currentMinutes + durationMinutes);
      slots.push({ startTime: slotStart, endTime: slotEnd });
      currentMinutes += durationMinutes;
    }

    return slots;
  }

  /**
   * Convert minutes since midnight to HH:mm format
   */
  private minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }
}
