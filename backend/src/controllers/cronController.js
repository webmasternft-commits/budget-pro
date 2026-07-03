import crypto from 'crypto';
import prisma from '../lib/prisma.js';
import {
  sendTrialReminder7Days,
  sendTrialReminder3Days,
  sendTrialReminderLastDay,
  sendTrialExpiredEmail
} from '../lib/emailService.js';
import { sendChargeReminderBatch } from '../lib/charges/reminderService.js';

/**
 * Tâche CRON pour envoyer les emails de rappel d'essai
 * À appeler quotidiennement via un cron job externe ou Vercel Cron
 */
export const processTrialReminders = async (req, res) => {
  const cronStart = Date.now();
  console.log('[CRON] trial-reminders: started');

  try {
    // Only accept secrets via headers (not query params) to avoid logging sensitive data
    const headerSecret = req.headers['x-cron-secret'];
    const authHeader = req.headers.authorization;
    const bearerSecret = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    const cronSecret = headerSecret || bearerSecret;

    if (!cronSecret || !process.env.CRON_SECRET) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    // Constant-time comparison to prevent timing attacks
    const secretBuffer = Buffer.from(cronSecret);
    const envSecretBuffer = Buffer.from(process.env.CRON_SECRET);
    if (secretBuffer.length !== envSecretBuffer.length || !crypto.timingSafeEqual(secretBuffer, envSecretBuffer)) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const now = new Date();
    const results = {
      reminder7Days: 0,
      reminder3Days: 0,
      reminderLastDay: 0,
      expired: 0,
      errors: []
    };

    // Récupérer tous les utilisateurs avec une période d'essai active (sans abonnement payant)
    const usersInTrial = await prisma.user.findMany({
      where: {
        trialEndsAt: { not: null },
        OR: [
          { subscription: null },
          { subscription: { status: { notIn: ['active', 'trialing'] } } }
        ]
      },
      include: {
        subscription: true
      }
    });

    // Les helpers d'email retournent false (sans throw) en cas d'échec : si l'envoi
    // rate, on rétablit le compteur pour que le prochain cron retente, sinon
    // l'utilisateur ne recevrait jamais ce rappel.
    const sendOrRollback = async (user, previousCount, sendFn) => {
      const sent = await sendFn(user);
      if (!sent) {
        await prisma.user.updateMany({
          where: { id: user.id },
          data: { trialEmailsSent: previousCount }
        });
        results.errors.push({ userId: user.id, error: 'email_send_failed' });
      }
      return sent;
    };

    for (const user of usersInTrial) {
      // Si l'utilisateur a un abonnement payant actif, on skip
      if (user.subscription &&
          ['essential', 'pro', 'enterprise'].includes(user.subscription.plan) &&
          ['active', 'trialing'].includes(user.subscription.status)) {
        continue;
      }

      const trialEndsAt = new Date(user.trialEndsAt);
      const daysRemaining = Math.ceil((trialEndsAt - now) / (1000 * 60 * 60 * 24));

      try {
        // Use atomic update with condition to prevent race conditions (duplicate emails)
        // Rappel ~J-7 (entre 5 et 8 jours restants)
        if (daysRemaining <= 8 && daysRemaining > 3 && user.trialEmailsSent < 1) {
          const updated = await prisma.user.updateMany({
            where: { id: user.id, trialEmailsSent: { lt: 1 } },
            data: { trialEmailsSent: 1 }
          });
          if (updated.count > 0 && await sendOrRollback(user, user.trialEmailsSent, sendTrialReminder7Days)) {
            results.reminder7Days++;
          }
        }
        // Rappel ~J-3 (entre 2 et 3 jours restants)
        else if (daysRemaining <= 3 && daysRemaining > 1 && user.trialEmailsSent < 2) {
          const updated = await prisma.user.updateMany({
            where: { id: user.id, trialEmailsSent: { lt: 2 } },
            data: { trialEmailsSent: 2 }
          });
          if (updated.count > 0 && await sendOrRollback(user, user.trialEmailsSent, sendTrialReminder3Days)) {
            results.reminder3Days++;
          }
        }
        // Rappel J-1 (dernier jour)
        else if (daysRemaining === 1 && user.trialEmailsSent < 3) {
          const updated = await prisma.user.updateMany({
            where: { id: user.id, trialEmailsSent: { lt: 3 } },
            data: { trialEmailsSent: 3 }
          });
          if (updated.count > 0 && await sendOrRollback(user, user.trialEmailsSent, sendTrialReminderLastDay)) {
            results.reminderLastDay++;
          }
        }
        // Essai expiré
        else if (daysRemaining <= 0 && user.trialEmailsSent < 4) {
          const updated = await prisma.user.updateMany({
            where: { id: user.id, trialEmailsSent: { lt: 4 } },
            data: { trialEmailsSent: 4 }
          });
          if (updated.count > 0 && await sendOrRollback(user, user.trialEmailsSent, sendTrialExpiredEmail)) {
            results.expired++;
          }
        }
      } catch (emailError) {
        // Mask email in logs for privacy
        const maskedEmail = user.email.replace(/^(.{3}).*@/, '$1***@');
        console.error(`Email error for ${maskedEmail}:`, emailError.message);
        results.errors.push({
          userId: user.id,
          error: emailError.message
        });
      }
    }

    const duration = Date.now() - cronStart;
    console.log(`[CRON] trial-reminders: completed in ${duration}ms`, JSON.stringify(results));

    return res.status(200).json({
      success: true,
      message: 'Trial reminders processed',
      data: { ...results, durationMs: duration }
    });

  } catch (error) {
    const duration = Date.now() - cronStart;
    console.error(`[CRON] trial-reminders: FAILED after ${duration}ms`, error.message);
    return res.status(500).json({
      success: false,
      message: 'Error processing trial reminders',
      durationMs: duration
    });
  }
};

