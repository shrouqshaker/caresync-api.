import multer from 'multer';
import path from 'path';
import { Request } from 'express';
import { AppError } from '../errors/AppError';
import { ErrorCodes } from '../errors/errorCodes';
import { envConfig } from '../../config/env.config';

/**
 * Multer storage configuration
 * Saves files to disk with unique names
 */
const storage = multer.diskStorage({
  destination: (_req: Request, _file: Express.Multer.File, cb) => {
    cb(null, envConfig.UPLOAD_DIR);
  },
  filename: (_req: Request, file: Express.Multer.File, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

/**
 * File filter for images
 */
const imageFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Only image files (jpeg, png, gif, webp) are allowed', 400, ErrorCodes.INVALID_FILE_TYPE));
  }
};

/**
 * File filter for documents (medical records)
 */
const documentFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = [
    'image/jpeg',
    'image/png',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Only images, PDF, and Word documents are allowed', 400, ErrorCodes.INVALID_FILE_TYPE));
  }
};

/**
 * Upload middleware for avatar images (single file)
 */
export const uploadAvatar = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: envConfig.MAX_FILE_SIZE },
}).single('avatar');

/**
 * Upload middleware for medical record attachments (multiple files)
 */
export const uploadAttachments = multer({
  storage,
  fileFilter: documentFilter,
  limits: { fileSize: envConfig.MAX_FILE_SIZE },
}).array('attachments', 5); // max 5 files
