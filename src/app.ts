import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import swaggerUi from 'swagger-ui-express';

import { envConfig } from './config/env.config';
import { swaggerSpec } from './config/swagger.config';
import { generalLimiter } from './shared/middleware/rateLimiter.middleware';
import { errorHandler, notFoundHandler } from './shared/middleware/error.middleware';

// Import routes
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/user/user.routes';
import doctorRoutes from './modules/doctor/doctor.routes';
import appointmentRoutes from './modules/appointment/appointment.routes';
import medicalRecordRoutes from './modules/medical-record/medical-record.routes';
import reviewRoutes from './modules/review/review.routes';
import notificationRoutes from './modules/notification/notification.routes';

/**
 * Create and configure Express application
 * Follows the Module pattern for clean app setup
 */
const createApp = (): Application => {
  const app = express();

  // ============================================
  // Security Middleware
  // ============================================
  app.use(helmet({
    contentSecurityPolicy: false, // Disable for Swagger UI
    crossOriginEmbedderPolicy: false,
  }));

  app.use(cors({
    origin: envConfig.FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));

  // ============================================
  // General Middleware
  // ============================================
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(generalLimiter);

  // HTTP request logging (skip in test)
  if (envConfig.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  // ============================================
  // Static Files & Uploads
  // ============================================
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
  app.use(express.static(path.join(process.cwd(), 'public')));

  // ============================================
  // API Documentation (Swagger)
  // ============================================
  if (envConfig.SWAGGER_ENABLED) {
    app.use(
      '/api-docs',
      swaggerUi.serve,
      swaggerUi.setup(swaggerSpec, {
        customCss: `
          .swagger-ui .topbar { display: none; }
          .swagger-ui .info .title { font-size: 2em; }
        `,
        customSiteTitle: 'CareSync API Documentation',
        customfavIcon: '/favicon.ico',
      }),
    );
  }

  // ============================================
  // API Routes
  // ============================================
  const API_PREFIX = '/api/v1';

  app.use(`${API_PREFIX}/auth`, authRoutes);
  app.use(`${API_PREFIX}/users`, userRoutes);
  app.use(`${API_PREFIX}/doctors`, doctorRoutes);
  app.use(`${API_PREFIX}/appointments`, appointmentRoutes);
  app.use(`${API_PREFIX}/medical-records`, medicalRecordRoutes);
  app.use(`${API_PREFIX}/reviews`, reviewRoutes);
  app.use(`${API_PREFIX}/notifications`, notificationRoutes);

  // ============================================
  // Health Check
  // ============================================
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'CareSync API is running',
      environment: envConfig.NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  });

  // ============================================
  // Landing Page (Root)
  // ============================================
  app.get('/', (_req, res) => {
    res.sendFile(path.join(process.cwd(), 'public', 'index.html'));
  });

  // ============================================
  // Error Handling
  // ============================================
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

export default createApp;
