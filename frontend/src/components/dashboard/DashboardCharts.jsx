import { Suspense } from 'react';
import { FeatureGate, LockedFeatureOverlay } from '../FeatureGate';
import { FEATURES } from '../../config/subscriptionConfig';
import { DonutChart, BarChart, ProgressRing } from '../Charts';

const DashboardCharts = ({
  activeSection,
  showCharts,
  i18n,
  chartData,
  budgetPercent,
  ChartLoader,
}) => {
  if (!(activeSection === 'budget' || activeSection === 'charts') || !showCharts) return null;

  return (
    <div className="charts-section">
      <div className="charts-grid">
        <div className="chart-card" aria-label={i18n.language === 'en' ? 'Expense breakdown chart' : 'Graphique de répartition des dépenses'}>
          <h3>{i18n.language === 'en' ? 'Expense Breakdown' : 'Répartition des Dépenses'}</h3>
          {chartData.donut.length > 0 ? (
            <Suspense fallback={<ChartLoader />}>
              <DonutChart
                data={chartData.donut}
                size={220}
                ariaLabel={i18n.language === 'en' ? 'Expense breakdown by category' : 'Répartition des dépenses par catégorie'}
              />
            </Suspense>
          ) : (
            <p className="no-data">{i18n.language === 'en' ? 'No expenses recorded' : 'Aucune dépense enregistrée'}</p>
          )}
        </div>
        <div className="chart-card" aria-label={i18n.language === 'en' ? 'Planned versus actual chart' : 'Graphique prévu versus réel'}>
          <h3>{i18n.language === 'en' ? 'Planned vs Actual' : 'Prévu vs Réel'}</h3>
          <Suspense fallback={<ChartLoader />}>
            <BarChart data={chartData.bar} height={180} />
          </Suspense>
        </div>

        <FeatureGate
          feature={FEATURES.CHARTS_ADVANCED}
          fallback={(
            <LockedFeatureOverlay feature={FEATURES.CHARTS_ADVANCED}>
              <div className="chart-card budget-gauge" aria-label={i18n.language === 'en' ? 'Budget usage gauge' : 'Jauge d utilisation du budget'}>
                <h3>Utilisation du Budget</h3>
                <div className="gauge-container">
                  <Suspense fallback={<ChartLoader />}>
                    <ProgressRing percentage={budgetPercent} size={120} strokeWidth={12} />
                  </Suspense>
                  <p className="gauge-label">Analysez vos dépenses</p>
                </div>
              </div>
            </LockedFeatureOverlay>
          )}
        >
          <div className="chart-card budget-gauge" aria-label={i18n.language === 'en' ? 'Budget usage gauge' : 'Jauge d utilisation du budget'}>
            <h3>Utilisation du Budget</h3>
            <div className="gauge-container">
              <Suspense fallback={<ChartLoader />}>
                <ProgressRing percentage={budgetPercent} size={120} strokeWidth={12} />
              </Suspense>
              <p className="gauge-label">
                {budgetPercent > 90 ? '⚠️ Attention !'
                  : budgetPercent > 70 ? '👀 Vigilance'
                    : '✅ Bon budget'}
              </p>
            </div>
          </div>
        </FeatureGate>
      </div>
    </div>
  );
};

export default DashboardCharts;
