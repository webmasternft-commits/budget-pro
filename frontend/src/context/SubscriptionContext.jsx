import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { stripeService } from '../services/stripeService';
import { authService } from '../services/authService';
import { 
  PLANS, 
  FEATURES, 
  hasFeature as checkFeature, 
  getPlanLimits, 
  isLimitReached,
  comparePlans
} from '../config/subscriptionConfig';

const SubscriptionContext = createContext(null);
const ACTIVE_STATUSES = ['active', 'trialing'];
// Le backend normalise déjà les plans en noms canoniques ('essential' | 'pro');
// seul 'enterprise' (legacy) doit encore être replié sur 'pro'.
const LEGACY_PLAN_TO_CANONICAL = {
  essential: 'essential',
  pro: 'pro',
  enterprise: 'pro',
};
const CANONICAL_TO_LEGACY_FEATURE_PLAN = {
  essential: 'pro',
  pro: 'enterprise',
};

const FEATURES_BY_CANONICAL_PLAN = {
  essential: {
    maxClients: 5,
    coachAI: false,
    advancedAlerts: false,
    gamificationFull: false,
    exports: ['csv', 'pdf'],
    prioritySupport: false,
  },
  pro: {
    maxClients: -1,
    coachAI: true,
    advancedAlerts: true,
    gamificationFull: true,
    exports: ['csv', 'pdf'],
    prioritySupport: true,
  },
};

const normalizeStatus = (status) => {
  const safeStatus = String(status || '').toLowerCase();
  if (!safeStatus) return 'cancelled';
  if (safeStatus === 'canceled') return 'cancelled';
  return safeStatus;
};

