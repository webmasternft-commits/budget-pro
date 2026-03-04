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
  getUpgradePlan,
  getPlanDisplayName,
  isPaidPlan,
  comparePlans
} from '../config/subscriptionConfig';

const SubscriptionContext = createContext(null);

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
        const subscriptionData = subResponse.data || subResponse;

        if (subscriptionData.subscription) {
          setSubscription({
            ...subscriptionData.subscription,
            plan: subscriptionData.plan || subscriptionData.subscription.plan || PLANS.FREE
          });
        } else {
          // Pas d'abonnement, utiliser le plan gratuit
          setSubscription({ plan: subscriptionData.plan || PLANS.FREE, status: 'active' });
        }
      } else {
        // Erreur lors de la récupération de l'abonnement
        console.error('Erreur lors de la récupération de l\'abonnement:', subResult.reason);
        setError(subResult.reason?.message || 'Erreur de chargement');
        // Par défaut, on met le plan gratuit en cas d'erreur
        setSubscription({ plan: PLANS.FREE, status: 'active' });
      }

      // Traiter le résultat du trial (les erreurs sont déjà gérées dans fetchTrialStatus)
      if (trialResult.status === 'rejected') {
        console.error('Erreur lors de la récupération du statut d\'essai:', trialResult.reason);
      }
    } catch (err) {
      console.error('Erreur inattendue:', err);
      setError(err.message);
      setSubscription({ plan: PLANS.FREE, status: 'active' });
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

  // Plan actuel de l'utilisateur
  const currentPlan = subscription?.plan || PLANS.FREE;
  
  // Statut de l'abonnement
  const subscriptionStatus = subscription?.status || 'active';
  
  // Vérifier si l'abonnement est actif
  const isActive = ['active', 'trialing'].includes(subscriptionStatus);
  
  // Vérifier si en période d'essai
  const isTrialing = subscriptionStatus === 'trialing';
  
  // Date de fin de période
  const currentPeriodEnd = subscription?.currentPeriodEnd 
    ? new Date(subscription.currentPeriodEnd) 
    : null;

  // Vérifier si une feature est disponible
  const hasFeature = useCallback((feature) => {
    if (!isActive && isPaidPlan(currentPlan)) {
      // Si l'abonnement n'est pas actif et c'est un plan payant, 
      // on revient aux features du plan gratuit
      return checkFeature(PLANS.FREE, feature);
    }
    return checkFeature(currentPlan, feature);
  }, [currentPlan, isActive]);

  // Vérifier si une limite est atteinte
  const checkLimit = useCallback((limitKey, currentValue) => {
    const effectivePlan = isActive ? currentPlan : PLANS.FREE;
    return isLimitReached(effectivePlan, limitKey, currentValue);
  }, [currentPlan, isActive]);

  // Récupérer les limites du plan
  const getLimits = useCallback(() => {
    const effectivePlan = isActive ? currentPlan : PLANS.FREE;
    return getPlanLimits(effectivePlan);
  }, [currentPlan, isActive]);

  // Récupérer le plan de mise à niveau
  const upgradePlan = getUpgradePlan(currentPlan);

  // Ouvrir le portail Stripe pour gérer l'abonnement
  const openBillingPortal = useCallback(async () => {
    try {
      const response = await stripeService.createPortalSession();
      // response est maintenant { success: true, data: { url: '...' } }
      const url = response.data?.url || response.url;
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
  const createCheckout = useCallback(async (priceId, plan) => {
    try {
      const response = await stripeService.createCheckoutSession(priceId, plan);
      // response est maintenant { success: true, data: { sessionId: '...', url: '...' } }
      const url = response.data?.url || response.url;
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
    currentPlan,
    planName: getPlanDisplayName(currentPlan),
    isActive,
    isTrialing,
    isPaid: isPaidPlan(currentPlan),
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
