import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { stripeService } from '../services/stripeService';
import { authService } from '../services/authService';
import { trackCheckoutStarted, trackPricingViewed } from '../lib/analytics';

const PricingCard = ({ plan, isAnnual }) => {
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Devise selon la langue
  const currency = i18n.language === 'en' ? '$' : '€';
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
    trackCheckoutStarted(plan.planName, plan.price);
    try {
      const response = await stripeService.createCheckoutSession(
        plan.priceId,
        plan.planName
      );

      if (response.success && response.data?.url) {
        // Redirect to Stripe Checkout
        window.location.href = response.data.url;
      } else {
        console.error('Invalid response:', response);
        alert(isEn
          ? 'Error creating payment. Please try again.'
          : 'Erreur lors de la création du paiement. Veuillez réessayer.');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert(isEn
        ? 'An error occurred. Please try again.'
        : 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  const handleContactSales = () => {
    navigate('/contact');
  };

  const isFree = plan.planName === 'free';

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
              <span className="period">{isEn ? '/month' : '/mois'}</span>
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
              : `facturé ${annualTotal}${currency}/an`}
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
        {plan.features.map((feature, idx) => {
          // Support pour les features en format string ou objet
          const featureText = typeof feature === 'string' ? feature : feature.text;
          const isHighlight = typeof feature === 'object' && feature.highlight;
          return (
            <li key={idx} className={`included ${isHighlight ? 'highlight' : ''}`}>
              <i className={`fas ${isHighlight ? 'fa-star' : 'fa-check'}`}></i>
              <span>{featureText}</span>
            </li>
          );
        })}
        {/* Fonctionnalités non incluses */}
        {plan.notIncluded && plan.notIncluded.map((feature, idx) => (
          <li key={`not-${idx}`} className="not-included">
            <i className="fas fa-times"></i>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <div className="pricing-cta-wrapper">
        <button
          onClick={handleSubscribe}
          className={`btn-pricing ${plan.highlighted ? 'btn-primary' : 'btn-secondary'}`}
          disabled={loading}
        >
          {loading ? (
            <>
              <i className="fas fa-spinner fa-spin"></i>
              {t('common.loading')}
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
              {plan.cta}
            </>
          )}
        </button>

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
