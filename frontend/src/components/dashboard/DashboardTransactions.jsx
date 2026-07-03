const DashboardTransactions = ({
  activeSection,
  MONTHS,
  currentMonth,
  setCurrentMonth,
  getMonthDisplay,
  copyPreviousMonth,
  resetCurrentMonth,
  i18n,
  t,
  bankImportNode,
  budgetPercent,
  saveStatus,
  children,
}) => {
  if (activeSection !== 'budget') return null;

  return (
    <>
      <div className="tabs-container">
        <div className="tabs-scroll">
          {MONTHS.map((month, index) => (
            <button
              key={month}
              className={`tab ${currentMonth === index ? 'active' : ''}`}
              onClick={() => setCurrentMonth(index)}
            >
              {getMonthDisplay(index)}
            </button>
          ))}
        </div>
        <div className="tabs-actions">
          <button
            className="btn-copy-budget"
            onClick={copyPreviousMonth}
            title={i18n.language === 'en' ? 'Copy previous month budget' : 'Copier le budget du mois précédent'}
          >
            <i className="fas fa-copy"></i>
            <span className="btn-text">{i18n.language === 'en' ? 'Copy previous' : 'Copier mois précédent'}</span>
          </button>
          <button
            className="btn-reset-budget"
            onClick={() => {
              const confirmMsg = i18n.language === 'en'
                ? `Are you sure you want to reset ${getMonthDisplay(currentMonth)} budget? All data will be deleted.`
                : `Voulez-vous vraiment réinitialiser le budget de ${getMonthDisplay(currentMonth)} ? Toutes les données seront effacées.`;
              if (window.confirm(confirmMsg)) {
                resetCurrentMonth();
              }
            }}
            title={i18n.language === 'en' ? 'Reset month to zero' : 'Réinitialiser le mois à zéro'}
          >
            <i className="fas fa-undo"></i>
            <span className="btn-text">{t('common.reset')}</span>
          </button>
          {bankImportNode}
        </div>
      </div>

      <div className="content">
        {/* Indicateur transitoire uniquement : l'état permanent est déjà affiché
            dans la barre du haut (DashboardHeader) — pas de doublon en idle */}
        {saveStatus !== 'idle' && (
          <div className={`save-indicator-inline ${saveStatus}`} role="status" aria-live="polite" aria-atomic="true">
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
          </div>
        )}

        <div className="budget-progress">
          <div className="progress-label">
            <span>{i18n.language === 'en' ? 'Budget used' : 'Budget utilisé'}</span>
            <span>{budgetPercent.toFixed(0)}%</span>
          </div>
          <div className="progress-bar-bg">
            <div
              className="progress-bar-fill"
              style={{
                width: `${budgetPercent}%`,
                background: budgetPercent > 90 ? 'linear-gradient(90deg, #ef4444, #dc2626)'
                  : budgetPercent > 70 ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                    : 'linear-gradient(90deg, #10b981, #34d399)',
              }}
            />
          </div>
        </div>
        {children}
      </div>
    </>
  );
};

export default DashboardTransactions;
