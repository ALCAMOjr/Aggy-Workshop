import { config } from 'dotenv';
import pg from 'pg';

config({ quiet: true });

const customers = [
  {
    firstName: 'Mariana',
    lastName: 'Salazar',
    phone: '5550001001',
    email: 'mariana@aggy-seed.test',
  },
  { firstName: 'Diego', lastName: 'Ríos', phone: '5550001002', email: 'diego@aggy-seed.test' },
  {
    firstName: 'Valeria',
    lastName: 'Mendoza',
    phone: '5550001003',
    email: 'valeria@aggy-seed.test',
  },
  { firstName: 'Jorge', lastName: 'Cárdenas', phone: '5550001004', email: 'jorge@aggy-seed.test' },
  { firstName: 'Sofía', lastName: 'Navarro', phone: '5550001005', email: 'sofia@aggy-seed.test' },
];

const advisors = [
  ['Luis', 'Herrera'],
  ['Paola', 'García'],
  ['Andrés', 'Flores'],
  ['Camila', 'Torres'],
  ['Ricardo', 'Vega'],
  ['Elena', 'Castillo'],
];

const vehicles = [
  { customer: 0, make: 'Nissan', model: 'Versa', plate: 'TEST-001' },
  { customer: 1, make: 'Toyota', model: 'Corolla', plate: 'TEST-002' },
  { customer: 2, make: 'Mazda', model: 'CX-5', plate: 'TEST-003' },
  { customer: 3, make: 'Volkswagen', model: 'Jetta', plate: 'TEST-004' },
  { customer: 4, make: 'Kia', model: 'Rio', plate: 'TEST-005' },
  { customer: 0, make: 'Honda', model: 'Civic', plate: 'TEST-006' },
];

const services = [
  'Cambio de aceite y filtro',
  'Diagnóstico de ruido en el motor',
  'Revisión de frenos delanteros',
  'Reparación de aire acondicionado',
  'Afinación general',
  'Cambio de batería',
  'Revisión de suspensión',
  'Diagnóstico de testigo de motor',
  'Cambio de bujías',
  'Reparación de sistema eléctrico',
];

/** Returns the first row from a query that must insert or update one record. */
async function requiredRow(client, sql, values) {
  const result = await client.query(sql, values);
  if (result.rowCount !== 1) throw new Error('Expected exactly one database row.');
  return result.rows[0];
}

/** Shuffles a copy so each run gets varied advisor and status assignments. */
function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
  }
  return copy;
}

