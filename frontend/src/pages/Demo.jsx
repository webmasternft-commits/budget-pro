import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { DonutChart, BarChart, ProgressRing } from '../components/Charts';
import './Demo.css';

const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

// Données de démonstration
const DEMO_DATA = {
  revenus: [
    { type: 'Salaire', prevu: 3200, reel: 3250 },
    { type: 'Freelance', prevu: 500, reel: 750 },
    { type: 'Dividendes', prevu: 100, reel: 85 }
  ],
  depensesFixes: [
    { facture: 'Loyer', prevu: 950, reel: 950 },
    { facture: 'Électricité', prevu: 80, reel: 72 },
    { facture: 'Internet', prevu: 40, reel: 40 },
    { facture: 'Assurance', prevu: 120, reel: 120 },
    { facture: 'Téléphone', prevu: 25, reel: 25 },
    { facture: 'Netflix/Spotify', prevu: 25, reel: 25 }
  ],
  depensesVariables: [
    { achat: 'Alimentation', prevu: 400, reel: 385 },
    { achat: 'Transport', prevu: 150, reel: 142 },
    { achat: 'Restaurants', prevu: 100, reel: 165 },
    { achat: 'Shopping', prevu: 150, reel: 89 },
    { achat: 'Loisirs', prevu: 100, reel: 75 }
  ],
  epargne: [
    { type: 'Livret A', prevu: 300, reel: 300 },
    { type: 'PEA', prevu: 200, reel: 200 },
    { type: 'Crypto', prevu: 100, reel: 150 }
  ]
};

const Demo = () => {
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [data, setData] = useState(DEMO_DATA);
  const [showCharts, setShowCharts] = useState(true);
  const [showTip, setShowTip] = useState(true);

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
      {/* Demo Banner */}
      <div className="demo-banner">
        <div className="demo-banner-content">
          <div className="demo-badge">
            <i className="fas fa-flask"></i>
            MODE DÉMO
          </div>
          <p>Explorez librement ! Vos modifications ne seront pas sauvegardées.</p>
          <Link to="/register" className="demo-cta-btn">
            <i className="fas fa-rocket"></i>
            Créer mon compte gratuit
          </Link>
        </div>
      </div>

      {/* Tip Tooltip */}
      {showTip && (
        <div className="demo-tip">
          <div className="demo-tip-content">
            <i className="fas fa-lightbulb"></i>
            <div>
              <strong>Astuce :</strong> Cliquez sur les montants pour les modifier et voir les graphiques se mettre à jour en temps réel !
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
                <span className="demo-label">Démo</span>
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
                <span className="demo-user-name">Utilisateur Démo</span>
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
            <div className="stat-label">Revenus Total</div>
            <div className="stat-icon">
              <i className="fas fa-wallet"></i>
            </div>
          </div>
          <div className="stat-value">{totals.totalRevenus.toFixed(2)} €</div>
          <div className="stat-trend trend-up">
            <i className="fas fa-arrow-up"></i>
            <span>+2.3% vs prévu</span>
          </div>
        </div>

        <div className="stat-card depenses">
          <div className="stat-header">
            <div className="stat-label">Dépenses Total</div>
            <div className="stat-icon">
              <i className="fas fa-credit-card"></i>
            </div>
          </div>
          <div className="stat-value">{totals.totalDepenses.toFixed(2)} €</div>
          <div className="stat-trend trend-down">
            <i className="fas fa-arrow-down"></i>
            <span>-5.1% vs prévu</span>
          </div>
        </div>

        <div className="stat-card epargne">
          <div className="stat-header">
            <div className="stat-label">Épargne Total</div>
            <div className="stat-icon">
              <i className="fas fa-piggy-bank"></i>
            </div>
          </div>
          <div className="stat-value">{totals.totalEpargne.toFixed(2)} €</div>
          <div className="stat-trend trend-up">
            <i className="fas fa-arrow-up"></i>
            <span>+8.3% vs prévu</span>
          </div>
        </div>

        <div className={`stat-card reste ${totals.reste >= 0 ? 'positive' : 'negative'}`}>
          <div className="stat-header">
            <div className="stat-label">Reste à Dépenser</div>
            <div className="stat-icon">
              <i className="fas fa-coins"></i>
            </div>
          </div>
          <div className="stat-value">{totals.reste.toFixed(2)} €</div>
          <div className={`stat-trend ${totals.reste >= 0 ? 'trend-up' : 'trend-down'}`}>
            <i className={`fas fa-${totals.reste >= 0 ? 'check' : 'exclamation-triangle'}`}></i>
            <span>{totals.reste >= 0 ? 'Excédent' : 'Déficit'}</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      {showCharts && (
        <div className="charts-section">
          <div className="charts-grid">
            <div className="chart-card">
              <h3>Répartition des Dépenses</h3>
              <DonutChart data={chartData.donut} size={220} />
            </div>
            <div className="chart-card">
              <h3>Prévu vs Réel</h3>
              <BarChart data={chartData.bar} height={180} />
            </div>
            <div className="chart-card budget-gauge">
              <h3>Utilisation du Budget</h3>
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
            <button
              key={month}
              className={`tab ${currentMonth === index ? 'active' : ''}`}
              onClick={() => setCurrentMonth(index)}
            >
              {month}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="content">
        {/* Progress Bar */}
        <div className="budget-progress">
          <div className="progress-label">
            <span>Budget utilisé</span>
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
              Récapitulatif
            </h2>
          </div>
          <div className="recap-cards">
            {Object.entries(recap).map(([key, value]) => (
              <div className="recap-card" key={key}>
                <div className="recap-label">
                  {key === 'revenus' ? '💵 Revenus' :
                   key === 'depensesFixes' ? '🏠 Dépenses Fixes' :
                   key === 'depensesVariables' ? '🛒 Dépenses Variables' :
                   '🏦 Épargne'}
                </div>
                <div className="recap-values">
                  <div className="recap-amount prevu">
                    <div className="recap-amount-label">Prévu</div>
                    <div className="recap-amount-value">{value.prevu.toFixed(2)} €</div>
                  </div>
                  <div className="recap-amount reel">
                    <div className="recap-amount-label">Réel</div>
                    <div className="recap-amount-value">{value.reel.toFixed(2)} €</div>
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
              Revenus
            </h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Prévu</th>
                  <th>Réel</th>
                  <th>Écart</th>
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
              Dépenses Fixes
            </h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Facture</th>
                  <th>Prévu</th>
                  <th>Réel</th>
                  <th>Écart</th>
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
              Dépenses Variables
            </h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Achats</th>
                  <th>Prévu</th>
                  <th>Réel</th>
                  <th>Écart</th>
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
              Épargne
            </h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Prévu</th>
                  <th>Réel</th>
                  <th>Écart</th>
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
            <h2>Vous aimez ce que vous voyez ?</h2>
            <p>Créez votre compte gratuit et commencez à gérer votre budget dès maintenant !</p>
            <div className="demo-cta-buttons">
              <Link to="/register" className="btn-primary btn-large">
                <i className="fas fa-rocket"></i>
                Créer mon compte gratuit
              </Link>
              <Link to="/" className="btn-secondary btn-large">
                <i className="fas fa-home"></i>
                Retour à l'accueil
              </Link>
            </div>
            <div className="demo-cta-features">
              <span><i className="fas fa-check"></i> Gratuit à vie</span>
              <span><i className="fas fa-check"></i> Sans carte bancaire</span>
              <span><i className="fas fa-check"></i> Données sécurisées</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Demo;
