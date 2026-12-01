import type { Response } from 'express';
import { env } from '@/config/env.js';

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  code: number;
  data: T | null;
  meta: { timezone: string; server_time: string };
  errors: string[];
};

/** Sends a successful response using the shared API envelope. */
export function ok<T>(res: Response, message: string, data: T, code = 200): void {
  res.status(code).json({
    success: true,
    message,
    code,
    data,
    meta: { timezone: env.timezone, server_time: new Date().toISOString() },
    errors: [],
  } satisfies ApiResponse<T>);
}

/** Sends a failed response using the shared API envelope. */
export function fail(res: Response, message: string, code: number, errors: string[] = []): void {
  res.status(code).json({
    success: false,
    message,
    code,
    data: null,
    meta: { timezone: env.timezone, server_time: new Date().toISOString() },
    errors,
  } satisfies ApiResponse<null>);
}
