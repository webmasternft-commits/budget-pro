import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  createClient,
  createInvoice,
  getClientsOverview,
  updateClient,
  updateInvoice,
} from '../controllers/clientController.js';
import {
  clientCreateSchema,
  clientUpdateSchema,
  invoiceCreateSchema,
  invoiceUpdateSchema,
  validate,
} from '../lib/validation.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/overview', getClientsOverview);
router.post('/', validate(clientCreateSchema), createClient);
router.patch('/:id', validate(clientUpdateSchema), updateClient);
router.post('/:clientId/invoices', validate(invoiceCreateSchema), createInvoice);
router.patch('/invoices/:invoiceId', validate(invoiceUpdateSchema), updateInvoice);

export default router;
