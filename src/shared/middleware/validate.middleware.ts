import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';

/**
 * Validation middleware
 * Runs express-validator validation chains and returns formatted errors
 * Must be placed after validation rules in the middleware chain
 *
 * @example
 * router.post('/register',
 *   registerValidation,  // validation rules
 *   validate,            // this middleware
 *   controller.register  // handler
 * );
 */
export const validate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((error) => ({
      field: 'path' in error ? error.path : 'unknown',
      message: error.msg,
    }));

    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errorCode: 'VALIDATION_ERROR',
      errors: formattedErrors,
    });
    return;
  }

  next();
};

/**
 * Helper to create validation middleware that combines rules and validation
 * @param validations - Array of express-validator validation chains
 * @returns Array of middleware functions
 */
export const createValidation = (validations: ValidationChain[]) => {
  return [...validations, validate];
};
