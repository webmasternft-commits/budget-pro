import prisma from '../lib/prisma.js';

/**
 * Middleware pour vérifier si la période d'essai est expirée
 * Bloque l'accès aux routes protégées si l'essai est terminé et pas d'abonnement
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

    // Si l'utilisateur a un abonnement payant actif, on laisse passer
    if (user.subscription && 
        ['pro', 'enterprise'].includes(user.subscription.plan) &&
        ['active', 'trialing'].includes(user.subscription.status)) {
      return next();
    }

    // Vérifier la période d'essai
    if (!user.trialEndsAt) {
      // Pour les comptes sans date d'essai (anciens comptes ou migration),
      // on calcule la date d'essai basée sur createdAt mais on ne l'étend JAMAIS au-delà
      const trialEndsAt = new Date(user.createdAt);
      trialEndsAt.setDate(trialEndsAt.getDate() + 7);

      const now = new Date();
      const daysRemaining = Math.ceil((trialEndsAt - now) / (1000 * 60 * 60 * 24));

      // Mettre à jour la date d'essai dans la base (une seule fois)
      await prisma.user.update({
        where: { id: userId },
        data: { trialEndsAt }
      });

      // Si l'essai calculé est déjà expiré, bloquer l'accès
      if (daysRemaining <= 0) {
        return res.status(403).json({
          success: false,
          message: 'Période d\'essai expirée',
          code: 'TRIAL_EXPIRED',
          data: {
            isExpired: true,
            daysRemaining: 0,
            upgradeUrl: 'https://budgetpro.fr/#pricing'
          }
        });
      }

      // Essai encore valide
      req.trialInfo = {
        isExpired: false,
        daysRemaining,
        trialEndsAt
      };
      return next();
    }

    const now = new Date();
    const trialEndsAt = new Date(user.trialEndsAt);
    const daysRemaining = Math.ceil((trialEndsAt - now) / (1000 * 60 * 60 * 24));

    // Si l'essai est expiré
    if (daysRemaining <= 0) {
      return res.status(403).json({
        success: false,
        message: 'Période d\'essai expirée',
        code: 'TRIAL_EXPIRED',
        data: {
          isExpired: true,
          daysRemaining: 0,
          trialEndsAt: user.trialEndsAt,
          upgradeUrl: 'https://budgetpro.fr/#pricing'
        }
      });
    }

    // Essai toujours valide, on continue
    // Ajouter les infos d'essai à la requête pour le frontend
    req.trialInfo = {
      isExpired: false,
      daysRemaining,
      trialEndsAt: user.trialEndsAt
    };

    next();

  } catch (error) {
    console.error('Error in trial check middleware:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la vérification de l\'essai'
    });
  }
};

/**
 * Endpoint pour récupérer le statut d'essai (appelé par le frontend)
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

    // Si l'utilisateur a un abonnement payant actif
    if (user.subscription && 
        ['pro', 'enterprise'].includes(user.subscription.plan) &&
        ['active', 'trialing'].includes(user.subscription.status)) {
      return res.json({
        success: true,
        data: {
          hasSubscription: true,
          plan: user.subscription.plan,
          status: user.subscription.status,
          isExpired: false,
          daysRemaining: null
        }
      });
    }

    // Calculer les jours restants
    let daysRemaining = 0;
    let isExpired = true;
    let trialEndsAt = user.trialEndsAt;

    if (user.trialEndsAt) {
      const now = new Date();
      const endDate = new Date(user.trialEndsAt);
      daysRemaining = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));
      isExpired = daysRemaining <= 0;
      daysRemaining = Math.max(0, daysRemaining);
    }

    return res.json({
      success: true,
      data: {
        hasSubscription: false,
        plan: 'free',
        isExpired,
        daysRemaining,
        trialEndsAt,
        upgradeUrl: 'https://budgetpro.fr/#pricing'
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
