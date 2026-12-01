import { http } from '@/api/http';
import type {
  ApiResponse,
  OrderDetails,
  OrderInput,
  OrderSummary,
  OrderUpdate,
  PublicTracking,
  ServiceOrder,
  ServiceStatus,
  StatusHistory,
  StatusInput,
} from '@/types/api.types';

/** Service order, status, and tracking HTTP requests. */
export const orderRepository = {
  async list(filters?: Record<string, string>): Promise<ServiceOrder[]> {
    const { data } = await http.get<ApiResponse<ServiceOrder[]>>('/service-orders', {
      params: filters,
    });
    return data.data;
  },
  async get(id: string): Promise<OrderDetails> {
    const { data } = await http.get<ApiResponse<OrderDetails>>(`/service-orders/${id}`);
    return data.data;
  },
  async create(input: OrderInput): Promise<ServiceOrder> {
    const { data } = await http.post<ApiResponse<ServiceOrder>>('/service-orders', input);
    return data.data;
  },
  async update(id: string, input: OrderUpdate): Promise<ServiceOrder> {
    const { data } = await http.patch<ApiResponse<ServiceOrder>>(`/service-orders/${id}`, input);
    return data.data;
  },
  async changeStatus(
    id: string,
    input: StatusInput,
  ): Promise<{ order: ServiceOrder; event: StatusHistory }> {
    const { data } = await http.post<ApiResponse<{ order: ServiceOrder; event: StatusHistory }>>(
      `/service-orders/${id}/status`,
      input,
    );
    return data.data;
  },
  async statuses(): Promise<ServiceStatus[]> {
    const { data } = await http.get<ApiResponse<ServiceStatus[]>>('/service-statuses');
    return data.data;
  },
  async summary(): Promise<OrderSummary[]> {
    const { data } = await http.get<ApiResponse<OrderSummary[]>>('/service-orders/summary');
    return data.data;
  },
  async tracking(token: string): Promise<PublicTracking> {
    const { data } = await http.get<ApiResponse<PublicTracking>>(`/tracking/${token}`);
    return data.data;
  },
};