/**
 * Vérifier le statut d'essai d'un utilisateur
 */
export const checkTrialStatus = async (userId) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { subscription: true }
    });

    if (!user) {
      return { isExpired: true, daysRemaining: 0, hasSubscription: false };
    }

    // Si l'utilisateur a un abonnement payant actif
    if (user.subscription && 
        ['essential', 'pro', 'enterprise'].includes(user.subscription.plan) &&
        ['active', 'trialing'].includes(user.subscription.status)) {
      return { 
        isExpired: false, 
        daysRemaining: null, 
        hasSubscription: true,
        plan: user.subscription.plan
      };
    }

    // Vérifier la période d'essai
    if (!user.trialEndsAt) {
      // Ancien utilisateur sans date de fin d'essai, on considère l'essai expiré
      return { isExpired: true, daysRemaining: 0, hasSubscription: false };
    }

    const now = new Date();
    const trialEndsAt = new Date(user.trialEndsAt);
    const daysRemaining = Math.ceil((trialEndsAt - now) / (1000 * 60 * 60 * 24));

    return {
      isExpired: daysRemaining <= 0,
      daysRemaining: Math.max(0, daysRemaining),
      hasSubscription: false,
      trialEndsAt: user.trialEndsAt
    };

  } catch (error) {
    console.error('Error checking trial status:', error);
    return { isExpired: true, daysRemaining: 0, hasSubscription: false };
  }
};

/**
 * Cron de rappels d'echeances charges (J-15 et J-3)
 */
export const processChargeReminders = async (req, res) => {
  const startedAt = Date.now();
  try {
    const headerSecret = req.headers['x-cron-secret'];
    const authHeader = req.headers.authorization;
    const bearerSecret = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    const cronSecret = headerSecret || bearerSecret;

    if (!cronSecret || !process.env.CRON_SECRET) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const secretBuffer = Buffer.from(cronSecret);
    const envSecretBuffer = Buffer.from(process.env.CRON_SECRET);
    if (secretBuffer.length !== envSecretBuffer.length || !crypto.timingSafeEqual(secretBuffer, envSecretBuffer)) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const now = new Date();
    const candidates = await prisma.chargeSchedule.findMany({
      where: {
        status: { in: ['pending', 'overdue'] },
      },
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
          },
        },
      },
    });

    const reminders = [];
    for (const item of candidates) {
      const due = new Date(item.dueDate);
      const days = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      // Fenêtres (et non égalité stricte) : un cron manqué ne doit pas perdre le rappel
      if (days <= 15 && days > 3 && !item.reminder15SentAt) {
        reminders.push({
          scheduleId: item.id,
          userId: item.userId,
          email: item.user?.email,
          firstName: item.user?.firstName,
          type: item.type,
          label: item.label,
          amountEstimated: Number(item.amountEstimated || 0),
          dueDate: item.dueDate,
          daysRemaining: days,
          reminderKind: 15,
        });
      }
      if (days <= 3 && days >= 0 && !item.reminder3SentAt) {
        reminders.push({
          scheduleId: item.id,
          userId: item.userId,
          email: item.user?.email,
          firstName: item.user?.firstName,
          type: item.type,
          label: item.label,
          amountEstimated: Number(item.amountEstimated || 0),
          dueDate: item.dueDate,
          daysRemaining: days,
          reminderKind: 3,
        });
      }
    }

    if (reminders.length > 0) {
      await sendChargeReminderBatch(reminders);
      for (const item of reminders) {
        await prisma.chargeSchedule.update({
          where: { id: item.scheduleId },
          data: item.reminderKind === 15
            ? { reminder15SentAt: new Date() }
            : { reminder3SentAt: new Date() },
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Charge reminders processed',
      data: {
        remindersSent: reminders.length,
        durationMs: Date.now() - startedAt,
      },
    });
  } catch (error) {
    console.error('processChargeReminders error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error processing charge reminders',
      durationMs: Date.now() - startedAt,
    });
  }
};

export default {
  processTrialReminders,
  checkTrialStatus,
  processChargeReminders,
};
