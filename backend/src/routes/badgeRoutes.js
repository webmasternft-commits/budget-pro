import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { requireFeatureFlag } from '../middleware/featureFlags.js';
import { gamificationController } from '../controllers/gamificationController.js';

export const createBadgeRouter = ({
  auth = authMiddleware,
  featureFlag = requireFeatureFlag('SCORE_MODULE_ENABLED'),
  controller = gamificationController,
} = {}) => {
  const router = Router();
  router.use(featureFlag);
  router.use(auth);
  router.get('/', controller.getBadges);
  router.get('/recent', controller.getRecentBadges);
  return router;
};

export default createBadgeRouter();
