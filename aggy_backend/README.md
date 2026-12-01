# Aggy backend

REST API starter with Node.js, TypeScript, Express, PostgreSQL (`pg`), and Zod for request validation.

## Setup

Requires Node.js 20 or newer and npm.

```bash
npm ci
cp .env.example .env
npm run db:setup
npm run dev
```

Set `DATABASE_URL` in `.env` to the private PostgreSQL URL provided for the session. Keep that file out of commits. The session database does not use SSL; the sample URL includes `?sslmode=disable`. `TIMEZONE` controls the timezone label in response metadata. The health endpoint does not connect to the database.

Create the workshop tables and seed the initial service statuses once:

```bash
npm run db:setup
```

The command reads `src/database/database.sql` and applies it in one transaction. If all six tables already exist, it exits without changing them. A partially initialized schema stops with an error. Status changes update `service_orders` and insert into `service_status_history` in the same transaction. `DATABASE_POOL_SIZE` controls the maximum number of PostgreSQL connections (default: 10).

To add fictional data for the workshop screens, run `npm run db:seed` once. The seed creates five customers, six advisors, six vehicles, ten service orders, and a complete status timeline for each order. Customer emails use `@aggy-seed.test` so the script can detect an earlier run and avoid duplicates. The seed runs in one transaction and keeps existing records intact.

## Commands

```bash
npm run typecheck
npm run build
npm start
curl http://localhost:3000/api/v1/health
curl http://localhost:3000/api/v1/health-db
```

Check PostgreSQL separately with the private URL:

```bash
psql "<PRIVATE_URL>" -c "SELECT version();"
```

On this machine, `psql` is installed at `/opt/homebrew/opt/libpq/bin/psql`.

`GET /api/v1/health-db` executes a read-only database query. A successful query returns HTTP 200; a connection or query failure returns HTTP 503 in the standard API response format.

## Workshop API

All routes begin with `/api/v1`. Request bodies use `snake_case` field names, matching the PostgreSQL columns. PostgreSQL `BIGINT` IDs are returned as strings and should be sent as strings in JSON.

| Method     | Route                             | Purpose                                                  |
| ---------- | --------------------------------- | -------------------------------------------------------- |
| GET, POST  | `/customers`                      | Search/list or create customers                          |
| GET, PATCH | `/customers/:id`                  | Read or edit a customer                                  |
| GET        | `/customers/:customerId/vehicles` | List a customer's vehicles                               |
| POST       | `/vehicles`                       | Register a vehicle for an existing customer              |
| GET, PATCH | `/vehicles/:id`                   | Read or edit a vehicle                                   |
| GET, POST  | `/advisors`                       | List active advisors or create one                       |
| GET, PATCH | `/advisors/:id`                   | Read or edit an advisor, including `is_active`           |
| GET        | `/service-statuses`               | List allowed service states                              |
| GET        | `/service-orders/summary`         | Count orders by state                                    |
| GET, POST  | `/service-orders`                 | Filter/list or create service orders                     |
| GET, PATCH | `/service-orders/:id`             | Read full details or edit assignment/description/mileage |
| GET        | `/service-orders/:id/history`     | Read the status timeline                                 |
| POST       | `/service-orders/:id/status`      | Advance to the next status                               |
| GET        | `/tracking/:token`                | Read a limited customer-facing timeline                  |

Order list filters are `customer_id`, `advisor_id`, and `status_code`. Customer search uses `?search=...`; advisor listing uses `?include_inactive=true`. A new order starts at `CREATED`, then advances to `IN_PROGRESS` and `READY_FOR_PICKUP`. The status request must include `changed_by_advisor_id`; an optional `note` records context. Creating an order writes its initial history event automatically. The public tracking response excludes customer contact information and advisor IDs.

Example order request after creating a customer, vehicle, and advisor:

```json
{
  "customer_id": "1",
  "vehicle_id": "1",
  "advisor_id": "1",
  "service_description": "Cambio de aceite",
  "mileage_km": 56000
}
```

Typical workflow:

1. `POST /customers`, or find a customer with `GET /customers?search=...` and edit it with `PATCH /customers/:id`.
2. `POST /vehicles` for the customer, or reuse a vehicle returned by `GET /customers/:customerId/vehicles`.
3. Select an advisor from `GET /advisors`, or create one with `POST /advisors`.
4. `POST /service-orders` using the three IDs and service details. The response includes `public_tracking_token`.
5. `POST /service-orders/:id/status` with `to_status_code` and `changed_by_advisor_id` to advance the work.
6. Read internal details with `GET /service-orders/:id`, manager totals with `GET /service-orders/summary`, or share `GET /tracking/:token` with the customer.

## Structure

```text
src/
  app.ts                       # Express middleware and routes
  index.ts                     # Server lifecycle
  config/                      # Environment and PostgreSQL pool
  controllers/                 # HTTP handlers
  routes/                      # Endpoint declarations
  services/                    # Application operations and error mapping
  repositories/                # SQL queries through the shared pool
  errors/api.errors.ts         # Controlled application errors
  middlewares/                 # Unknown routes and global error handling
  types/                       # Typed configuration and HTTP responses
```

Request data is validated with Zod before it reaches services. Repositories use parameterized `pg` queries. Services enforce customer/vehicle ownership, active advisor assignment, and ordered status changes. Controllers send all results through the shared `ok` response helper; the global error handler uses `fail`.

Internal imports use the `@/` alias, for example `@/errors/api.errors.js`. The `.js` suffix is required by this ESM TypeScript setup. `npm run build` runs `tsc-alias` after TypeScript compilation so the emitted JavaScript uses relative paths that Node can load.

## Response format

Every response includes `success`, `message`, `code`, `data`, `meta`, and `errors`. Errors set `data` to `null`; successful responses set `errors` to `[]`. `meta.server_time` is an ISO 8601 UTC timestamp, and `meta.timezone` identifies the configured timezone.

```json
{
  "success": true,
  "message": "Servidor disponible.",
  "code": 200,
  "data": { "status": "ok" },
  "meta": {
    "timezone": "America/Monterrey",
    "server_time": "2026-12-01T20:03:39.785Z"
  },
  "errors": []
}
```

`AppError` is the base class for controlled failures. `ValidationError`, `NotFoundError`, `ConflictError`, and `ServiceUnavailableError` provide common HTTP status codes. The global error handler also translates Zod errors and malformed JSON into HTTP 400 responses and hides internal details for unexpected failures.
