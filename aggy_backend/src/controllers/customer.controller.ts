import type { RequestHandler } from 'express';
import { customerService } from '@/services/customer.service.js';
import { ok } from '@/types/http.types.js';
import {
  createCustomerSchema,
  customerListSchema,
  idParamsSchema,
  updateCustomerSchema,
} from '@/types/request.types.js';

/** Handles customer HTTP requests. */
export const customerController: Record<'list' | 'get' | 'create' | 'update', RequestHandler> = {
  async list(req, res) {
    const { search } = customerListSchema.parse(req.query);
    ok(res, 'Clientes recuperados.', await customerService.list(search));
  },
  async get(req, res) {
    const { id } = idParamsSchema.parse(req.params);
    ok(res, 'Cliente recuperado.', await customerService.get(id));
  },
  async create(req, res) {
    const data = createCustomerSchema.parse(req.body);
    ok(res, 'Cliente creado.', await customerService.create(data), 201);
  },
  async update(req, res) {
    const { id } = idParamsSchema.parse(req.params);
    const data = updateCustomerSchema.parse(req.body);
    ok(res, 'Cliente actualizado.', await customerService.update(id, data));
  },
};
