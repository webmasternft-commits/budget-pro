import { formatEuro } from '../../lib/formatMoney';

const DashboardStats = ({ activeSection, i18n, totals, t }) => {
  if (!(activeSection === 'budget' || activeSection === 'charts')) return null;

  return (
    <div className="stats-grid">
      <div className="stat-card revenus">
        <div className="stat-header">
          <div className="stat-label">{i18n.language === 'en' ? 'Total income' : 'Total des revenus'}</div>
          <div className="stat-icon">
            <i className="fas fa-wallet"></i>
          </div>
        </div>
        <div className="stat-value">{formatEuro(totals.totalRevenus, i18n.language)}</div>
        <div className="stat-trend trend-up">
          <i className="fas fa-arrow-up"></i>
          <span>{i18n.language === 'en' ? 'Actual' : 'Réel'}</span>
        </div>
      </div>

      <div className="stat-card depenses">
        <div className="stat-header">
          <div className="stat-label">{i18n.language === 'en' ? 'Total expenses' : 'Total des dépenses'}</div>
          <div className="stat-icon">
            <i className="fas fa-credit-card"></i>
          </div>
        </div>
        <div className="stat-value">{formatEuro(totals.totalDepenses, i18n.language)}</div>
        <div className="stat-trend trend-down">
          <i className="fas fa-arrow-down"></i>
          <span>{i18n.language === 'en' ? 'Actual' : 'Réel'}</span>
        </div>
      </div>

      <div className="stat-card epargne">
        <div className="stat-header">
          <div className="stat-label">{i18n.language === 'en' ? 'Total savings' : 'Épargne totale'}</div>
          <div className="stat-icon">
            <i className="fas fa-piggy-bank"></i>
          </div>
        </div>
        <div className="stat-value">{formatEuro(totals.totalEpargne, i18n.language)}</div>
        <div className="stat-trend trend-up">
          <i className="fas fa-arrow-up"></i>
          <span>{i18n.language === 'en' ? 'Savings' : 'Économies'}</span>
        </div>
      </div>

      <div className={`stat-card reste ${totals.reste >= 0 ? 'positive' : 'negative'}`}>
        <div className="stat-header">
          <div className="stat-label">{i18n.language === 'en' ? 'Remaining' : 'Reste à dépenser'}</div>
          <div className="stat-icon">
            <i className="fas fa-coins"></i>
          </div>
        </div>
        <div className="stat-value">{formatEuro(totals.reste, i18n.language)}</div>
        <div className={`stat-trend ${totals.reste >= 0 ? 'trend-up' : 'trend-down'}`}>
          <i className={`fas fa-${totals.reste >= 0 ? 'arrow-up' : 'arrow-down'}`}></i>
          <span>{totals.reste >= 0 ? (i18n.language === 'en' ? 'Surplus' : 'Excédent') : (i18n.language === 'en' ? 'Deficit' : 'Déficit')}</span>
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;
