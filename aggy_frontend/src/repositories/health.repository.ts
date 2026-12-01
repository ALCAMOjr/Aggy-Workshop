import { http } from '@/api/http';
import type { ApiResponse } from '@/types/api.types';

/** Connectivity checks for the API and its database. */
export const healthRepository = {
  server: () => http.get<ApiResponse<{ status: string }>>('/health'),
  database: () => http.get<ApiResponse<{ status: string }>>('/health-db'),
};
