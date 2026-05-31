import { User } from '../../src/modules/user/user.model';
import { Doctor } from '../../src/modules/doctor/doctor.model';
import { Appointment } from '../../src/modules/appointment/appointment.model';
import { IUser, UserRole, Gender, DayOfWeek, AppointmentStatus, AppointmentType } from '../../src/shared/types';
import { generateAccessToken } from '../../src/shared/utils/token';

/**
 * Test data factories
 * Creates consistent test data for unit and integration tests
 */

export const createTestUser = async (overrides: Partial<IUser> = {}) => {
  const defaultData = {
    name: 'Test User',
    email: `test-${Date.now()}@example.com`,
    password: 'TestPass@123',
    role: UserRole.PATIENT,
    gender: Gender.MALE,
    isActive: true,
    isEmailVerified: true,
    ...overrides,
  };

  const user = await User.create(defaultData);
  const token = generateAccessToken({ userId: user._id.toString(), role: user.role });

  return { user, token };
};

export const createTestDoctor = async (overrides: Record<string, any> = {}) => {
  const { user, token } = await createTestUser({ role: UserRole.DOCTOR, ...overrides.user });

  const doctorData = {
    user: user._id,
    specialization: 'Cardiology',
    title: 'Consultant',
    bio: 'Test doctor bio',
    experience: 10,
    consultationFee: 300,
    education: [{ degree: 'MD', institution: 'Test University', year: 2015 }],
    availableSlots: [
      { day: DayOfWeek.SUNDAY, startTime: '09:00', endTime: '17:00', slotDuration: 30 },
      { day: DayOfWeek.MONDAY, startTime: '09:00', endTime: '17:00', slotDuration: 30 },
      { day: DayOfWeek.TUESDAY, startTime: '09:00', endTime: '17:00', slotDuration: 30 },
    ],
    location: {
      city: 'Cairo',
      area: 'Nasr City',
      clinicName: 'Test Clinic',
      clinicAddress: '123 Test St',
    },
    isAvailable: true,
    ...overrides.doctor,
  };

  const doctor = await Doctor.create(doctorData);
  return { user, doctor, token };
};

export const createTestAppointment = async (
  patientId: string,
  doctorId: string,
  overrides: Record<string, any> = {},
) => {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 7);

  const appointmentData = {
    patient: patientId,
    doctor: doctorId,
    date: futureDate,
    startTime: '10:00',
    endTime: '10:30',
    status: AppointmentStatus.PENDING,
    type: AppointmentType.FIRST_VISIT,
    reason: 'Test appointment',
    fee: 300,
    ...overrides,
  };

  return Appointment.create(appointmentData);
};

export const createTestAdmin = async () => {
  return createTestUser({ role: UserRole.ADMIN, name: 'Admin User' });
};
