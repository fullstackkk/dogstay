import { Request, Response, NextFunction } from 'express';

export interface ApiError extends Error {
  statusCode?: number;
  details?: unknown;
}

export const errorHandler = (
  err: ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error('Error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  const errorResponse: Record<string, unknown> = { message };
  
  if (process.env.NODE_ENV === 'development' && err.stack) {
    errorResponse.stack = err.stack;
  }
  
  if (err.details) {
    errorResponse.details = err.details;
  }

  res.status(statusCode).json({
    success: false,
    error: errorResponse,
  });
};

export const createError = (message: string, statusCode: number, details?: Record<string, unknown>): ApiError => {
  const error: ApiError = new Error(message);
  error.statusCode = statusCode;
  if (details) {
    error.details = details;
  }
  return error;
};

