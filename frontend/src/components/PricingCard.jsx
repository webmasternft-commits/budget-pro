import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { stripeService } from '../services/stripeService';
import { authService } from '../services/authService';
import { trackCheckoutClick, trackCheckoutStarted } from '../lib/analytics';

const PricingCard = ({ plan, isAnnual }) => {
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [showAllFeatures, setShowAllFeatures] = useState(false);
  const navigate = useNavigate();

  // Marche FR prioritaire: affichage prix en euro
  const currency = '€';
  const isEn = i18n.language === 'en';

  const handleSubscribe = async () => {
    // Check if user is logged in
    const token = authService.getToken();

    if (!token) {
      // Redirect to register page
      navigate('/register');
      return;
    }

    // Free plan - just redirect to dashboard
    if (plan.planName === 'free') {
      navigate('/dashboard');
      return;
    }

    setLoading(true);
    setCheckoutError('');
    trackCheckoutClick({
      plan: plan.planName,
      billingCycle: isAnnual ? 'annual' : 'monthly',
      location: 'landing_pricing_card',
    });
    trackCheckoutStarted(plan.planName, plan.price);
    try {
      const response = await stripeService.createCheckoutSession(
        plan.planName,
        isAnnual ? 'annual' : 'monthly'
      );
      const checkoutUrl = response?.data?.url;

      if (response.success && checkoutUrl) {
        // Redirect to Stripe Checkout
        window.location.href = checkoutUrl;
      } else {
        console.error('Invalid response:', response);
        setCheckoutError(
          isEn
            ? 'Unable to open checkout right now. Please try again.'
            : 'Impossible d ouvrir le checkout pour le moment. Veuillez reessayer.'
        );
      }
    } catch (error) {
      console.error('Checkout error:', error);
      const apiMessage = error?.response?.data?.message;
      setCheckoutError(
        apiMessage || (isEn
          ? 'An error occurred. Please try again.'
          : 'Une erreur est survenue. Veuillez reessayer.')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleContactSales = () => {
    navigate('/contact');
  };

  const isFree = plan.planName === 'free';
  const isPro = plan.planName === 'pro';
  const isBusiness = plan.planName === 'enterprise';
  const paidLabel = isEn ? 'Try Pro 7 days (free)' : 'Essayer Pro 7 jours (gratuit)';
  const topBenefitsCount = 6;
  const includedFeatures = useMemo(
    () => plan.features.map((feature) => (typeof feature === 'string' ? { text: feature } : feature)),
    [plan.features]
  );
  const visibleFeatures = useMemo(() => {
    if ((!isPro && !isBusiness) || showAllFeatures) return includedFeatures;
    return includedFeatures.slice(0, topBenefitsCount);
  }, [includedFeatures, isPro, isBusiness, showAllFeatures]);
  const canExpandFeatures = (isPro || isBusiness) && includedFeatures.length > topBenefitsCount;

  // Prix mensuel équivalent pour l'affichage annuel (utilise la nouvelle propriété si disponible)
  const monthlyEquivalent = isAnnual && !isFree && plan.annualMonthlyEquivalent
    ? plan.annualMonthlyEquivalent.toFixed(2).replace('.', ',')
    : isAnnual && !isFree && plan.annualPrice
      ? (parseFloat(plan.annualPrice.replace(',', '.')) / 12).toFixed(2).replace('.', ',')
      : null;

  // Prix annuel total pour l'affichage
  const annualTotal = isAnnual && !isFree && plan.annualTotalPrice
    ? plan.annualTotalPrice.toFixed(2).replace('.', ',')
    : null;

  return (
    <div className={`pricing-card ${plan.highlighted ? 'highlighted' : ''} ${plan.enterprise ? 'enterprise' : ''}`}>
      {plan.badge && <div className="pricing-badge">{plan.badge}</div>}
      
      <div className="pricing-header">
        <h3>{plan.name}</h3>
        <p className="pricing-description">{plan.description}</p>
        
        <div className="pricing-price">
          {isFree ? (
            <span className="amount free-label">{plan.price}</span>
          ) : isAnnual && monthlyEquivalent ? (
            <>
              <span className="amount">{monthlyEquivalent}</span>
              <span className="currency">{currency}</span>
              <span className="period">{isEn ? ' / month' : ' / mois'}</span>
            </>
          ) : (
            <>
              <span className="amount">{plan.price}</span>
              <span className="currency">{currency}</span>
              <span className="period">{plan.period}</span>
            </>
          )}
        </div>

        {/* Affichage du prix annuel total */}
        {isAnnual && annualTotal && (
          <div className="annual-total">
            {isEn
              ? `billed ${currency}${annualTotal}/year`
              : `facture ${annualTotal} ${currency} / an`}
            {!isEn && Number(plan.annualDiscountPercent || 0) > 0 && (
              <span className="annual-total-discount"> • Economisez {plan.annualDiscountPercent}%</span>
            )}
          </div>
        )}

        {/* Badge d'économie pour les plans annuels */}
        {isAnnual && plan.savings && (
          <div className="savings-tag">
            <i className="fas fa-gift"></i>
            {plan.savings}
          </div>
        )}
      </div>

      {isBusiness && (
        <>
          <p className="business-value-intro">
            {isEn
              ? 'Built for freelancers: track taxes, net revenue, cashflow, and personal/pro separation without friction.'
              : 'Concu pour freelances : suivez URSSAF, CA net, cashflow et separation perso/pro sans friction.'}
          </p>
          <div
            className="business-separation-block"
            aria-label={isEn ? 'Personal and professional wallet separation' : 'Separation portefeuille personnel et professionnel'}
          >
            <p className="business-separation-title">
              {isEn ? '2 wallets, 2 views, 0 confusion' : '2 portefeuilles, 2 vues, 0 confusion'}
            </p>
            <div className="business-separation-icons" aria-hidden="true">
              <span><i className="fas fa-user"></i> {isEn ? 'Personal' : 'Perso'}</span>
              <span><i className="fas fa-briefcase"></i> Pro</span>
              <span><i className="fas fa-columns"></i> {isEn ? 'Split view' : 'Vue separee'}</span>
            </div>
          </div>
        </>
      )}

      <ul className="pricing-features">
        {visibleFeatures.map((feature, idx) => {
          const featureText = feature.text;
          const isHighlight = Boolean(feature.highlight);
          return (
            <li key={idx} className={`included ${isHighlight ? 'highlight' : ''}`}>
              <i className={`fas ${isHighlight ? 'fa-star' : 'fa-check'}`}></i>
              <span>{featureText}</span>
            </li>
          );
        })}
      </ul>
      {canExpandFeatures && (
        <button
          type="button"
          className="pricing-features-toggle"
          onClick={() => setShowAllFeatures((prev) => !prev)}
        >
          {showAllFeatures
            ? (isEn ? 'Show top benefits' : 'Voir les bénéfices essentiels')
            : (isEn ? 'See all features' : 'Voir tout')}
        </button>
      )}
      {showAllFeatures && plan.notIncluded?.length > 0 && (
        <ul className="pricing-features pricing-features-muted">
          {plan.notIncluded.map((feature, idx) => (
            <li key={`not-${idx}`} className="not-included">
              <i className="fas fa-times"></i>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="pricing-cta-wrapper pricing-cta-sticky-mobile">
        <button
          onClick={handleSubscribe}
          className={`btn-pricing ${plan.highlighted ? 'btn-primary' : 'btn-secondary'}`}
          disabled={loading}
          aria-busy={loading}
        >
          {loading ? (
            <>
              <i className="fas fa-spinner fa-spin"></i>
              {isEn ? 'Opening secure checkout...' : 'Ouverture du checkout securise...'}
            </>
          ) : (
            <>
              {isFree ? (
                <i className="fas fa-rocket"></i>
              ) : plan.enterprise ? (
                <i className="fas fa-briefcase"></i>
              ) : (
                <i className="fas fa-crown"></i>
              )}
              {isFree ? plan.cta : paidLabel}
            </>
          )}
        </button>
        {checkoutError && (
          <p className="pricing-checkout-error" role="alert">
            {checkoutError}
          </p>
        )}
        {isPro && (
          <div className="trial-reassurance-points" aria-label={isEn ? 'Trial reassurance' : 'Reassurance essai'}>
            <ul>
              <li>{isEn ? 'No card required' : 'Sans carte bancaire'}</li>
              <li>{isEn ? 'Cancel in 1 click' : 'Annulation en 1 clic'}</li>
              <li>{isEn ? 'Instant access' : 'Accès immédiat'}</li>
            </ul>
            <p>
              {isEn
                ? 'At the end of 7 days, you choose whether to subscribe.'
                : 'A la fin des 7 jours, vous choisissez de vous abonner.'}
            </p>
          </div>
        )}

        {/* Bouton secondaire pour Enterprise */}
        {plan.ctaSecondary && (
          <button
            onClick={handleContactSales}
            className="btn-pricing btn-outline"
          >
            <i className="fas fa-envelope"></i>
            {plan.ctaSecondary}
          </button>
        )}
      </div>

      {/* Sous-texte CTA personnalisé ou par défaut */}
      {!plan.hideTrialBadge && (
        <p className="pricing-trial">
          {plan.ctaSubtext
            ? plan.ctaSubtext
            : isFree
              ? null
              : (isEn
                  ? 'No credit card required'
                  : 'Sans carte bancaire requise')
          }
        </p>
      )}
    </div>
  );
};

export default PricingCard;
