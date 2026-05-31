import mongoose, { Schema } from 'mongoose';
import { IDoctor, DayOfWeek } from '../../shared/types';

const educationSchema = new Schema(
  {
    degree: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
  },
  { _id: false },
);

const availableSlotSchema = new Schema(
  {
    day: {
      type: String,
      enum: Object.values(DayOfWeek),
      required: true,
    },
    startTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:mm format'],
    },
    endTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:mm format'],
    },
    slotDuration: {
      type: Number,
      default: 30,
      min: [15, 'Minimum slot duration is 15 minutes'],
      max: [120, 'Maximum slot duration is 120 minutes'],
    },
  },
  { _id: false },
);

const doctorLocationSchema = new Schema(
  {
    city: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true },
    clinicName: { type: String, required: true, trim: true },
    clinicAddress: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const doctorSchema = new Schema<IDoctor>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      enum: ['Professor', 'Consultant', 'Specialist', 'Resident', 'General Practitioner'],
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1000, 'Bio cannot exceed 1000 characters'],
    },
    experience: {
      type: Number,
      required: [true, 'Years of experience is required'],
      min: [0, 'Experience cannot be negative'],
    },
    education: [educationSchema],
    consultationFee: {
      type: Number,
      required: [true, 'Consultation fee is required'],
      min: [0, 'Fee cannot be negative'],
    },
    availableSlots: [availableSlotSchema],
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    location: {
      type: doctorLocationSchema,
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// ============================================
// Indexes for search performance
// ============================================
doctorSchema.index({ specialization: 1 });
doctorSchema.index({ 'location.city': 1 });
doctorSchema.index({ averageRating: -1 });
doctorSchema.index({ consultationFee: 1 });
doctorSchema.index({ isAvailable: 1 });
doctorSchema.index({ user: 1 });
// Text index for search
doctorSchema.index({ specialization: 'text', 'location.city': 'text', 'location.area': 'text' });

export const Doctor = mongoose.model<IDoctor>('Doctor', doctorSchema);
