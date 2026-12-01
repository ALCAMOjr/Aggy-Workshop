import axios from 'axios';
import { ENV } from '@/config/env';
import type { ApiResponse } from '@/types/api.types';

/** Shared Axios client for the versioned backend API. */
export const http = axios.create({
  baseURL: `${ENV.API_URL}/api/v1`,
  timeout: 10_000,
});

/** Extracts the backend message or a useful network error. */
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiResponse<null>>(error)) {
    return error.response?.data?.message ?? 'No se pudo conectar con el servidor.';
  }
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
}
