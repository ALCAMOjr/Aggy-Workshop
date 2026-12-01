import type { Customer } from '@/types/domain.types.js';
import type { CreateCustomer, UpdateCustomer } from '@/types/request.types.js';
import { one, rows } from '@/repositories/query.js';

/** Persists and retrieves customers. */
export const customerRepository = {
  list(search?: string): Promise<Customer[]> {
    return rows<Customer>(
      `SELECT * FROM customers
       WHERE ($1::text IS NULL OR first_name ILIKE '%' || $1 || '%'
         OR last_name ILIKE '%' || $1 || '%' OR phone ILIKE '%' || $1 || '%')
       ORDER BY created_at DESC, id DESC`,
      [search ?? null],
    );
  },
  findById(id: string): Promise<Customer | null> {
    return one<Customer>('SELECT * FROM customers WHERE id = $1', [id]);
  },
  create(data: CreateCustomer): Promise<Customer | null> {
    return one<Customer>(
      `INSERT INTO customers (first_name, last_name, phone, email)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [data.first_name, data.last_name, data.phone, data.email ?? null],
    );
  },
  update(id: string, data: UpdateCustomer): Promise<Customer | null> {
    return one<Customer>(
      `UPDATE customers SET
         first_name = COALESCE($2, first_name),
         last_name = COALESCE($3, last_name),
         phone = COALESCE($4, phone),
         email = CASE WHEN $5::boolean THEN $6 ELSE email END
       WHERE id = $1 RETURNING *`,
      [
        id,
        data.first_name ?? null,
        data.last_name ?? null,
        data.phone ?? null,
        'email' in data,
        data.email ?? null,
      ],
    );
  },
};
