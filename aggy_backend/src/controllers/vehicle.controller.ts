import type { RequestHandler } from 'express';
import { vehicleService } from '@/services/vehicle.service.js';
import { ok } from '@/types/http.types.js';
import {
  createVehicleSchema,
  customerIdParamsSchema,
  idParamsSchema,
  updateVehicleSchema,
} from '@/types/request.types.js';

/** Handles vehicle HTTP requests. */
export const vehicleController: Record<
  'listByCustomer' | 'get' | 'create' | 'update',
  RequestHandler
> = {
  async listByCustomer(req, res) {
    const { customerId } = customerIdParamsSchema.parse(req.params);
    ok(res, 'Vehículos recuperados.', await vehicleService.listByCustomer(customerId));
  },
  async get(req, res) {
    const { id } = idParamsSchema.parse(req.params);
    ok(res, 'Vehículo recuperado.', await vehicleService.get(id));
  },
  async create(req, res) {
    const data = createVehicleSchema.parse(req.body);
    ok(res, 'Vehículo creado.', await vehicleService.create(data), 201);
  },
  async update(req, res) {
    const { id } = idParamsSchema.parse(req.params);
    const data = updateVehicleSchema.parse(req.body);
    ok(res, 'Vehículo actualizado.', await vehicleService.update(id, data));
  },
};
