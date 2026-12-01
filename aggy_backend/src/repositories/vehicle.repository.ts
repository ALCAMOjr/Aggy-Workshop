import type { Vehicle } from '@/types/domain.types.js';
import type { CreateVehicle, UpdateVehicle } from '@/types/request.types.js';
import { one, rows } from '@/repositories/query.js';

/** Persists vehicles independently from their service visits. */
export const vehicleRepository = {
  listByCustomer(customerId: string): Promise<Vehicle[]> {
    return rows<Vehicle>(
      'SELECT * FROM vehicles WHERE customer_id = $1 ORDER BY created_at DESC, id DESC',
      [customerId],
    );
  },
  findById(id: string): Promise<Vehicle | null> {
    return one<Vehicle>('SELECT * FROM vehicles WHERE id = $1', [id]);
  },
  create(data: CreateVehicle): Promise<Vehicle | null> {
    return one<Vehicle>(
      `INSERT INTO vehicles (customer_id, make, model, license_plate)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [data.customer_id, data.make, data.model, data.license_plate ?? null],
    );
  },
  update(id: string, data: UpdateVehicle): Promise<Vehicle | null> {
    return one<Vehicle>(
      `UPDATE vehicles SET
         make = COALESCE($2, make), model = COALESCE($3, model),
         license_plate = CASE WHEN $4::boolean THEN $5 ELSE license_plate END
       WHERE id = $1 RETURNING *`,
      [
        id,
        data.make ?? null,
        data.model ?? null,
        'license_plate' in data,
        data.license_plate ?? null,
      ],
    );
  },
};
