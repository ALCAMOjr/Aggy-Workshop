import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '@/errors/api.errors.js';
import { fail } from '@/types/http.types.js';

/** Converts unknown routes to the standard response shape. */
export const notFound: RequestHandler = (_req, res) => {
  fail(res, 'Ruta no encontrada.', 404);
};

/** Converts application, validation, and unexpected errors to HTTP responses. */
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof AppError) {
    fail(res, error.message, error.statusCode, error.errors);
    return;
  }
  if (error instanceof ZodError) {
    fail(
      res,
      'Datos inválidos.',
      400,
      error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`),
    );
    return;
  }
  if (error instanceof SyntaxError && 'status' in error && error.status === 400) {
    fail(res, 'JSON inválido.', 400);
    return;
  }
  console.error('Unhandled request error:', error);
  fail(res, 'Error interno del servidor.', 500);
};
