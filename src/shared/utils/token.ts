import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { envConfig } from '../../config/env.config';

export interface TokenPayload {
  userId: string;
  role: string;
}

/**
 * Generate an access token
 */
export const generateAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, envConfig.JWT_SECRET, {
    expiresIn: envConfig.JWT_EXPIRES_IN,
  } as SignOptions);
};

/**
 * Generate a refresh token
 */
export const generateRefreshToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, envConfig.JWT_REFRESH_SECRET, {
    expiresIn: envConfig.JWT_REFRESH_EXPIRES_IN,
  } as SignOptions);
};

/**
 * Verify an access token
 */
export const verifyAccessToken = (token: string): TokenPayload => {
  const decoded = jwt.verify(token, envConfig.JWT_SECRET) as JwtPayload & TokenPayload;
  return {
    userId: decoded.userId,
    role: decoded.role,
  };
};

/**
 * Verify a refresh token
 */
export const verifyRefreshToken = (token: string): TokenPayload => {
  const decoded = jwt.verify(token, envConfig.JWT_REFRESH_SECRET) as JwtPayload & TokenPayload;
  return {
    userId: decoded.userId,
    role: decoded.role,
  };
};

/**
 * Generate a password reset token (shorter expiry)
 */
export const generateResetToken = (userId: string): string => {
  return jwt.sign({ userId, purpose: 'password-reset' }, envConfig.JWT_SECRET, {
    expiresIn: '1h',
  });
};

/**
 * Verify a password reset token
 */
export const verifyResetToken = (token: string): { userId: string; purpose: string } => {
  const decoded = jwt.verify(token, envConfig.JWT_SECRET) as JwtPayload & {
    userId: string;
    purpose: string;
  };
  return {
    userId: decoded.userId,
    purpose: decoded.purpose,
  };
};
