import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import { PRICING_DISPLAY } from '../config/subscriptionConfig';
import TigerMascot from '../components/TigerMascot';
import { trackCheckoutClick, trackPricingView } from '../lib/analytics';
import './Pricing.css';
import './Pricing-aurora.css';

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
  const [expandedPlans, setExpandedPlans] = useState({});
  const { isAuthenticated } = useAuth();
  const { createCheckout, loading, currentPlan } = useSubscription();
  const [checkoutLoading, setCheckoutLoading] = useState(null);
  const [checkoutError, setCheckoutError] = useState('');
  const [searchParams] = useSearchParams();
  const checkoutCanceled = searchParams.get('canceled') === 'true';
  const fromRegister = searchParams.get('from') === 'register';
  const checkoutCycleIntent = searchParams.get('cycle');
  const checkoutPlanIntent = searchParams.get('plan');

  const plans = useMemo(
    () =>
      PRICING_DISPLAY.map((plan) => ({
        ...plan,
        displayedPrice: isAnnual ? plan.annualPrice : plan.monthlyPrice,
        periodLabel: plan.plan === 'free' ? 'gratuit' : isAnnual ? ' / an' : ' / mois',
        annualDiscountPercent: computeAnnualDiscountPercent(plan.monthlyPrice, plan.annualPrice),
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

  const handleCheckout = async (plan) => {
    if (!plan?.plan || loading || checkoutLoading) return;
    try {
      setCheckoutError('');
      setCheckoutLoading(plan.plan);
      trackCheckoutClick({
        plan: plan.plan,
        billingCycle: isAnnual ? 'annual' : 'monthly',
        location: 'pricing_page_card',
      });
      await createCheckout(plan.plan, isAnnual ? 'annual' : 'monthly');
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

  const togglePlanFeatures = (planKey) => {
    setExpandedPlans((prev) => ({
      ...prev,
      [planKey]: !prev[planKey],
    }));
  };

  return (
    <div className="pricing-page">
      <SEOHead
        title="Tarifs BudgetPro | Forfaits Pro et Entreprise"
        description="Comparez les forfaits BudgetPro et choisissez l'offre adaptée à vos besoins : Gratuit, Pro ou Entreprise."
        path="/pricing"
        image="https://budgetpro.fr/og/landing.png"
      />

      <header className="pricing-page-header">
        <Link to="/" className="pricing-back-link">← Retour accueil</Link>
        <div className="pricing-hero-badge">Coach financier tigre</div>
        <h1>Choisissez votre forfait</h1>
        <p>Comparez en 10 secondes et choisissez le plan adapté à votre situation.</p>
        <div className="pricing-tiger-row" aria-label="Accompagnement BudgetPro">
          <div className="pricing-tiger-card">
            <TigerMascot level="strategist" emotion="coach" size="sm" />
            <span>Plan d'action personnalisé</span>
          </div>
          <div className="pricing-tiger-card">
            <TigerMascot level="strategist" emotion="motivation" size="sm" />
            <span>Activation en 1 clic, sans rupture</span>
          </div>
        </div>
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
          <small>2 mois offerts</small>
        </button>
      </div>

      {checkoutCanceled && (
        <p className="pricing-checkout-feedback info" role="status" aria-live="polite">
          Paiement annulé. Vous pouvez reprendre quand vous voulez.
        </p>
      )}
      {fromRegister && ['pro', 'enterprise'].includes(checkoutPlanIntent || '') && (
        <p className="pricing-checkout-feedback info" role="status" aria-live="polite">
          Compte créé. Vous pouvez maintenant continuer vers l&apos;activation du plan {checkoutPlanIntent}.
        </p>
      )}
      {checkoutError && (
        <p className="pricing-checkout-feedback error" role="alert">
          {checkoutError}
        </p>
      )}

      <section className="pricing-cards-grid">
        {plans.map((plan) => {
          const isCurrentPlan = isAuthenticated && currentPlan === plan.plan;
          const isExpanded = Boolean(expandedPlans[plan.plan]);
          const topBenefitsCount = 5;
          const visibleFeatures = isExpanded ? plan.features : plan.features?.slice(0, topBenefitsCount);
          const canExpandFeatures = (plan.features?.length || 0) > topBenefitsCount;
          const ctaLabel = plan.plan === 'free'
            ? 'Continuer en gratuit'
            : plan.plan === 'pro'
              ? "Commencer l'essai Pro (7 jours)"
              : "Choisir Entreprise";
          const targetByPlan = {
            free: 'Idéal pour débuter sans risque',
            pro: 'Idéal pour suivre et optimiser chaque mois',
            enterprise: 'Idéal pour freelances qui veulent piloter CA, cashflow et perso/pro',
          };

          return (
            <article
              key={plan.plan}
              className={`pricing-page-card ${plan.popular ? 'popular' : ''} ${plan.enterprise ? 'enterprise' : ''}`}
            >
              {plan.popular && <span className="badge">Recommandé</span>}
              <h2>{plan.name}</h2>
              <p className="plan-description">{plan.description}</p>
              <p className="plan-target">{targetByPlan[plan.plan]}</p>
              {plan.plan === 'enterprise' && (
                <>
                  <p className="plan-value-intro">
                    Pensé pour indépendants : URSSAF, chiffre d'affaires, trésorerie et séparation perso/pro dans un seul espace.
                  </p>
                  <div className="business-separation-block" aria-label="Séparation portefeuille personnel et professionnel">
                    <p className="business-separation-title">2 portefeuilles, 2 vues, 0 confusion</p>
                    <div className="business-separation-icons" aria-hidden="true">
                      <span><i className="fas fa-user"></i> Perso</span>
                      <span><i className="fas fa-briefcase"></i> Pro</span>
                      <span><i className="fas fa-columns"></i> Vue séparée</span>
                    </div>
                  </div>
                </>
              )}

              <div className="price-line">
                <strong>{plan.plan === 'free' ? '0' : formatPrice(plan.displayedPrice)} €</strong>
                <span>{plan.periodLabel}</span>
              </div>
              {isAnnual && plan.plan !== 'free' && (
                <p className="annual-benefit">
                  Facturé {formatPrice(plan.annualPrice)} € / an • Économisez {plan.annualDiscountPercent}% ({plan.savings || '2 mois offerts'})
                </p>
              )}

              <ul>
                {visibleFeatures?.map((feature) => (
                  <li key={`${plan.plan}-${feature.text}`}>✓ {feature.text}</li>
                ))}
              </ul>
              {canExpandFeatures && (
                <button
                  type="button"
                  className="pricing-page-features-toggle"
                  onClick={() => togglePlanFeatures(plan.plan)}
                >
                  {isExpanded ? 'Voir les bénéfices essentiels' : 'Voir tout'}
                </button>
              )}

              <div className="pricing-page-cta">
                {isCurrentPlan ? (
                  <button type="button" className="btn-plan disabled" disabled>
                    Forfait actuel
                  </button>
                ) : plan.plan === 'free' ? (
                  <Link to={isAuthenticated ? '/dashboard' : '/register?plan=free'} className="btn-plan secondary">
                    {ctaLabel}
                  </Link>
                ) : !isAuthenticated ? (
                  <Link to={`/register?plan=${plan.plan}&cycle=${isAnnual ? 'annual' : 'monthly'}&returnTo=checkout`} className="btn-plan">
                    {plan.plan === 'pro' ? "Créer mon compte et démarrer l'essai" : "Créer mon compte et continuer"}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={`btn-plan ${checkoutLoading === plan.plan ? 'is-loading' : ''}`}
                    onClick={() => handleCheckout(plan)}
                    disabled={checkoutLoading === plan.plan}
                    aria-busy={checkoutLoading === plan.plan}
                  >
                    {checkoutLoading === plan.plan ? 'Ouverture du checkout sécurisé...' : ctaLabel}
                  </button>
                )}
                {plan.plan === 'pro' && (
                  <div className="pricing-trial-reassurance" aria-label="Réassurance essai Pro">
                    <ul>
                      <li>Démarrage gratuit</li>
                      <li>Annulation en 1 clic</li>
                      <li>Paiement sécurisé Stripe</li>
                    </ul>
                    <p>À la fin des 7 jours, vous choisissez de vous abonner.</p>
                  </div>
                )}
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
            <h3>Satisfait ou remboursé</h3>
            <p>Garantie de remboursement 30 jours sur les plans payants.</p>
          </div>
        </article>
        <article className="pricing-objection-item">
          <i className="fas fa-lock" aria-hidden="true"></i>
          <div>
            <h3>Paiement sécurisé</h3>
            <p>Checkout chiffré et partenaires de paiement reconnus.</p>
          </div>
        </article>
      </section>
    </div>
  );
};

export default Pricing;
