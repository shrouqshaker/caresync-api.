import request from 'supertest';
import createApp from '../../src/app';
import { createTestUser, createTestDoctor, createTestAdmin } from '../helpers/factories';
import '../helpers/setup';

const app = createApp();

describe('Auth Endpoints', () => {
  describe('POST /api/v1/auth/register', () => {
    it('should register a new patient successfully', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'New Patient',
          email: 'newpatient@test.com',
          password: 'SecurePass@123',
          role: 'patient',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.name).toBe('New Patient');
      expect(res.body.data.user.email).toBe('newpatient@test.com');
      expect(res.body.data.user.role).toBe('patient');
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.refreshToken).toBeDefined();
      // Password should not be returned
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('should register a new doctor successfully', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'New Doctor',
          email: 'newdoctor@test.com',
          password: 'SecurePass@123',
          role: 'doctor',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.user.role).toBe('doctor');
    });

    it('should fail with duplicate email', async () => {
      await createTestUser({ email: 'duplicate@test.com' });

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Duplicate User',
          email: 'duplicate@test.com',
          password: 'SecurePass@123',
        });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('should fail with weak password', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Weak Pass User',
          email: 'weakpass@test.com',
          password: '12345',
        });

      expect(res.status).toBe(400);
      expect(res.body.errorCode).toBe('VALIDATION_ERROR');
    });

    it('should fail with invalid email', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Bad Email',
          email: 'not-an-email',
          password: 'SecurePass@123',
        });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login successfully with correct credentials', async () => {
      // Create user first
      await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Login Test',
          email: 'logintest@test.com',
          password: 'SecurePass@123',
        });

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'logintest@test.com',
          password: 'SecurePass@123',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.refreshToken).toBeDefined();
    });

    it('should fail with wrong password', async () => {
      await createTestUser({ email: 'wrongpass@test.com' });

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'wrongpass@test.com',
          password: 'WrongPassword@123',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should fail with non-existent email', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'SomePass@123',
        });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    it('should return current user profile', async () => {
      const { token } = await createTestUser({ email: 'me@test.com' });

      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.email).toBe('me@test.com');
    });

    it('should fail without token', async () => {
      const res = await request(app).get('/api/v1/auth/me');

      expect(res.status).toBe(401);
    });

    it('should fail with invalid token', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/v1/auth/change-password', () => {
    it('should change password successfully', async () => {
      // Register user
      const registerRes = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Change Pass',
          email: 'changepass@test.com',
          password: 'OldPass@123',
        });

      const token = registerRes.body.data.accessToken;

      const res = await request(app)
        .post('/api/v1/auth/change-password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'OldPass@123',
          newPassword: 'NewPass@123',
        });

      expect(res.status).toBe(200);

      // Verify new password works
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'changepass@test.com',
          password: 'NewPass@123',
        });

      expect(loginRes.status).toBe(200);
    });
  });
});

describe('Doctor Endpoints', () => {
  describe('GET /api/v1/doctors', () => {
    it('should return list of doctors', async () => {
      await createTestDoctor();

      const res = await request(app).get('/api/v1/doctors');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });
});

describe('Appointment Endpoints', () => {
  describe('POST /api/v1/appointments', () => {
    it('should book an appointment successfully', async () => {
      const { doctor } = await createTestDoctor();
      const { token } = await createTestUser({ email: 'patient-booking@test.com' });

      // Get a future date that matches doctor's availability (Sunday=0, Monday=1, Tuesday=2)
      const futureDate = new Date();
      // Find next Sunday
      while (futureDate.getDay() !== 0) {
        futureDate.setDate(futureDate.getDate() + 1);
      }
      futureDate.setDate(futureDate.getDate() + 7); // Next week to be safe

      const res = await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${token}`)
        .send({
          doctorId: doctor._id.toString(),
          date: futureDate.toISOString().split('T')[0],
          startTime: '10:00',
          endTime: '10:30',
          reason: 'Regular checkup',
          type: 'first-visit',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('pending');
    });
  });
});

describe('Health Check', () => {
  it('should return healthy status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('CareSync API is running');
  });
});
