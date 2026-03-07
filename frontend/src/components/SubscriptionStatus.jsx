import { Link } from 'react-router-dom';
import { useSubscription } from '../context/SubscriptionContext';
import { getPlanDisplayName, PRICING } from '../config/subscriptionConfig';
import './SubscriptionStatus.css';

/**
 * Affiche le statut de l'abonnement de l'utilisateur
 * À placer dans le header ou la sidebar du Dashboard
 */
export const SubscriptionBadge = () => {
  const { currentPlan, planName, isTrialing, loading } = useSubscription();

  if (loading) {
    return <span className="subscription-badge loading">...</span>;
  }

  const badgeClass = `subscription-badge plan-${currentPlan}`;

  // Icône selon le plan
  const getIcon = () => {
    if (currentPlan === 'enterprise') return 'fa-briefcase';
    if (currentPlan === 'pro') return 'fa-crown';
    return 'fa-user';
  };

  return (
    <span className={badgeClass}>
      <i className={`fas ${getIcon()}`}></i>
      {planName}
      {isTrialing && <span className="trial-badge">Essai</span>}
    </span>
  );
};

/**
 * Bannière affichée quand l'utilisateur est en période d'essai ou que l'abonnement expire bientôt
 */
export const SubscriptionBanner = () => {
  const { 
    isTrialing, 
    currentPeriodEnd, 
    subscriptionStatus, 
    isPaid,
    currentPlan 
  } = useSubscription();

  // Calculer les jours restants
  const daysRemaining = currentPeriodEnd 
    ? Math.ceil((currentPeriodEnd - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  // Afficher la bannière si en essai
  if (isTrialing && daysRemaining !== null) {
    return (
      <div className="subscription-banner trial">
        <i className="fas fa-clock"></i>
        <span>
          <strong>Période d'essai :</strong> Il vous reste {daysRemaining} jour{daysRemaining > 1 ? 's' : ''} d'essai gratuit.
        </span>
        <Link to="/pricing" className="banner-cta">
          Commencer l'essai Pro (7 jours)
        </Link>
      </div>
    );
  }

  // Afficher la bannière si l'abonnement expire bientôt (dans les 7 jours)
  if (isPaid && daysRemaining !== null && daysRemaining <= 7 && subscriptionStatus === 'active') {
    return (
      <div className="subscription-banner expiring">
        <i className="fas fa-exclamation-triangle"></i>
        <span>
          <strong>Attention :</strong> Votre abonnement expire dans {daysRemaining} jour{daysRemaining > 1 ? 's' : ''}.
        </span>
        <Link to="/pricing" className="banner-cta">
          Renouveler
        </Link>
      </div>
    );
  }

  // Afficher si l'abonnement est expiré ou annulé
  if (subscriptionStatus === 'canceled' || subscriptionStatus === 'past_due') {
    return (
      <div className="subscription-banner expired">
        <i className="fas fa-exclamation-circle"></i>
        <span>
          <strong>Abonnement expiré :</strong> Vous êtes revenu au plan gratuit.
        </span>
        <Link to="/pricing" className="banner-cta">
          Réactiver mon abonnement
        </Link>
      </div>
    );
  }

  // Afficher une bannière promotionnelle pour les utilisateurs gratuits
  if (currentPlan === 'free') {
    return (
      <div className="subscription-banner free-promo">
        <i className="fas fa-gift"></i>
        <span>
          <strong>Plan Gratuit</strong> — Passez au plan Pro pour des budgets illimités et des fonctionnalités avancées !
        </span>
        <Link to="/pricing" className="banner-cta">
          <i className="fas fa-rocket"></i> Voir les offres
        </Link>
      </div>
    );
  }

  return null;
};

/**
 * Carte d'information sur l'abonnement pour la page de profil/settings
 */
export const SubscriptionCard = () => {
  const { 
    currentPlan, 
    planName, 
    isPaid, 
    isTrialing, 
    isActive,
    currentPeriodEnd, 
    canUpgrade,
    upgradePlan,
    openBillingPortal,
    loading 
  } = useSubscription();

  if (loading) {
    return (
      <div className="subscription-card loading">
        <div className="skeleton skeleton-title"></div>
        <div className="skeleton skeleton-text"></div>
        <div className="skeleton skeleton-button"></div>
      </div>
    );
  }

  const pricing = PRICING[currentPlan];

  return (
    <div className={`subscription-card plan-${currentPlan}`}>
      <div className="subscription-card-header">
        <div className="plan-info">
          <h3>
            <i className={`fas fa-${currentPlan === 'enterprise' ? 'briefcase' : currentPlan === 'pro' ? 'crown' : 'user'}`}></i>
            Plan {planName}
          </h3>
          {isTrialing && <span className="status-badge trial">En essai</span>}
          {isActive && !isTrialing && isPaid && <span className="status-badge active">Actif</span>}
          {!isActive && isPaid && <span className="status-badge expired">Expiré</span>}
        </div>
        {isPaid && (
          <div className="plan-price">
            <span className="price">{pricing.monthly}€</span>
            <span className="period">/mois</span>
          </div>
        )}
      </div>

      <div className="subscription-card-body">
        {currentPeriodEnd && isPaid && (
          <p className="renewal-date">
            <i className="fas fa-calendar"></i>
            {isTrialing ? 'Fin de l\'essai' : 'Prochain renouvellement'} : {' '}
            <strong>{currentPeriodEnd.toLocaleDateString('fr-FR', { 
              day: 'numeric', 
              month: 'long', 
              year: 'numeric' 
            })}</strong>
          </p>
        )}

        {!isPaid && (
          <p className="free-plan-info">
            <i className="fas fa-info-circle"></i>
            Vous utilisez le plan gratuit avec des fonctionnalités limitées.
          </p>
        )}
      </div>

      <div className="subscription-card-actions">
        {canUpgrade && (
          <Link to="/pricing" className="btn-upgrade">
            <i className="fas fa-arrow-up"></i>
            {upgradePlan === 'pro'
              ? "Commencer l'essai Pro (7 jours)"
              : `Passer au plan ${getPlanDisplayName(upgradePlan)}`}
          </Link>
        )}
        {isPaid && (
          <button onClick={openBillingPortal} className="btn-manage">
            <i className="fas fa-cog"></i>
            Gérer mon abonnement
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * Carte de promotion pour inciter à passer au plan supérieur
 */
export const UpgradeCard = ({ compact = false }) => {
  const { canUpgrade, upgradePlan, currentPlan, isPaid } = useSubscription();

  if (!canUpgrade) return null;

  const nextPlan = PRICING[upgradePlan];
  const nextPlanName = getPlanDisplayName(upgradePlan);

  if (compact) {
    return (
      <Link to="/pricing" className="upgrade-card-compact">
        <i className="fas fa-rocket"></i>
        <span>{upgradePlan === 'pro' ? "Commencer l'essai Pro (7 jours)" : `Passer au plan ${nextPlanName}`}</span>
        <i className="fas fa-chevron-right"></i>
      </Link>
    );
  }

  return (
    <div className="upgrade-card">
      <div className="upgrade-card-icon">
        <i className="fas fa-crown"></i>
      </div>
      <h3>{upgradePlan === 'pro' ? "Commencer l'essai Pro (7 jours)" : `Passez au plan ${nextPlanName}`}</h3>
      <p>
        Débloquez les budgets illimités, graphiques avancés, exports complets et plus encore !
      </p>
      <div className="upgrade-price">
        À partir de <strong>{nextPlan.monthly}€/mois</strong>
      </div>
      <Link to="/pricing" className="btn-upgrade-primary">
        <i className="fas fa-rocket"></i>
        {upgradePlan === 'pro'
          ? "Commencer l'essai Pro (7 jours)"
          : (nextPlan.trialDays
            ? `Essayer ${nextPlan.trialDays} jours gratuits`
            : 'Passer au plan ' + nextPlanName)}
      </Link>
    </div>
  );
};

/**
 * Compteur de limite utilisée
 */
export const LimitCounter = ({ limitKey, currentValue, label }) => {
  const { getLimits } = useSubscription();
  const limits = getLimits();
  const limit = limits[limitKey];
  const isUnlimited = limit === -1;
  const percentage = isUnlimited ? 0 : (currentValue / limit) * 100;
  const isNearLimit = !isUnlimited && percentage >= 80;
  const isAtLimit = !isUnlimited && currentValue >= limit;

  return (
    <div className={`limit-counter ${isAtLimit ? 'at-limit' : isNearLimit ? 'near-limit' : ''}`}>
      <div className="limit-info">
        <span className="limit-label">{label}</span>
        <span className="limit-value">
          {currentValue} / {isUnlimited ? '∞' : limit}
        </span>
      </div>
      {!isUnlimited && (
        <div className="limit-bar">
          <div 
            className="limit-bar-fill" 
            style={{ width: `${Math.min(percentage, 100)}%` }}
          ></div>
        </div>
      )}
    </div>
  );
};

// Les composants sont exportés individuellement via export const ci-dessus
// Ne pas utiliser export default avec un objet car ça ne fonctionne pas correctement
