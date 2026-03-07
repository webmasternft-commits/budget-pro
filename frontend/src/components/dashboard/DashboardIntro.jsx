import FEATURE_FLAGS from '../../config/featureFlags';

const DashboardIntro = ({
  activeSection,
  i18n,
  user,
  isTrialing,
  trialDaysLeft,
  hasIncomeConfigured,
  hasExpensesConfigured,
  hasSavingsConfigured,
  setShowOnboardingWizard,
  showOnboardingChecklist,
  onboardingChecklistProgress,
  handleSnoozeOnboardingChecklist,
  hasPaidPlan,
  canUpgrade,
  onRequestUpgrade,
  handleSectionChange,
}) => {
  const featureCards = [
    {
      id: 'coach-ai',
      icon: 'fa-brain',
      title: 'Coach IA personnalisé',
      description: "Plan d'action sur 14 jours adapté à votre profil.",
      benefit: 'Debloque un plan concret pour prioriser vos actions.',
      openLabel: 'Ouvrir',
      lockedLabel: 'Voir la valeur du Coach IA',
      enabled: FEATURE_FLAGS.COACH_ENABLED,
    },
    {
      id: 'missions-weekly',
      icon: 'fa-bolt',
      title: 'Missions hebdomadaires',
      description: 'Des micro-actions simples pour améliorer votre score.',
      benefit: 'Debloque des actions rapides pour garder le cap chaque semaine.',
      openLabel: 'Suivre depenses - Epargner',
      lockedLabel: 'Voir la valeur des missions',
      enabled: FEATURE_FLAGS.GAMIFICATION_ENABLED,
    },
    {
      id: 'badges-progression',
      icon: 'fa-medal',
      title: 'Badges & progression',
      description: '15 badges à débloquer pour devenir Maître Tigre.',
      benefit: 'Debloque une progression visuelle motivante.',
      openLabel: 'Voir ma progression',
      lockedLabel: 'Voir la valeur des badges',
      enabled: FEATURE_FLAGS.GAMIFICATION_ENABLED,
    },
    {
      id: 'streak-tracking',
      icon: 'fa-fire',
      title: 'Streak & suivi',
      description: 'Visualisez votre régularité jour après jour.',
      benefit: 'Debloque un suivi d habitudes pour rester constant.',
      openLabel: 'Ouvrir le suivi',
      lockedLabel: 'Voir la valeur du suivi',
      enabled: FEATURE_FLAGS.GAMIFICATION_ENABLED,
    },
  ];

  return (
    <>
      {isTrialing && (activeSection === 'budget' || activeSection === 'charts') && (
        <section className="trial-status-card" aria-label="Statut essai">
          <div className="trial-status-head">
            <span className="trial-status-pill">
              <i className="fas fa-hourglass-half" aria-hidden="true"></i>
              Essai en cours
            </span>
            {Number.isFinite(trialDaysLeft) && (
              <span className="trial-status-days">
                {trialDaysLeft <= 1 ? 'Dernier jour' : `${trialDaysLeft} jours restants`}
              </span>
            )}
          </div>
          <p>
            Vous testez actuellement les fonctionnalités avancées. Prenez le temps d explorer les outils Pro.
          </p>
        </section>
      )}

      {(activeSection === 'budget' || activeSection === 'charts') && (
        <p className="dashboard-reassurance">
          <i className="fas fa-shield-alt"></i>
          {i18n.language === 'en'
            ? 'Your data is encrypted and saved automatically. Hosted in France.'
            : 'Vos données sont chiffrées et sauvegardées automatiquement. Hébergement France.'}
        </p>
      )}

    {activeSection === 'budget' && showOnboardingChecklist && (
      <section className="onboarding-checklist-card" aria-label={i18n.language === 'en' ? 'Onboarding checklist' : "Checklist d'onboarding"}>
        <div className="onboarding-checklist-head">
          <div>
            <h3>{i18n.language === 'en' ? 'Quick start checklist' : 'Checklist de démarrage'}</h3>
            <p>
              {i18n.language === 'en'
                ? '3 quick steps to unlock a useful dashboard.'
                : '3 étapes rapides pour activer un dashboard utile.'}
            </p>
          </div>
          <span className="onboarding-checklist-progress">{onboardingChecklistProgress}/3</span>
        </div>

        <ul className="onboarding-checklist-items">
          <li className={user?.onboardingCompleted ? 'done' : ''}>
            <i className={`fas ${user?.onboardingCompleted ? 'fa-check-circle' : 'fa-circle'}`} aria-hidden="true"></i>
            <span>{i18n.language === 'en' ? 'Complete guided setup' : "Compléter l'assistant guidé"}</span>
          </li>
          <li className={hasIncomeConfigured ? 'done' : ''}>
            <i className={`fas ${hasIncomeConfigured ? 'fa-check-circle' : 'fa-circle'}`} aria-hidden="true"></i>
            <span>{i18n.language === 'en' ? 'Add your first income' : 'Ajouter un premier revenu'}</span>
          </li>
          <li className={(hasExpensesConfigured || hasSavingsConfigured) ? 'done' : ''}>
            <i className={`fas ${(hasExpensesConfigured || hasSavingsConfigured) ? 'fa-check-circle' : 'fa-circle'}`} aria-hidden="true"></i>
            <span>{i18n.language === 'en' ? 'Add one expense or savings line' : 'Ajouter une dépense ou une épargne'}</span>
          </li>
        </ul>

        <div className="onboarding-checklist-actions">
          {!user?.onboardingCompleted && (
            <button className="activation-cta" onClick={() => setShowOnboardingWizard(true)}>
              <i className="fas fa-rocket"></i>
              {i18n.language === 'en' ? 'Launch setup assistant' : "Lancer l'assistant"}
            </button>
          )}
          <button type="button" className="onboarding-checklist-snooze" onClick={handleSnoozeOnboardingChecklist}>
            {i18n.language === 'en' ? 'Hide for 24h' : 'Masquer 24h'}
          </button>
        </div>
      </section>
    )}

      {!hasPaidPlan && canUpgrade && activeSection === 'budget' && (
        <section className="pro-unlock-card" aria-label="Ce que vous débloquez avec Pro">
          <div className="pro-unlock-head">
            <h3>Ce que vous debloquez avec Pro</h3>
            <button
              type="button"
              className="pro-unlock-cta"
              onClick={() =>
                onRequestUpgrade('pro-experience', {
                  source: 'dashboard_intro',
                  location: 'pro_unlock_card',
                })
              }
            >
              Voir le detail
            </button>
          </div>
          <ul>
            <li><i className="fas fa-check-circle" aria-hidden="true"></i>Coach IA avec plan d action personnalisé.</li>
            <li><i className="fas fa-check-circle" aria-hidden="true"></i>Missions et streak pour garder le rythme.</li>
            <li><i className="fas fa-check-circle" aria-hidden="true"></i>Import CSV bancaire et suivi avance.</li>
          </ul>
        </section>
      )}

      {activeSection === 'budget' && (
        <section className="feature-discovery-hub" aria-label="Nouvelles fonctionnalités">
          <div className="feature-discovery-head">
            <div>
              <h3>Nouvelles fonctionnalités</h3>
              <p>Accédez rapidement à la gamification, au coach IA et au suivi de progression.</p>
            </div>
            {!hasPaidPlan && canUpgrade && (
              <button
                type="button"
                className="feature-discovery-upgrade"
                onClick={() =>
                  onRequestUpgrade('pro-experience', {
                    source: 'dashboard_intro',
                    location: 'feature_discovery_head',
                  })
                }
              >
                <i className="fas fa-rocket"></i>
                Commencer l'essai Pro (7 jours)
              </button>
            )}
          </div>

          <div className="feature-discovery-grid">
            {featureCards.filter((feature) => feature.enabled !== false).map((feature) => (
              <button
                key={feature.id}
                type="button"
                className={`feature-discovery-card ${hasPaidPlan ? '' : 'locked'}`}
                onClick={() => (
                  hasPaidPlan
                    ? handleSectionChange(feature.id)
                    : onRequestUpgrade(feature.id, {
                        fromLockedClick: true,
                        source: 'dashboard_intro',
                        location: 'feature_discovery_card',
                      })
                )}
              >
                <div className="feature-discovery-icon"><i className={`fas ${feature.icon}`}></i></div>
                <h4>{feature.title}</h4>
                <p>{feature.description}</p>
                {hasPaidPlan ? (
                  <span className="feature-benefit-hint">{feature.openLabel}</span>
                ) : (
                  <span className="feature-lock-hint">
                    <i className="fas fa-lock" aria-hidden="true"></i>
                    {feature.lockedLabel}
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
};

export default DashboardIntro;
