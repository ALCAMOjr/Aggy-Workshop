import type { RequestHandler } from 'express';
import { serviceOrderService } from '@/services/service-order.service.js';
import { ok } from '@/types/http.types.js';
import {
  changeStatusSchema,
  createOrderSchema,
  idParamsSchema,
  orderListSchema,
  tokenParamsSchema,
  updateOrderSchema,
} from '@/types/request.types.js';

/** Handles service order and tracking HTTP requests. */
export const serviceOrderController: Record<
  | 'list'
  | 'get'
  | 'create'
  | 'update'
  | 'changeStatus'
  | 'history'
  | 'statuses'
  | 'summary'
  | 'tracking',
  RequestHandler
> = {
  async list(req, res) {
    const filters = orderListSchema.parse(req.query);
    ok(res, 'Servicios recuperados.', await serviceOrderService.list(filters));
  },
  async get(req, res) {
    const { id } = idParamsSchema.parse(req.params);
    ok(res, 'Servicio recuperado.', await serviceOrderService.get(id));
  },
  async create(req, res) {
    const data = createOrderSchema.parse(req.body);
    ok(res, 'Servicio creado.', await serviceOrderService.create(data), 201);
  },
  async update(req, res) {
    const { id } = idParamsSchema.parse(req.params);
    const data = updateOrderSchema.parse(req.body);
    ok(res, 'Servicio actualizado.', await serviceOrderService.update(id, data));
  },
  async changeStatus(req, res) {
    const { id } = idParamsSchema.parse(req.params);
    const data = changeStatusSchema.parse(req.body);
    ok(res, 'Estado actualizado.', await serviceOrderService.changeStatus(id, data));
  },
  async history(req, res) {
    const { id } = idParamsSchema.parse(req.params);
    ok(res, 'Historial recuperado.', await serviceOrderService.history(id));
  },
  async statuses(_req, res) {
    ok(res, 'Estados recuperados.', await serviceOrderService.statuses());
  },
  async summary(_req, res) {
    ok(res, 'Resumen recuperado.', await serviceOrderService.summary());
  },
  async tracking(req, res) {
    const { token } = tokenParamsSchema.parse(req.params);
    ok(res, 'Seguimiento recuperado.', await serviceOrderService.tracking(token));
  },
};
