import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { requireFeatureFlag } from '../middleware/featureFlags.js';
import {
  generateShare,
  generateDemoShare,
  resolveShare,
  renderOgShare,
} from '../controllers/shareController.js';

export const createShareRouter = ({
  auth = authMiddleware,
  featureFlag = requireFeatureFlag('SHARE_ENABLED'),
} = {}) => {
  const router = Router();
  router.post('/generate', featureFlag, auth, generateShare);
  router.post('/demo', featureFlag, generateDemoShare);
  router.get('/resolve/:token', resolveShare);
  router.get('/og', renderOgShare);
  return router;
};

export default createShareRouter();
