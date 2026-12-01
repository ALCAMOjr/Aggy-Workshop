import { http } from '@/api/http';
import type {
  ApiResponse,
  Customer,
  CustomerInput,
  Vehicle,
  VehicleInput,
} from '@/types/api.types';

/** Customer and vehicle HTTP requests. */
export const customerRepository = {
  async list(search?: string): Promise<Customer[]> {
    const { data } = await http.get<ApiResponse<Customer[]>>('/customers', {
      params: search ? { search } : undefined,
    });
    return data.data;
  },
  async create(input: CustomerInput): Promise<Customer> {
    const { data } = await http.post<ApiResponse<Customer>>('/customers', input);
    return data.data;
  },
  async update(id: string, input: CustomerInput): Promise<Customer> {
    const { data } = await http.patch<ApiResponse<Customer>>(`/customers/${id}`, input);
    return data.data;
  },
  async vehicles(customerId: string): Promise<Vehicle[]> {
    const { data } = await http.get<ApiResponse<Vehicle[]>>(`/customers/${customerId}/vehicles`);
    return data.data;
  },
  async createVehicle(input: VehicleInput): Promise<Vehicle> {
    const { data } = await http.post<ApiResponse<Vehicle>>('/vehicles', input);
    return data.data;
  },
  async updateVehicle(id: string, input: Omit<VehicleInput, 'customer_id'>): Promise<Vehicle> {
    const { data } = await http.patch<ApiResponse<Vehicle>>(`/vehicles/${id}`, input);
    return data.data;
  },
};
