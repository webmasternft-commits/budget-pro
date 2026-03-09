import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  getChargesOverview,
  markChargeAsPaid,
  regenerateChargesSchedule,
} from '../controllers/chargesController.js';
import { processChargeReminders } from '../controllers/cronController.js';
import { validate, markChargePaidSchema } from '../lib/validation.js';

const router = express.Router();

router.get('/cron/reminders', processChargeReminders);
router.post('/cron/reminders', processChargeReminders);

router.use(authMiddleware);

router.get('/overview', getChargesOverview);
router.post('/regenerate', regenerateChargesSchedule);
router.post('/:id/mark-paid', validate(markChargePaidSchema), markChargeAsPaid);

export default router;
