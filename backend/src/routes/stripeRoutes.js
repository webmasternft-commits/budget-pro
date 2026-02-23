import express from 'express';
import {
  createCheckoutSession,
  createPortalSession,
  getSubscription
} from '../controllers/stripeController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate, checkoutSchema } from '../lib/validation.js';

const router = express.Router();

router.post('/create-checkout-session', authMiddleware, validate(checkoutSchema), createCheckoutSession);
router.post('/create-portal-session', authMiddleware, createPortalSession);
router.get('/subscription', authMiddleware, getSubscription);

export default router;
