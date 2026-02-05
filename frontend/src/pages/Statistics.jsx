import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/Toast';
import { budgetService } from '../services/budgetService';
import { DonutChart, BarChart } from '../components/Charts';
import './Statistics.css';

const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

const Statistics = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    loadAllBudgets();
  }, []);

  const loadAllBudgets = async () => {
    try {
      setLoading(true);
      const response = await budgetService.getAllBudgets();
      setBudgets(response.data.budgets || []);
    } catch (err) {
      console.error('Erreur chargement:', err);
      toast.error('Impossible de charger les statistiques');
    } finally {
      setLoading(false);
    }
  };

  // Années disponibles
  const availableYears = useMemo(() => {
    const years = [...new Set(budgets.map(b => b.year))];
    return years.sort((a, b) => b - a);
  }, [budgets]);

  // Filtrer les budgets par année
  const yearBudgets = useMemo(() => {
    return budgets.filter(b => b.year === selectedYear);
  }, [budgets, selectedYear]);

  // Statistiques annuelles
  const annualStats = useMemo(() => {
    if (yearBudgets.length === 0) {
      return {
        totalRevenus: 0,
        totalDepenses: 0,
        totalEpargne: 0,
        moyenneRevenus: 0,
        moyenneDepenses: 0,
        tauxEpargne: 0,
        monthlyData: []
      };
    }

    let totalRevenus = 0;
    let totalDepensesFixes = 0;
    let totalDepensesVariables = 0;
    let totalEpargne = 0;

    const monthlyData = MONTHS.map((month, index) => {
      const budget = yearBudgets.find(b => b.month === month);
      if (!budget || !budget.data) {
        return { month: month.substring(0, 3), revenus: 0, depenses: 0, epargne: 0 };
      }

      const data = budget.data;
      const revenus = data.revenus?.reduce((sum, r) => sum + parseFloat(r.reel || 0), 0) || 0;
      const depFixes = data.depensesFixes?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0) || 0;
      const depVar = data.depensesVariables?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0) || 0;
      const epargne = data.epargne?.reduce((sum, e) => sum + parseFloat(e.reel || 0), 0) || 0;

      totalRevenus += revenus;
      totalDepensesFixes += depFixes;
      totalDepensesVariables += depVar;
      totalEpargne += epargne;

      return {
        month: month.substring(0, 3),
        revenus,
        depenses: depFixes + depVar,
        epargne
      };
    });

    const totalDepenses = totalDepensesFixes + totalDepensesVariables;
    const monthsWithData = yearBudgets.length;

    return {
      totalRevenus,
      totalDepenses,
      totalDepensesFixes,
      totalDepensesVariables,
      totalEpargne,
      moyenneRevenus: monthsWithData > 0 ? totalRevenus / monthsWithData : 0,
      moyenneDepenses: monthsWithData > 0 ? totalDepenses / monthsWithData : 0,
      tauxEpargne: totalRevenus > 0 ? (totalEpargne / totalRevenus) * 100 : 0,
      monthlyData
    };
  }, [yearBudgets]);

  // Données pour le donut chart
  const donutData = useMemo(() => {
    return [
      { label: 'Dép. Fixes', value: annualStats.totalDepensesFixes, color: '#ef4444' },
      { label: 'Dép. Variables', value: annualStats.totalDepensesVariables, color: '#f59e0b' },
      { label: 'Épargne', value: annualStats.totalEpargne, color: '#10b981' }
    ].filter(d => d.value > 0);
  }, [annualStats]);

  // Données pour le bar chart mensuel
  const barData = useMemo(() => {
    return annualStats.monthlyData.map(m => ({
      label: m.month,
      prevu: m.revenus,
      reel: m.depenses
    }));
  }, [annualStats]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader-spinner"></div>
        <p>Chargement des statistiques...</p>
      </div>
    );
  }

  return (
    <div className="statistics-container">
      {/* Header */}
      <div className="statistics-header">
        <div className="header-content">
          <div className="header-left">
            <button className="btn-back" onClick={() => navigate('/dashboard')}>
              <i className="fas fa-arrow-left"></i>
            </button>
            <div>
              <h1>
                <i className="fas fa-chart-bar"></i>
                Statistiques Annuelles
              </h1>
              <p>Analyse de vos finances pour {selectedYear}</p>
            </div>
          </div>
          <div className="header-right">
            <select 
              value={selectedYear} 
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="year-select"
            >
              {availableYears.length > 0 ? (
                availableYears.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))
              ) : (
                <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>
              )}
            </select>
            <button className="btn-icon" onClick={toggleTheme} title={isDark ? 'Mode clair' : 'Mode sombre'}>
              <i className={`fas fa-${isDark ? 'sun' : 'moon'}`}></i>
            </button>
            <button className="btn-icon" onClick={handleLogout} title="Déconnexion">
              <i className="fas fa-sign-out-alt"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Contenu */}
      <div className="statistics-content">
        {/* Cards résumé */}
        <div className="summary-cards">
          <div className="summary-card revenus">
            <div className="summary-icon">
              <i className="fas fa-wallet"></i>
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Revenus</span>
              <span className="summary-value">{annualStats.totalRevenus.toFixed(2)} €</span>
              <span className="summary-detail">Moy. {annualStats.moyenneRevenus.toFixed(2)} €/mois</span>
            </div>
          </div>

          <div className="summary-card depenses">
            <div className="summary-icon">
              <i className="fas fa-credit-card"></i>
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Dépenses</span>
              <span className="summary-value">{annualStats.totalDepenses.toFixed(2)} €</span>
              <span className="summary-detail">Moy. {annualStats.moyenneDepenses.toFixed(2)} €/mois</span>
            </div>
          </div>

          <div className="summary-card epargne">
            <div className="summary-icon">
              <i className="fas fa-piggy-bank"></i>
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Épargne</span>
              <span className="summary-value">{annualStats.totalEpargne.toFixed(2)} €</span>
              <span className="summary-detail">Taux: {annualStats.tauxEpargne.toFixed(1)}%</span>
            </div>
          </div>

          <div className="summary-card balance">
            <div className="summary-icon">
              <i className="fas fa-balance-scale"></i>
            </div>
            <div className="summary-info">
              <span className="summary-label">Balance</span>
              <span className={`summary-value ${annualStats.totalRevenus - annualStats.totalDepenses - annualStats.totalEpargne >= 0 ? 'positive' : 'negative'}`}>
                {(annualStats.totalRevenus - annualStats.totalDepenses - annualStats.totalEpargne).toFixed(2)} €
              </span>
              <span className="summary-detail">Revenus - Dépenses - Épargne</span>
            </div>
          </div>
        </div>

        {/* Graphiques */}
        <div className="charts-row">
          <div className="chart-section">
            <h3>Répartition des Dépenses</h3>
            {donutData.length > 0 ? (
              <DonutChart data={donutData} size={250} />
            ) : (
              <p className="no-data">Aucune donnée disponible</p>
            )}
          </div>

          <div className="chart-section wide">
            <h3>Évolution Mensuelle (Revenus vs Dépenses)</h3>
            <BarChart data={barData} height={250} />
          </div>
        </div>

        {/* Tableau mensuel */}
        <div className="monthly-table-section">
          <h3>Détail Mensuel</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Mois</th>
                  <th>Revenus</th>
                  <th>Dépenses</th>
                  <th>Épargne</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {annualStats.monthlyData.map((m, index) => {
                  const balance = m.revenus - m.depenses - m.epargne;
                  return (
                    <tr key={index}>
                      <td><strong>{MONTHS[index]}</strong></td>
                      <td className="revenus">{m.revenus.toFixed(2)} €</td>
                      <td className="depenses">{m.depenses.toFixed(2)} €</td>
                      <td className="epargne">{m.epargne.toFixed(2)} €</td>
                      <td className={balance >= 0 ? 'positive' : 'negative'}>
                        {balance.toFixed(2)} €
                      </td>
                    </tr>
                  );
                })}
                <tr className="total-row">
                  <td><strong>TOTAL</strong></td>
                  <td className="revenus"><strong>{annualStats.totalRevenus.toFixed(2)} €</strong></td>
                  <td className="depenses"><strong>{annualStats.totalDepenses.toFixed(2)} €</strong></td>
                  <td className="epargne"><strong>{annualStats.totalEpargne.toFixed(2)} €</strong></td>
                  <td className={(annualStats.totalRevenus - annualStats.totalDepenses - annualStats.totalEpargne) >= 0 ? 'positive' : 'negative'}>
                    <strong>{(annualStats.totalRevenus - annualStats.totalDepenses - annualStats.totalEpargne).toFixed(2)} €</strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
