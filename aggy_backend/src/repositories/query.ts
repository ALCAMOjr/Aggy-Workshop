import type { Pool, PoolClient } from 'pg';
import { pool } from '@/config/database.js';

export type Database = Pool | PoolClient;

/**
 * Reads typed rows at the PostgreSQL boundary.
 *
 * @param sql - A parameterized SQL statement
 * @param values - Values bound to SQL placeholders
 * @param db - The shared pool or a transaction client
 * @returns The matching rows
 */
export async function rows<T>(
  sql: string,
  values: unknown[] = [],
  db: Database = pool,
): Promise<T[]> {
  const result = await db.query(sql, values);
  return result.rows as T[];
}

/**
 * Reads one typed row or null.
 *
 * @param sql - A parameterized SQL statement
 * @param values - Values bound to SQL placeholders
 * @param db - The shared pool or a transaction client
 * @returns The first row, or null when no row matches
 */
export async function one<T>(
  sql: string,
  values: unknown[] = [],
  db: Database = pool,
): Promise<T | null> {
  return (await rows<T>(sql, values, db))[0] ?? null;
}
