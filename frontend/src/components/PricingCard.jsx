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
      console.log('Creating checkout with priceId:', plan.priceId, 'plan:', plan.planName);
      const response = await stripeService.createCheckoutSession(
        plan.priceId,
        plan.planName
      );
      console.log('Checkout response:', response);

      if (response.success && response.data?.url) {
        // Redirect to Stripe Checkout
        window.location.href = response.data.url;
      } else {
        console.error('Invalid response:', response);
        alert(i18n.language === 'en' 
          ? 'Error creating payment. Please try again.' 
          : 'Erreur lors de la création du paiement. Veuillez réessayer.');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert(i18n.language === 'en' 
        ? 'An error occurred. Please try again.' 
        : 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  const isFree = plan.planName === 'free';

  // Calcul du prix mensuel équivalent pour l'affichage annuel
  const monthlyEquivalent = isAnnual && !isFree && plan.annualPrice
    ? (parseFloat(plan.annualPrice.replace(',', '.')) / 12).toFixed(2).replace('.', ',') 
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
          ) : (
            <>
              <span className="amount">{plan.price}</span>
              <span className="currency">{currency}</span>
            </>
          )}
          <span className="period">{plan.period}</span>
        </div>
        
        {/* Affichage du prix mensuel équivalent pour les plans annuels */}
        {isAnnual && monthlyEquivalent && (
          <div className="monthly-equivalent">
            {i18n.language === 'en' 
              ? `${currency}${monthlyEquivalent}/month` 
              : `soit ${monthlyEquivalent}${currency}/mois`}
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
            ) : (
              <i className="fas fa-arrow-right"></i>
            )}
            {plan.cta}
          </>
        )}
      </button>
      
      <p className="pricing-trial">
        {isFree 
          ? (i18n.language === 'en' 
              ? 'Free for 14 days, no credit card required' 
              : 'Gratuit 14 jours, sans carte bancaire')
          : (i18n.language === 'en' 
              ? 'No credit card required' 
              : 'Aucune carte bancaire requise')
        }
      </p>
    </div>
  );
};

export default PricingCard;
