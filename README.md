# Aggy Workshop

Aplicación para gestionar órdenes de servicio en un taller automotriz. Permite registrar clientes y vehículos, asignar asesores, actualizar el estado de cada servicio y consultar su historial. Los clientes pueden seguir el avance mediante un enlace de seguimiento.

## Proyectos

| Carpeta | Stack | Uso |
| --- | --- | --- |
| [`aggy_backend`](./aggy_backend) | Node.js, TypeScript, Express, PostgreSQL, `pg`, Zod | API REST y lógica del taller |
| [`aggy_frontend`](./aggy_frontend) | Vue, TypeScript, PrimeVue, Axios, Yup, Pinia | Panel del taller y seguimiento |

## Inicio local

1. En `aggy_backend`, ejecuta `npm ci`, copia `.env.example` a `.env` y configura `DATABASE_URL`.
2. Ejecuta `npm run db:setup` para crear las tablas. `npm run db:seed` agrega datos ficticios opcionales.
3. Inicia la API con `npm run dev`.
4. En otra terminal, entra a `aggy_frontend`, ejecuta `npm ci`, copia `.env.example` a `.env` y usa `VITE_API_URL=http://localhost:3000`.
5. Inicia la web con `npm run dev` y abre `http://localhost:5173/home`.

Los archivos `.env` contienen configuración local y no se incluyen en el repositorio. Consulta el README de cada carpeta para ver las rutas y el flujo completo.
