import { Router } from 'express';
import { pool } from '@/config/database.js';
import { advisorController } from '@/controllers/advisor.controller.js';
import { customerController } from '@/controllers/customer.controller.js';
import { serviceOrderController } from '@/controllers/service-order.controller.js';
import { vehicleController } from '@/controllers/vehicle.controller.js';
import { ServiceUnavailableError } from '@/errors/api.errors.js';
import { ok } from '@/types/http.types.js';

/** All versioned API routes. */
export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => ok(res, 'Servidor disponible.', { status: 'ok' }));
apiRouter.get('/health-db', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
  } catch {
    throw new ServiceUnavailableError('Base de datos no disponible.');
  }
  ok(res, 'Base de datos disponible.', { status: 'ok' });
});

apiRouter.get('/customers', customerController.list);
apiRouter.get('/customers/:id', customerController.get);
apiRouter.post('/customers', customerController.create);
apiRouter.patch('/customers/:id', customerController.update);
apiRouter.get('/customers/:customerId/vehicles', vehicleController.listByCustomer);

apiRouter.get('/vehicles/:id', vehicleController.get);
apiRouter.post('/vehicles', vehicleController.create);
apiRouter.patch('/vehicles/:id', vehicleController.update);

apiRouter.get('/advisors', advisorController.list);
apiRouter.get('/advisors/:id', advisorController.get);
apiRouter.post('/advisors', advisorController.create);
apiRouter.patch('/advisors/:id', advisorController.update);

apiRouter.get('/service-statuses', serviceOrderController.statuses);
apiRouter.get('/service-orders/summary', serviceOrderController.summary);
apiRouter.get('/service-orders', serviceOrderController.list);
apiRouter.get('/service-orders/:id', serviceOrderController.get);
apiRouter.post('/service-orders', serviceOrderController.create);
apiRouter.patch('/service-orders/:id', serviceOrderController.update);
apiRouter.get('/service-orders/:id/history', serviceOrderController.history);
apiRouter.post('/service-orders/:id/status', serviceOrderController.changeStatus);
apiRouter.get('/tracking/:token', serviceOrderController.tracking);
