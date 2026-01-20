import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import {
  HttpError,
  ValidationError,
  InternalServerError,
} from '../utils/httpErrors';
import { logger } from '../config/logger';

export function errorMiddleware(
  error: Error | HttpError,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    return next(error);
  }

  const originalError = error;
  let httpError: HttpError;

  // Normalize error into HttpError so we have consistent shape + codes
  if (error instanceof HttpError) {
    httpError = error;
  } else if (error instanceof ZodError) {
    httpError = new ValidationError('Validation failed', error.flatten?.() ?? error.issues);
  } else {
    httpError = new InternalServerError('An unexpected error occurred');
  }

  const statusCode = httpError.statusCode;
  const code = httpError.code ?? 'UNKNOWN_ERROR';
  const logLevel = statusCode >= 500 ? 'error' : 'warn';

  const logPayload: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    statusCode,
    code,
    message: httpError.message,
    details: httpError.details,
    path: req.path,
    method: req.method,
  };

  // Include stack trace for unexpected (non-HttpError / non-Zod) errors
  if (!(originalError instanceof HttpError) && !(originalError instanceof ZodError)) {
    logPayload.stack = originalError.stack;
  }

  logger[logLevel](logPayload, 'HTTP error');

  const errorResponse: {
    success: false;
    error: {
      code: string;
      message: string;
      details?: unknown;
    };
  } = {
    success: false,
    error: {
      code,
      message: httpError.message,
    },
  };

  if (httpError.details !== undefined) {
    errorResponse.error.details = httpError.details;
  }

  res.status(statusCode).json(errorResponse);
}


