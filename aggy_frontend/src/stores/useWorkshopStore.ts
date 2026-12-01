import { defineStore } from 'pinia';
import { errorMessage } from '@/api/http';
import { advisorRepository } from '@/repositories/advisor.repository';
import { customerRepository } from '@/repositories/customer.repository';
import { orderRepository } from '@/repositories/order.repository';
import type {
  Advisor,
  Customer,
  OrderSummary,
  ServiceOrder,
  ServiceStatus,
} from '@/types/api.types';

/** Shared lists and loading state used across workshop screens. */
export const useWorkshopStore = defineStore('workshop', {
  state: () => ({
    customers: [] as Customer[],
    advisors: [] as Advisor[],
    orders: [] as ServiceOrder[],
    statuses: [] as ServiceStatus[],
    summary: [] as OrderSummary[],
    loading: false,
    error: null as string | null,
  }),
  actions: {
    async loadAll() {
      this.loading = true;
      this.error = null;
      try {
        const [customers, advisors, orders, statuses, summary] = await Promise.all([
          customerRepository.list(),
          advisorRepository.list(true),
          orderRepository.list(),
          orderRepository.statuses(),
          orderRepository.summary(),
        ]);
        this.customers = customers;
        this.advisors = advisors;
        this.orders = orders;
        this.statuses = statuses;
        this.summary = summary;
      } catch (error) {
        this.error = errorMessage(error);
        throw error;
      } finally {
        this.loading = false;
      }
    },
  },
});
