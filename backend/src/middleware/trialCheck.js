import prisma from '../lib/prisma.js';

const ACTIVE_STATUSES = ['active', 'trialing'];
const ALLOWED_PLANS = ['essential', 'pro', 'enterprise'];

/**
 * Middleware de paywall STRICT :
 * accès autorisé UNIQUEMENT avec abonnement payant actif.
 * Utilisé pour les opérations de sauvegarde.
 */
export const trialCheckMiddleware = async (req, res, next) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Non authentifié'
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { subscription: true }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    const hasActivePaidSubscription = Boolean(
      user.subscription
      && ALLOWED_PLANS.includes(user.subscription.plan)
      && ACTIVE_STATUSES.includes(user.subscription.status)
    );

    // Accès autorisé UNIQUEMENT si abonnement payant actif
    if (hasActivePaidSubscription) {
      return next();
    }

    // Pas d'abonnement payant - bloquer
    return res.status(403).json({
      success: false,
      message: 'Abonnement requis pour sauvegarder votre budget',
      code: 'SUBSCRIPTION_REQUIRED',
      data: {
        requiresSubscription: true,
        upgradeUrl: 'https://budgetpro.fr/pricing'
      }
    });

  } catch (error) {
    console.error('Error in trial check middleware:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la vérification de l\'abonnement'
    });
  }
};

/**
 * Endpoint pour récupérer le statut d'accès (appelé par le frontend)
 */
export const getTrialStatus = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { subscription: true }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    const hasActivePaidSubscription = Boolean(
      user.subscription
      && ALLOWED_PLANS.includes(user.subscription.plan)
      && ACTIVE_STATUSES.includes(user.subscription.status)
    );

    if (hasActivePaidSubscription) {
      return res.json({
        success: true,
        data: {
          hasSubscription: true,
          canSave: true,
          plan: user.subscription.plan,
          status: user.subscription.status
        }
      });
    }

    // Pas d'abonnement payant
    return res.json({
      success: true,
      data: {
        hasSubscription: false,
        canSave: false,
        plan: null,
        upgradeUrl: 'https://budgetpro.fr/pricing'
      }
    });

  } catch (error) {
    console.error('Error getting trial status:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du statut d\'essai'
    });
  }
};

export default {
  trialCheckMiddleware,
  getTrialStatus
};
