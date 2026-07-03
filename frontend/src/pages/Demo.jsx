import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import SEOHead from '../components/SEOHead';
import { DonutChart, BarChart, ProgressRing } from '../components/Charts';
import { trackDemoViewed } from '../lib/analytics';
import './Demo.css';

const MONTHS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Données de démonstration réalistes sur 3 mois
const DEMO_DATA_BY_MONTH = {
  // Janvier - Mois difficile après fêtes
  0: {
    revenus: [
      { type: 'Salaire', prevu: 2800, reel: 2800 },
      { type: 'Prime', prevu: 0, reel: 150 },
    ],
    depensesFixes: [
      { facture: 'Loyer', prevu: 850, reel: 850 },
      { facture: 'Électricité', prevu: 95, reel: 112 },
      { facture: 'Internet', prevu: 35, reel: 35 },
      { facture: 'Assurance habitation', prevu: 25, reel: 25 },
      { facture: 'Téléphone', prevu: 20, reel: 20 },
      { facture: 'Abonnements', prevu: 30, reel: 30 }
    ],
    depensesVariables: [
      { achat: 'Courses alimentaires', prevu: 350, reel: 420 },
      { achat: 'Transport', prevu: 80, reel: 75 },
      { achat: 'Restaurants', prevu: 60, reel: 95 },
      { achat: 'Loisirs', prevu: 50, reel: 35 },
      { achat: 'Soldes/Shopping', prevu: 0, reel: 180 }
    ],
    epargne: [
      { type: 'Livret A', prevu: 200, reel: 150 },
      { type: 'Assurance vie', prevu: 100, reel: 100 }
    ]
  },
  // Février - Mois normal
  1: {
    revenus: [
      { type: 'Salaire', prevu: 2800, reel: 2800 },
    ],
    depensesFixes: [
      { facture: 'Loyer', prevu: 850, reel: 850 },
      { facture: 'Électricité', prevu: 90, reel: 88 },
      { facture: 'Internet', prevu: 35, reel: 35 },
      { facture: 'Assurance habitation', prevu: 25, reel: 25 },
      { facture: 'Téléphone', prevu: 20, reel: 20 },
      { facture: 'Abonnements', prevu: 30, reel: 30 }
    ],
    depensesVariables: [
      { achat: 'Courses alimentaires', prevu: 350, reel: 340 },
      { achat: 'Transport', prevu: 80, reel: 82 },
      { achat: 'Restaurants', prevu: 60, reel: 55 },
      { achat: 'Loisirs', prevu: 50, reel: 60 },
      { achat: 'Divers', prevu: 50, reel: 45 }
    ],
    epargne: [
      { type: 'Livret A', prevu: 200, reel: 200 },
      { type: 'Assurance vie', prevu: 100, reel: 100 }
    ]
  },
  // Mars - Mois actuel (données par défaut)
  2: {
    revenus: [
      { type: 'Salaire', prevu: 2800, reel: 2850 },
      { type: 'Freelance', prevu: 300, reel: 450 },
    ],
    depensesFixes: [
      { facture: 'Loyer', prevu: 850, reel: 850 },
      { facture: 'Électricité', prevu: 75, reel: 68 },
      { facture: 'Internet', prevu: 35, reel: 35 },
      { facture: 'Assurance habitation', prevu: 25, reel: 25 },
      { facture: 'Téléphone', prevu: 20, reel: 20 },
      { facture: 'Abonnements', prevu: 30, reel: 30 }
    ],
    depensesVariables: [
      { achat: 'Courses alimentaires', prevu: 350, reel: 335 },
      { achat: 'Transport', prevu: 80, reel: 72 },
      { achat: 'Restaurants', prevu: 60, reel: 85 },
      { achat: 'Loisirs', prevu: 50, reel: 45 },
      { achat: 'Divers', prevu: 50, reel: 38 }
    ],
    epargne: [
      { type: 'Livret A', prevu: 250, reel: 300 },
      { type: 'Assurance vie', prevu: 100, reel: 100 },
      { type: 'PEA', prevu: 0, reel: 150 }
    ]
  }
};

