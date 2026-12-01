import { config } from 'dotenv';

config({ quiet: true });

/**
 * Returns a required environment variable.
 *
 * @param name - The name of the environment variable
 * @returns The trimmed value
 */
function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Environment variable ${name} is required.`);
  return value;
}

/**
 * Reads an optional positive integer environment variable.
 *
 * @param name - The name of the environment variable
 * @param fallback - The value used when the variable is absent
 * @returns A positive integer
 */
function positiveInteger(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined) return fallback;
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new Error(`Environment variable ${name} must be a positive integer.`);
  }
  return value;
}

/** Typed runtime configuration shared by the API and PostgreSQL pool. */
export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: positiveInteger('PORT', 3000),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  timezone: process.env.TIMEZONE ?? 'America/Monterrey',
  databaseUrl: required('DATABASE_URL'),
  databasePoolSize: positiveInteger('DATABASE_POOL_SIZE', 10),
} as const;
