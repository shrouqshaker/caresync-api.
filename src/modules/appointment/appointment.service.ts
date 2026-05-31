import { AppointmentRepository } from './appointment.repository';
import { DoctorRepository } from '../doctor/doctor.repository';
import { UserRepository } from '../user/user.repository';
import { AppError } from '../../shared/errors/AppError';
import { ErrorCodes } from '../../shared/errors/errorCodes';
import { IAppointment, AppointmentStatus, AppointmentType, IUser } from '../../shared/types';
import { FilterQuery } from 'mongoose';
import {
  sendAppointmentConfirmationEmail,
  sendAppointmentCancellationEmail,
} from '../../shared/utils/email';

interface BookAppointmentData {
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  type?: AppointmentType;
  reason: string;
}

interface ListFilters {
  status?: AppointmentStatus;
  fromDate?: string;
  toDate?: string;
}

/**
 * Appointment Service
 * Contains the core business logic for appointment management
 * This is the most complex service - handles scheduling, conflict detection, and status transitions
 */
export class AppointmentService {
  private appointmentRepository: AppointmentRepository;
  private doctorRepository: DoctorRepository;
  private userRepository: UserRepository;

  constructor() {
    this.appointmentRepository = new AppointmentRepository();
    this.doctorRepository = new DoctorRepository();
    this.userRepository = new UserRepository();
  }

