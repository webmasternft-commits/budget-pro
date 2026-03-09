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
  if (typeof controller.runMondayBriefCron === 'function') {
    router.get('/cron/weekly-brief', controller.runMondayBriefCron);
    router.post('/cron/weekly-brief', controller.runMondayBriefCron);
  }
  if (typeof controller.runProactiveAlertsCron === 'function') {
    router.get('/cron/proactive-alerts', controller.runProactiveAlertsCron);
    router.post('/cron/proactive-alerts', controller.runProactiveAlertsCron);
  }
  router.use(featureFlag);
  router.use(auth);
  router.post('/generate', controller.generate);
  if (typeof controller.chat === 'function') router.post('/chat', controller.chat);
  if (typeof controller.suggestions === 'function') router.get('/suggestions', controller.suggestions);
  if (typeof controller.weeklyBrief === 'function') router.get('/weekly-brief', controller.weeklyBrief);
  if (typeof controller.proactiveAlert === 'function') router.get('/proactive-alert', controller.proactiveAlert);
  router.get('/latest', controller.latest);
  router.get('/history', controller.history);
  return router;
};

export default createCoachRouter();
