import { NotFoundError } from '@/errors/api.errors.js';
import { advisorRepository } from '@/repositories/advisor.repository.js';
import type { CreateAdvisor, UpdateAdvisor } from '@/types/request.types.js';

/** Advisor use cases. */
export const advisorService = {
  list: (includeInactive = false) => advisorRepository.list(includeInactive),
  async get(id: string) {
    const advisor = await advisorRepository.findById(id);
    if (!advisor) throw new NotFoundError('Asesor no encontrado.');
    return advisor;
  },
  async create(data: CreateAdvisor) {
    const advisor = await advisorRepository.create(data);
    if (!advisor) throw new Error('Advisor insert returned no row.');
    return advisor;
  },
  async update(id: string, data: UpdateAdvisor) {
    const advisor = await advisorRepository.update(id, data);
    if (!advisor) throw new NotFoundError('Asesor no encontrado.');
    return advisor;
  },
};
