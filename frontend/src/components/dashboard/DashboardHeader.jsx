import { SubscriptionBadge, SubscriptionBanner } from '../SubscriptionStatus';
import { TrialBanner } from '../TrialBanner';
import { CSVImport } from '../ProFeatures';

const DashboardHeader = ({
  activeSection,
  t,
  i18n,
  currentMonth,
  currentYear,
  getMonthDisplay,
  hasEnterprise,
  activePortfolio,
  handlePortfolioChange,
  canUpgrade,
  showUpgradeEntryPoint,
  navigate,
  exportMenuRef,
  showExportMenu,
  setShowExportMenu,
  handleExportPDF,
  handleExportCSV,
  handleExportJSON,
  hasPaidPlan,
  handleCSVImport,
  saveStatus,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
}) => (
  <>
    <header className="mobile-header">
      <button
        className="btn-menu-toggle"
        onClick={() => setIsMobileMenuOpen(true)}
        aria-label={i18n.language === 'en' ? 'Open menu' : 'Ouvrir le menu'}
        aria-expanded={isMobileMenuOpen}
      >
        <i className="fas fa-bars"></i>
      </button>
      <div className="mobile-header-title">
        <i className="fas fa-chart-line"></i>
        <span>BudgetPro</span>
      </div>
      <div className="mobile-header-actions">
        {hasEnterprise && (
          <select
            value={activePortfolio}
            onChange={(e) => handlePortfolioChange(e.target.value)}
            className="mobile-portfolio-select"
          >
            <option value="personal">💼 Perso</option>
            <option value="professional">🏢 Pro</option>
            <option value="investment">📈 Invest</option>
            <option value="savings">🏦 Épargne</option>
          </select>
        )}
        {hasPaidPlan && (
          <span className="paid-plan-badge" aria-label={i18n.language === 'en' ? 'Pro plan active' : 'Plan Pro actif'}>
            Pro
          </span>
        )}
        <button
          className="btn-icon"
          onClick={() => navigate('/demo')}
          title={i18n.language === 'en' ? 'Open demo' : 'Ouvrir la démo'}
          aria-label={i18n.language === 'en' ? 'Open demo' : 'Ouvrir la démo'}
        >
          <i className="fas fa-play-circle"></i>
        </button>
        <SubscriptionBadge />
      </div>
    </header>

    <SubscriptionBanner />
    <TrialBanner />

    <div className="dashboard-topbar">
      <div className="topbar-left">
        <h1 className="page-title">
          {activeSection === 'budget' && t('dashboard.myBudget')}
          {activeSection === 'charts' && t('dashboard.showCharts')}
          {activeSection === 'statistics' && (i18n.language === 'en' ? 'Annual Statistics' : 'Statistiques Annuelles')}
          {activeSection === 'clients' && (i18n.language === 'en' ? 'Client Tracker' : 'Suivi Clients')}
          {activeSection === 'charges-calendar' && (i18n.language === 'en' ? 'Charges Calendar' : 'Calendrier des charges')}
          {activeSection === 'pro-features' && t('dashboard.pro.title')}
          {activeSection === 'coach-ai' && 'Coach IA personnalisé'}
          {activeSection === 'missions-weekly' && 'Missions hebdomadaires'}
          {activeSection === 'badges-progression' && 'Badges & progression'}
          {activeSection === 'streak-tracking' && 'Streak & suivi'}
          {activeSection === 'enterprise-features' && t('dashboard.enterprise.title')}
        </h1>
        <p className="page-subtitle">
          {(activeSection === 'budget' || activeSection === 'charts')
            ? `${getMonthDisplay(currentMonth)} ${currentYear}`
            : activeSection === 'clients'
              ? (i18n.language === 'en' ? 'Revenue concentration and payment delays' : 'Concentration du CA et delais de paiement')
            : activeSection === 'charges-calendar'
              ? (i18n.language === 'en' ? 'Upcoming mandatory freelancer dues' : 'Echeances URSSAF, TVA, IR et CFE')
            : activeSection === 'coach-ai'
              ? 'Plan d action personnalisé sur 14 jours'
              : activeSection === 'missions-weekly'
                ? 'Micro-actions hebdomadaires guidées'
                : activeSection === 'badges-progression'
                  ? 'Suivi des badges et de votre progression'
                  : activeSection === 'streak-tracking'
                    ? 'Régularité quotidienne et hebdomadaire'
                    : i18n.language === 'en'
                      ? 'Advanced financial workspace'
                      : 'Espace financier avancé'}
        </p>
      </div>

      {hasEnterprise && (
        <div className="portfolio-quick-selector">
          <i className="fas fa-briefcase"></i>
          <select
            value={activePortfolio}
            onChange={(e) => handlePortfolioChange(e.target.value)}
            className="portfolio-select"
          >
            <option value="personal">💼 Personnel</option>
            <option value="professional">🏢 Professionnel</option>
            <option value="investment">📈 Investissement</option>
            <option value="savings">🏦 Épargne</option>
          </select>
        </div>
      )}

      <div className="topbar-right">
        {hasPaidPlan && (
          <span className="paid-plan-badge" aria-label={i18n.language === 'en' ? 'Pro plan active' : 'Plan Pro actif'}>
            Pro
          </span>
        )}
        {canUpgrade && showUpgradeEntryPoint && (
          <button
            className="btn-upgrade-header"
            onClick={() => navigate('/pricing')}
            title={i18n.language === 'en' ? 'Start Pro trial (7 days)' : "Commencer l'essai Pro (7 jours)"}
            aria-label={i18n.language === 'en' ? 'Start Pro trial (7 days)' : "Commencer l'essai Pro (7 jours)"}
          >
            <i className="fas fa-rocket"></i>
            <span>{i18n.language === 'en' ? 'Start Pro trial (7 days)' : "Commencer l'essai Pro (7 jours)"}</span>
          </button>
        )}
        <button
          className="btn-icon"
          onClick={() => navigate('/demo')}
          title={i18n.language === 'en' ? 'Open demo' : 'Ouvrir la démo'}
          aria-label={i18n.language === 'en' ? 'Open demo' : 'Ouvrir la démo'}
        >
          <i className="fas fa-play-circle"></i>
        </button>
        <div className="export-menu-container" ref={exportMenuRef}>
          <button
            className="btn-icon"
            onClick={() => setShowExportMenu(!showExportMenu)}
            aria-label={i18n.language === 'en' ? 'Export budget' : 'Exporter le budget'}
            aria-expanded={showExportMenu}
            aria-haspopup="true"
          >
            <i className="fas fa-download"></i>
          </button>
          {showExportMenu && (
            <div className="export-menu">
              <div className="export-menu-header">
                <i className="fas fa-file-export"></i>
                {i18n.language === 'en' ? 'Export budget' : 'Exporter le budget'}
              </div>
              <button className="export-menu-item" onClick={handleExportPDF}>
                <i className="fas fa-file-pdf"></i>
                <div className="export-menu-item-info">
                  <span className="export-menu-item-title">PDF</span>
                  <span className="export-menu-item-desc">{i18n.language === 'en' ? 'Formatted document' : 'Document formaté'}</span>
                </div>
              </button>
              <button className="export-menu-item" onClick={handleExportCSV}>
                <i className="fas fa-file-csv"></i>
                <div className="export-menu-item-info">
                  <span className="export-menu-item-title">CSV</span>
                  <span className="export-menu-item-desc">{i18n.language === 'en' ? 'Excel compatible' : 'Compatible Excel'}</span>
                </div>
              </button>
              <button className="export-menu-item" onClick={handleExportJSON}>
                <i className="fas fa-file-code"></i>
                <div className="export-menu-item-info">
                  <span className="export-menu-item-title">JSON</span>
                  <span className="export-menu-item-desc">{i18n.language === 'en' ? 'All budgets' : 'Tous les budgets'}</span>
                </div>
              </button>
            </div>
          )}
        </div>
        {hasPaidPlan && (
          <CSVImport onImport={handleCSVImport} />
        )}
      </div>
    </div>

    <div className={`save-indicator ${saveStatus}`} role="status" aria-live="polite" aria-atomic="true">
      {saveStatus === 'idle' && (
        <>
          <i className="fas fa-check-circle"></i>
          <span>Sauvegardé</span>
        </>
      )}
      {saveStatus === 'saving' && (
        <>
          <i className="fas fa-sync fa-spin"></i>
          <span>Sauvegarde...</span>
        </>
      )}
      {saveStatus === 'saved' && (
        <>
          <i className="fas fa-check-circle"></i>
          <span>Sauvegardé</span>
        </>
      )}
      {saveStatus === 'error' && (
        <>
          <i className="fas fa-exclamation-circle"></i>
          <span>Erreur de sauvegarde</span>
        </>
      )}
      {saveStatus === 'paused' && (
        <>
          <i className="fas fa-pause-circle"></i>
          <span>{i18n.language === 'en' ? 'Auto-save paused - Save manually' : 'Sauvegarde auto en pause - Sauvegardez manuellement'}</span>
        </>
      )}
    </div>
  </>
);

export default DashboardHeader;
