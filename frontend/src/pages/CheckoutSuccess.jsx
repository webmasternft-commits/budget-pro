import { useEffect, useRef } from 'react';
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
  const { refreshSubscription } = useSubscription();
  const [searchParams] = useSearchParams();
  const hasTracked = useRef(false);
  const plan = (searchParams.get('plan') || 'pro').toLowerCase();

  useEffect(() => {
    refreshSubscription();
  }, [refreshSubscription]);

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
        <h1 id="checkout-success-title">Bienvenue sur BudgetPro Pro</h1>
        <p className="checkout-success-subtitle">
          Votre abonnement est bien pris en compte. Voici les prochaines actions pour profiter du plan Pro sans perdre de temps.
        </p>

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
            Acceder au dashboard
          </Link>
          <Link to="/pricing" className="checkout-success-btn secondary">
            Voir les options d abonnement
          </Link>
        </div>
      </section>
    </main>
  );
};

export default CheckoutSuccess;