export const SubscriptionProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  
  const [subscription, setSubscription] = useState(null);
  const [trialInfo, setTrialInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Récupérer le statut d'essai
  const fetchTrialStatus = useCallback(async () => {
    if (!isAuthenticated) {
      setTrialInfo(null);
      return;
    }

    try {
      const response = await authService.getTrialStatus();
      if (response.success) {
        setTrialInfo(response.data);
      }
    } catch (err) {
      console.error('Erreur lors de la récupération du statut d\'essai:', err);
      // En cas d'erreur, on ne bloque pas l'utilisateur
      setTrialInfo(null);
    }
  }, [isAuthenticated]);

  // Récupérer l'abonnement de l'utilisateur
  const fetchSubscription = useCallback(async () => {
    if (!isAuthenticated) {
      setSubscription(null);
      setTrialInfo(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Récupérer l'abonnement et le statut d'essai en parallèle avec gestion d'erreur individuelle
      const [subResult, trialResult] = await Promise.allSettled([
        stripeService.getSubscription(),
        fetchTrialStatus()
      ]);

      // Traiter le résultat de l'abonnement
      if (subResult.status === 'fulfilled') {
        const subResponse = subResult.value;
        const subscriptionData = subResponse.data;

        if (subscriptionData.subscription) {
          setSubscription({
            ...subscriptionData.subscription,
            plan: subscriptionData.plan || subscriptionData.subscription.plan || null
          });
        } else {
          // Pas d'abonnement actif: accès dashboard verrouillé.
          setSubscription({ plan: subscriptionData.plan || null, status: 'cancelled' });
        }
      } else {
        // Erreur lors de la récupération de l'abonnement
        console.error('Erreur lors de la récupération de l\'abonnement:', subResult.reason);
        setError(subResult.reason?.message || 'Erreur de chargement');
        // Par défaut, on ne donne pas d'accès premium.
        setSubscription({ plan: null, status: 'cancelled' });
      }

      // Traiter le résultat du trial (les erreurs sont déjà gérées dans fetchTrialStatus)
      if (trialResult.status === 'rejected') {
        console.error('Erreur lors de la récupération du statut d\'essai:', trialResult.reason);
      }
    } catch (err) {
      console.error('Erreur inattendue:', err);
      setError(err.message);
      setSubscription({ plan: null, status: 'cancelled' });
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, fetchTrialStatus]);

  // Charger l'abonnement au montage et quand l'auth change
  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  // Rafraîchir le statut d'essai (public)
  const refreshTrialStatus = useCallback(async () => {
    await fetchTrialStatus();
    await fetchSubscription();
  }, [fetchTrialStatus, fetchSubscription]);

  // L'intercepteur API émet 'trialExpired' sur un 403 TRIAL_EXPIRED :
  // rafraîchir l'état pour que le modal d'expiration s'affiche sans recharger la page.
  useEffect(() => {
    const onTrialExpired = () => {
      refreshTrialStatus();
    };
    window.addEventListener('trialExpired', onTrialExpired);
    return () => window.removeEventListener('trialExpired', onTrialExpired);
  }, [refreshTrialStatus]);

  // Plan actuel de l'utilisateur (déjà canonique après le mapping ci-dessus:
  // ne surtout pas ré-appliquer le mapping, sinon 'pro' devient inatteignable)
  const currentPlan = LEGACY_PLAN_TO_CANONICAL[subscription?.plan] || null;
  const canonicalPlan = currentPlan;
  
  // Statut de l'abonnement
  const subscriptionStatus = normalizeStatus(subscription?.status);
  
  // Vérifier si l'abonnement est actif
  const isActive = ACTIVE_STATUSES.includes(subscriptionStatus);
  const hasDashboardAccess = Boolean(canonicalPlan) && isActive;
  
  // Vérifier si en période d'essai
  const isTrialing = subscriptionStatus === 'trialing';
  
  // Date de fin de période
  const currentPeriodEnd = subscription?.currentPeriodEnd 
    ? new Date(subscription.currentPeriodEnd) 
    : null;

  const getLegacyFeaturePlan = useCallback((canonicalPlan) => {
    if (!canonicalPlan) return null;
    return CANONICAL_TO_LEGACY_FEATURE_PLAN[canonicalPlan] || null;
  }, []);

  // Vérifier si une feature est disponible
  const hasFeature = useCallback((feature) => {
    if (!isActive || !currentPlan) {
      return false;
    }
    const legacyFeaturePlan = getLegacyFeaturePlan(currentPlan);
    return legacyFeaturePlan ? checkFeature(legacyFeaturePlan, feature) : false;
  }, [currentPlan, isActive, getLegacyFeaturePlan]);

  // Vérifier si une limite est atteinte
  const checkLimit = useCallback((limitKey, currentValue) => {
    const effectivePlan = isActive && currentPlan ? getLegacyFeaturePlan(currentPlan) : getLegacyFeaturePlan('essential');
    return isLimitReached(effectivePlan, limitKey, currentValue);
  }, [currentPlan, isActive, getLegacyFeaturePlan]);

  // Récupérer les limites du plan
  const getLimits = useCallback(() => {
    const effectivePlan = isActive && currentPlan ? getLegacyFeaturePlan(currentPlan) : getLegacyFeaturePlan('essential');
    return getPlanLimits(effectivePlan);
  }, [currentPlan, isActive, getLegacyFeaturePlan]);

  // Récupérer le plan de mise à niveau
  const upgradePlan = !currentPlan ? 'essential' : currentPlan === 'essential' ? 'pro' : null;

  // Ouvrir le portail Stripe pour gérer l'abonnement
  const openBillingPortal = useCallback(async () => {
    try {
      const response = await stripeService.createPortalSession();
      const url = response?.data?.url;
      if (url) {
        window.location.href = url;
      } else {
        throw new Error('URL du portail non trouvée');
      }
    } catch (err) {
      console.error('Erreur lors de l\'ouverture du portail:', err);
      throw err;
    }
  }, []);

  // Créer une session de checkout pour un upgrade
  const createCheckout = useCallback(async (plan, billingCycle = 'monthly') => {
    try {
      const response = await stripeService.createCheckoutSession(plan, billingCycle);
      const url = response?.data?.url;
      if (url) {
        window.location.href = url;
      } else {
        throw new Error('URL de checkout non trouvée');
      }
    } catch (err) {
      console.error('Erreur lors de la création du checkout:', err);
      throw err;
    }
  }, []);

  // Rafraîchir l'abonnement (après un paiement par exemple)
  const refreshSubscription = useCallback(async () => {
    await fetchSubscription();
  }, [fetchSubscription]);

  // Vérifier si l'utilisateur peut effectuer une action
  const canPerformAction = useCallback((feature, limitKey = null, currentValue = 0) => {
    // Vérifier la feature
    if (!hasFeature(feature)) {
      return {
        allowed: false,
        reason: 'feature_not_available',
        upgradeTo: upgradePlan,
      };
    }

    // Vérifier la limite si spécifiée
    if (limitKey && checkLimit(limitKey, currentValue)) {
      return {
        allowed: false,
        reason: 'limit_reached',
        upgradeTo: upgradePlan,
        limit: getLimits()[limitKey],
      };
    }

    return { allowed: true };
  }, [hasFeature, checkLimit, getLimits, upgradePlan]);

  const value = {
    // État
    subscription,
    loading,
    isLoading: loading,
    error,
    
    // Infos du plan
    plan: canonicalPlan,
    status: subscriptionStatus,
    features: hasDashboardAccess ? FEATURES_BY_CANONICAL_PLAN[canonicalPlan] : null,
    hasDashboardAccess,
    currentPlan,
    planName: currentPlan === 'pro' ? 'Pro' : currentPlan === 'essential' ? 'Essentiel' : 'Aucun plan',
    isActive,
    isTrialing,
    isPaid: Boolean(currentPlan) && isActive,
    currentPeriodEnd,
    subscriptionStatus,
    
    // Infos d'essai
    trialInfo,
    refreshTrialStatus,
    
    // Fonctions de vérification
    hasFeature,
    checkLimit,
    getLimits,
    canPerformAction,
    
    // Upgrade
    upgradePlan,
    canUpgrade: !!upgradePlan,
    
    // Actions
    createCheckout,
    openBillingPortal,
    refreshSubscription,
    
    // Utilitaires
    comparePlans,
    
    // Constantes exportées pour faciliter l'utilisation
    PLANS,
    FEATURES,
  };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
};

// Hook pour utiliser le contexte
export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription doit être utilisé dans un SubscriptionProvider');
  }
  return context;
};

// Hook simplifié pour vérifier une feature
export const useFeature = (feature) => {
  const { hasFeature, loading, currentPlan, upgradePlan } = useSubscription();
  
  return {
    hasAccess: hasFeature(feature),
    loading,
    currentPlan,
    upgradePlan,
  };
};

// Hook pour vérifier une limite
export const useLimit = (limitKey) => {
  const { getLimits, checkLimit, loading, upgradePlan } = useSubscription();
  const limits = getLimits();
  
  return {
    limit: limits[limitKey],
    isUnlimited: limits[limitKey] === -1,
    isReached: (currentValue) => checkLimit(limitKey, currentValue),
    loading,
    upgradePlan,
  };
};

export default SubscriptionContext;
