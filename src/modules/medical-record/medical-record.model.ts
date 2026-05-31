import mongoose, { Schema } from 'mongoose';
import { IMedicalRecord } from '../../shared/types';

const prescriptionSchema = new Schema(
  {
    medication: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    frequency: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    notes: { type: String, trim: true },
  },
  { _id: false },
);

const vitalSignsSchema = new Schema(
  {
    bloodPressure: { type: String, trim: true },
    heartRate: { type: Number, min: 0 },
    temperature: { type: Number, min: 0 },
    weight: { type: Number, min: 0 },
  },
  { _id: false },
);

const medicalRecordSchema = new Schema<IMedicalRecord>(
  {
    patient: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctor: {
      type: Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    appointment: {
      type: Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
    },
    diagnosis: {
      type: String,
      required: [true, 'Diagnosis is required'],
      trim: true,
    },
    symptoms: [{ type: String, trim: true }],
    prescriptions: [prescriptionSchema],
    vitalSigns: vitalSignsSchema,
    labResults: { type: String, trim: true },
    doctorNotes: { type: String, trim: true, maxlength: 2000 },
    attachments: [{ type: String }],
    followUpDate: { type: Date },
  },
  {
    timestamps: true,
  },
);

medicalRecordSchema.index({ patient: 1, createdAt: -1 });
medicalRecordSchema.index({ doctor: 1 });
medicalRecordSchema.index({ appointment: 1 });

export const MedicalRecord = mongoose.model<IMedicalRecord>('MedicalRecord', medicalRecordSchema);
