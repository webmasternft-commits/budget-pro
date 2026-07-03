import { useSubscription, useFeature, useLimit } from '../context/SubscriptionContext';
import { getPlanDisplayName, getUpgradePlan, getPlanPricing } from '../config/subscriptionConfig';
import { Link } from 'react-router-dom';
import { trackFeatureLockedClick } from '../lib/analytics';
import './FeatureGate.css';

const formatEuroPerMonth = (value) => {
  const amount = Number(value || 0).toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount} € / mois`;
};

/**
 * Composant qui conditionne l'affichage d'une feature selon l'abonnement
 * 
 * Usage:
 * <FeatureGate feature={FEATURES.CHARTS_ADVANCED}>
 *   <AdvancedCharts />
 * </FeatureGate>
 * 
 * Avec fallback personnalisé:
 * <FeatureGate feature={FEATURES.EXPORT_EXCEL} fallback={<p>Passez au plan Pro</p>}>
 *   <ExcelExport />
 * </FeatureGate>
 */
export const FeatureGate = ({ 
  feature, 
  children, 
  fallback = null,
  showUpgrade = true,
  inline = false,
}) => {
  const { hasAccess, loading, currentPlan, upgradePlan } = useFeature(feature);

  if (loading) {
    return inline ? null : <FeatureLoading />;
  }

  if (hasAccess) {
    return children;
  }

  // Si pas d'accès, afficher le fallback ou le message d'upgrade
  if (fallback) {
    return fallback;
  }

  if (showUpgrade && upgradePlan) {
    return inline ? null : <UpgradePrompt upgradePlan={upgradePlan} feature={feature} />;
  }

  return null;
};

/**
 * Composant qui conditionne selon une limite
 * 
 * Usage:
 * <LimitGate limitKey="maxBudgets" currentValue={budgets.length}>
 *   <CreateBudgetButton />
 * </LimitGate>
 */
export const LimitGate = ({ 
  limitKey, 
  currentValue, 
  children, 
  fallback = null,
  showUpgrade = true,
}) => {
  const { limit, isUnlimited, isReached, loading, upgradePlan } = useLimit(limitKey);
  const limitReached = isReached(currentValue);

  if (loading) {
    return <FeatureLoading />;
  }

  if (isUnlimited || !limitReached) {
    return children;
  }

  if (fallback) {
    return fallback;
  }

  if (showUpgrade && upgradePlan) {
    return <LimitReachedPrompt upgradePlan={upgradePlan} limit={limit} limitKey={limitKey} />;
  }

  return null;
};

/**
 * HOC pour protéger une page entière
 */
export const withFeatureGate = (WrappedComponent, feature) => {
  return function FeatureGatedComponent(props) {
    return (
      <FeatureGate feature={feature}>
        <WrappedComponent {...props} />
      </FeatureGate>
    );
  };
};

/**
 * Composant de chargement
 */
const FeatureLoading = () => (
  <div className="feature-loading">
    <div className="feature-loading-spinner"></div>
  </div>
);

/**
 * Prompt d'upgrade pour feature non disponible
 */
const UpgradePrompt = ({ upgradePlan, feature }) => {
  const planName = getPlanDisplayName(upgradePlan);
  const pricing = getPlanPricing(upgradePlan);

  return (
    <div className="upgrade-prompt">
      <div className="upgrade-prompt-icon">
        <i className="fas fa-lock"></i>
      </div>
      <div className="upgrade-prompt-content">
        <h4>Fonctionnalité Premium</h4>
        <p>
          Cette fonctionnalité est disponible avec le plan <strong>{planName}</strong>.
        </p>
        {pricing && (
          <div className="upgrade-prompt-price">
            À partir de <strong>{formatEuroPerMonth(pricing.monthly)}</strong>
          </div>
        )}
        <Link
          to="/pricing"
          className="upgrade-prompt-btn"
          onClick={() =>
            trackFeatureLockedClick({
              feature,
              source: 'feature_gate',
              location: 'upgrade_prompt',
            })
          }
        >
          <i className="fas fa-arrow-up"></i>
          Passer au plan {planName}
        </Link>
      </div>
    </div>
  );
};

/**
 * Prompt pour limite atteinte
 */
const LimitReachedPrompt = ({ upgradePlan, limit, limitKey }) => {
  const planName = getPlanDisplayName(upgradePlan);
  const pricing = getPlanPricing(upgradePlan);

  const limitLabels = {
    maxBudgets: 'budgets',
    maxCategories: 'catégories',
    maxUsers: 'utilisateurs',
  };

  return (
    <div className="upgrade-prompt limit-reached">
      <div className="upgrade-prompt-icon warning">
        <i className="fas fa-exclamation-triangle"></i>
      </div>
      <div className="upgrade-prompt-content">
        <h4>Limite atteinte</h4>
        <p>
          Vous avez atteint la limite de <strong>{limit} {limitLabels[limitKey] || limitKey}</strong> de votre plan actuel.
        </p>
        {pricing && (
          <div className="upgrade-prompt-price">
            Passez au plan <strong>{planName}</strong> à partir de <strong>{formatEuroPerMonth(pricing.monthly)}</strong>
          </div>
        )}
        <Link
          to="/pricing"
          className="upgrade-prompt-btn"
          onClick={() =>
            trackFeatureLockedClick({
              feature: `limit_${limitKey}`,
              source: 'feature_gate',
              location: 'limit_reached_prompt',
            })
          }
        >
          <i className="fas fa-arrow-up"></i>
          Augmenter ma limite
        </Link>
      </div>
    </div>
  );
};

/**
 * Badge indiquant le plan requis pour une feature
 */
export const PlanBadge = ({ plan, size = 'small' }) => {
  const planName = getPlanDisplayName(plan);
  
  const colors = {
    essential: 'badge-pro',
    pro: 'badge-plus',
  };

  return (
    <span className={`plan-badge ${colors[plan]} ${size}`}>
      {planName}
    </span>
  );
};

/**
 * Indicateur de feature verrouillée (overlay)
 */
export const LockedFeatureOverlay = ({ feature, children }) => {
  const { hasAccess, upgradePlan } = useFeature(feature);

  if (hasAccess) {
    return children;
  }

  return (
    <div className="locked-feature-wrapper">
      <div className="locked-feature-content">
        {children}
      </div>
      <div className="locked-feature-overlay">
        <div className="locked-feature-icon">
          <i className="fas fa-lock"></i>
        </div>
        <p>Plan {getPlanDisplayName(upgradePlan)} requis</p>
        <Link
          to="/pricing"
          className="locked-feature-btn"
          onClick={() =>
            trackFeatureLockedClick({
              feature,
              source: 'feature_gate',
              location: 'locked_feature_overlay',
            })
          }
        >
          Débloquer
        </Link>
      </div>
    </div>
  );
};

/**
 * Bouton conditionnel selon la feature
 */
export const FeatureButton = ({ 
  feature, 
  children, 
  onClick, 
  className = '',
  disabledText = 'Fonctionnalité Premium',
  ...props 
}) => {
  const { hasAccess, upgradePlan } = useFeature(feature);

  if (hasAccess) {
    return (
      <button className={className} onClick={onClick} {...props}>
        {children}
      </button>
    );
  }

  return (
    <Link 
      to="/pricing"
      className={`${className} feature-btn-locked`}
      title={`Passez au plan ${getPlanDisplayName(upgradePlan)} pour débloquer`}
      onClick={() =>
        trackFeatureLockedClick({
          feature,
          source: 'feature_gate',
          location: 'feature_button_locked',
        })
      }
    >
      <i className="fas fa-lock"></i>
      {disabledText}
    </Link>
  );
};

export default FeatureGate;