  /**
   * Book a new appointment
   * Performs multiple validations:
   * 1. Doctor exists and is available
   * 2. Appointment date is in the future
   * 3. Time slot is within doctor's working hours
   * 4. No conflicting appointments
   * 5. No duplicate bookings
   */
  async bookAppointment(patientId: string, data: BookAppointmentData): Promise<IAppointment> {
    // 1. Verify doctor exists and is available
    const doctor = await this.doctorRepository.findById(data.doctorId);
    if (!doctor) {
      throw AppError.notFound('Doctor');
    }
    if (!doctor.isAvailable) {
      throw AppError.badRequest('Doctor is not currently available', ErrorCodes.DOCTOR_NOT_AVAILABLE);
    }

    // 2. Validate appointment date is in the future
    const appointmentDate = new Date(data.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (appointmentDate < today) {
      throw AppError.badRequest(
        'Appointment date must be in the future',
        ErrorCodes.APPOINTMENT_PAST_DATE,
      );
    }

    // 3. Validate time slot is within doctor's working hours
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayOfWeek = dayNames[appointmentDate.getDay()];
    const daySchedule = doctor.availableSlots.filter((slot) => slot.day === dayOfWeek);

    if (daySchedule.length === 0) {
      throw AppError.badRequest(
        `Doctor is not available on ${dayOfWeek}`,
        ErrorCodes.SLOT_NOT_AVAILABLE,
      );
    }

    const isWithinSchedule = daySchedule.some(
      (slot) => data.startTime >= slot.startTime && data.endTime <= slot.endTime,
    );

    if (!isWithinSchedule) {
      throw AppError.badRequest(
        'Selected time slot is outside doctor\'s working hours',
        ErrorCodes.INVALID_SLOT_TIME,
      );
    }

    // 4. Check for conflicting appointments
    const conflict = await this.appointmentRepository.findConflict(
      data.doctorId,
      appointmentDate,
      data.startTime,
      data.endTime,
    );

    if (conflict) {
      throw AppError.conflict(
        'This time slot is already booked. Please choose a different time.',
        ErrorCodes.APPOINTMENT_CONFLICT,
      );
    }

    // 5. Check for duplicate booking
    const duplicate = await this.appointmentRepository.findDuplicate(
      patientId,
      data.doctorId,
      appointmentDate,
    );

    if (duplicate) {
      throw AppError.conflict(
        'You already have an appointment with this doctor on this date',
        ErrorCodes.APPOINTMENT_ALREADY_BOOKED,
      );
    }

    // Create the appointment
    const appointment = await this.appointmentRepository.create({
      patient: patientId as any,
      doctor: data.doctorId as any,
      date: appointmentDate,
      startTime: data.startTime,
      endTime: data.endTime,
      status: AppointmentStatus.PENDING,
      type: data.type || AppointmentType.FIRST_VISIT,
      reason: data.reason,
      fee: doctor.consultationFee,
    });

    return this.appointmentRepository.findById(appointment._id.toString()) as Promise<IAppointment>;
  }

  /**
   * Get appointment by ID with access control
   */
  async getAppointmentById(appointmentId: string, userId: string, role: string): Promise<IAppointment> {
    const appointment = await this.appointmentRepository.findById(appointmentId);
    if (!appointment) {
      throw AppError.notFound('Appointment');
    }

    // Access control: only the patient, doctor, or admin can view
    if (role !== 'admin') {
      const patientId = (appointment.patient as IUser)._id.toString();
      const doctorUserId = ((appointment.doctor as any).user as any)._id.toString();

      if (patientId !== userId && doctorUserId !== userId) {
        throw AppError.forbidden('You do not have access to this appointment');
      }
    }

    return appointment;
  }

  /**
   * List appointments based on user role
   */
  async listAppointments(
    userId: string,
    role: string,
    filters: ListFilters,
    skip: number,
    limit: number,
  ): Promise<{ appointments: IAppointment[]; total: number }> {
    const filter: FilterQuery<IAppointment> = {};

    // Role-based filtering
    if (role === 'patient') {
      filter.patient = userId;
    } else if (role === 'doctor') {
      const doctor = await this.doctorRepository.findByUserId(userId);
      if (doctor) {
        filter.doctor = doctor._id;
      }
    }
    // Admin sees all

    // Apply filters
    if (filters.status) {
      filter.status = filters.status;
    }
    if (filters.fromDate || filters.toDate) {
      filter.date = {};
      if (filters.fromDate) {
        filter.date.$gte = new Date(filters.fromDate);
      }
      if (filters.toDate) {
        filter.date.$lte = new Date(filters.toDate);
      }
    }

    const [appointments, total] = await Promise.all([
      this.appointmentRepository.findAll(filter, skip, limit),
      this.appointmentRepository.count(filter),
    ]);

    return { appointments, total };
  }

  /**
   * Confirm appointment (Doctor only)
   * Status transition: pending -> confirmed
   */
  async confirmAppointment(appointmentId: string, doctorUserId: string): Promise<IAppointment> {
    const appointment = await this.appointmentRepository.findById(appointmentId);
    if (!appointment) {
      throw AppError.notFound('Appointment');
    }

    // Verify doctor ownership
    const doctorUser = ((appointment.doctor as any).user as any);
    if (doctorUser._id.toString() !== doctorUserId) {
      throw AppError.forbidden('You can only confirm your own appointments');
    }

    if (appointment.status !== AppointmentStatus.PENDING) {
      throw AppError.badRequest(
        `Cannot confirm appointment with status: ${appointment.status}`,
        ErrorCodes.APPOINTMENT_CANNOT_CONFIRM,
      );
    }

    const updated = await this.appointmentRepository.updateById(appointmentId, {
      status: AppointmentStatus.CONFIRMED,
    });

    // Send confirmation email to patient
    const patient = appointment.patient as IUser;
    const doctorName = doctorUser.name;
    const dateStr = appointment.date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    sendAppointmentConfirmationEmail(
      patient.email,
      patient.name,
      doctorName,
      dateStr,
      appointment.startTime,
    ).catch(() => {});

    return updated!;
  }

  /**
   * Complete appointment (Doctor only)
   * Status transition: confirmed -> completed
   */
  async completeAppointment(
    appointmentId: string,
    doctorUserId: string,
    notes?: string,
  ): Promise<IAppointment> {
    const appointment = await this.appointmentRepository.findById(appointmentId);
    if (!appointment) {
      throw AppError.notFound('Appointment');
    }

    const doctorUser = ((appointment.doctor as any).user as any);
    if (doctorUser._id.toString() !== doctorUserId) {
      throw AppError.forbidden('You can only complete your own appointments');
    }

    if (appointment.status !== AppointmentStatus.CONFIRMED) {
      throw AppError.badRequest(
        `Cannot complete appointment with status: ${appointment.status}`,
        ErrorCodes.APPOINTMENT_CANNOT_COMPLETE,
      );
    }

    const updateData: Record<string, unknown> = {
      status: AppointmentStatus.COMPLETED,
    };
    if (notes) {
      updateData.notes = notes;
    }

    return (await this.appointmentRepository.updateById(appointmentId, updateData))!;
  }

  /**
   * Cancel appointment (Patient or Doctor)
   * Status transition: pending/confirmed -> cancelled
   */
  async cancelAppointment(
    appointmentId: string,
    userId: string,
    role: string,
    reason?: string,
  ): Promise<IAppointment> {
    const appointment = await this.appointmentRepository.findById(appointmentId);
    if (!appointment) {
      throw AppError.notFound('Appointment');
    }

    // Verify access
    const patientId = (appointment.patient as IUser)._id.toString();
    const doctorUser = ((appointment.doctor as any).user as any);
    const doctorUserId = doctorUser._id.toString();

    if (role !== 'admin' && patientId !== userId && doctorUserId !== userId) {
      throw AppError.forbidden('You do not have access to this appointment');
    }

    // Only pending or confirmed can be cancelled
    if (![AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED].includes(appointment.status)) {
      throw AppError.badRequest(
        `Cannot cancel appointment with status: ${appointment.status}`,
        ErrorCodes.APPOINTMENT_CANNOT_CANCEL,
      );
    }

    let cancelledBy: 'patient' | 'doctor' | 'admin' = 'patient';
    if (role === 'admin') {
      cancelledBy = 'admin';
    } else if (doctorUserId === userId) {
      cancelledBy = 'doctor';
    }

    const updated = await this.appointmentRepository.updateById(appointmentId, {
      status: AppointmentStatus.CANCELLED,
      cancellationReason: reason || 'No reason provided',
      cancelledBy,
    });

    // Send cancellation email
    const patient = appointment.patient as IUser;
    const dateStr = appointment.date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    sendAppointmentCancellationEmail(
      patient.email,
      patient.name,
      doctorUser.name,
      dateStr,
      reason,
    ).catch(() => {});

    return updated!;
  }

  /**
   * Get upcoming appointments for the current user
   */
  async getUpcomingAppointments(userId: string, role: string): Promise<IAppointment[]> {
    if (role === 'doctor') {
      const doctor = await this.doctorRepository.findByUserId(userId);
      if (!doctor) {
        return [];
      }
      return this.appointmentRepository.findUpcoming(doctor._id.toString(), role);
    }
    return this.appointmentRepository.findUpcoming(userId, role);
  }

  /**
   * Get appointment statistics (Admin)
   */
  async getStats(): Promise<Record<string, number>> {
    return this.appointmentRepository.getStats();
  }
}
