import * as yup from 'yup';
import { orderRepository } from '@/repositories/order.repository';
import type { OrderInput, OrderUpdate, StatusInput } from '@/types/api.types';

const orderSchema = yup.object({
  customer_id: yup.string().required('Selecciona un cliente.'),
  vehicle_id: yup.string().required('Selecciona un vehículo.'),
  advisor_id: yup.string().required('Selecciona un asesor.'),
  service_description: yup.string().trim().required('Describe el servicio.'),
  mileage_km: yup
    .number()
    .typeError('Ingresa el kilometraje.')
    .integer('Usa kilómetros enteros.')
    .min(0, 'El kilometraje no puede ser negativo.')
    .max(2_147_483_647)
    .required('Ingresa el kilometraje.'),
});

const statusSchema = yup.object({
  to_status_code: yup.string().oneOf(['IN_PROGRESS', 'READY_FOR_PICKUP']).required(),
  changed_by_advisor_id: yup.string().required('Selecciona quién hizo el cambio.'),
  note: yup
    .string()
    .trim()
    .nullable()
    .transform((value) => (value === '' ? null : value)),
});

/** Validates an order before creating or editing it. */
export async function saveOrder(input: OrderInput, id?: string) {
  const valid = await orderSchema.validate(input, { abortEarly: false });
  return id
    ? orderRepository.update(id, {
        advisor_id: valid.advisor_id,
        service_description: valid.service_description,
        mileage_km: valid.mileage_km,
      } as OrderUpdate)
    : orderRepository.create(valid as OrderInput);
}

/** Validates and records the next service status. */
export async function advanceOrder(id: string, input: StatusInput) {
  const valid = await statusSchema.validate(input, { abortEarly: false });
  return orderRepository.changeStatus(id, valid as StatusInput);
}
