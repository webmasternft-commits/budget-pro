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
  const { refreshSubscription, currentPlan, subscriptionStatus } = useSubscription();
  const [searchParams] = useSearchParams();
  const hasTracked = useRef(false);
  const plan = (searchParams.get('plan') || 'pro').toLowerCase();
  const [syncState, setSyncState] = useState('pending');
  const [syncError, setSyncError] = useState('');

  const activePlan = useMemo(() => {
    if (currentPlan && currentPlan !== 'free') return currentPlan;
    return plan;
  }, [currentPlan, plan]);

  useEffect(() => {
    let mounted = true;
    const sync = async () => {
      try {
        setSyncState('pending');
        setSyncError('');
        await refreshSubscription();
        if (!mounted) return;
        setSyncState('active');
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
      await refreshSubscription();
      setSyncState('active');
    } catch (error) {
      setSyncState('error');
      setSyncError(error?.message || "Impossible de synchroniser l'abonnement pour le moment.");
    }
  };

  useEffect(() => {
    if (hasTracked.current) return;
    hasTracked.current = true;
    trackCheckoutCompleted(plan);
    trackCheckoutSuccess({ plan, source: 'stripe_checkout' });
  }, [plan]);

  return (
    <main className="checkout-success-page">
      <SEOHead
        title="Abonnement confirme | BudgetPro"
        description="Votre abonnement BudgetPro est actif. Retrouvez les prochaines etapes pour demarrer rapidement."
        path="/checkout/success"
        image="https://budgetpro.fr/og/landing.png"
      />

      <section className="checkout-success-card" aria-labelledby="checkout-success-title">
        <p className="checkout-success-pill">
          <i className="fas fa-check-circle" aria-hidden="true"></i>
          Confirmation de paiement
        </p>
        <h1 id="checkout-success-title">Bienvenue sur BudgetPro {activePlan === 'enterprise' ? 'Entreprise' : 'Pro'}</h1>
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
            Votre abonnement {activePlan} est actif ({subscriptionStatus || 'active'}). Voici les prochaines actions pour démarrer rapidement.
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
