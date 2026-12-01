import { Pool } from 'pg';
import { env } from '@/config/env.js';

/** Shared PostgreSQL connection pool for all repositories. */
export const pool = new Pool({
  connectionString: env.databaseUrl,
  max: env.databasePoolSize,
  connectionTimeoutMillis: 5_000,
  idleTimeoutMillis: 30_000,
});

pool.on('error', (error) => {
  console.error('Unexpected idle PostgreSQL client error:', error);
});
