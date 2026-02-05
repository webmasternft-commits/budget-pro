import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { stripeService } from '../services/stripeService';
import { authService } from '../services/authService';

const PricingCard = ({ plan, isAnnual }) => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubscribe = async () => {
    // Check if user is logged in
    const token = authService.getToken();

    if (!token) {
      // Redirect to register page
      navigate('/register');
      return;
    }

    // Free plan - just redirect to dashboard
    if (plan.price === '0') {
      navigate('/dashboard');
      return;
    }

    // Paid plans - create Stripe checkout
    setLoading(true);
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
        alert('Erreur lors de la création du paiement. Veuillez réessayer.');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  // Calcul du prix mensuel équivalent pour l'affichage annuel
  const monthlyEquivalent = isAnnual && plan.annualPrice && plan.annualPrice !== '0' 
    ? (parseFloat(plan.annualPrice.replace(',', '.')) / 12).toFixed(2).replace('.', ',') 
    : null;

  return (
    <div className={`pricing-card ${plan.highlighted ? 'highlighted' : ''} ${plan.enterprise ? 'enterprise' : ''}`}>
      {plan.badge && <div className="pricing-badge">{plan.badge}</div>}
      
      <div className="pricing-header">
        <h3>{plan.name}</h3>
        <p className="pricing-description">{plan.description}</p>
        
        <div className="pricing-price">
          <span className="amount">{plan.price}</span>
          <span className="currency">€</span>
          <span className="period">{plan.period}</span>
        </div>
        
        {/* Affichage du prix mensuel équivalent pour les plans annuels */}
        {isAnnual && monthlyEquivalent && (
          <div className="monthly-equivalent">
            soit {monthlyEquivalent}€/mois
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
            Chargement...
          </>
        ) : (
          <>
            {plan.price === '0' ? (
              <i className="fas fa-rocket"></i>
            ) : (
              <i className="fas fa-arrow-right"></i>
            )}
            {plan.cta}
          </>
        )}
      </button>
      
      {plan.price !== '0' && (
        <p className="pricing-trial">Aucune carte bancaire requise</p>
      )}
    </div>
  );
};

export default PricingCard;
