import { Router } from 'express';
import { subscribe, unsubscribe, getStats } from '../controllers/newsletterController.js';

const router = Router();

// POST /api/newsletter/subscribe - S'inscrire à la newsletter
router.post('/subscribe', subscribe);

// GET /api/newsletter/unsubscribe?token=xxx - Se désinscrire
router.get('/unsubscribe', unsubscribe);

// GET /api/newsletter/stats?secret=xxx - Stats admin
router.get('/stats', getStats);

export default router;
