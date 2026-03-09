import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import { PRICING_PLANS } from '../config/pricing-plans';
import { trackCheckoutClick, trackPricingView } from '../lib/analytics';
import { normalizeBillingCycle } from '../lib/checkoutIntent';
import './Pricing.css';

const formatPrice = (price) =>
  Number(price || 0).toLocaleString('fr-FR', {
    minimumFractionDigits: Number(price || 0) === 0 ? 0 : 2,
    maximumFractionDigits: 2
  });

const computeAnnualDiscountPercent = (monthlyPrice, annualPrice) => {
  const monthly = Number(monthlyPrice || 0);
  const annual = Number(annualPrice || 0);
  if (monthly <= 0 || annual <= 0) return 0;
  const yearlyMonthlyTotal = monthly * 12;
  const discount = ((yearlyMonthlyTotal - annual) / yearlyMonthlyTotal) * 100;
  return Math.max(0, Math.round(discount));
};

const Pricing = () => {
  const [isAnnual, setIsAnnual] = useState(false);
  const { isAuthenticated } = useAuth();
  const { createCheckout, loading, currentPlan } = useSubscription();
  const [checkoutLoading, setCheckoutLoading] = useState(null);
  const [checkoutError, setCheckoutError] = useState('');
  const [searchParams] = useSearchParams();
  const checkoutCanceled = searchParams.get('canceled') === 'true' || searchParams.get('cancelled') === 'true';
  const fromRegister = searchParams.get('from') === 'register';
  const fromLogin = searchParams.get('from') === 'login';
  const fromVerifyEmail = searchParams.get('from') === 'verify-email';
  const autoCheckoutRequested = searchParams.get('autoCheckout') === '1';
  const checkoutCycleIntent = normalizeBillingCycle(searchParams.get('period') || searchParams.get('cycle') || '');
  const checkoutPlanIntent = searchParams.get('plan');
  const hasTriggeredAutoCheckout = useRef(false);

  const plans = useMemo(
    () =>
      PRICING_PLANS.map((plan) => ({
        ...plan,
        displayedPrice: isAnnual ? plan.annualMonthlyEquivalent : plan.monthlyPrice,
        periodLabel: isAnnual ? ' / an' : ' / mois',
        billingCycle: isAnnual ? 'annual' : 'monthly',
        annualDiscountPercent: plan.annualSavingsPercent || computeAnnualDiscountPercent(plan.monthlyPrice, plan.annualPrice),
      })),
    [isAnnual]
  );

  useEffect(() => {
    trackPricingView({
      source: 'pricing_page',
      billingCycle: isAnnual ? 'annual' : 'monthly',
    });
  }, [isAnnual]);

  useEffect(() => {
    if (checkoutCycleIntent === 'annual') {
      setIsAnnual(true);
    } else if (checkoutCycleIntent === 'monthly') {
      setIsAnnual(false);
    }
  }, [checkoutCycleIntent]);

  useEffect(() => {
    if (!isAuthenticated || loading || !autoCheckoutRequested || hasTriggeredAutoCheckout.current) return;
    if (!['essential', 'pro'].includes(String(checkoutPlanIntent || ''))) return;

    const targetPlan = PRICING_PLANS.find((plan) => plan.checkoutPlan === checkoutPlanIntent);
    if (!targetPlan) return;

    hasTriggeredAutoCheckout.current = true;
    setCheckoutError('');
    setCheckoutLoading(targetPlan.id);
    createCheckout(checkoutPlanIntent, checkoutCycleIntent || 'monthly')
      .catch((err) => {
        hasTriggeredAutoCheckout.current = false;
        const apiMessage = err?.response?.data?.message;
        setCheckoutError(
          apiMessage || "Impossible d'ouvrir le paiement pour le moment. Vérifiez votre connexion puis réessayez."
        );
      })
      .finally(() => {
        setCheckoutLoading(null);
      });
  }, [
    autoCheckoutRequested,
    checkoutCycleIntent,
    checkoutPlanIntent,
    createCheckout,
    isAuthenticated,
    loading,
  ]);

  const handleCheckout = async (plan) => {
    if (!plan?.checkoutPlan || loading || checkoutLoading) return;
    try {
      setCheckoutError('');
      setCheckoutLoading(plan.id);
      trackCheckoutClick({
        plan: plan.checkoutPlan,
        billingCycle: isAnnual ? 'annual' : 'monthly',
        location: 'pricing_page_card',
      });
      await createCheckout(plan.checkoutPlan, isAnnual ? 'annual' : 'monthly');
    } catch (err) {
      console.error('Checkout error:', err);
      const apiMessage = err?.response?.data?.message;
      setCheckoutError(
        apiMessage || "Impossible d'ouvrir le paiement pour le moment. Vérifiez votre connexion puis réessayez."
      );
    } finally {
      setCheckoutLoading(null);
    }
  };
  const planNameByCheckoutPlan = {
    essential: 'Essentiel',
    pro: 'Pro',
  };

  return (
    <div className="pricing-page">
      <SEOHead
        title="Tarifs BudgetPro | Plans pour freelances et indépendants"
        description="Comparez les plans BudgetPro pour freelances, micro-entrepreneurs et professions libérales."
        path="/pricing"
        image="https://budgetpro.fr/og-image.jpg"
      />

      <header className="pricing-page-header">
        <Link to="/" className="pricing-back-link">← Retour accueil</Link>
        <div className="pricing-hero-badge">Offres spécial indépendants</div>
        <h1>Choisissez le plan adapté à votre activité</h1>
        <p>Freelance, micro-entrepreneur ou profession libérale: comparez et activez en quelques secondes.</p>
      </header>

      <div className="pricing-billing-toggle" role="tablist" aria-label="Choix facturation">
        <button
          type="button"
          className={!isAnnual ? 'active' : ''}
          onClick={() => setIsAnnual(false)}
        >
          Mensuel
        </button>
        <button
          type="button"
          className={`annual-option ${isAnnual ? 'active' : ''}`}
          onClick={() => setIsAnnual(true)}
        >
          <span>Annuel</span>
          <small>Economise 20%</small>
        </button>
      </div>

      {checkoutCanceled && (
        <p className="pricing-checkout-feedback info" role="status" aria-live="polite">
          Pas de souci, tu peux choisir ton plan quand tu veux.
        </p>
      )}
      {fromRegister && ['essential', 'pro'].includes(checkoutPlanIntent || '') && (
        <p className="pricing-checkout-feedback info" role="status" aria-live="polite">
          Compte créé. Vous pouvez maintenant continuer vers l&apos;activation du plan {planNameByCheckoutPlan[checkoutPlanIntent] || 'selectionne'}.
        </p>
      )}
      {fromLogin && ['essential', 'pro'].includes(checkoutPlanIntent || '') && (
        <p className="pricing-checkout-feedback info" role="status" aria-live="polite">
          Connexion reussie. Finalisez l&apos;activation de votre plan {planNameByCheckoutPlan[checkoutPlanIntent] || 'selectionne'}.
        </p>
      )}
      {fromVerifyEmail && ['essential', 'pro'].includes(checkoutPlanIntent || '') && (
        <p className="pricing-checkout-feedback info" role="status" aria-live="polite">
          Email verifie. Redirection vers le checkout du plan {planNameByCheckoutPlan[checkoutPlanIntent] || 'selectionne'}...
        </p>
      )}
      {checkoutError && (
        <p className="pricing-checkout-feedback error" role="alert">
          {checkoutError}
        </p>
      )}

      <section className="pricing-cards-grid">
        {plans.map((plan) => {
          const isCurrentPlan = isAuthenticated && currentPlan === plan.checkoutPlan;
          const targetByPlan = {
            essential: 'Ideal pour se lancer et piloter son activite',
            pro: 'Ideal pour accelerer avec un pilotage avance',
          };

          return (
            <article
              key={plan.id}
              className={`pricing-page-card ${plan.highlighted ? 'popular pro-spotlight' : ''}`}
            >
              {plan.badge && <span className="badge">{plan.badge}</span>}
              <h2>{plan.name}</h2>
              <p className="plan-description">{plan.description}</p>
              <p className="plan-target">{targetByPlan[plan.id]}</p>

              <div className="price-line">
                <strong>{formatPrice(plan.displayedPrice)} €</strong>
                <span>{plan.periodLabel}</span>
              </div>
              {isAnnual && (
                <p className="annual-benefit">
                  Facture {formatPrice(plan.annualTotalPrice)} € / an • Economise {plan.annualDiscountPercent}%
                </p>
              )}

              <ul>
                {plan.featuresIncluded?.map((feature) => (
                  <li key={`${plan.id}-${feature.text}`} className={feature.highlight ? 'feature-highlight' : ''}>
                    <i className="fas fa-check" aria-hidden="true"></i>
                    <span>{feature.text}</span>
                  </li>
                ))}
                {plan.featuresLocked?.map((feature) => (
                  <li key={`${plan.id}-locked-${feature}`} className="feature-locked">
                    <i className="fas fa-lock" aria-hidden="true"></i>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="pricing-page-cta">
                {isCurrentPlan ? (
                  <button type="button" className="btn-plan disabled" disabled>
                    Forfait actuel
                  </button>
                ) : !isAuthenticated ? (
                  <Link to={`/register?plan=${plan.checkoutPlan}&displayPlan=${plan.id}&cycle=${isAnnual ? 'annual' : 'monthly'}&returnTo=checkout`} className="btn-plan">
                    {plan.cta}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={`btn-plan ${checkoutLoading === plan.id ? 'is-loading' : ''}`}
                    onClick={() => handleCheckout(plan)}
                    disabled={checkoutLoading === plan.id}
                    aria-busy={checkoutLoading === plan.id}
                  >
                    {checkoutLoading === plan.id ? 'Ouverture du checkout securise...' : plan.cta}
                  </button>
                )}
                <p className="pricing-card-subtext">{plan.ctaSubtext}</p>
              </div>
            </article>
          );
        })}
      </section>

      <section className="pricing-objections" aria-label="Réassurances tarifaires">
        <article className="pricing-objection-item">
          <i className="fas fa-mouse-pointer" aria-hidden="true"></i>
          <div>
            <h3>Annulation à tout moment</h3>
            <p>Vous arrêtez quand vous voulez, directement depuis votre espace.</p>
          </div>
        </article>
        <article className="pricing-objection-item">
          <i className="fas fa-undo-alt" aria-hidden="true"></i>
          <div>
            <h3>Aucune migration bancaire obligatoire</h3>
            <p>Vous pouvez commencer sans connexion bancaire et garder le contrôle de vos données.</p>
          </div>
        </article>
        <article className="pricing-objection-item">
          <i className="fas fa-lock" aria-hidden="true"></i>
          <div>
            <h3>Données hébergées en France</h3>
            <p>Checkout sécurisé et protection des données conforme RGPD.</p>
          </div>
        </article>
      </section>
    </div>
  );
};

export default Pricing;
