import type { Advisor } from '@/types/domain.types.js';
import type { CreateAdvisor, UpdateAdvisor } from '@/types/request.types.js';
import { one, rows } from '@/repositories/query.js';

/** Persists advisors available for service assignment. */
export const advisorRepository = {
  list(includeInactive = false): Promise<Advisor[]> {
    return rows<Advisor>(
      'SELECT * FROM advisors WHERE $1 OR is_active ORDER BY first_name, last_name, id',
      [includeInactive],
    );
  },
  findById(id: string): Promise<Advisor | null> {
    return one<Advisor>('SELECT * FROM advisors WHERE id = $1', [id]);
  },
  create(data: CreateAdvisor): Promise<Advisor | null> {
    return one<Advisor>(
      'INSERT INTO advisors (first_name, last_name, phone) VALUES ($1, $2, $3) RETURNING *',
      [data.first_name, data.last_name, data.phone ?? null],
    );
  },
  update(id: string, data: UpdateAdvisor): Promise<Advisor | null> {
    return one<Advisor>(
      `UPDATE advisors SET
         first_name = COALESCE($2, first_name), last_name = COALESCE($3, last_name),
         phone = CASE WHEN $4::boolean THEN $5 ELSE phone END,
         is_active = COALESCE($6, is_active)
       WHERE id = $1 RETURNING *`,
      [
        id,
        data.first_name ?? null,
        data.last_name ?? null,
        'phone' in data,
        data.phone ?? null,
        data.is_active ?? null,
      ],
    );
  },
};
