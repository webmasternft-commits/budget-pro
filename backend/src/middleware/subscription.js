import prisma from '../lib/prisma.js';
import { 
  PLANS, 
  FEATURES, 
  hasFeature, 
  getPlanLimits, 
  isLimitReached 
} from '../config/subscriptionConfig.js';

const normalizePlan = (plan) => {
  const safePlan = String(plan || '').toLowerCase();
  if (safePlan === 'enterprise') return PLANS.PRO;
  if (safePlan === 'pro') return PLANS.PRO;
  if (safePlan === 'essential') return PLANS.ESSENTIAL;
  return null;
};

/**
 * Middleware pour charger l'abonnement de l'utilisateur
 * Ajoute req.subscription et req.plan à la requête
 */
export const loadSubscription = async (req, res, next) => {
  try {
    if (!req.userId) {
      req.plan = null;
      req.subscription = null;
      return next();
    }

    const subscription = await prisma.subscription.findUnique({
      where: { userId: req.userId }
    });

    if (subscription && ['active', 'trialing'].includes(subscription.status)) {
      req.subscription = subscription;
      req.plan = normalizePlan(subscription.plan);
    } else {
      req.subscription = null;
      req.plan = null;
    }

    next();
  } catch (error) {
    console.error('Error loading subscription:', error);
    // En cas d'erreur, on n'accorde pas d'accès premium.
    req.plan = null;
    req.subscription = null;
    next();
  }
};

/**
 * Middleware factory pour vérifier une feature
 * @param {string} feature - La feature requise
 */
export const requireFeature = (feature) => {
  return async (req, res, next) => {
    try {
      // Charger l'abonnement si pas encore fait
      if (req.plan === undefined) {
        await new Promise((resolve, reject) => {
          loadSubscription(req, res, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      }

      if (!hasFeature(req.plan, feature)) {
        return res.status(403).json({
          success: false,
          error: 'feature_not_available',
          message: `Cette fonctionnalité nécessite un abonnement supérieur.`,
          requiredFeature: feature,
          currentPlan: req.plan,
          upgradeRequired: true,
        });
      }

      next();
    } catch (error) {
      console.error('Error checking feature:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la vérification des permissions.'
      });
    }
  };
};

/**
 * Middleware factory pour vérifier une limite
 * @param {string} limitKey - La clé de limite (maxBudgets, maxCategories, etc.)
 * @param {function} getCurrentValue - Fonction async qui retourne la valeur actuelle
 */
export const requireLimit = (limitKey, getCurrentValue) => {
  return async (req, res, next) => {
    try {
      // Charger l'abonnement si pas encore fait
      if (req.plan === undefined) {
        await new Promise((resolve, reject) => {
          loadSubscription(req, res, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      }

      const currentValue = await getCurrentValue(req);
      const limits = getPlanLimits(req.plan);
      const limit = limits[limitKey];

      // -1 signifie illimité
      if (limit !== -1 && currentValue >= limit) {
        return res.status(403).json({
          success: false,
          error: 'limit_reached',
          message: `Vous avez atteint la limite de votre plan (${limit}).`,
          limitKey,
          currentValue,
          limit,
          currentPlan: req.plan,
          upgradeRequired: true,
        });
      }

      // Ajouter les infos de limite à la requête
      req.limits = {
        [limitKey]: {
          current: currentValue,
          max: limit,
          remaining: limit === -1 ? -1 : limit - currentValue,
        }
      };

      next();
    } catch (error) {
      console.error('Error checking limit:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la vérification des limites.'
      });
    }
  };
};

/**
 * Middleware pour exiger un plan minimum
 * @param {string} minimumPlan - Le plan minimum requis (essential, pro)
 */
export const requirePlan = (minimumPlan) => {
  const planOrder = { [PLANS.ESSENTIAL]: 1, [PLANS.PRO]: 2 };

  return async (req, res, next) => {
    try {
      // Charger l'abonnement si pas encore fait
      if (req.plan === undefined) {
        await new Promise((resolve, reject) => {
          loadSubscription(req, res, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      }

      const currentPlanLevel = planOrder[req.plan] || 0;
      const requiredPlanLevel = planOrder[minimumPlan] || 0;

      if (currentPlanLevel < requiredPlanLevel) {
        return res.status(403).json({
          success: false,
          error: 'plan_required',
          message: `Cette fonctionnalité nécessite le plan ${minimumPlan} ou supérieur.`,
          requiredPlan: minimumPlan,
          currentPlan: req.plan,
          upgradeRequired: true,
        });
      }

      next();
    } catch (error) {
      console.error('Error checking plan:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la vérification du plan.'
      });
    }
  };
};

/**
 * Middleware pour ajouter les infos de subscription à la réponse
 */
export const attachSubscriptionInfo = (req, res, next) => {
  const originalJson = res.json.bind(res);
  
  res.json = (data) => {
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      data.subscription = {
        plan: req.plan,
        status: req.subscription?.status || 'inactive',
        isActive: req.subscription ? ['active', 'trialing'].includes(req.subscription.status) : false,
        isTrialing: req.subscription?.status === 'trialing',
        currentPeriodEnd: req.subscription?.currentPeriodEnd || null,
      };
    }
    return originalJson(data);
  };

  next();
};

// Exporter les constantes pour les utiliser dans les routes
export { PLANS, FEATURES, PLAN_LIMITS } from '../config/subscriptionConfig.js';
