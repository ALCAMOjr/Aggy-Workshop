import type { RequestHandler } from 'express';
import { z } from 'zod';
import { advisorService } from '@/services/advisor.service.js';
import { ok } from '@/types/http.types.js';
import { createAdvisorSchema, idParamsSchema, updateAdvisorSchema } from '@/types/request.types.js';

const listQuerySchema = z.object({ include_inactive: z.enum(['true', 'false']).optional() });

/** Handles advisor HTTP requests. */
export const advisorController: Record<'list' | 'get' | 'create' | 'update', RequestHandler> = {
  async list(req, res) {
    const { include_inactive } = listQuerySchema.parse(req.query);
    ok(res, 'Asesores recuperados.', await advisorService.list(include_inactive === 'true'));
  },
  async get(req, res) {
    const { id } = idParamsSchema.parse(req.params);
    ok(res, 'Asesor recuperado.', await advisorService.get(id));
  },
  async create(req, res) {
    const data = createAdvisorSchema.parse(req.body);
    ok(res, 'Asesor creado.', await advisorService.create(data), 201);
  },
  async update(req, res) {
    const { id } = idParamsSchema.parse(req.params);
    const data = updateAdvisorSchema.parse(req.body);
    ok(res, 'Asesor actualizado.', await advisorService.update(id, data));
  },
};
