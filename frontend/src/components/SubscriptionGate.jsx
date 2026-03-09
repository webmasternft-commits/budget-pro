import { Link } from 'react-router-dom';
import { useSubscription } from '../context/SubscriptionContext';
import { PRICING_PLANS } from '../config/pricing-plans';
import './SubscriptionGate.css';

const formatPrice = (price) =>
  Number(price || 0).toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const SubscriptionGate = ({ children }) => {
  const { plan, status, isActive, isLoading } = useSubscription();

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="loader-spinner"></div>
        <p>Verification de l'abonnement...</p>
      </div>
    );
  }

  if (isActive && ['essential', 'pro'].includes(plan || '')) {
    return children;
  }

  return (
    <section className="subscription-gate">
      <div className="subscription-gate-inner">
        <p className="subscription-gate-badge">Acces reserve aux abonnes</p>
        <h1>Pour acceder a ton dashboard, choisis ton plan BudgetPro</h1>
        <p className="subscription-gate-subtitle">
          Ton compte est bien cree. Active maintenant ton abonnement pour debloquer toutes les fonctionnalites.
        </p>

        <div className="subscription-gate-plans">
          {PRICING_PLANS.map((pricingPlan) => (
            <article
              key={pricingPlan.id}
              className={`subscription-gate-card ${pricingPlan.highlighted ? 'is-highlighted' : ''}`}
            >
              {pricingPlan.badge && <span className="subscription-gate-card-badge">{pricingPlan.badge}</span>}
              <h2>{pricingPlan.name}</h2>
              <p>{pricingPlan.description}</p>
              <p className="subscription-gate-price">
                {formatPrice(pricingPlan.monthlyPrice)} EUR <span>/ mois</span>
              </p>
              <ul>
                {pricingPlan.featuresIncluded.slice(0, 4).map((feature) => (
                  <li key={`${pricingPlan.id}-${feature.text}`}>{feature.text}</li>
                ))}
              </ul>
              <Link className="subscription-gate-card-cta" to="/pricing">
                Choisir ce plan
              </Link>
            </article>
          ))}
        </div>

        <div className="subscription-gate-footer">
          <p>
            Statut actuel: <strong>{status || 'inconnu'}</strong>
          </p>
          <Link className="subscription-gate-primary-cta" to="/pricing">
            Voir la page tarifs et paiement
          </Link>
        </div>
      </div>
    </section>
  );
};

export default SubscriptionGate;
