import express from 'express';
import { register, login, getProfile } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/auth.js';
import { getTrialStatus } from '../middleware/trialCheck.js';
import { processTrialReminders } from '../controllers/cronController.js';
import { validate, registerSchema, loginSchema } from '../lib/validation.js';

const router = express.Router();

// Auth routes
router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/profile', authMiddleware, getProfile);

// Trial status route
router.get('/trial-status', authMiddleware, getTrialStatus);

// Cron route (called by external cron service)
router.post('/cron/trial-reminders', processTrialReminders);

export default router;
