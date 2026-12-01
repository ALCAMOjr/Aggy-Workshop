import * as yup from 'yup';
import { customerRepository } from '@/repositories/customer.repository';
import type { CustomerInput, VehicleInput } from '@/types/api.types';

const customerSchema = yup.object({
  first_name: yup.string().trim().required('Ingresa el nombre.').max(100),
  last_name: yup.string().trim().required('Ingresa el apellido.').max(100),
  phone: yup.string().trim().required('Ingresa el teléfono.').max(30),
  email: yup
    .string()
    .trim()
    .email('Ingresa un correo válido.')
    .max(254)
    .nullable()
    .transform((value) => (value === '' ? null : value)),
});

const vehicleSchema = yup.object({
  customer_id: yup.string().required('Selecciona un cliente.'),
  make: yup.string().trim().required('Ingresa la marca.').max(80),
  model: yup.string().trim().required('Ingresa el modelo.').max(120),
  license_plate: yup.string().trim().required("La placa es obligatori.").max(20),
});

/** Validates customer input before sending it to the repository. */
export async function saveCustomer(input: CustomerInput, id?: string) {
  const valid = await customerSchema.validate(input, { abortEarly: false });
  return id
    ? customerRepository.update(id, valid as CustomerInput)
    : customerRepository.create(valid as CustomerInput);
}

/** Validates vehicle input before sending it to the repository. */
export async function saveVehicle(input: VehicleInput, id?: string) {
  const valid = await vehicleSchema.validate(input, { abortEarly: false });
  return id
    ? customerRepository.updateVehicle(id, {
        make: valid.make,
        model: valid.model,
        license_plate: valid.license_plate,
      })
    : customerRepository.createVehicle(valid as VehicleInput);
}
