import { pool } from '@/config/database.js';
import { ConflictError, NotFoundError, ValidationError } from '@/errors/api.errors.js';
import { advisorRepository } from '@/repositories/advisor.repository.js';
import { customerRepository } from '@/repositories/customer.repository.js';
import { serviceOrderRepository } from '@/repositories/service-order.repository.js';
import { vehicleRepository } from '@/repositories/vehicle.repository.js';
import type { OrderDetails, PublicTracking, ServiceStatusCode } from '@/types/domain.types.js';
import type {
  ChangeStatus,
  CreateOrder,
  OrderFilters,
  UpdateOrder,
} from '@/types/request.types.js';

const statusOrder: Record<ServiceStatusCode, number> = {
  CREATED: 1,
  IN_PROGRESS: 2,
  READY_FOR_PICKUP: 3,
};

/** Requires an active advisor before assigning or recording work. */
async function requireActiveAdvisor(id: string): Promise<void> {
  const advisor = await advisorRepository.findById(id);
  if (!advisor) throw new NotFoundError('Asesor no encontrado.');
  if (!advisor.is_active) throw new ConflictError('El asesor está inactivo.');
}

/** Coordinates order rules and atomic status history writes. */
export const serviceOrderService = {
  list: (filters: OrderFilters) => serviceOrderRepository.list(filters),
  statuses: () => serviceOrderRepository.statuses(),
  summary: () => serviceOrderRepository.summary(),

  async get(id: string): Promise<OrderDetails> {
    const order = await serviceOrderRepository.findById(id);
    if (!order) throw new NotFoundError('Servicio no encontrado.');
    const [customer, vehicle, advisor, history] = await Promise.all([
      customerRepository.findById(order.customer_id),
      vehicleRepository.findById(order.vehicle_id),
      advisorRepository.findById(order.advisor_id),
      serviceOrderRepository.history(id),
    ]);
    if (!customer || !vehicle || !advisor) throw new Error('Service order has missing references.');
    return { order, customer, vehicle, advisor, history };
  },

  async create(data: CreateOrder) {
    const [customer, vehicle] = await Promise.all([
      customerRepository.findById(data.customer_id),
      vehicleRepository.findById(data.vehicle_id),
      requireActiveAdvisor(data.advisor_id),
    ]);
    if (!customer) throw new NotFoundError('Cliente no encontrado.');
    if (!vehicle) throw new NotFoundError('Vehículo no encontrado.');
    if (vehicle.customer_id !== data.customer_id) {
      throw new ValidationError('El vehículo no pertenece al cliente indicado.');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const order = await serviceOrderRepository.create(data, client);
      if (!order) throw new Error('Service order insert returned no row.');
      await serviceOrderRepository.addHistory(
        order.id,
        null,
        'CREATED',
        data.advisor_id,
        null,
        client,
      );
      await client.query('COMMIT');
      return order;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  async update(id: string, data: UpdateOrder) {
    const order = await serviceOrderRepository.findById(id);
    if (!order) throw new NotFoundError('Servicio no encontrado.');
    if (order.status_code === 'READY_FOR_PICKUP') {
      throw new ConflictError('No se puede editar un servicio listo para recoger.');
    }
    if (data.advisor_id) await requireActiveAdvisor(data.advisor_id);
    const updated = await serviceOrderRepository.update(id, data);
    if (!updated) throw new ConflictError('No se puede editar un servicio listo para recoger.');
    return updated;
  },

  async changeStatus(id: string, data: ChangeStatus) {
    await requireActiveAdvisor(data.changed_by_advisor_id);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const order = await serviceOrderRepository.findByIdForUpdate(id, client);
      if (!order) throw new NotFoundError('Servicio no encontrado.');
      if (statusOrder[data.to_status_code] !== statusOrder[order.status_code] + 1) {
        throw new ConflictError('El estado debe avanzar al siguiente paso del flujo.');
      }
      const updated = await serviceOrderRepository.setStatus(id, data.to_status_code, client);
      const event = await serviceOrderRepository.addHistory(
        id,
        order.status_code,
        data.to_status_code,
        data.changed_by_advisor_id,
        data.note ?? null,
        client,
      );
      if (!updated || !event) throw new Error('Status change returned no row.');
      await client.query('COMMIT');
      return { order: updated, event };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  async history(id: string) {
    if (!(await serviceOrderRepository.findById(id)))
      throw new NotFoundError('Servicio no encontrado.');
    return serviceOrderRepository.history(id);
  },

  async tracking(token: string): Promise<PublicTracking> {
    const order = await serviceOrderRepository.findByToken(token);
    if (!order) throw new NotFoundError('Servicio no encontrado.');
    const [vehicle, history] = await Promise.all([
      vehicleRepository.findById(order.vehicle_id),
      serviceOrderRepository.history(order.id),
    ]);
    if (!vehicle) throw new Error('Service order has no vehicle.');
    return {
      status_code: order.status_code,
      service_description: order.service_description,
      vehicle_make: vehicle.make,
      vehicle_model: vehicle.model,
      created_at: order.created_at,
      history: history.map(({ from_status_code, to_status_code, changed_at }) => ({
        from_status_code,
        to_status_code,
        changed_at,
      })),
    };
  },
};