// Données par défaut (mois de mars)
const DEMO_DATA = DEMO_DATA_BY_MONTH[2];

const Demo = () => {
  const { t, i18n } = useTranslation();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(2); // Mars par défaut
  const [data, setData] = useState(DEMO_DATA);
  const [showCharts, setShowCharts] = useState(true);
  const [showTip, setShowTip] = useState(true);

  const MONTHS = i18n.language === 'en' ? MONTHS_EN : MONTHS_FR;

  useEffect(() => { trackDemoViewed(); }, []);

  // Charger les données du mois sélectionné
  const handleMonthChange = (monthIndex) => {
    setCurrentMonth(monthIndex);
    // Utiliser les données historiques si disponibles, sinon générer des données similaires
    if (DEMO_DATA_BY_MONTH[monthIndex]) {
      setData(DEMO_DATA_BY_MONTH[monthIndex]);
    }
  };

  // Calculs
  const totals = useMemo(() => {
    const totalRevenus = data.revenus.reduce((sum, r) => sum + r.reel, 0);
    const totalDepensesFixes = data.depensesFixes.reduce((sum, d) => sum + d.reel, 0);
    const totalDepensesVariables = data.depensesVariables.reduce((sum, d) => sum + d.reel, 0);
    const totalEpargne = data.epargne.reduce((sum, e) => sum + e.reel, 0);
    const totalDepenses = totalDepensesFixes + totalDepensesVariables;
    const reste = totalRevenus - totalDepenses - totalEpargne;

    return { totalRevenus, totalDepenses, totalDepensesFixes, totalDepensesVariables, totalEpargne, reste };
  }, [data]);

  const recap = useMemo(() => ({
    revenus: {
      prevu: data.revenus.reduce((sum, r) => sum + r.prevu, 0),
      reel: data.revenus.reduce((sum, r) => sum + r.reel, 0)
    },
    depensesFixes: {
      prevu: data.depensesFixes.reduce((sum, d) => sum + d.prevu, 0),
      reel: data.depensesFixes.reduce((sum, d) => sum + d.reel, 0)
    },
    depensesVariables: {
      prevu: data.depensesVariables.reduce((sum, d) => sum + d.prevu, 0),
      reel: data.depensesVariables.reduce((sum, d) => sum + d.reel, 0)
    },
    epargne: {
      prevu: data.epargne.reduce((sum, e) => sum + e.prevu, 0),
      reel: data.epargne.reduce((sum, e) => sum + e.reel, 0)
    }
  }), [data]);

  const budgetPercent = totals.totalRevenus > 0 
    ? Math.min((totals.totalDepenses / totals.totalRevenus) * 100, 100) 
    : 0;

  // Données graphiques
  const chartData = useMemo(() => ({
    donut: [
      { label: 'Dépenses Fixes', value: totals.totalDepensesFixes, color: '#ef4444' },
      { label: 'Dépenses Variables', value: totals.totalDepensesVariables, color: '#f59e0b' },
      { label: 'Épargne', value: totals.totalEpargne, color: '#10b981' }
    ].filter(d => d.value > 0),
    bar: [
      { label: 'Revenus', prevu: recap.revenus.prevu, reel: recap.revenus.reel },
      { label: 'Dép. Fixes', prevu: recap.depensesFixes.prevu, reel: recap.depensesFixes.reel },
      { label: 'Dép. Var.', prevu: recap.depensesVariables.prevu, reel: recap.depensesVariables.reel },
      { label: 'Épargne', prevu: recap.epargne.prevu, reel: recap.epargne.reel }
    ]
  }), [totals, recap]);

  // Mise à jour des données (simulation)
  const updateData = (section, index, field, value) => {
    const newData = { ...data };
    newData[section] = [...newData[section]];
    newData[section][index] = {
      ...newData[section][index],
      [field]: parseFloat(value) || 0
    };
    setData(newData);
  };

  return (
    <div className="demo-container">
      <SEOHead
        title={i18n.language === 'en' ? 'Interactive Demo - Try BudgetPro Free' : 'Démo Interactive - Testez BudgetPro Gratuitement'}
        description={i18n.language === 'en' ? 'Try our budget management app for free. Track expenses, visualize your spending, and see how BudgetPro helps you save money - no signup required.' : 'Testez notre application de gestion de budget gratuitement. Suivez vos dépenses, visualisez où va votre argent et découvrez comment BudgetPro vous aide à économiser - aucune inscription requise.'}
        path="/demo"
      />
      {/* Demo Banner */}
      <div className="demo-banner">
        <div className="demo-banner-content">
          <div className="demo-badge">
            <i className="fas fa-flask"></i>
            {i18n.language === 'en' ? 'DEMO MODE' : 'MODE DÉMO'}
          </div>
          <p>{i18n.language === 'en' ? 'Explore freely! Your changes will not be saved.' : 'Explorez librement ! Vos modifications ne seront pas sauvegardées.'}</p>
          <Link to="/register?from=demo&returnTo=demo" className="demo-cta-btn">
            <i className="fas fa-rocket"></i>
            {i18n.language === 'en' ? 'Create my free account' : 'Créer mon compte gratuit'}
          </Link>
        </div>
      </div>

      {/* Tip Tooltip */}
      {showTip && (
        <div className="demo-tip">
          <div className="demo-tip-content">
            <i className="fas fa-lightbulb"></i>
            <div>
              <strong>{i18n.language === 'en' ? 'Tip:' : 'Astuce :'}</strong> {i18n.language === 'en' ? 'Click on amounts to edit them and see the charts update in real-time!' : 'Cliquez sur les montants pour les modifier et voir les graphiques se mettre à jour en temps réel !'}
            </div>
            <button onClick={() => setShowTip(false)} className="demo-tip-close">
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="demo-header">
        <div className="header-content">
          <div className="header-left">
            <Link to="/" className="demo-back-btn">
              <i className="fas fa-arrow-left"></i>
            </Link>
            <div>
              <h1>
                <i className="fas fa-chart-line"></i>
                Budget Manager Pro
                <span className="demo-label">{i18n.language === 'en' ? 'Demo' : 'Démo'}</span>
              </h1>
              <p>{MONTHS[currentMonth]} 2026</p>
            </div>
          </div>
          <div className="header-right">
            <div className="demo-user-info">
              <div className="demo-user-avatar">
                <i className="fas fa-user"></i>
              </div>
              <div className="demo-user-details">
                <span className="demo-user-name">{i18n.language === 'en' ? 'Demo User' : 'Utilisateur Démo'}</span>
                <span className="demo-user-email">demo@budgetpro.fr</span>
              </div>
            </div>
            <button 
              className="btn-icon" 
              onClick={toggleTheme} 
              title={isDark ? 'Mode clair' : 'Mode sombre'}
            >
              <i className={`fas fa-${isDark ? 'sun' : 'moon'}`}></i>
            </button>
            <button 
              className="btn-icon" 
              onClick={() => setShowCharts(!showCharts)} 
              title="Graphiques"
            >
              <i className="fas fa-chart-pie"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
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
            <span>{i18n.language === 'en' ? '+2.3% vs planned' : '+2.3% vs prévu'}</span>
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
            <span>{i18n.language === 'en' ? '-5.1% vs planned' : '-5.1% vs prévu'}</span>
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
            <span>{i18n.language === 'en' ? '+8.3% vs planned' : '+8.3% vs prévu'}</span>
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
            <i className={`fas fa-${totals.reste >= 0 ? 'check' : 'exclamation-triangle'}`}></i>
            <span>{totals.reste >= 0 ? (i18n.language === 'en' ? 'Surplus' : 'Excédent') : (i18n.language === 'en' ? 'Deficit' : 'Déficit')}</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      {showCharts && (
        <div className="charts-section">
          <div className="charts-grid">
            <div className="chart-card">
              <h3>{i18n.language === 'en' ? 'Expense Breakdown' : 'Répartition des Dépenses'}</h3>
              <DonutChart data={chartData.donut} size={220} />
            </div>
            <div className="chart-card">
              <h3>{i18n.language === 'en' ? 'Planned vs Actual' : 'Prévu vs Réel'}</h3>
              <BarChart data={chartData.bar} height={180} />
            </div>
            <div className="chart-card budget-gauge">
              <h3>{i18n.language === 'en' ? 'Budget Usage' : 'Utilisation du Budget'}</h3>
              <div className="gauge-container">
                <ProgressRing percentage={budgetPercent} size={120} strokeWidth={12} />
                <p className="gauge-label">
                  {budgetPercent > 90 ? '⚠️ Attention !' : 
                   budgetPercent > 70 ? '👀 Vigilance' : 
                   '✅ Bon budget'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="tabs-container">
        <div className="tabs-scroll">
          {MONTHS.map((month, index) => (
            // N'afficher que les mois disposant de données démo : un onglet sans
            // données changeait l'en-tête sans changer les tableaux affichés
            DEMO_DATA_BY_MONTH[index] ? (
              <button
                key={month}
                className={`tab ${currentMonth === index ? 'active' : ''}`}
                onClick={() => handleMonthChange(index)}
              >
                {month}
              </button>
            ) : null
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="content">
        {/* Progress Bar */}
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
                background: budgetPercent > 90 ? 'linear-gradient(90deg, #ef4444, #dc2626)' :
                           budgetPercent > 70 ? 'linear-gradient(90deg, #f59e0b, #d97706)' :
                           'linear-gradient(90deg, #10b981, #34d399)'
              }}
            ></div>
          </div>
        </div>

        {/* Récapitulatif */}
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">
              <div className="section-icon">
                <i className="fas fa-chart-pie"></i>
              </div>
              {i18n.language === 'en' ? 'Overview' : 'Récapitulatif'}
            </h2>
          </div>
          <div className="recap-cards">
            {Object.entries(recap).map(([key, value]) => (
              <div className="recap-card" key={key}>
                <div className="recap-label">
                  {key === 'revenus' ? (i18n.language === 'en' ? '💵 Income' : '💵 Revenus') :
                   key === 'depensesFixes' ? (i18n.language === 'en' ? '🏠 Fixed Expenses' : '🏠 Dépenses Fixes') :
                   key === 'depensesVariables' ? (i18n.language === 'en' ? '🛒 Variable Expenses' : '🛒 Dépenses Variables') :
                   (i18n.language === 'en' ? '🏦 Savings' : '🏦 Épargne')}
                </div>
                <div className="recap-values">
                  <div className="recap-amount prevu">
                    <div className="recap-amount-label">{i18n.language === 'en' ? 'Planned' : 'Prévu'}</div>
                    <div className="recap-amount-value">{value.prevu.toFixed(2)} {t('common.currency')}</div>
                  </div>
                  <div className="recap-amount reel">
                    <div className="recap-amount-label">{i18n.language === 'en' ? 'Actual' : 'Réel'}</div>
                    <div className="recap-amount-value">{value.reel.toFixed(2)} {t('common.currency')}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Revenus */}
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">
              <div className="section-icon revenus-icon">
                <i className="fas fa-wallet"></i>
              </div>
              {i18n.language === 'en' ? 'Income' : 'Revenus'}
            </h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>{i18n.language === 'en' ? 'Type' : 'Type'}</th>
                  <th>{i18n.language === 'en' ? 'Planned' : 'Prévu'}</th>
                  <th>{i18n.language === 'en' ? 'Actual' : 'Réel'}</th>
                  <th>{i18n.language === 'en' ? 'Diff' : 'Écart'}</th>
                </tr>
              </thead>
              <tbody>
                {data.revenus.map((revenu, index) => {
                  const ecart = revenu.reel - revenu.prevu;
                  return (
                    <tr key={index}>
                      <td><strong>{revenu.type}</strong></td>
                      <td>
                        <input
                          type="number"
                          value={revenu.prevu}
                          onChange={(e) => updateData('revenus', index, 'prevu', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={revenu.reel}
                          onChange={(e) => updateData('revenus', index, 'reel', e.target.value)}
                          className="input-highlight"
                        />
                      </td>
                      <td className={ecart >= 0 ? 'positive' : 'negative'}>
                        {ecart >= 0 ? '+' : ''}{ecart.toFixed(2)} €
                      </td>
                    </tr>
                  );
                })}
                <tr className="total-row">
                  <td><strong>TOTAL</strong></td>
                  <td><strong>{recap.revenus.prevu.toFixed(2)} €</strong></td>
                  <td><strong>{recap.revenus.reel.toFixed(2)} €</strong></td>
                  <td className={(recap.revenus.reel - recap.revenus.prevu) >= 0 ? 'positive' : 'negative'}>
                    <strong>
                      {(recap.revenus.reel - recap.revenus.prevu) >= 0 ? '+' : ''}
                      {(recap.revenus.reel - recap.revenus.prevu).toFixed(2)} €
                    </strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Dépenses Fixes */}
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">
              <div className="section-icon depenses-fixes-icon">
                <i className="fas fa-home"></i>
              </div>
              {i18n.language === 'en' ? 'Fixed Expenses' : 'Dépenses Fixes'}
            </h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>{i18n.language === 'en' ? 'Bill' : 'Facture'}</th>
                  <th>{i18n.language === 'en' ? 'Planned' : 'Prévu'}</th>
                  <th>{i18n.language === 'en' ? 'Actual' : 'Réel'}</th>
                  <th>{i18n.language === 'en' ? 'Diff' : 'Écart'}</th>
                </tr>
              </thead>
              <tbody>
                {data.depensesFixes.map((depense, index) => {
                  const ecart = depense.reel - depense.prevu;
                  return (
                    <tr key={index}>
                      <td><strong>{depense.facture}</strong></td>
                      <td>
                        <input
                          type="number"
                          value={depense.prevu}
                          onChange={(e) => updateData('depensesFixes', index, 'prevu', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={depense.reel}
                          onChange={(e) => updateData('depensesFixes', index, 'reel', e.target.value)}
                          className="input-highlight"
                        />
                      </td>
                      <td className={ecart <= 0 ? 'positive' : 'negative'}>
                        {ecart >= 0 ? '+' : ''}{ecart.toFixed(2)} €
                      </td>
                    </tr>
                  );
                })}
                <tr className="total-row">
                  <td><strong>TOTAL</strong></td>
                  <td><strong>{recap.depensesFixes.prevu.toFixed(2)} €</strong></td>
                  <td><strong>{recap.depensesFixes.reel.toFixed(2)} €</strong></td>
                  <td className={(recap.depensesFixes.reel - recap.depensesFixes.prevu) <= 0 ? 'positive' : 'negative'}>
                    <strong>
                      {(recap.depensesFixes.reel - recap.depensesFixes.prevu) >= 0 ? '+' : ''}
                      {(recap.depensesFixes.reel - recap.depensesFixes.prevu).toFixed(2)} €
                    </strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Dépenses Variables */}
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">
              <div className="section-icon depenses-var-icon">
                <i className="fas fa-shopping-cart"></i>
              </div>
              {i18n.language === 'en' ? 'Variable Expenses' : 'Dépenses Variables'}
            </h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>{i18n.language === 'en' ? 'Purchase' : 'Achats'}</th>
                  <th>{i18n.language === 'en' ? 'Planned' : 'Prévu'}</th>
                  <th>{i18n.language === 'en' ? 'Actual' : 'Réel'}</th>
                  <th>{i18n.language === 'en' ? 'Diff' : 'Écart'}</th>
                </tr>
              </thead>
              <tbody>
                {data.depensesVariables.map((depense, index) => {
                  const ecart = depense.reel - depense.prevu;
                  return (
                    <tr key={index}>
                      <td><strong>{depense.achat}</strong></td>
                      <td>
                        <input
                          type="number"
                          value={depense.prevu}
                          onChange={(e) => updateData('depensesVariables', index, 'prevu', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={depense.reel}
                          onChange={(e) => updateData('depensesVariables', index, 'reel', e.target.value)}
                          className="input-highlight"
                        />
                      </td>
                      <td className={ecart <= 0 ? 'positive' : 'negative'}>
                        {ecart >= 0 ? '+' : ''}{ecart.toFixed(2)} €
                      </td>
                    </tr>
                  );
                })}
                <tr className="total-row">
                  <td><strong>TOTAL</strong></td>
                  <td><strong>{recap.depensesVariables.prevu.toFixed(2)} €</strong></td>
                  <td><strong>{recap.depensesVariables.reel.toFixed(2)} €</strong></td>
                  <td className={(recap.depensesVariables.reel - recap.depensesVariables.prevu) <= 0 ? 'positive' : 'negative'}>
                    <strong>
                      {(recap.depensesVariables.reel - recap.depensesVariables.prevu) >= 0 ? '+' : ''}
                      {(recap.depensesVariables.reel - recap.depensesVariables.prevu).toFixed(2)} €
                    </strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Épargne */}
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">
              <div className="section-icon epargne-icon">
                <i className="fas fa-piggy-bank"></i>
              </div>
              {i18n.language === 'en' ? 'Savings' : 'Épargne'}
            </h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>{i18n.language === 'en' ? 'Type' : 'Type'}</th>
                  <th>{i18n.language === 'en' ? 'Planned' : 'Prévu'}</th>
                  <th>{i18n.language === 'en' ? 'Actual' : 'Réel'}</th>
                  <th>{i18n.language === 'en' ? 'Diff' : 'Écart'}</th>
                </tr>
              </thead>
              <tbody>
                {data.epargne.map((epargne, index) => {
                  const ecart = epargne.reel - epargne.prevu;
                  return (
                    <tr key={index}>
                      <td><strong>{epargne.type}</strong></td>
                      <td>
                        <input
                          type="number"
                          value={epargne.prevu}
                          onChange={(e) => updateData('epargne', index, 'prevu', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={epargne.reel}
                          onChange={(e) => updateData('epargne', index, 'reel', e.target.value)}
                          className="input-highlight"
                        />
                      </td>
                      <td className={ecart >= 0 ? 'positive' : 'negative'}>
                        {ecart >= 0 ? '+' : ''}{ecart.toFixed(2)} €
                      </td>
                    </tr>
                  );
                })}
                <tr className="total-row">
                  <td><strong>TOTAL</strong></td>
                  <td><strong>{recap.epargne.prevu.toFixed(2)} €</strong></td>
                  <td><strong>{recap.epargne.reel.toFixed(2)} €</strong></td>
                  <td className={(recap.epargne.reel - recap.epargne.prevu) >= 0 ? 'positive' : 'negative'}>
                    <strong>
                      {(recap.epargne.reel - recap.epargne.prevu) >= 0 ? '+' : ''}
                      {(recap.epargne.reel - recap.epargne.prevu).toFixed(2)} €
                    </strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* CTA Final */}
        <div className="demo-cta-section">
          <div className="demo-cta-content">
            <h2>{i18n.language === 'en' ? 'Like what you see?' : 'Vous aimez ce que vous voyez ?'}</h2>
            <p>{i18n.language === 'en' ? 'Create your free account and start managing your budget now!' : 'Créez votre compte gratuit et commencez à gérer votre budget dès maintenant !'}</p>
            <div className="demo-cta-buttons">
              <Link to="/register?from=demo&returnTo=demo" className="btn-primary btn-large">
                <i className="fas fa-rocket"></i>
                {i18n.language === 'en' ? 'Create my free account' : 'Créer mon compte gratuit'}
              </Link>
              <Link to="/" className="btn-secondary btn-large">
                <i className="fas fa-home"></i>
                {i18n.language === 'en' ? 'Back to home' : 'Retour à l\'accueil'}
              </Link>
            </div>
            <div className="demo-cta-features">
              <span><i className="fas fa-check"></i> {i18n.language === 'en' ? 'No credit card' : 'Sans carte bancaire'}</span>
              <span><i className="fas fa-check"></i> {i18n.language === 'en' ? 'Secure data' : 'Données sécurisées'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Demo;
