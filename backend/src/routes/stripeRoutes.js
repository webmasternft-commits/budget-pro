import express from 'express';
import {
  createCheckoutSession,
  createPortalSession,
  getSubscription
} from '../controllers/stripeController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Note: La route /webhook est définie directement dans server.js
// car elle nécessite express.raw() avant express.json()

// Protected routes
router.post('/create-checkout-session', authMiddleware, createCheckoutSession);
router.post('/create-portal-session', authMiddleware, createPortalSession);
router.get('/subscription', authMiddleware, getSubscription);

export default router;
