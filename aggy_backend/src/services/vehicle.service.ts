import { NotFoundError } from '@/errors/api.errors.js';
import { customerRepository } from '@/repositories/customer.repository.js';
import { vehicleRepository } from '@/repositories/vehicle.repository.js';
import type { CreateVehicle, UpdateVehicle } from '@/types/request.types.js';

/** Vehicle use cases. */
export const vehicleService = {
  async listByCustomer(customerId: string) {
    if (!(await customerRepository.findById(customerId)))
      throw new NotFoundError('Cliente no encontrado.');
    return vehicleRepository.listByCustomer(customerId);
  },
  async get(id: string) {
    const vehicle = await vehicleRepository.findById(id);
    if (!vehicle) throw new NotFoundError('Vehículo no encontrado.');
    return vehicle;
  },
  async create(data: CreateVehicle) {
    if (!(await customerRepository.findById(data.customer_id)))
      throw new NotFoundError('Cliente no encontrado.');
    const vehicle = await vehicleRepository.create(data);
    if (!vehicle) throw new Error('Vehicle insert returned no row.');
    return vehicle;
  },
  async update(id: string, data: UpdateVehicle) {
    const vehicle = await vehicleRepository.update(id, data);
    if (!vehicle) throw new NotFoundError('Vehículo no encontrado.');
    return vehicle;
  },
};
