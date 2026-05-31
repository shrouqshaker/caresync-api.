import mongoose from 'mongoose';
import { User } from '../../modules/user/user.model';
import { Doctor } from '../../modules/doctor/doctor.model';
import { envConfig } from '../../config/env.config';
import { UserRole, Gender, DayOfWeek } from '../../shared/types';

const specializations = [
  'Cardiology',
  'Dermatology',
  'Pediatrics',
  'Orthopedics',
  'Neurology',
  'Ophthalmology',
  'Dentistry',
  'Psychiatry',
  'Gynecology',
  'Urology',
  'ENT (Ear, Nose & Throat)',
  'General Surgery',
  'Internal Medicine',
  'Gastroenterology',
  'Pulmonology',
];

const doctorsData = [
  {
    user: { name: 'Dr. Ahmed Hassan', email: 'ahmed.hassan@caresync.com', phone: '+201001234567', gender: Gender.MALE },
    doctor: {
      specialization: 'Cardiology',
      title: 'Consultant' as const,
      bio: 'Experienced cardiologist with over 15 years in interventional cardiology and heart disease management.',
      experience: 15,
      consultationFee: 400,
      education: [{ degree: 'MD Cardiology', institution: 'Cairo University', year: 2010 }],
      location: { city: 'Cairo', area: 'Nasr City', clinicName: 'Heart Care Clinic', clinicAddress: '15 Abbas El-Akkad St' },
    },
  },
  {
    user: { name: 'Dr. Sara Mohamed', email: 'sara.mohamed@caresync.com', phone: '+201002345678', gender: Gender.FEMALE },
    doctor: {
      specialization: 'Dermatology',
      title: 'Specialist' as const,
      bio: 'Specialized in skin disorders, cosmetic dermatology, and laser treatments.',
      experience: 8,
      consultationFee: 300,
      education: [{ degree: 'MD Dermatology', institution: 'Ain Shams University', year: 2016 }],
      location: { city: 'Cairo', area: 'Heliopolis', clinicName: 'Skin Glow Center', clinicAddress: '22 Merghani St' },
    },
  },
  {
    user: { name: 'Dr. Mohamed Ali', email: 'mohamed.ali@caresync.com', phone: '+201003456789', gender: Gender.MALE },
    doctor: {
      specialization: 'Pediatrics',
      title: 'Professor' as const,
      bio: 'Professor of Pediatrics with expertise in childhood diseases and neonatal care.',
      experience: 20,
      consultationFee: 500,
      education: [{ degree: 'PhD Pediatrics', institution: 'Alexandria University', year: 2005 }],
      location: { city: 'Alexandria', area: 'Smouha', clinicName: 'Kids Health Center', clinicAddress: '8 14th of May St' },
    },
  },
  {
    user: { name: 'Dr. Fatima Ibrahim', email: 'fatima.ibrahim@caresync.com', phone: '+201004567890', gender: Gender.FEMALE },
    doctor: {
      specialization: 'Gynecology',
      title: 'Consultant' as const,
      bio: 'Consultant OB/GYN specializing in high-risk pregnancies and minimally invasive surgery.',
      experience: 12,
      consultationFee: 450,
      education: [{ degree: 'MD Obstetrics & Gynecology', institution: 'Cairo University', year: 2012 }],
      location: { city: 'Cairo', area: 'Maadi', clinicName: 'Women Health Clinic', clinicAddress: '5 Road 9' },
    },
  },
  {
    user: { name: 'Dr. Omar Khalil', email: 'omar.khalil@caresync.com', phone: '+201005678901', gender: Gender.MALE },
    doctor: {
      specialization: 'Orthopedics',
      title: 'Specialist' as const,
      bio: 'Orthopedic surgeon specializing in sports medicine and joint replacement.',
      experience: 10,
      consultationFee: 350,
      education: [{ degree: 'MD Orthopedic Surgery', institution: 'Ain Shams University', year: 2014 }],
      location: { city: 'Cairo', area: 'Dokki', clinicName: 'Bone & Joint Center', clinicAddress: '30 Tahrir St' },
    },
  },
];

const defaultAvailability = [
  { day: DayOfWeek.SUNDAY, startTime: '09:00', endTime: '15:00', slotDuration: 30 },
  { day: DayOfWeek.MONDAY, startTime: '09:00', endTime: '15:00', slotDuration: 30 },
  { day: DayOfWeek.TUESDAY, startTime: '10:00', endTime: '16:00', slotDuration: 30 },
  { day: DayOfWeek.WEDNESDAY, startTime: '09:00', endTime: '14:00', slotDuration: 30 },
  { day: DayOfWeek.THURSDAY, startTime: '11:00', endTime: '17:00', slotDuration: 30 },
];

async function seed() {
  try {
    await mongoose.connect(envConfig.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Doctor.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@caresync.com',
      password: 'Admin@123456',
      role: UserRole.ADMIN,
      isEmailVerified: true,
      isActive: true,
    });
    console.log(`✅ Admin created: ${admin.email}`);

    // Create patient users
    const patient1 = await User.create({
      name: 'Shrouk Shaker',
      email: 'patient@caresync.com',
      password: 'Patient@123456',
      role: UserRole.PATIENT,
      phone: '+201112345678',
      gender: Gender.FEMALE,
      isEmailVerified: true,
      isActive: true,
      address: { city: 'Cairo', area: 'Qalyubia' },
    });
    console.log(`✅ Patient created: ${patient1.email}`);

    const patient2 = await User.create({
      name: 'Ali Mostafa',
      email: 'ali.mostafa@caresync.com',
      password: 'Patient@123456',
      role: UserRole.PATIENT,
      phone: '+201198765432',
      gender: Gender.MALE,
      isEmailVerified: true,
      isActive: true,
    });
    console.log(`✅ Patient created: ${patient2.email}`);

    // Create doctors
    for (const docData of doctorsData) {
      const user = await User.create({
        ...docData.user,
        password: 'Doctor@123456',
        role: UserRole.DOCTOR,
        isEmailVerified: true,
        isActive: true,
      });

      await Doctor.create({
        ...docData.doctor,
        user: user._id,
        availableSlots: defaultAvailability,
        averageRating: Math.round((3.5 + Math.random() * 1.5) * 10) / 10,
        totalReviews: Math.floor(Math.random() * 50) + 5,
      });

      console.log(`✅ Doctor created: ${user.name} (${docData.doctor.specialization})`);
    }

    console.log('\n🎉 Seeding completed successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('  Admin:   admin@caresync.com / Admin@123456');
    console.log('  Patient: patient@caresync.com / Patient@123456');
    console.log('  Doctor:  ahmed.hassan@caresync.com / Doctor@123456');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
