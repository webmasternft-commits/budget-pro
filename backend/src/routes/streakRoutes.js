import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { requireFeatureFlag } from '../middleware/featureFlags.js';
import { streakController } from '../controllers/streakController.js';

export const createStreakRouter = ({
  auth = authMiddleware,
  featureFlag = requireFeatureFlag('SCORE_MODULE_ENABLED'),
  controller = streakController,
} = {}) => {
  const router = Router();
  router.use(featureFlag);
  router.use(auth);
  router.get('/current', controller.getCurrent);
  router.post('/mark-daily', controller.markDaily);
  router.post('/mark-weekly', controller.markWeekly);
  return router;
};

export default createStreakRouter();
