# Aggy frontend

Vue 3, TypeScript, PrimeVue, Pinia, Axios, and Yup client for the Autos del Norte workshop API.

## Setup

Start the backend on port 3000. Then run:

```bash
npm ci
cp .env.example .env
npm run dev
```

Open `http://localhost:5173/home`. `VITE_API_URL` in `.env` is the backend origin, normally `http://localhost:3000`. Keep database credentials only in the backend `.env`.

## Workshop flow

1. In **Clientes y vehículos**, create a customer or edit an existing one. Open **Vehículos** and register or edit the customer's car.
2. In **Asesores**, create or edit advisors. You can also create an advisor directly from the service form.
3. In **Servicios**, create an order by selecting the customer, one of their vehicles, an active advisor, the service description, and the current mileage.
4. Use the arrow action to advance from **Creado** to **En proceso**, then to **Listo para recoger**. Select the advisor who made the change and optionally add a note.
5. Open the eye action to see customer, vehicle, assigned advisor, and the timeline. The link action copies the customer-facing `/tracking/:token` URL. The dashboard cards show counts by status.

The **Validar funcionamiento** button checks both the API and PostgreSQL health routes. Success and failure messages use PrimeVue Toast.

## Structure

```text
src/
  api/             # Shared Axios client and backend error messages
  components/      # Workshop screens, forms, details, and customer tracking
  config/          # Typed public environment configuration
  plugins/         # Aggy PrimeVue theme
  repositories/    # Typed HTTP requests
  router/          # /home and /tracking/:token
  services/        # Yup validation and frontend operations
  stores/          # Shared Pinia lists, loading, and error state
  types/           # Backend contracts and Vite environment types
```

The frontend mirrors the backend response shape: `success`, `message`, `code`, `data`, `meta`, and `errors`. PostgreSQL IDs are strings in API responses. The theme uses Aggy's lime primary color on a light gray background.

## Verification

```bash
npm run type-check
npm run build
npm run format:check
```
