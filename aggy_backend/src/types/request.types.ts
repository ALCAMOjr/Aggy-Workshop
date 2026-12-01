import { z } from 'zod';

const id = z
  .string()
  .regex(/^[1-9]\d{0,18}$/, 'Debe ser un ID positivo.')
  .refine((value) => BigInt(value) <= 9_223_372_036_854_775_807n, 'ID fuera de rango.');
const name = z.string().trim().min(1).max(100);
const phone = z.string().trim().min(1).max(30);
const optionalText = (max: number) => z.string().trim().min(1).max(max).nullable();

export const idParamsSchema = z.object({ id });
export const customerIdParamsSchema = z.object({ customerId: id });
export const tokenParamsSchema = z.object({ token: z.uuid() });

export const createCustomerSchema = z.strictObject({
  first_name: name,
  last_name: name,
  phone,
  email: z.email().max(254).nullable().optional(),
});
export const updateCustomerSchema = createCustomerSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0);

export const createVehicleSchema = z.strictObject({
  customer_id: id,
  make: z.string().trim().min(1).max(80),
  model: z.string().trim().min(1).max(120),
  license_plate: z.string().trim().min(1).max(20)
});
export const updateVehicleSchema = createVehicleSchema
  .omit({ customer_id: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0);

export const createAdvisorSchema = z.strictObject({
  first_name: name,
  last_name: name,
  phone: optionalText(30).optional(),
});
export const updateAdvisorSchema = createAdvisorSchema
  .extend({ is_active: z.boolean().optional() })
  .partial()
  .refine((data) => Object.keys(data).length > 0);

export const createOrderSchema = z.strictObject({
  customer_id: id,
  vehicle_id: id,
  advisor_id: id,
  service_description: z.string().trim().min(1),
  mileage_km: z.number().int().min(0).max(2_147_483_647),
});
export const updateOrderSchema = z
  .strictObject({
    advisor_id: id.optional(),
    service_description: z.string().trim().min(1).optional(),
    mileage_km: z.number().int().min(0).max(2_147_483_647).optional(),
  })
  .refine((data) => Object.keys(data).length > 0);

export const changeStatusSchema = z.strictObject({
  to_status_code: z.enum(['IN_PROGRESS', 'READY_FOR_PICKUP']),
  changed_by_advisor_id: id,
  note: z.string().trim().min(1).nullable().optional(),
});

export const customerListSchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
});
export const orderListSchema = z.object({
  customer_id: id.optional(),
  advisor_id: id.optional(),
  status_code: z.enum(['CREATED', 'IN_PROGRESS', 'READY_FOR_PICKUP']).optional(),
});

export type CreateCustomer = z.infer<typeof createCustomerSchema>;
export type UpdateCustomer = z.infer<typeof updateCustomerSchema>;
export type CreateVehicle = z.infer<typeof createVehicleSchema>;
export type UpdateVehicle = z.infer<typeof updateVehicleSchema>;
export type CreateAdvisor = z.infer<typeof createAdvisorSchema>;
export type UpdateAdvisor = z.infer<typeof updateAdvisorSchema>;
export type CreateOrder = z.infer<typeof createOrderSchema>;
export type UpdateOrder = z.infer<typeof updateOrderSchema>;
export type ChangeStatus = z.infer<typeof changeStatusSchema>;
export type OrderFilters = z.infer<typeof orderListSchema>;
