import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import { trackCheckoutCompleted, trackCheckoutSuccess } from '../lib/analytics';
import './CheckoutSuccess.css';

const PRO_FEATURES = [
  'Coach IA avec plan d action sur 14 jours',
  'Missions hebdomadaires pour garder le rythme',
  'Badges, progression et suivi de streak',
  'Import CSV bancaire et suivi avance'
];

const NEXT_STEPS = [
  'Ouvrez le tableau de bord pour terminer votre configuration.',
  'Lancez votre premiere mission et activez votre suivi de progression.',
  'Ajoutez vos donnees (revenus, depenses, epargne) pour personnaliser les recommandations.'
];

const CheckoutSuccess = () => {
  const { isAuthenticated } = useAuth();
  const { refreshSubscription, plan: subscriptionPlan, status, isActive } = useSubscription();
  const [searchParams] = useSearchParams();
  const hasTracked = useRef(false);
  const checkoutPlan = (searchParams.get('plan') || 'essential').toLowerCase();
  const sessionId = searchParams.get('session_id');
  const [syncState, setSyncState] = useState('pending');
  const [syncError, setSyncError] = useState('');
  const [syncAttempted, setSyncAttempted] = useState(false);

  const activePlan = useMemo(() => {
    if (subscriptionPlan) return subscriptionPlan;
    return checkoutPlan;
  }, [subscriptionPlan, checkoutPlan]);
  const hasActiveSubscription = useMemo(() => isActive, [isActive]);

  useEffect(() => {
    let mounted = true;
    const sync = async () => {
      try {
        setSyncState('pending');
        setSyncError('');
        setSyncAttempted(false);
        await refreshSubscription();
        if (!mounted) return;
        setSyncAttempted(true);
      } catch (error) {
        if (!mounted) return;
        setSyncState('error');
        setSyncError(error?.message || "Impossible de synchroniser l'abonnement pour le moment.");
      }
    };
    sync();
    return () => {
      mounted = false;
    };
  }, [refreshSubscription]);

  const retrySync = async () => {
    try {
      setSyncState('pending');
      setSyncError('');
      setSyncAttempted(false);
      await refreshSubscription();
      setSyncAttempted(true);
    } catch (error) {
      setSyncState('error');
      setSyncError(error?.message || "Impossible de synchroniser l'abonnement pour le moment.");
    }
  };

  useEffect(() => {
    if (syncState !== 'pending' || !syncAttempted) return;
    if (hasActiveSubscription) {
      setSyncState('active');
      return;
    }

    const timeout = setTimeout(() => {
      setSyncState('error');
      setSyncError("L'abonnement est en cours d'activation. Réessayez dans quelques instants.");
    }, 4000);

    return () => clearTimeout(timeout);
  }, [syncState, syncAttempted, hasActiveSubscription]);

  useEffect(() => {
    if (hasTracked.current) return;
    if (!sessionId) return;
    if (syncState !== 'active') return;
    if (!hasActiveSubscription) return;
    hasTracked.current = true;
    trackCheckoutCompleted(checkoutPlan);
    trackCheckoutSuccess({ plan: checkoutPlan, source: 'stripe_checkout' });
  }, [checkoutPlan, sessionId, syncState, hasActiveSubscription]);

  return (
    <main className="checkout-success-page">
      <SEOHead
        title="Abonnement confirme | BudgetPro"
        description="Votre abonnement BudgetPro est actif. Retrouvez les prochaines etapes pour demarrer rapidement."
        path="/checkout/success"
        image="https://budgetpro.fr/og-image.jpg"
      />

      <section className="checkout-success-card" aria-labelledby="checkout-success-title">
        <p className="checkout-success-pill">
          <i className="fas fa-check-circle" aria-hidden="true"></i>
          Confirmation de paiement
        </p>
        <h1 id="checkout-success-title">Bienvenue sur BudgetPro {activePlan === 'pro' ? 'Pro' : 'Essentiel'}</h1>
        {syncState === 'pending' ? (
          <p className="checkout-success-subtitle">
            Votre paiement est confirmé. Nous finalisons l&apos;activation de votre abonnement...
          </p>
        ) : syncState === 'error' ? (
          <p className="checkout-success-subtitle">
            Activation en cours. {syncError} Vous pouvez continuer vers le dashboard et réessayer la synchronisation.
          </p>
        ) : (
          <p className="checkout-success-subtitle">
            Votre abonnement {activePlan} est actif ({status || 'active'}). Voici les prochaines actions pour démarrer rapidement.
          </p>
        )}
        {syncState === 'error' && (
          <button type="button" className="checkout-success-btn secondary" onClick={retrySync}>
            Réessayer la synchronisation
          </button>
        )}

        <div className="checkout-success-grid">
          <article className="checkout-success-block" aria-label="Prochaines etapes">
            <h2>Prochaines etapes</h2>
            <ul>
              {NEXT_STEPS.map((step) => (
                <li key={step}>
                  <i className="fas fa-arrow-right" aria-hidden="true"></i>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="checkout-success-block" aria-label="Fonctionnalites Pro">
            <h2>Ce que vous debloquez maintenant</h2>
            <ul>
              {PRO_FEATURES.map((feature) => (
                <li key={feature}>
                  <i className="fas fa-star" aria-hidden="true"></i>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>

        <div className="checkout-success-actions">
          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="checkout-success-btn primary">
            Commencer maintenant
          </Link>
          <Link to={isAuthenticated ? '/dashboard?tab=onboarding' : '/login'} className="checkout-success-btn secondary">
            Voir mon plan d action
          </Link>
        </div>
      </section>
    </main>
  );
};

export default CheckoutSuccess;
