import { Document, Types } from 'mongoose';

// ============================================
// Enums
// ============================================

export enum UserRole {
  PATIENT = 'patient',
  DOCTOR = 'doctor',
  ADMIN = 'admin',
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
}

export enum AppointmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no-show',
}

export enum AppointmentType {
  FIRST_VISIT = 'first-visit',
  FOLLOW_UP = 'follow-up',
  CONSULTATION = 'consultation',
}

export enum DayOfWeek {
  SUNDAY = 'sunday',
  MONDAY = 'monday',
  TUESDAY = 'tuesday',
  WEDNESDAY = 'wednesday',
  THURSDAY = 'thursday',
  FRIDAY = 'friday',
  SATURDAY = 'saturday',
}

export enum NotificationType {
  APPOINTMENT_BOOKED = 'appointment_booked',
  APPOINTMENT_CONFIRMED = 'appointment_confirmed',
  APPOINTMENT_CANCELLED = 'appointment_cancelled',
  APPOINTMENT_REMINDER = 'appointment_reminder',
  APPOINTMENT_COMPLETED = 'appointment_completed',
  REVIEW_RECEIVED = 'review_received',
  PASSWORD_RESET = 'password_reset',
  WELCOME = 'welcome',
}

// ============================================
// Interfaces
// ============================================

export interface IAddress {
  city: string;
  area: string;
  street?: string;
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  gender?: Gender;
  dateOfBirth?: Date;
  avatar?: string;
  address?: IAddress;
  isEmailVerified: boolean;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IEducation {
  degree: string;
  institution: string;
  year: number;
}

export interface IAvailableSlot {
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  slotDuration: number;
}

export interface IDoctorLocation {
  city: string;
  area: string;
  clinicName: string;
  clinicAddress: string;
}

export interface IDoctor extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId | IUser;
  specialization: string;
  title: string;
  bio?: string;
  experience: number;
  education: IEducation[];
  consultationFee: number;
  availableSlots: IAvailableSlot[];
  averageRating: number;
  totalReviews: number;
  isAvailable: boolean;
  location: IDoctorLocation;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAppointment extends Document {
  _id: Types.ObjectId;
  patient: Types.ObjectId | IUser;
  doctor: Types.ObjectId | IDoctor;
  date: Date;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  type: AppointmentType;
  reason: string;
  notes?: string;
  cancellationReason?: string;
  cancelledBy?: 'patient' | 'doctor' | 'admin';
  fee: number;
  isPaid: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPrescription {
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes?: string;
}

export interface IVitalSigns {
  bloodPressure?: string;
  heartRate?: number;
  temperature?: number;
  weight?: number;
}

export interface IMedicalRecord extends Document {
  _id: Types.ObjectId;
  patient: Types.ObjectId | IUser;
  doctor: Types.ObjectId | IDoctor;
  appointment: Types.ObjectId | IAppointment;
  diagnosis: string;
  symptoms: string[];
  prescriptions: IPrescription[];
  vitalSigns?: IVitalSigns;
  labResults?: string;
  doctorNotes?: string;
  attachments: string[];
  followUpDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IReview extends Document {
  _id: Types.ObjectId;
  patient: Types.ObjectId | IUser;
  doctor: Types.ObjectId | IDoctor;
  appointment: Types.ObjectId | IAppointment;
  rating: number;
  comment?: string;
  isVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface INotification extends Document {
  _id: Types.ObjectId;
  recipient: Types.ObjectId | IUser;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}
