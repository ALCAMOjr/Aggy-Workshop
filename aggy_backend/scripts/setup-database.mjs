import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import pg from 'pg';

config({ quiet: true });

const tableNames = [
  'customers',
  'vehicles',
  'advisors',
  'service_statuses',
  'service_orders',
  'service_status_history',
];

/** Creates the workshop tables in one transaction. */
async function setupDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required in .env.');
  }

  const sqlPath = fileURLToPath(new URL('../src/database/database.sql', import.meta.url));
  const sql = await readFile(sqlPath, 'utf8');
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  let transactionStarted = false;

  try {
    await client.connect();

    const existing = await client.query(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name = ANY($1::text[])`,
      [tableNames],
    );

    if (existing.rowCount === tableNames.length) {
      console.log(`Database already initialized: ${tableNames.length} tables found.`);
      return;
    }

    if (existing.rowCount > 0) {
      throw new Error(
        `The schema is partially initialized. Existing tables: ${existing.rows.map((row) => row.table_name).join(', ')}.`,
      );
    }

    await client.query('BEGIN');
    transactionStarted = true;
    await client.query('SET LOCAL search_path TO public');
    await client.query(sql);
    await client.query('COMMIT');
    transactionStarted = false;

    console.log(`Database initialized: ${tableNames.length} tables created.`);
  } catch (error) {
    if (transactionStarted) {
      await client.query('ROLLBACK');
    }
    throw error;
  } finally {
    await client.end();
  }
}

setupDatabase().catch((error) => {
  console.error(`Database setup failed: ${error.message}`);
  process.exitCode = 1;
});
