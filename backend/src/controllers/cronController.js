import prisma from '../lib/prisma.js';
import { 
  sendTrialReminder7Days, 
  sendTrialReminder3Days, 
  sendTrialReminderLastDay,
  sendTrialExpiredEmail 
} from '../lib/emailService.js';

/**
 * Tâche CRON pour envoyer les emails de rappel d'essai
 * À appeler quotidiennement via un cron job externe ou Vercel Cron
 */
export const processTrialReminders = async (req, res) => {
  const cronStart = Date.now();
  console.log('[CRON] trial-reminders: started');

  try {
    const cronSecret = req.query.secret || req.headers['x-cron-secret'];
    if (cronSecret !== process.env.CRON_SECRET) {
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
          { subscription: { plan: 'free' } }
        ]
      },
      include: {
        subscription: true
      }
    });

    for (const user of usersInTrial) {
      // Si l'utilisateur a un abonnement payant actif, on skip
      if (user.subscription && 
          ['pro', 'enterprise'].includes(user.subscription.plan) &&
          ['active', 'trialing'].includes(user.subscription.status)) {
        continue;
      }

      const trialEndsAt = new Date(user.trialEndsAt);
      const daysRemaining = Math.ceil((trialEndsAt - now) / (1000 * 60 * 60 * 24));

      try {
        // Utiliser des plages au lieu de jours exacts pour rattraper les CRON manqués
        // Rappel ~J-7 (entre 5 et 8 jours restants)
        if (daysRemaining <= 8 && daysRemaining > 3 && user.trialEmailsSent < 1) {
          await sendTrialReminder7Days(user);
          await prisma.user.update({
            where: { id: user.id },
            data: { trialEmailsSent: 1 }
          });
          results.reminder7Days++;
        }
        // Rappel ~J-3 (entre 2 et 3 jours restants)
        else if (daysRemaining <= 3 && daysRemaining > 1 && user.trialEmailsSent < 2) {
          await sendTrialReminder3Days(user);
          await prisma.user.update({
            where: { id: user.id },
            data: { trialEmailsSent: 2 }
          });
          results.reminder3Days++;
        }
        // Rappel J-1 (dernier jour)
        else if (daysRemaining === 1 && user.trialEmailsSent < 3) {
          await sendTrialReminderLastDay(user);
          await prisma.user.update({
            where: { id: user.id },
            data: { trialEmailsSent: 3 }
          });
          results.reminderLastDay++;
        }
        // Essai expiré
        else if (daysRemaining <= 0 && user.trialEmailsSent < 4) {
          await sendTrialExpiredEmail(user);
          await prisma.user.update({
            where: { id: user.id },
            data: { trialEmailsSent: 4 }
          });
          results.expired++;
        }
      } catch (emailError) {
        console.error(`Email error for ${user.email}:`, emailError.message);
        results.errors.push({
          userId: user.id,
          email: user.email,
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
        ['pro', 'enterprise'].includes(user.subscription.plan) &&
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

export default {
  processTrialReminders,
  checkTrialStatus
};
