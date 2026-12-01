import { pool } from '@/config/database.js';
import { env } from '@/config/env.js';
import { createApp } from '@/app.js';

/** Starts the API and closes the PostgreSQL pool on shutdown. */
const server = createApp().listen(env.port, () => {
  console.info(`Aggy API listening on port ${env.port}.`);
});

/** Gracefully closes the HTTP server and database connections. */
function shutdown(signal: string): void {
  console.info(`Received ${signal}; shutting down.`);
  server.close(() => {
    void pool
      .end()
      .then(() => process.exit(0))
      .catch((error: unknown) => {
        console.error('Failed to close the PostgreSQL pool:', error);
        process.exit(1);
      });
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