/** Inserts a coherent demo dataset in a single transaction. */
async function seedDemo() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required in .env.');
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  let transactionStarted = false;

  try {
    await client.connect();
    await client.query('BEGIN');
    transactionStarted = true;
    await client.query("SELECT pg_advisory_xact_lock(hashtext('aggy_demo_seed_v1'))");

    const existing = await client.query(
      "SELECT count(*)::integer AS total FROM customers WHERE email LIKE '%@aggy-seed.test'",
    );
    if (existing.rows[0].total > 0) {
      throw new Error('Demo customers already exist; seed was not applied again.');
    }

    const customerIds = [];
    for (const customer of customers) {
      const row = await requiredRow(
        client,
        'INSERT INTO customers (first_name, last_name, phone, email) VALUES ($1, $2, $3, $4) RETURNING id',
        [customer.firstName, customer.lastName, customer.phone, customer.email],
      );
      customerIds.push(row.id);
    }

    const advisorIds = [];
    for (const [firstName, lastName] of advisors) {
      const row = await requiredRow(
        client,
        'INSERT INTO advisors (first_name, last_name) VALUES ($1, $2) RETURNING id',
        [firstName, lastName],
      );
      advisorIds.push(row.id);
    }

    const vehicleIdsByCustomer = customers.map(() => []);
    for (const vehicle of vehicles) {
      const row = await requiredRow(
        client,
        'INSERT INTO vehicles (customer_id, make, model, license_plate) VALUES ($1, $2, $3, $4) RETURNING id',
        [customerIds[vehicle.customer], vehicle.make, vehicle.model, vehicle.plate],
      );
      vehicleIdsByCustomer[vehicle.customer].push(row.id);
    }

    const statusTargets = shuffle([
      'CREATED',
      'CREATED',
      'CREATED',
      'IN_PROGRESS',
      'IN_PROGRESS',
      'IN_PROGRESS',
      'IN_PROGRESS',
      'READY_FOR_PICKUP',
      'READY_FOR_PICKUP',
      'READY_FOR_PICKUP',
    ]);
    const advisorAssignments = shuffle([...advisorIds, ...shuffle(advisorIds).slice(0, 4)]);
    const serviceDescriptions = shuffle(services);
    const createdOrderIds = [];
    let historyCount = 0;

    for (let index = 0; index < 10; index += 1) {
      const customerIndex = index % customers.length;
      const customerVehicles = vehicleIdsByCustomer[customerIndex];
      const vehicleId = customerVehicles[Math.floor(Math.random() * customerVehicles.length)];
      const advisorId = advisorAssignments[index];
      const mileage = 12_000 + Math.floor(Math.random() * 150_000);
      const createdAt = new Date(Date.now() - (16 - index) * 24 * 60 * 60 * 1000);

      const order = await requiredRow(
        client,
        `INSERT INTO service_orders
           (customer_id, vehicle_id, advisor_id, service_description, mileage_km, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $6) RETURNING id`,
        [
          customerIds[customerIndex],
          vehicleId,
          advisorId,
          serviceDescriptions[index],
          mileage,
          createdAt,
        ],
      );
      createdOrderIds.push(order.id);

      await requiredRow(
        client,
        `INSERT INTO service_status_history
           (service_order_id, from_status_code, to_status_code, changed_by_advisor_id, changed_at)
         VALUES ($1, NULL, 'CREATED', $2, $3) RETURNING id`,
        [order.id, advisorId, createdAt],
      );
      historyCount += 1;

      const target = statusTargets[index];
      if (target === 'CREATED') continue;

      const progressAt = new Date(createdAt.getTime() + 4 * 60 * 60 * 1000);
      await requiredRow(
        client,
        "UPDATE service_orders SET status_code = 'IN_PROGRESS' WHERE id = $1 RETURNING id",
        [order.id],
      );
      await requiredRow(
        client,
        `INSERT INTO service_status_history
           (service_order_id, from_status_code, to_status_code, changed_by_advisor_id, changed_at, note)
         VALUES ($1, 'CREATED', 'IN_PROGRESS', $2, $3, $4) RETURNING id`,
        [order.id, advisorId, progressAt, 'Trabajo iniciado en el taller.'],
      );
      historyCount += 1;

      if (target === 'READY_FOR_PICKUP') {
        const readyAt = new Date(createdAt.getTime() + 28 * 60 * 60 * 1000);
        await requiredRow(
          client,
          "UPDATE service_orders SET status_code = 'READY_FOR_PICKUP' WHERE id = $1 RETURNING id",
          [order.id],
        );
        await requiredRow(
          client,
          `INSERT INTO service_status_history
             (service_order_id, from_status_code, to_status_code, changed_by_advisor_id, changed_at, note)
           VALUES ($1, 'IN_PROGRESS', 'READY_FOR_PICKUP', $2, $3, $4) RETURNING id`,
          [order.id, advisorId, readyAt, 'Servicio terminado; vehículo listo para recoger.'],
        );
        historyCount += 1;
      }
    }

    const check = await client.query(
      `SELECT count(*)::integer AS total FROM service_orders WHERE id = ANY($1::bigint[])`,
      [createdOrderIds],
    );
    if (check.rows[0].total !== 10) throw new Error('Seed verification failed.');

    await client.query('COMMIT');
    transactionStarted = false;
    console.log(
      `Demo data created: 5 customers, 6 advisors, 6 vehicles, 10 orders, ${historyCount} status events.`,
    );
    const statusCounts = statusTargets.reduce((counts, status) => {
      counts[status] = (counts[status] ?? 0) + 1;
      return counts;
    }, {});
    console.log(`Order statuses: ${JSON.stringify(statusCounts)}`);
  } catch (error) {
    if (transactionStarted) await client.query('ROLLBACK');
    throw error;
  } finally {
    await client.end();
  }
}

seedDemo().catch((error) => {
  console.error(`Demo seed failed: ${error.message}`);
  process.exitCode = 1;
});
