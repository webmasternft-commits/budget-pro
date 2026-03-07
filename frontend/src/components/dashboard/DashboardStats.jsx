const DashboardStats = ({ activeSection, i18n, totals, t }) => {
  if (!(activeSection === 'budget' || activeSection === 'charts')) return null;

  return (
    <div className="stats-grid">
      <div className="stat-card revenus">
        <div className="stat-header">
          <div className="stat-label">{i18n.language === 'en' ? 'Total Income' : 'Revenus Total'}</div>
          <div className="stat-icon">
            <i className="fas fa-wallet"></i>
          </div>
        </div>
        <div className="stat-value">{totals.totalRevenus.toFixed(2)} {t('common.currency')}</div>
        <div className="stat-trend trend-up">
          <i className="fas fa-arrow-up"></i>
          <span>{i18n.language === 'en' ? 'Actual' : 'Réel'}</span>
        </div>
      </div>

      <div className="stat-card depenses">
        <div className="stat-header">
          <div className="stat-label">{i18n.language === 'en' ? 'Total Expenses' : 'Dépenses Total'}</div>
          <div className="stat-icon">
            <i className="fas fa-credit-card"></i>
          </div>
        </div>
        <div className="stat-value">{totals.totalDepenses.toFixed(2)} {t('common.currency')}</div>
        <div className="stat-trend trend-down">
          <i className="fas fa-arrow-down"></i>
          <span>{i18n.language === 'en' ? 'Actual' : 'Réel'}</span>
        </div>
      </div>

      <div className="stat-card epargne">
        <div className="stat-header">
          <div className="stat-label">{i18n.language === 'en' ? 'Total Savings' : 'Épargne Total'}</div>
          <div className="stat-icon">
            <i className="fas fa-piggy-bank"></i>
          </div>
        </div>
        <div className="stat-value">{totals.totalEpargne.toFixed(2)} {t('common.currency')}</div>
        <div className="stat-trend trend-up">
          <i className="fas fa-arrow-up"></i>
          <span>{i18n.language === 'en' ? 'Savings' : 'Économies'}</span>
        </div>
      </div>

      <div className={`stat-card reste ${totals.reste >= 0 ? 'positive' : 'negative'}`}>
        <div className="stat-header">
          <div className="stat-label">{i18n.language === 'en' ? 'Remaining' : 'Reste à Dépenser'}</div>
          <div className="stat-icon">
            <i className="fas fa-coins"></i>
          </div>
        </div>
        <div className="stat-value">{totals.reste.toFixed(2)} {t('common.currency')}</div>
        <div className={`stat-trend ${totals.reste >= 0 ? 'trend-up' : 'trend-down'}`}>
          <i className={`fas fa-${totals.reste >= 0 ? 'arrow-up' : 'arrow-down'}`}></i>
          <span>{totals.reste >= 0 ? (i18n.language === 'en' ? 'Surplus' : 'Excédent') : (i18n.language === 'en' ? 'Deficit' : 'Déficit')}</span>
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;
