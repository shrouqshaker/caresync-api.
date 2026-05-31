import swaggerJSDoc from 'swagger-jsdoc';
import { envConfig } from './env.config';

const swaggerDefinition: swaggerJSDoc.OAS3Definition = {
  openapi: '3.0.0',
  info: {
    title: 'CareSync API',
    version: '1.0.0',
    description: `
## Healthcare Appointment & Patient Management REST API

CareSync is a comprehensive healthcare management platform that enables:
- **Patients** to search for doctors, book appointments, and manage their medical records
- **Doctors** to manage their availability, appointments, and patient records
- **Admins** to oversee the entire system with analytics and user management

### Authentication
Most endpoints require a JWT Bearer token. Obtain one via the \`/auth/login\` endpoint.

### Rate Limiting
API requests are rate-limited to ${envConfig.RATE_LIMIT_MAX_REQUESTS} requests per ${envConfig.RATE_LIMIT_WINDOW_MS / 60000} minutes.
    `,
    contact: {
      name: 'Shrouk Shaker',
      email: 'shroukshaker98@gmail.com',
      url: 'https://github.com/shroukshaker',
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  },
  servers: [
    {
      url: `http://localhost:${envConfig.PORT}/api/v1`,
      description: 'Development Server',
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT token',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          errorCode: { type: 'string' },
          ...(envConfig.NODE_ENV === 'development' && {
            stack: { type: 'string' },
          }),
        },
      },
      PaginationMeta: {
        type: 'object',
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          total: { type: 'integer', example: 50 },
          totalPages: { type: 'integer', example: 5 },
          hasNextPage: { type: 'boolean', example: true },
          hasPrevPage: { type: 'boolean', example: false },
        },
      },
    },
  },
  tags: [
    { name: 'Auth', description: 'Authentication & authorization endpoints' },
    { name: 'Users', description: 'User profile management' },
    { name: 'Doctors', description: 'Doctor profiles, search & availability' },
    { name: 'Appointments', description: 'Appointment booking & management' },
    { name: 'Medical Records', description: 'Patient medical records & prescriptions' },
    { name: 'Reviews', description: 'Doctor reviews & ratings' },
    { name: 'Notifications', description: 'User notifications' },
  ],
};

const options: swaggerJSDoc.Options = {
  swaggerDefinition,
  apis: ['./src/modules/**/**.routes.ts', './src/modules/**/**.controller.ts'],
};

export const swaggerSpec = swaggerJSDoc(options);
