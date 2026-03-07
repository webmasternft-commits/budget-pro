import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireFeatureFlag, requireAllFeatureFlags } from '../middleware/featureFlags.js';
import { computeDemoScore } from '../controllers/demoScoreController.js';
import { coachController } from '../controllers/coachController.js';
import { generateDemoShare } from '../controllers/shareController.js';

const buildDemoLimiter = () => rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests' },
});

export const createDemoRouter = ({
  controller = computeDemoScore,
  coach = coachController.demo,
  share = generateDemoShare,
  featureFlag = requireFeatureFlag('SCORE_MODULE_ENABLED'),
  coachFlag = requireAllFeatureFlags('SCORE_MODULE_ENABLED', 'AI_COACH_ENABLED'),
  shareFlag = requireAllFeatureFlags('SCORE_MODULE_ENABLED', 'SHARE_ENABLED'),
  limiter = buildDemoLimiter(),
} = {}) => {
  const router = Router();
  router.use(featureFlag);
  router.post('/score', limiter, controller);
  router.post('/coach', coachFlag, coach);
  router.post('/share', shareFlag, share);
  return router;
};

export default createDemoRouter();
