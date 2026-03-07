import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { requireFeatureFlag } from '../middleware/featureFlags.js';
import { scoreController } from '../controllers/scoreController.js';

export const createScoreRouter = ({
  controller = scoreController,
  auth = authMiddleware,
  featureFlag = requireFeatureFlag('SCORE_MODULE_ENABLED'),
} = {}) => {
  const router = Router();
  router.use(featureFlag);
  router.use(auth);
  router.get('/current', controller.getCurrentScore);
  router.post('/recompute', controller.recomputeScore);
  router.get('/history', controller.getScoreHistory);
  return router;
};

export default createScoreRouter();
