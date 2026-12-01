import { http } from '@/api/http';
import type { Advisor, AdvisorInput, ApiResponse } from '@/types/api.types';

/** Advisor HTTP requests. */
export const advisorRepository = {
  async list(includeInactive = false): Promise<Advisor[]> {
    const { data } = await http.get<ApiResponse<Advisor[]>>('/advisors', {
      params: includeInactive ? { include_inactive: true } : undefined,
    });
    return data.data;
  },
  async create(input: AdvisorInput): Promise<Advisor> {
    const { data } = await http.post<ApiResponse<Advisor>>('/advisors', input);
    return data.data;
  },
  async update(id: string, input: AdvisorInput & { is_active: boolean }): Promise<Advisor> {
    const { data } = await http.patch<ApiResponse<Advisor>>(`/advisors/${id}`, input);
    return data.data;
  },
};
