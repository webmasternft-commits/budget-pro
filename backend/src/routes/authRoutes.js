import express from 'express';
import { register, login, getProfile, verifyEmail, resendVerificationEmail, forgotPassword, resetPassword, completeOnboarding, skipOnboarding, saveFreelanceProfile } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/auth.js';
import { getTrialStatus } from '../middleware/trialCheck.js';
import { processTrialReminders } from '../controllers/cronController.js';
import { validate, registerSchema, loginSchema } from '../lib/validation.js';

const router = express.Router();

// Auth routes
router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/profile', authMiddleware, getProfile);

// Email verification routes
router.get('/verify-email', verifyEmail);
router.post('/resend-verification', resendVerificationEmail);

// Password reset routes
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Trial status route
router.get('/trial-status', authMiddleware, getTrialStatus);

// Onboarding routes
router.post('/onboarding', authMiddleware, completeOnboarding);
router.post('/onboarding/skip', authMiddleware, skipOnboarding);
router.post('/freelance-profile', authMiddleware, saveFreelanceProfile);

// Cron route (called by Vercel Cron or external cron service)
router.get('/cron/trial-reminders', processTrialReminders);
router.post('/cron/trial-reminders', processTrialReminders);

export default router;
