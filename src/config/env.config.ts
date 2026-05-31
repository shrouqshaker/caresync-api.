import dotenv from 'dotenv';

dotenv.config();

interface IEnvConfig {
  NODE_ENV: string;
  PORT: number;
  MONGODB_URI: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  JWT_REFRESH_SECRET: string;
  JWT_REFRESH_EXPIRES_IN: string;
  BCRYPT_SALT_ROUNDS: number;
  EMAIL_HOST: string;
  EMAIL_PORT: number;
  EMAIL_USER: string;
  EMAIL_PASS: string;
  EMAIL_FROM: string;
  RATE_LIMIT_WINDOW_MS: number;
  RATE_LIMIT_MAX_REQUESTS: number;
  MAX_FILE_SIZE: number;
  UPLOAD_DIR: string;
  FRONTEND_URL: string;
  SWAGGER_ENABLED: boolean;
}

const getEnvVar = (key: string, defaultValue?: string): string => {
  const value = process.env[key] || defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const getEnvNumber = (key: string, defaultValue?: number): number => {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new Error(`Missing required environment variable: ${key}`);
  }
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a number`);
  }
  return parsed;
};

const getEnvBoolean = (key: string, defaultValue: boolean): boolean => {
  const value = process.env[key];
  if (value === undefined) {
    return defaultValue;
  }
  return value === 'true';
};

export const envConfig: IEnvConfig = {
  NODE_ENV: getEnvVar('NODE_ENV', 'development'),
  PORT: getEnvNumber('PORT', 5000),
  MONGODB_URI: getEnvVar('MONGODB_URI', 'mongodb://localhost:27017/caresync'),
  JWT_SECRET: getEnvVar('JWT_SECRET', 'default-jwt-secret-change-in-production'),
  JWT_EXPIRES_IN: getEnvVar('JWT_EXPIRES_IN', '1d'),
  JWT_REFRESH_SECRET: getEnvVar('JWT_REFRESH_SECRET', 'default-refresh-secret-change-in-production'),
  JWT_REFRESH_EXPIRES_IN: getEnvVar('JWT_REFRESH_EXPIRES_IN', '7d'),
  BCRYPT_SALT_ROUNDS: getEnvNumber('BCRYPT_SALT_ROUNDS', 12),
  EMAIL_HOST: getEnvVar('EMAIL_HOST', 'sandbox.smtp.mailtrap.io'),
  EMAIL_PORT: getEnvNumber('EMAIL_PORT', 2525),
  EMAIL_USER: getEnvVar('EMAIL_USER', ''),
  EMAIL_PASS: getEnvVar('EMAIL_PASS', ''),
  EMAIL_FROM: getEnvVar('EMAIL_FROM', 'noreply@caresync.com'),
  RATE_LIMIT_WINDOW_MS: getEnvNumber('RATE_LIMIT_WINDOW_MS', 900000),
  RATE_LIMIT_MAX_REQUESTS: getEnvNumber('RATE_LIMIT_MAX_REQUESTS', 100),
  MAX_FILE_SIZE: getEnvNumber('MAX_FILE_SIZE', 5242880),
  UPLOAD_DIR: getEnvVar('UPLOAD_DIR', 'uploads'),
  FRONTEND_URL: getEnvVar('FRONTEND_URL', 'http://localhost:3000'),
  SWAGGER_ENABLED: getEnvBoolean('SWAGGER_ENABLED', true),
};
