import type { PoolClient } from 'pg';
import type {
  OrderSummary,
  ServiceOrder,
  ServiceStatus,
  ServiceStatusHistory,
} from '@/types/domain.types.js';
import type { CreateOrder, OrderFilters, UpdateOrder } from '@/types/request.types.js';
import { one, rows } from '@/repositories/query.js';

/** SQL operations for service orders and their status timeline. */
export const serviceOrderRepository = {
  list(filters: OrderFilters): Promise<ServiceOrder[]> {
    return rows<ServiceOrder>(
      `SELECT * FROM service_orders
       WHERE ($1::bigint IS NULL OR customer_id = $1)
         AND ($2::bigint IS NULL OR advisor_id = $2)
         AND ($3::varchar IS NULL OR status_code = $3)
       ORDER BY created_at DESC, id DESC`,
      [filters.customer_id ?? null, filters.advisor_id ?? null, filters.status_code ?? null],
    );
  },
  findById(id: string): Promise<ServiceOrder | null> {
    return one<ServiceOrder>('SELECT * FROM service_orders WHERE id = $1', [id]);
  },
  findByIdForUpdate(id: string, client: PoolClient): Promise<ServiceOrder | null> {
    return one<ServiceOrder>('SELECT * FROM service_orders WHERE id = $1 FOR UPDATE', [id], client);
  },
  findByToken(token: string): Promise<ServiceOrder | null> {
    return one<ServiceOrder>('SELECT * FROM service_orders WHERE public_tracking_token = $1', [
      token,
    ]);
  },
  create(data: CreateOrder, client: PoolClient): Promise<ServiceOrder | null> {
    return one<ServiceOrder>(
      `INSERT INTO service_orders
         (customer_id, vehicle_id, advisor_id, service_description, mileage_km)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [
        data.customer_id,
        data.vehicle_id,
        data.advisor_id,
        data.service_description,
        data.mileage_km,
      ],
      client,
    );
  },
  update(id: string, data: UpdateOrder): Promise<ServiceOrder | null> {
    return one<ServiceOrder>(
      `UPDATE service_orders SET
         advisor_id = COALESCE($2, advisor_id),
         service_description = COALESCE($3, service_description),
         mileage_km = COALESCE($4, mileage_km)
       WHERE id = $1 AND status_code <> 'READY_FOR_PICKUP' RETURNING *`,
      [id, data.advisor_id ?? null, data.service_description ?? null, data.mileage_km ?? null],
    );
  },
  setStatus(id: string, status: string, client: PoolClient): Promise<ServiceOrder | null> {
    return one<ServiceOrder>(
      'UPDATE service_orders SET status_code = $2 WHERE id = $1 RETURNING *',
      [id, status],
      client,
    );
  },
  addHistory(
    serviceOrderId: string,
    fromStatus: string | null,
    toStatus: string,
    advisorId: string,
    note: string | null,
    client: PoolClient,
  ): Promise<ServiceStatusHistory | null> {
    return one<ServiceStatusHistory>(
      `INSERT INTO service_status_history
         (service_order_id, from_status_code, to_status_code, changed_by_advisor_id, note)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [serviceOrderId, fromStatus, toStatus, advisorId, note],
      client,
    );
  },
  history(serviceOrderId: string): Promise<ServiceStatusHistory[]> {
    return rows<ServiceStatusHistory>(
      'SELECT * FROM service_status_history WHERE service_order_id = $1 ORDER BY changed_at, id',
      [serviceOrderId],
    );
  },
  statuses(): Promise<ServiceStatus[]> {
    return rows<ServiceStatus>('SELECT * FROM service_statuses ORDER BY display_order');
  },
  summary(): Promise<OrderSummary[]> {
    return rows<OrderSummary>(
      `SELECT s.code AS status_code, COUNT(o.id)::integer AS total
       FROM service_statuses s LEFT JOIN service_orders o ON o.status_code = s.code
       GROUP BY s.code, s.display_order ORDER BY s.display_order`,
    );
  },
};
