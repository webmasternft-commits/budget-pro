import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { requireFeatureFlag } from '../middleware/featureFlags.js';
import { gamificationController } from '../controllers/gamificationController.js';

export const createMissionRouter = ({
  auth = authMiddleware,
  featureFlag = requireFeatureFlag('SCORE_MODULE_ENABLED'),
  controller = gamificationController,
} = {}) => {
  const router = Router();
  router.use(featureFlag);
  router.use(auth);
  router.get('/current', controller.getCurrentMissions);
  router.post('/generate', controller.generateMissions);
  router.post('/progress', controller.updateMissionProgress);
  return router;
};

export default createMissionRouter();
