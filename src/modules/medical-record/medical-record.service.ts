import { MedicalRecordRepository } from './medical-record.repository';
import { AppointmentRepository } from '../appointment/appointment.repository';
import { DoctorRepository } from '../doctor/doctor.repository';
import { AppError } from '../../shared/errors/AppError';
import { ErrorCodes } from '../../shared/errors/errorCodes';
import { IMedicalRecord, AppointmentStatus, IUser } from '../../shared/types';
import { FilterQuery } from 'mongoose';

export class MedicalRecordService {
  private recordRepository: MedicalRecordRepository;
  private appointmentRepository: AppointmentRepository;
  private doctorRepository: DoctorRepository;

  constructor() {
    this.recordRepository = new MedicalRecordRepository();
    this.appointmentRepository = new AppointmentRepository();
    this.doctorRepository = new DoctorRepository();
  }

  /**
   * Create a medical record (Doctor only, after completing appointment)
   */
  async createRecord(doctorUserId: string, data: any): Promise<IMedicalRecord> {
    // Verify doctor profile
    const doctor = await this.doctorRepository.findByUserId(doctorUserId);
    if (!doctor) {
      throw AppError.notFound('Doctor profile');
    }

    // Verify appointment exists and is completed
    const appointment = await this.appointmentRepository.findById(data.appointmentId);
    if (!appointment) {
      throw AppError.notFound('Appointment');
    }

    if (appointment.status !== AppointmentStatus.COMPLETED) {
      throw AppError.badRequest('Medical records can only be created for completed appointments');
    }

    // Verify this doctor owns the appointment
    const appointmentDoctorId = (appointment.doctor as any)._id.toString();
    if (appointmentDoctorId !== doctor._id.toString()) {
      throw AppError.forbidden('You can only create records for your own appointments');
    }

    // Check if record already exists for this appointment
    const existing = await this.recordRepository.findByAppointment(data.appointmentId);
    if (existing) {
      throw AppError.conflict('A medical record already exists for this appointment');
    }

    const patientId = (appointment.patient as IUser)._id.toString();

    const record = await this.recordRepository.create({
      patient: patientId as any,
      doctor: doctor._id as any,
      appointment: data.appointmentId as any,
      diagnosis: data.diagnosis,
      symptoms: data.symptoms || [],
      prescriptions: data.prescriptions || [],
      vitalSigns: data.vitalSigns,
      labResults: data.labResults,
      doctorNotes: data.doctorNotes,
      followUpDate: data.followUpDate,
    });

    return this.recordRepository.findById(record._id.toString()) as Promise<IMedicalRecord>;
  }

  /**
   * List medical records with access control
   */
  async listRecords(
    userId: string,
    role: string,
    filters: { patientId?: string },
    skip: number,
    limit: number,
  ): Promise<{ records: IMedicalRecord[]; total: number }> {
    const filter: FilterQuery<IMedicalRecord> = {};

    if (role === 'patient') {
      filter.patient = userId;
    } else if (role === 'doctor') {
      const doctor = await this.doctorRepository.findByUserId(userId);
      if (doctor) {
        filter.doctor = doctor._id;
        if (filters.patientId) {
          filter.patient = filters.patientId;
        }
      }
    } else if (role === 'admin' && filters.patientId) {
      filter.patient = filters.patientId;
    }

    const [records, total] = await Promise.all([
      this.recordRepository.findAll(filter, skip, limit),
      this.recordRepository.count(filter),
    ]);

    return { records, total };
  }

  /**
   * Get record by ID with access control
   */
  async getRecordById(recordId: string, userId: string, role: string): Promise<IMedicalRecord> {
    const record = await this.recordRepository.findById(recordId);
    if (!record) {
      throw AppError.notFound('Medical record');
    }

    if (role !== 'admin') {
      const patientId = (record.patient as IUser)._id.toString();
      const doctorUserId = ((record.doctor as any).user as any)._id.toString();
      if (patientId !== userId && doctorUserId !== userId) {
        throw AppError.forbidden('You do not have access to this record', ErrorCodes.MEDICAL_RECORD_ACCESS_DENIED);
      }
    }

    return record;
  }

  /**
   * Update medical record (Doctor only)
   */
  async updateRecord(recordId: string, doctorUserId: string, data: Partial<IMedicalRecord>): Promise<IMedicalRecord> {
    const record = await this.recordRepository.findById(recordId);
    if (!record) {
      throw AppError.notFound('Medical record');
    }

    const doctorUser = ((record.doctor as any).user as any);
    if (doctorUser._id.toString() !== doctorUserId) {
      throw AppError.forbidden('You can only update your own medical records');
    }

    const updated = await this.recordRepository.updateById(recordId, data);
    return updated!;
  }
}
