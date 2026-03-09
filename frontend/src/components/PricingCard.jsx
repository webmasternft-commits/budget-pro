import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { stripeService } from '../services/stripeService';
import { authService } from '../services/authService';
import { trackCheckoutClick, trackCheckoutStarted } from '../lib/analytics';

const PricingCard = ({ plan, isAnnual }) => {
  const { i18n } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const navigate = useNavigate();

  // Marche FR prioritaire: affichage prix en euro
  const currency = '€';
  const isEn = i18n.language === 'en';

  const handleSubscribe = async () => {
    // Check if user is logged in
    const token = authService.getToken();

    if (!token) {
      navigate(`/register?plan=${plan.planName}&displayPlan=${plan.planName}&cycle=${isAnnual ? 'annual' : 'monthly'}&returnTo=checkout`);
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

  const normalizedPlanName = String(plan.name || '').toLowerCase();
  const isEssential = normalizedPlanName === 'essentiel';
  const paidLabel = plan.cta || (isEn ? 'Activate plan' : 'Activer le plan');
  const includedFeatures = (plan.features || []).map((feature) => (typeof feature === 'string' ? { text: feature } : feature));

  // Prix mensuel équivalent pour l'affichage annuel (utilise la nouvelle propriété si disponible)
  const monthlyEquivalent = isAnnual && plan.annualMonthlyEquivalent
    ? plan.annualMonthlyEquivalent.toFixed(2).replace('.', ',')
    : isAnnual && plan.annualPrice
      ? (parseFloat(plan.annualPrice.replace(',', '.')) / 12).toFixed(2).replace('.', ',')
      : null;

  // Prix annuel total pour l'affichage
  const annualTotal = isAnnual && plan.annualTotalPrice
    ? plan.annualTotalPrice.toFixed(2).replace('.', ',')
    : null;

  return (
    <div className={`pricing-card ${plan.highlighted ? 'highlighted' : ''} ${plan.enterprise ? 'enterprise' : ''}`}>
      {plan.badge && <div className="pricing-badge">{plan.badge}</div>}
      
      <div className="pricing-header">
        <h3>{plan.name}</h3>
        <p className="pricing-description">{plan.description}</p>
        
        <div className="pricing-price">
          {isAnnual && monthlyEquivalent ? (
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

      <ul className="pricing-features">
        {includedFeatures.map((feature, idx) => {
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
      {plan.notIncluded?.length > 0 && (
        <ul className="pricing-features pricing-features-muted">
          {plan.notIncluded.map((feature, idx) => (
            <li key={`not-${idx}`} className="not-included">
              <i className="fas fa-lock"></i>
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
              <i className="fas fa-check-circle"></i>
              {paidLabel}
            </>
          )}
        </button>
        {checkoutError && (
          <p className="pricing-checkout-error" role="alert">
            {checkoutError}
          </p>
        )}
        {isEssential && (
          <div className="trial-reassurance-points" aria-label={isEn ? 'Checkout reassurance' : 'Réassurance paiement'}>
            <ul>
              <li>{isEn ? 'Secure Stripe payment' : 'Paiement sécurisé Stripe'}</li>
              <li>{isEn ? 'Cancel in 1 click' : 'Annulation en 1 clic'}</li>
              <li>{isEn ? 'Instant access' : 'Accès immédiat'}</li>
            </ul>
            <p>
              {isEn
                ? 'Subscription management is available anytime from your dashboard.'
                : 'La gestion de votre abonnement est disponible à tout moment depuis votre espace.'}
            </p>
          </div>
        )}

      </div>

      <p className="pricing-trial">
        {plan.ctaSubtext
          ? plan.ctaSubtext
          : (isEn ? 'No commitment · Cancel anytime · Secure payment' : 'Sans engagement · Annulable en 1 clic · Paiement sécurisé')
        }
      </p>
    </div>
  );
};

export default PricingCard;
