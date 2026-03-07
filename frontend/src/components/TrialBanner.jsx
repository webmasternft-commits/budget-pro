import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSubscription } from '../context/SubscriptionContext';
import './TrialBanner.css';

// Bannière affichée pendant la période d'essai
export const TrialBanner = () => {
  const { trialInfo, currentPlan, isLoading } = useSubscription();
  const navigate = useNavigate();

  // Ne pas afficher si chargement ou si abonné payant
  if (isLoading || currentPlan === 'pro' || currentPlan === 'enterprise') {
    return null;
  }

  // Ne pas afficher si pas d'infos d'essai
  if (!trialInfo || trialInfo.hasSubscription) {
    return null;
  }

  const { daysRemaining, isExpired } = trialInfo;

  // Si expiré, le TrialExpiredModal s'en charge
  if (isExpired) {
    return null;
  }

  // Déterminer la couleur selon l'urgence
  const getUrgencyClass = () => {
    if (daysRemaining <= 1) return 'critical';
    if (daysRemaining <= 3) return 'warning';
    if (daysRemaining <= 7) return 'info';
    return 'default';
  };

  return (
    <div className={`trial-banner ${getUrgencyClass()}`}>
      <div className="trial-banner-content">
        <div className="trial-banner-icon">
          <i className={`fas ${daysRemaining <= 3 ? 'fa-exclamation-triangle' : 'fa-clock'}`}></i>
        </div>
        <div className="trial-banner-text">
          {daysRemaining === 0 ? (
            <span><strong>Dernier jour d'essai.</strong> Vous pouvez choisir un plan quand vous le souhaitez.</span>
          ) : daysRemaining === 1 ? (
            <span><strong>1 jour d'essai restant.</strong> Comparez tranquillement les options Pro.</span>
          ) : (
            <span>
              <strong>{daysRemaining} jours restants</strong> sur votre période d'essai.
            </span>
          )}
        </div>
        <button 
          className="trial-banner-btn"
          onClick={() => navigate('/pricing')}
        >
          <i className="fas fa-crown"></i>
          Commencer l'essai Pro (7 jours)
        </button>
      </div>
    </div>
  );
};

// Modal bloquant quand l'essai est expiré
export const TrialExpiredModal = () => {
  const { trialInfo, currentPlan, isLoading, refreshTrialStatus } = useSubscription();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Vérifier si l'essai est expiré
    if (!isLoading && trialInfo && trialInfo.isExpired && 
        currentPlan !== 'pro' && currentPlan !== 'enterprise') {
      setShow(true);
    } else {
      setShow(false);
    }
  }, [trialInfo, currentPlan, isLoading]);

  if (!show) {
    return null;
  }

  const handleUpgrade = () => {
    navigate('/pricing');
  };

  const handleRefresh = async () => {
    await refreshTrialStatus();
  };

  return (
    <div className="trial-expired-overlay">
      <div className="trial-expired-modal">
        <div className="trial-expired-icon">
          <i className="fas fa-lock"></i>
        </div>
        
        <h2>Votre période d'essai est terminée</h2>
        
        <p>
          Votre essai gratuit de 7 jours a expiré. Pour continuer à utiliser BudgetPro 
          et accéder à vos données, veuillez souscrire à un abonnement.
        </p>

        <div className="trial-expired-features">
          <h4>Avec un abonnement Pro, vous bénéficiez de :</h4>
          <ul>
            <li><i className="fas fa-check"></i> Accès illimité à vos budgets</li>
            <li><i className="fas fa-check"></i> Score de santé financière</li>
            <li><i className="fas fa-check"></i> Conseils IA personnalisés</li>
            <li><i className="fas fa-check"></i> Objectifs d'épargne visuels</li>
            <li><i className="fas fa-check"></i> Support prioritaire</li>
          </ul>
        </div>

        <div className="trial-expired-pricing">
          <div className="price-option">
            <span className="price-label">Pro</span>
            <span className="price-amount">9,90€<small>/mois</small></span>
          </div>
          <div className="price-option enterprise">
            <span className="price-label">Entreprise</span>
            <span className="price-amount">19,90€<small>/mois</small></span>
          </div>
        </div>

        <div className="trial-expired-actions">
          <button className="btn-upgrade-now" onClick={handleUpgrade}>
            <i className="fas fa-crown"></i>
            Choisir mon abonnement
          </button>
          <button className="btn-refresh" onClick={handleRefresh}>
            <i className="fas fa-sync-alt"></i>
            J'ai déjà souscrit
          </button>
        </div>

        <p className="trial-expired-note">
          <i className="fas fa-info-circle"></i>
          Vos données sont conservées pendant 30 jours. Après cette période, elles seront supprimées.
        </p>
      </div>
    </div>
  );
};

export default { TrialBanner, TrialExpiredModal };
