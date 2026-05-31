import nodemailer, { Transporter } from 'nodemailer';
import { envConfig } from '../../config/env.config';
import { logger } from './logger';

/**
 * Email service using Nodemailer
 * Implements Strategy pattern for different email types
 */

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

let transporter: Transporter;

/**
 * Initialize the email transporter
 */
const getTransporter = (): Transporter => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: envConfig.EMAIL_HOST,
      port: envConfig.EMAIL_PORT,
      auth: {
        user: envConfig.EMAIL_USER,
        pass: envConfig.EMAIL_PASS,
      },
    });
  }
  return transporter;
};

/**
 * Send an email
 */
export const sendEmail = async (options: EmailOptions): Promise<void> => {
  try {
    const mailTransporter = getTransporter();
    await mailTransporter.sendMail({
      from: `"CareSync" <${envConfig.EMAIL_FROM}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    logger.info(`Email sent successfully to ${options.to}`);
  } catch (error) {
    logger.error(`Failed to send email to ${options.to}: ${error}`);
    // Don't throw - email failures shouldn't break the main flow
  }
};

// ============================================
// Email Templates
// ============================================

const baseTemplate = (content: string): string => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f7fa; }
    .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #0ea5e9, #6366f1); padding: 30px; text-align: center; }
    .header h1 { color: #ffffff; margin: 0; font-size: 28px; }
    .header p { color: rgba(255,255,255,0.9); margin: 5px 0 0; font-size: 14px; }
    .content { padding: 30px; color: #374151; line-height: 1.6; }
    .btn { display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #0ea5e9, #6366f1); color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
    .footer { padding: 20px 30px; background-color: #f9fafb; text-align: center; color: #9ca3af; font-size: 12px; }
    .info-box { background-color: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 15px; border-radius: 0 8px 8px 0; margin: 15px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🏥 CareSync</h1>
      <p>Healthcare Appointment Management</p>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} CareSync. All rights reserved.</p>
      <p>This is an automated message, please do not reply.</p>
    </div>
  </div>
</body>
</html>
`;

/**
 * Welcome email after registration
 */
export const sendWelcomeEmail = async (to: string, name: string): Promise<void> => {
  const html = baseTemplate(`
    <h2>Welcome to CareSync, ${name}! 🎉</h2>
    <p>Your account has been successfully created. You can now:</p>
    <ul>
      <li>Search and book appointments with top doctors</li>
      <li>Manage your medical records securely</li>
      <li>Get appointment reminders and notifications</li>
    </ul>
    <p>Get started by logging in to your account:</p>
    <a href="${envConfig.FRONTEND_URL}/login" class="btn">Log In to CareSync</a>
  `);

  await sendEmail({ to, subject: 'Welcome to CareSync! 🏥', html });
};

/**
 * Password reset email
 */
export const sendPasswordResetEmail = async (
  to: string,
  name: string,
  resetToken: string,
): Promise<void> => {
  const resetUrl = `${envConfig.FRONTEND_URL}/reset-password/${resetToken}`;
  const html = baseTemplate(`
    <h2>Password Reset Request</h2>
    <p>Hi ${name},</p>
    <p>We received a request to reset your password. Click the button below to set a new password:</p>
    <a href="${resetUrl}" class="btn">Reset Password</a>
    <div class="info-box">
      <strong>⏰ This link expires in 1 hour.</strong><br>
      If you didn't request a password reset, please ignore this email.
    </div>
  `);

  await sendEmail({ to, subject: 'Password Reset - CareSync', html });
};

/**
 * Appointment confirmation email
 */
export const sendAppointmentConfirmationEmail = async (
  to: string,
  patientName: string,
  doctorName: string,
  date: string,
  time: string,
): Promise<void> => {
  const html = baseTemplate(`
    <h2>Appointment Confirmed! ✅</h2>
    <p>Hi ${patientName},</p>
    <p>Your appointment has been confirmed:</p>
    <div class="info-box">
      <strong>👨‍⚕️ Doctor:</strong> Dr. ${doctorName}<br>
      <strong>📅 Date:</strong> ${date}<br>
      <strong>🕐 Time:</strong> ${time}
    </div>
    <p>Please arrive 10 minutes before your scheduled time.</p>
  `);

  await sendEmail({ to, subject: 'Appointment Confirmed - CareSync', html });
};

/**
 * Appointment cancellation email
 */
export const sendAppointmentCancellationEmail = async (
  to: string,
  name: string,
  doctorName: string,
  date: string,
  reason?: string,
): Promise<void> => {
  const html = baseTemplate(`
    <h2>Appointment Cancelled</h2>
    <p>Hi ${name},</p>
    <p>Your appointment with Dr. ${doctorName} on ${date} has been cancelled.</p>
    ${reason ? `<div class="info-box"><strong>Reason:</strong> ${reason}</div>` : ''}
    <p>You can book a new appointment at any time:</p>
    <a href="${envConfig.FRONTEND_URL}/doctors" class="btn">Find a Doctor</a>
  `);

  await sendEmail({ to, subject: 'Appointment Cancelled - CareSync', html });
};

/**
 * Appointment reminder email
 */
export const sendAppointmentReminderEmail = async (
  to: string,
  patientName: string,
  doctorName: string,
  date: string,
  time: string,
): Promise<void> => {
  const html = baseTemplate(`
    <h2>Appointment Reminder ⏰</h2>
    <p>Hi ${patientName},</p>
    <p>This is a reminder for your upcoming appointment:</p>
    <div class="info-box">
      <strong>👨‍⚕️ Doctor:</strong> Dr. ${doctorName}<br>
      <strong>📅 Date:</strong> ${date}<br>
      <strong>🕐 Time:</strong> ${time}
    </div>
    <p>Please arrive 10 minutes before your scheduled time.</p>
  `);

  await sendEmail({ to, subject: 'Appointment Reminder - CareSync', html });
};
