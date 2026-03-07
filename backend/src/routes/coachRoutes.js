import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { requireAllFeatureFlags } from '../middleware/featureFlags.js';
import { coachController } from '../controllers/coachController.js';

export const createCoachRouter = ({
  auth = authMiddleware,
  featureFlag = requireAllFeatureFlags('SCORE_MODULE_ENABLED', 'AI_COACH_ENABLED'),
  controller = coachController,
} = {}) => {
  const router = Router();
  router.use(featureFlag);
  router.use(auth);
  router.post('/generate', controller.generate);
  router.get('/latest', controller.latest);
  router.get('/history', controller.history);
  return router;
};

export default createCoachRouter();
