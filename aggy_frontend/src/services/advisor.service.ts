import * as yup from 'yup';
import { advisorRepository } from '@/repositories/advisor.repository';
import type { AdvisorInput } from '@/types/api.types';

const advisorSchema = yup.object({
  first_name: yup.string().trim().required('Ingresa el nombre.').max(100),
  last_name: yup.string().trim().required('Ingresa el apellido.').max(100),
  phone: yup
    .string()
    .trim()
    .max(30)
    .nullable()
    .transform((value) => (value === '' ? null : value)),
});

/** Validates advisor input before creating or editing an advisor. */
export async function saveAdvisor(input: AdvisorInput, id?: string, isActive = true) {
  const valid = await advisorSchema.validate(input, { abortEarly: false });
  return id
    ? advisorRepository.update(id, { ...(valid as AdvisorInput), is_active: isActive })
    : advisorRepository.create(valid as AdvisorInput);
}
