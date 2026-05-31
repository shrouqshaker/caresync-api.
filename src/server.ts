import createApp from './app';
import { connectDatabase } from './config/database.config';
import { envConfig } from './config/env.config';
import { logger } from './shared/utils/logger';
import fs from 'fs';
import path from 'path';

/**
 * Server entry point
 * Handles database connection, server startup, and graceful shutdown
 */
const startServer = async (): Promise<void> => {
  try {
    // Ensure required directories exist
    const uploadDir = path.join(process.cwd(), envConfig.UPLOAD_DIR);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
      logger.info(`Created upload directory: ${uploadDir}`);
    }

    const logsDir = path.join(process.cwd(), 'logs');
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }

    // Connect to database
    await connectDatabase();

    // Create Express app
    const app = createApp();

    // Start server
    const server = app.listen(envConfig.PORT, () => {
      logger.info(`
╔══════════════════════════════════════════════════════╗
║                                                      ║
║   🏥 CareSync API Server                            ║
║                                                      ║
║   Environment: ${envConfig.NODE_ENV.padEnd(37)}║
║   Port:        ${String(envConfig.PORT).padEnd(37)}║
║   API:         http://localhost:${envConfig.PORT}/api/v1${' '.repeat(14)}║
║   Docs:        http://localhost:${envConfig.PORT}/api-docs${' '.repeat(13)}║
║   Health:      http://localhost:${envConfig.PORT}/api/health${' '.repeat(11)}║
║                                                      ║
╚══════════════════════════════════════════════════════╝
      `);
    });

    // ============================================
    // Graceful Shutdown
    // ============================================
    const gracefulShutdown = (signal: string) => {
      logger.info(`${signal} received. Starting graceful shutdown...`);
      server.close(async () => {
        logger.info('HTTP server closed');
        const { disconnectDatabase } = await import('./config/database.config');
        await disconnectDatabase();
        logger.info('All connections closed. Shutting down.');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Could not close connections in time, forcefully shutting down');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle unhandled rejections
    process.on('unhandledRejection', (reason: Error) => {
      logger.error(`Unhandled Rejection: ${reason.message}`, { stack: reason.stack });
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (error: Error) => {
      logger.error(`Uncaught Exception: ${error.message}`, { stack: error.stack });
      process.exit(1);
    });
  } catch (error) {
    logger.error(`Failed to start server: ${error}`);
    process.exit(1);
  }
};

startServer();
