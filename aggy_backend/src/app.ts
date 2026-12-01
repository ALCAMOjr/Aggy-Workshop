import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from '@/config/env.js';
import { errorHandler, notFound } from '@/middlewares/error-handler.js';
import { apiRouter } from '@/routes/index.js';

/** Builds the HTTP application and its middleware pipeline. */
export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json());
  app.use('/api/v1', apiRouter);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
