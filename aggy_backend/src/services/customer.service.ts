import { customerRepository } from '@/repositories/customer.repository.js';
import { NotFoundError } from '@/errors/api.errors.js';
import type { CreateCustomer, UpdateCustomer } from '@/types/request.types.js';

/** Customer use cases. */
export const customerService = {
  list: (search?: string) => customerRepository.list(search),
  async get(id: string) {
    const customer = await customerRepository.findById(id);
    if (!customer) throw new NotFoundError('Cliente no encontrado.');
    return customer;
  },
  async create(data: CreateCustomer) {
    const customer = await customerRepository.create(data);
    if (!customer) throw new Error('Customer insert returned no row.');
    return customer;
  },
  async update(id: string, data: UpdateCustomer) {
    const customer = await customerRepository.update(id, data);
    if (!customer) throw new NotFoundError('Cliente no encontrado.');
    return customer;
  },
};
