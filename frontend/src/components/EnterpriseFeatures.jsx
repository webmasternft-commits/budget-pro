import { useState, useEffect, useMemo } from 'react';
import {
  PROFESSIONAL_STATUS,
  PROFESSIONAL_STATUS_LABELS,
  URSSAF_RATES,
  calculateURSSAF
} from '../config/subscriptionConfig';
import './EnterpriseFeatures.css';

// ============================================
// MULTI-PORTEFEUILLE (Séparation Perso/Pro)
// ============================================
export const MultiPortfolio = ({ budgetData, onSwitchPortfolio, activePortfolioId }) => {
  const [portfolios, setPortfolios] = useState(() => {
    const saved = localStorage.getItem('budgetpro_portfolios');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Données corrompues, utiliser les valeurs par défaut
      }
    }
    return [
      { id: 'personal', name: 'Personnel', icon: 'fa-home', color: '#6366f1' },
      { id: 'professional', name: 'Professionnel', icon: 'fa-briefcase', color: '#10b981' }
    ];
  });
  // Utiliser activePortfolioId de props si fourni, sinon localStorage
  const activePortfolio = activePortfolioId || localStorage.getItem('budgetpro_active_portfolio') || 'personal';
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPortfolio, setNewPortfolio] = useState({ name: '', icon: 'fa-folder' });

  useEffect(() => {
    localStorage.setItem('budgetpro_portfolios', JSON.stringify(portfolios));
  }, [portfolios]);

  const handleSwitchPortfolio = (portfolioId) => {
    localStorage.setItem('budgetpro_active_portfolio', portfolioId);
    if (onSwitchPortfolio) {
      onSwitchPortfolio(portfolioId);
    }
  };

  const handleAddPortfolio = () => {
    if (!newPortfolio.name.trim()) return;
    const id = `portfolio_${Date.now()}`;
    const newPortfolioData = { 
      id, 
      name: newPortfolio.name, 
      icon: newPortfolio.icon,
      color: '#8b5cf6'
    };
    setPortfolios([...portfolios, newPortfolioData]);
    setNewPortfolio({ name: '', icon: 'fa-folder' });
    setShowAddModal(false);
    // Optionnel : basculer automatiquement vers le nouveau portefeuille
    handleSwitchPortfolio(id);
  };

  const handleDeletePortfolio = (id) => {
    if (portfolios.length <= 1) return;
    if (activePortfolio === id) {
      const newActive = portfolios.find(p => p.id !== id)?.id || 'personal';
      handleSwitchPortfolio(newActive);
    }
    setPortfolios(portfolios.filter(p => p.id !== id));
  };

  const icons = ['fa-home', 'fa-briefcase', 'fa-store', 'fa-laptop', 'fa-car', 'fa-plane', 'fa-heart', 'fa-star'];

  return (
    <div className="enterprise-card multi-portfolio">
      <div className="enterprise-card-header">
        <h3><i className="fas fa-layer-group"></i> Portefeuilles</h3>
        <button className="btn-add-small" onClick={() => setShowAddModal(true)} title="Ajouter un portefeuille">
          <i className="fas fa-plus"></i>
        </button>
      </div>

      <p className="enterprise-card-desc">
        Séparez vos finances personnelles et professionnelles. Chaque portefeuille a ses propres budgets.
      </p>

      <div className="portfolio-tabs">
        {portfolios.map(portfolio => (
          <div key={portfolio.id} className="portfolio-tab-wrapper">
            <button
              className={`portfolio-tab ${activePortfolio === portfolio.id ? 'active' : ''}`}
              onClick={() => handleSwitchPortfolio(portfolio.id)}
              style={{ '--portfolio-color': portfolio.color }}
            >
              <i className={`fas ${portfolio.icon}`}></i>
              <span>{portfolio.name}</span>
            </button>
            {portfolios.length > 1 && (
              <button 
                className="btn-delete-portfolio"
                onClick={(e) => { e.stopPropagation(); handleDeletePortfolio(portfolio.id); }}
                title="Supprimer"
              >
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="portfolio-summary">
        <p className="portfolio-active-label">
          <i className="fas fa-check-circle"></i>
          Portefeuille actif : <strong>{portfolios.find(p => p.id === activePortfolio)?.name || 'Personnel'}</strong>
        </p>
        <p className="portfolio-hint">
          <i className="fas fa-info-circle"></i>
          Les données du budget changent selon le portefeuille sélectionné.
        </p>
      </div>

      {showAddModal && (
        <div className="mini-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="mini-modal" onClick={e => e.stopPropagation()}>
            <h4>Nouveau portefeuille</h4>
            <p className="modal-desc">Créez un portefeuille pour organiser vos budgets par activité.</p>
            <input
              type="text"
              placeholder="Ex: Entreprise, Location, Projet..."
              value={newPortfolio.name}
              onChange={e => setNewPortfolio({ ...newPortfolio, name: e.target.value })}
            />
            <div className="icon-selector">
              <label>Choisissez une icône :</label>
              <div className="icon-options">
                {icons.map(icon => (
                  <button
                    key={icon}
                    className={`icon-option ${newPortfolio.icon === icon ? 'selected' : ''}`}
                    onClick={() => setNewPortfolio({ ...newPortfolio, icon })}
                  >
                    <i className={`fas ${icon}`}></i>
                  </button>
                ))}
              </div>
            </div>
            <div className="mini-modal-actions">
              <button className="btn-cancel" onClick={() => setShowAddModal(false)}>Annuler</button>
              <button className="btn-confirm" onClick={handleAddPortfolio}>Créer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// SUIVI DU CHIFFRE D'AFFAIRES
// ============================================

// Helper pour formater les montants
const formatAmount = (value) => {
  const num = Number(value) || 0;
  if (!isFinite(num) || isNaN(num)) return '0';
  return num.toLocaleString('fr-FR', { maximumFractionDigits: 0 });
};

export const RevenueTracker = ({ budgetData, allBudgets = [] }) => {
  const [yearlyGoal, setYearlyGoal] = useState(() => {
    const saved = localStorage.getItem('budgetpro_revenue_goal');
    const parsed = parseFloat(saved);
    // Validation : doit être un nombre valide entre 0 et 10 millions
    if (isNaN(parsed) || parsed < 0 || parsed > 10000000) {
      return 50000;
    }
    return parsed;
  });
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalInput, setGoalInput] = useState(yearlyGoal.toString());

  // Calculer le CA à partir des budgets (revenus professionnels)
  const revenueData = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 
                    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    
    let totalYTD = 0;
    const monthlyData = [];

    months.forEach((month) => {
      const budget = allBudgets.find(b => b.month === month && b.year === currentYear);
      let monthRevenue = 0;
      
      if (budget?.data?.revenus) {
        monthRevenue = budget.data.revenus.reduce((sum, r) => {
          const val = parseFloat(r.reel) || 0;
          return sum + (isFinite(val) ? val : 0);
        }, 0);
      }
      
      totalYTD += monthRevenue;
      monthlyData.push({ month: month.substring(0, 3), revenue: monthRevenue });
    });

    const currentMonth = new Date().getMonth();
    const avgMonthly = currentMonth > 0 ? totalYTD / (currentMonth + 1) : totalYTD;
    const projected = avgMonthly * 12;
    const safeGoal = yearlyGoal > 0 ? yearlyGoal : 1;
    const progress = Math.min((totalYTD / safeGoal) * 100, 999); // Max 999%

    return { 
      totalYTD: isFinite(totalYTD) ? totalYTD : 0, 
      monthlyData, 
      avgMonthly: isFinite(avgMonthly) ? avgMonthly : 0, 
      projected: isFinite(projected) ? projected : 0, 
      progress: isFinite(progress) ? progress : 0 
    };
  }, [allBudgets, yearlyGoal]);

  const handleSaveGoal = () => {
    const newGoal = parseFloat(goalInput) || 50000;
    const safeGoal = Math.max(1000, Math.min(newGoal, 10000000)); // Entre 1000 et 10M
    setYearlyGoal(safeGoal);
    localStorage.setItem('budgetpro_revenue_goal', safeGoal.toString());
    setShowGoalModal(false);
  };

  const openGoalModal = () => {
    setGoalInput(yearlyGoal.toString());
    setShowGoalModal(true);
  };

  return (
    <div className="enterprise-card revenue-tracker">
      <div className="enterprise-card-header">
        <h3><i className="fas fa-chart-line"></i> Chiffre d'Affaires</h3>
        <button className="btn-settings" onClick={openGoalModal} title="Modifier l'objectif">
          <i className="fas fa-cog"></i>
        </button>
      </div>

      <p className="enterprise-card-desc">
        Suivez votre CA annuel et visualisez votre progression vers vos objectifs.
      </p>

      <div className="revenue-stats">
        <div className="revenue-main">
          <span className="revenue-label">CA Année en cours</span>
          <span className="revenue-value">{formatAmount(revenueData.totalYTD)} €</span>
        </div>
        
        <div className="revenue-progress-container">
          <div className="revenue-progress-bar">
            <div 
              className="revenue-progress-fill" 
              style={{ width: `${Math.min(revenueData.progress, 100)}%` }}
            ></div>
          </div>
          <div className="revenue-progress-labels">
            <span>{revenueData.progress.toFixed(0)}% de l'objectif</span>
            <span>{formatAmount(yearlyGoal)} €</span>
          </div>
        </div>

        <div className="revenue-secondary">
          <div className="revenue-stat">
            <i className="fas fa-calculator"></i>
            <div>
              <span className="stat-label">Moyenne mensuelle</span>
              <span className="stat-value">{formatAmount(revenueData.avgMonthly)} €</span>
            </div>
          </div>
          <div className="revenue-stat">
            <i className="fas fa-forward"></i>
            <div>
              <span className="stat-label">Projection annuelle</span>
              <span className="stat-value">{formatAmount(revenueData.projected)} €</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mini chart */}
      <div className="revenue-mini-chart">
        {revenueData.monthlyData.slice(0, new Date().getMonth() + 1).map((d, i) => {
          const maxRevenue = Math.max(...revenueData.monthlyData.map(m => m.revenue), 1);
          const heightPercent = Math.max((d.revenue / maxRevenue) * 100, 5);
          return (
            <div key={i} className="chart-bar-container">
              <div 
                className="chart-bar" 
                style={{ height: `${heightPercent}%` }}
                title={`${d.month}: ${formatAmount(d.revenue)} €`}
              ></div>
              <span className="chart-label">{d.month}</span>
            </div>
          );
        })}
      </div>

      {showGoalModal && (
        <div className="mini-modal-overlay" onClick={() => setShowGoalModal(false)}>
          <div className="mini-modal" onClick={e => e.stopPropagation()}>
            <h4>Objectif CA annuel</h4>
            <p className="modal-desc">Définissez votre objectif de chiffre d'affaires pour l'année.</p>
            <input
              type="number"
              value={goalInput}
              onChange={e => setGoalInput(e.target.value)}
              placeholder="Ex: 50000"
              min="1000"
              max="10000000"
            />
            <p className="input-hint">Entre 1 000 € et 10 000 000 €</p>
            <div className="mini-modal-actions">
              <button className="btn-cancel" onClick={() => setShowGoalModal(false)}>Annuler</button>
              <button className="btn-confirm" onClick={handleSaveGoal}>Enregistrer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// GESTION DES FACTURES
// ============================================
export const InvoiceTracker = () => {
  const [invoices, setInvoices] = useState(() => {
    const saved = localStorage.getItem('budgetpro_invoices');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Données corrompues, utiliser un tableau vide
      }
    }
    return [];
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [newInvoice, setNewInvoice] = useState({
    client: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: '',
    status: 'pending'
  });

  useEffect(() => {
    localStorage.setItem('budgetpro_invoices', JSON.stringify(invoices));
  }, [invoices]);

  const stats = useMemo(() => {
    const pending = invoices.filter(i => i.status === 'pending');
    const paid = invoices.filter(i => i.status === 'paid');
    const overdue = invoices.filter(i => i.status === 'pending' && new Date(i.dueDate) < new Date());
    
    return {
      pendingAmount: pending.reduce((sum, i) => sum + parseFloat(i.amount), 0),
      pendingCount: pending.length,
      paidAmount: paid.reduce((sum, i) => sum + parseFloat(i.amount), 0),
      overdueAmount: overdue.reduce((sum, i) => sum + parseFloat(i.amount), 0),
      overdueCount: overdue.length
    };
  }, [invoices]);

  const handleAddInvoice = () => {
    if (!newInvoice.client || !newInvoice.amount) return;
    // Définir une échéance par défaut à 30 jours si non spécifiée
    const dueDate = newInvoice.dueDate || (() => {
      const d = new Date(newInvoice.date);
      d.setDate(d.getDate() + 30);
      return d.toISOString().split('T')[0];
    })();
    
    setInvoices([...invoices, { ...newInvoice, dueDate, id: Date.now() }]);
    setNewInvoice({
      client: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      dueDate: '',
      status: 'pending'
    });
    setShowAddModal(false);
  };

  const toggleStatus = (id) => {
    setInvoices(invoices.map(inv => 
      inv.id === id 
        ? { ...inv, status: inv.status === 'pending' ? 'paid' : 'pending' }
        : inv
    ));
  };

  const deleteInvoice = (id) => {
    if (window.confirm('Supprimer cette facture ?')) {
      setInvoices(invoices.filter(inv => inv.id !== id));
    }
  };

  return (
    <div className="enterprise-card invoice-tracker">
      <div className="enterprise-card-header">
        <h3><i className="fas fa-file-invoice-dollar"></i> Factures</h3>
        <button className="btn-add-small" onClick={() => setShowAddModal(true)} title="Ajouter une facture">
          <i className="fas fa-plus"></i>
        </button>
      </div>

      <p className="enterprise-card-desc">
        Suivez vos factures clients : en attente, payées, en retard.
      </p>

      <div className="invoice-stats">
        <div className="invoice-stat pending">
          <i className="fas fa-clock"></i>
          <div>
            <span className="stat-value">{stats.pendingAmount.toLocaleString('fr-FR')} €</span>
            <span className="stat-label">{stats.pendingCount} en attente</span>
          </div>
        </div>
        {stats.overdueCount > 0 && (
          <div className="invoice-stat overdue">
            <i className="fas fa-exclamation-triangle"></i>
            <div>
              <span className="stat-value">{stats.overdueAmount.toLocaleString('fr-FR')} €</span>
              <span className="stat-label">{stats.overdueCount} en retard</span>
            </div>
          </div>
        )}
      </div>

      <div className="invoice-list">
        {invoices.slice(-5).reverse().map(invoice => (
          <div key={invoice.id} className={`invoice-item ${invoice.status}`}>
            <div className="invoice-info">
              <span className="invoice-client">{invoice.client}</span>
              <span className="invoice-date">{new Date(invoice.date).toLocaleDateString('fr-FR')}</span>
            </div>
            <div className="invoice-amount">{parseFloat(invoice.amount).toLocaleString('fr-FR')} €</div>
            <div className="invoice-actions">
              <button 
                className={`btn-status ${invoice.status}`}
                onClick={() => toggleStatus(invoice.id)}
                title={invoice.status === 'pending' ? 'Marquer payée' : 'Marquer en attente'}
              >
                <i className={`fas ${invoice.status === 'paid' ? 'fa-check-circle' : 'fa-circle'}`}></i>
              </button>
              <button className="btn-delete" onClick={() => deleteInvoice(invoice.id)}>
                <i className="fas fa-trash"></i>
              </button>
            </div>
          </div>
        ))}
        {invoices.length === 0 && (
          <p className="empty-state">Aucune facture enregistrée</p>
        )}
      </div>

      {showAddModal && (
        <div className="mini-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="mini-modal" onClick={e => e.stopPropagation()}>
            <h4>Nouvelle facture</h4>
            <input
              type="text"
              placeholder="Client"
              value={newInvoice.client}
              onChange={e => setNewInvoice({ ...newInvoice, client: e.target.value })}
            />
            <input
              type="number"
              placeholder="Montant (€)"
              value={newInvoice.amount}
              onChange={e => setNewInvoice({ ...newInvoice, amount: e.target.value })}
            />
            <div className="date-inputs">
              <div>
                <label>Date facture</label>
                <input
                  type="date"
                  value={newInvoice.date}
                  onChange={e => setNewInvoice({ ...newInvoice, date: e.target.value })}
                />
              </div>
              <div>
                <label>Échéance</label>
                <input
                  type="date"
                  value={newInvoice.dueDate}
                  onChange={e => setNewInvoice({ ...newInvoice, dueDate: e.target.value })}
                />
              </div>
            </div>
            <div className="mini-modal-actions">
              <button className="btn-cancel" onClick={() => setShowAddModal(false)}>Annuler</button>
              <button className="btn-confirm" onClick={handleAddInvoice}>Ajouter</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// CALCULATEUR DE CHARGES URSSAF
// ============================================
export const TaxCalculator = () => {
  const [status, setStatus] = useState(() => {
    // Ne proposer que les statuts pour lesquels un barème existe : les autres
    // afficheraient "0 € de charges", une estimation financière fausse.
    const saved = localStorage.getItem('budgetpro_pro_status');
    return saved && URSSAF_RATES[saved] ? saved : PROFESSIONAL_STATUS.MICRO_BNC;
  });
  const [activityType, setActivityType] = useState('services');
  const [revenue, setRevenue] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    localStorage.setItem('budgetpro_pro_status', status);
  }, [status]);

  // Calcul automatique à chaque changement
  useEffect(() => {
    if (revenue) {
      const rev = parseFloat(revenue) || 0;
      const charges = calculateURSSAF(status, rev, activityType);
      const net = rev - charges;
      const rate = rev > 0 ? (charges / rev) * 100 : 0;
      setResult({ charges, net, rate, revenue: rev });
    } else {
      setResult(null);
    }
  }, [revenue, status, activityType]);

  return (
    <div className="enterprise-card tax-calculator">
      <div className="enterprise-card-header">
        <h3><i className="fas fa-calculator"></i> Simulateur Charges</h3>
      </div>

      <p className="enterprise-card-desc">
        Estimez vos charges URSSAF selon votre statut et calculez votre revenu net.
      </p>

      <div className="tax-form">
        <div className="form-group">
          <label>Statut juridique</label>
          <select value={status} onChange={e => setStatus(e.target.value)}>
            {Object.entries(PROFESSIONAL_STATUS_LABELS)
              .filter(([key]) => Boolean(URSSAF_RATES[key]))
              .map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
          </select>
        </div>

        {(status === PROFESSIONAL_STATUS.MICRO_BIC) && (
          <div className="form-group">
            <label>Type d'activité</label>
            <select value={activityType} onChange={e => setActivityType(e.target.value)}>
              <option value="vente">Vente de marchandises</option>
              <option value="services">Prestations de services</option>
            </select>
          </div>
        )}

        <div className="form-group">
          <label>Chiffre d'affaires annuel (€)</label>
          <input
            type="number"
            value={revenue}
            onChange={e => setRevenue(e.target.value)}
            placeholder="Ex: 35000"
          />
        </div>
      </div>

      {result && (
        <div className="tax-result">
          <div className="result-item charges">
            <span className="result-label">Charges URSSAF estimées</span>
            <span className="result-value">{result.charges.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €</span>
            <span className="result-rate">({result.rate.toFixed(1)}%)</span>
          </div>
          <div className="result-item net">
            <span className="result-label">Revenu net estimé</span>
            <span className="result-value">{result.net.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €</span>
          </div>
          <p className="disclaimer">
            <i className="fas fa-info-circle"></i>
            Estimation indicative. Consultez votre comptable pour un calcul précis.
          </p>
        </div>
      )}
    </div>
  );
};

// ============================================
// RAPPELS DÉCLARATIONS FISCALES
// ============================================
export const TaxReminders = () => {
  // Générer les dates d'échéance dynamiquement basées sur l'année en cours
  const generateReminders = () => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    
    // TVA : le 15 du mois suivant (pour régime simplifié)
    const nextTvaMonth = currentMonth + 1;
    const tvaYear = nextTvaMonth > 11 ? currentYear + 1 : currentYear;
    const tvaMonth = nextTvaMonth > 11 ? 0 : nextTvaMonth;
    const tvaDate = new Date(tvaYear, tvaMonth, 15);
    
    // URSSAF : fin de chaque trimestre (31 jan, 30 avr, 31 jul, 31 oct)
    const urssafDates = [
      new Date(currentYear, 0, 31),  // T4 de l'année précédente
      new Date(currentYear, 3, 30),  // T1
      new Date(currentYear, 6, 31),  // T2
      new Date(currentYear, 9, 31),  // T3
    ];
    // Trouver la prochaine échéance URSSAF
    let urssafDate = urssafDates.find(d => d > now);
    if (!urssafDate) urssafDate = new Date(currentYear + 1, 0, 31);
    
    // Déclaration IR : fin mai
    let irDate = new Date(currentYear, 4, 31); // 31 mai
    if (irDate < now) irDate = new Date(currentYear + 1, 4, 31);
    
    // CFE : 15 décembre
    let cfeDate = new Date(currentYear, 11, 15); // 15 décembre
    if (cfeDate < now) cfeDate = new Date(currentYear + 1, 11, 15);
    
    return [
      { id: 1, title: 'Déclaration TVA', dueDate: tvaDate.toISOString().split('T')[0], type: 'tva', desc: 'Mensuelle ou trimestrielle' },
      { id: 2, title: 'Cotisations URSSAF', dueDate: urssafDate.toISOString().split('T')[0], type: 'urssaf', desc: 'Trimestrielle' },
      { id: 3, title: 'Déclaration Impôts', dueDate: irDate.toISOString().split('T')[0], type: 'ir', desc: 'Annuelle' },
      { id: 4, title: 'CFE', dueDate: cfeDate.toISOString().split('T')[0], type: 'cfe', desc: 'Contribution foncière' },
    ];
  };

  const [reminders] = useState(generateReminders);

  const getStatusColor = (dueDate) => {
    const days = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24));
    if (days < 0) return 'overdue';
    if (days <= 7) return 'urgent';
    if (days <= 30) return 'soon';
    return 'ok';
  };

  const getDaysRemaining = (dueDate) => {
    const days = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24));
    if (days < 0) return `${Math.abs(days)}j de retard`;
    if (days === 0) return "Aujourd'hui !";
    if (days === 1) return 'Demain';
    if (days <= 7) return `${days} jours`;
    return `${days}j`;
  };

  const getStatusLabel = (status) => {
    switch(status) {
      case 'overdue': return 'En retard';
      case 'urgent': return 'Urgent';
      case 'soon': return 'Bientôt';
      default: return 'OK';
    }
  };

  // Trier par urgence
  const sortedReminders = [...reminders].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  return (
    <div className="enterprise-card tax-reminders">
      <div className="enterprise-card-header">
        <h3><i className="fas fa-bell"></i> Échéances Fiscales</h3>
      </div>

      <p className="enterprise-card-desc">
        Ne manquez plus vos déclarations. Les dates sont calculées automatiquement.
      </p>

      <div className="reminders-list">
        {sortedReminders.map(reminder => {
          const status = getStatusColor(reminder.dueDate);
          return (
            <div key={reminder.id} className={`reminder-item ${status}`}>
              <div className="reminder-icon">
                {reminder.type === 'tva' && <i className="fas fa-percentage"></i>}
                {reminder.type === 'urssaf' && <i className="fas fa-shield-alt"></i>}
                {reminder.type === 'ir' && <i className="fas fa-file-alt"></i>}
                {reminder.type === 'cfe' && <i className="fas fa-building"></i>}
              </div>
              <div className="reminder-info">
                <span className="reminder-title">{reminder.title}</span>
                <span className="reminder-desc">{reminder.desc}</span>
                <span className="reminder-date">
                  <i className="fas fa-calendar"></i> {new Date(reminder.dueDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <div className="reminder-status">
                <span className={`status-badge ${status}`}>{getStatusLabel(status)}</span>
                <span className="reminder-countdown">{getDaysRemaining(reminder.dueDate)}</span>
              </div>
            </div>
          );
        })}
      </div>

      <p className="reminder-note">
        <i className="fas fa-info-circle"></i>
        Les dates peuvent varier selon votre régime fiscal. Consultez votre comptable.
      </p>
    </div>
  );
};

// ============================================
// NOTES DE FRAIS
// ============================================
export const ExpenseReports = () => {
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('budgetpro_pro_expenses');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Données corrompues, utiliser un tableau vide
      }
    }
    return [];
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [newExpense, setNewExpense] = useState({
    description: '',
    amount: '',
    category: 'transport',
    date: new Date().toISOString().split('T')[0],
    deductible: true
  });

  const categories = [
    { id: 'transport', label: 'Transport', icon: 'fa-car' },
    { id: 'repas', label: 'Repas d\'affaires', icon: 'fa-utensils' },
    { id: 'materiel', label: 'Matériel', icon: 'fa-laptop' },
    { id: 'telecommunication', label: 'Télécom', icon: 'fa-phone' },
    { id: 'formation', label: 'Formation', icon: 'fa-graduation-cap' },
    { id: 'autres', label: 'Autres', icon: 'fa-folder' },
  ];

  useEffect(() => {
    localStorage.setItem('budgetpro_pro_expenses', JSON.stringify(expenses));
  }, [expenses]);

  const totals = useMemo(() => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthlyExpenses = expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
    
    const monthlyTotal = monthlyExpenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
    const deductibleTotal = monthlyExpenses.filter(e => e.deductible).reduce((sum, e) => sum + parseFloat(e.amount), 0);
    
    return { monthlyTotal, deductibleTotal };
  }, [expenses]);

  const handleAddExpense = () => {
    if (!newExpense.description || !newExpense.amount) return;
    setExpenses([...expenses, { ...newExpense, id: Date.now() }]);
    setNewExpense({
      description: '',
      amount: '',
      category: 'transport',
      date: new Date().toISOString().split('T')[0],
      deductible: true
    });
    setShowAddModal(false);
  };

  return (
    <div className="enterprise-card expense-reports">
      <div className="enterprise-card-header">
        <h3><i className="fas fa-receipt"></i> Notes de Frais</h3>
        <button className="btn-add-small" onClick={() => setShowAddModal(true)} title="Ajouter une note de frais">
          <i className="fas fa-plus"></i>
        </button>
      </div>

      <p className="enterprise-card-desc">
        Enregistrez vos frais professionnels et identifiez ceux déductibles.
      </p>

      <div className="expense-stats">
        <div className="expense-stat">
          <span className="stat-label">Ce mois</span>
          <span className="stat-value">{totals.monthlyTotal.toLocaleString('fr-FR')} €</span>
        </div>
        <div className="expense-stat deductible">
          <span className="stat-label">Déductible</span>
          <span className="stat-value">{totals.deductibleTotal.toLocaleString('fr-FR')} €</span>
        </div>
      </div>

      <div className="expense-list">
        {expenses.slice(-5).reverse().map(expense => {
          const cat = categories.find(c => c.id === expense.category);
          return (
            <div key={expense.id} className="expense-item">
              <div className="expense-icon">
                <i className={`fas ${cat?.icon || 'fa-folder'}`}></i>
              </div>
              <div className="expense-info">
                <span className="expense-desc">{expense.description}</span>
                <span className="expense-meta">
                  {new Date(expense.date).toLocaleDateString('fr-FR')}
                  {expense.deductible && <span className="badge-deductible">Déductible</span>}
                </span>
              </div>
              <span className="expense-amount">{parseFloat(expense.amount).toLocaleString('fr-FR')} €</span>
            </div>
          );
        })}
        {expenses.length === 0 && (
          <p className="empty-state">Aucune note de frais</p>
        )}
      </div>

      {showAddModal && (
        <div className="mini-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="mini-modal" onClick={e => e.stopPropagation()}>
            <h4>Nouvelle note de frais</h4>
            <input
              type="text"
              placeholder="Description"
              value={newExpense.description}
              onChange={e => setNewExpense({ ...newExpense, description: e.target.value })}
            />
            <input
              type="number"
              placeholder="Montant (€)"
              value={newExpense.amount}
              onChange={e => setNewExpense({ ...newExpense, amount: e.target.value })}
            />
            <select
              value={newExpense.category}
              onChange={e => setNewExpense({ ...newExpense, category: e.target.value })}
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.label}</option>
              ))}
            </select>
            <input
              type="date"
              value={newExpense.date}
              onChange={e => setNewExpense({ ...newExpense, date: e.target.value })}
            />
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={newExpense.deductible}
                onChange={e => setNewExpense({ ...newExpense, deductible: e.target.checked })}
              />
              Déductible fiscalement
            </label>
            <div className="mini-modal-actions">
              <button className="btn-cancel" onClick={() => setShowAddModal(false)}>Annuler</button>
              <button className="btn-confirm" onClick={handleAddExpense}>Ajouter</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// RAPPORTS FINANCIERS
// ============================================
export const FinancialReports = ({ budgetData, allBudgets = [] }) => {
  const [reportType, setReportType] = useState('monthly');
  const [isGenerating, setIsGenerating] = useState(false);

  // Calculer les données du rapport
  const reportData = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 
                    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

    let budgetsToAnalyze = [];
    let periodLabel = '';

    if (reportType === 'monthly' && budgetData) {
      budgetsToAnalyze = [{ data: budgetData, month: months[currentMonth], year: currentYear }];
      periodLabel = `${months[currentMonth]} ${currentYear}`;
    } else if (reportType === 'quarterly') {
      const quarter = Math.floor(currentMonth / 3);
      const startMonth = quarter * 3;
      periodLabel = `T${quarter + 1} ${currentYear}`;
      for (let i = startMonth; i < startMonth + 3; i++) {
        const budget = allBudgets.find(b => b.month === months[i] && b.year === currentYear);
        if (budget) budgetsToAnalyze.push(budget);
      }
    } else if (reportType === 'yearly') {
      periodLabel = `Année ${currentYear}`;
      budgetsToAnalyze = allBudgets.filter(b => b.year === currentYear);
    }

    // Calculer les totaux
    let totalRevenus = 0;
    let totalDepensesFixes = 0;
    let totalDepensesVariables = 0;

    budgetsToAnalyze.forEach(budget => {
      const data = budget?.data || budget;
      if (data?.revenus) {
        totalRevenus += data.revenus.reduce((sum, r) => sum + (parseFloat(r.reel) || 0), 0);
      }
      if (data?.depensesFixes) {
        totalDepensesFixes += data.depensesFixes.reduce((sum, d) => sum + (parseFloat(d.reel) || 0), 0);
      }
      if (data?.depensesVariables) {
        totalDepensesVariables += data.depensesVariables.reduce((sum, d) => sum + (parseFloat(d.reel) || 0), 0);
      }
    });

    const totalDepenses = totalDepensesFixes + totalDepensesVariables;
    const solde = totalRevenus - totalDepenses;

    return {
      periodLabel,
      totalRevenus,
      totalDepensesFixes,
      totalDepensesVariables,
      totalDepenses,
      solde,
      budgetsCount: budgetsToAnalyze.length
    };
  }, [reportType, budgetData, allBudgets]);

  const generateReport = async () => {
    setIsGenerating(true);
    
    try {
      // Importer dynamiquement jspdf
      const { jsPDF } = await import('jspdf');
      
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      
      // En-tête
      doc.setFillColor(99, 102, 241);
      doc.rect(0, 0, pageWidth, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('BudgetPro', 20, 25);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Rapport Financier - ${reportData.periodLabel}`, 20, 35);

      // Date de génération
      doc.setTextColor(100, 100, 100);
      doc.setFontSize(10);
      doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, pageWidth - 60, 50);

      // Résumé
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Résumé Financier', 20, 65);

      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      
      // Revenus
      doc.setTextColor(16, 185, 129);
      doc.text(`Revenus totaux: ${reportData.totalRevenus.toLocaleString('fr-FR')} €`, 20, 80);
      
      // Dépenses
      doc.setTextColor(239, 68, 68);
      doc.text(`Dépenses totales: ${reportData.totalDepenses.toLocaleString('fr-FR')} €`, 20, 92);
      doc.setTextColor(100, 100, 100);
      doc.text(`  - Fixes: ${reportData.totalDepensesFixes.toLocaleString('fr-FR')} €`, 25, 104);
      doc.text(`  - Variables: ${reportData.totalDepensesVariables.toLocaleString('fr-FR')} €`, 25, 116);
      
      // Solde
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(reportData.solde >= 0 ? 16 : 239, reportData.solde >= 0 ? 185 : 68, reportData.solde >= 0 ? 129 : 68);
      doc.text(`Solde: ${reportData.solde >= 0 ? '+' : ''}${reportData.solde.toLocaleString('fr-FR')} €`, 20, 135);

      // Barre de séparation
      doc.setDrawColor(200, 200, 200);
      doc.line(20, 145, pageWidth - 20, 145);

      // Statistiques
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Statistiques', 20, 160);

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(80, 80, 80);
      
      const savingsRate = reportData.totalRevenus > 0 
        ? ((reportData.solde / reportData.totalRevenus) * 100).toFixed(1) 
        : 0;
      const fixedRatio = reportData.totalDepenses > 0 
        ? ((reportData.totalDepensesFixes / reportData.totalDepenses) * 100).toFixed(1) 
        : 0;

      doc.text(`Taux d'épargne: ${savingsRate}%`, 20, 175);
      doc.text(`Ratio dépenses fixes: ${fixedRatio}%`, 20, 187);
      doc.text(`Période analysée: ${reportData.budgetsCount} mois`, 20, 199);

      // Footer
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.text('Document généré par BudgetPro - budgetpro.fr', pageWidth / 2, 280, { align: 'center' });

      // Sauvegarder
      const filename = `rapport-${reportType}-${reportData.periodLabel.replace(/\s/g, '-').toLowerCase()}.pdf`;
      doc.save(filename);
      
    } catch (error) {
      console.error('Erreur génération PDF:', error);
      alert('Erreur lors de la génération du rapport.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="enterprise-card financial-reports">
      <div className="enterprise-card-header">
        <h3><i className="fas fa-file-pdf"></i> Rapports Financiers</h3>
      </div>

      <p className="enterprise-card-desc">
        Générez des bilans PDF professionnels pour votre comptabilité.
      </p>

      <div className="report-options">
        <button 
          className={`report-option ${reportType === 'monthly' ? 'active' : ''}`}
          onClick={() => setReportType('monthly')}
        >
          <i className="fas fa-calendar-day"></i>
          Mensuel
        </button>
        <button 
          className={`report-option ${reportType === 'quarterly' ? 'active' : ''}`}
          onClick={() => setReportType('quarterly')}
        >
          <i className="fas fa-calendar-week"></i>
          Trimestriel
        </button>
        <button 
          className={`report-option ${reportType === 'yearly' ? 'active' : ''}`}
          onClick={() => setReportType('yearly')}
        >
          <i className="fas fa-calendar-alt"></i>
          Annuel
        </button>
      </div>

      <div className="report-preview">
        <div className="report-preview-header">
          <span className="report-period">{reportData.periodLabel}</span>
        </div>
        <div className="report-preview-stats">
          <div className="preview-stat">
            <span className="stat-label">Revenus</span>
            <span className="stat-value positive">{reportData.totalRevenus.toLocaleString('fr-FR')} €</span>
          </div>
          <div className="preview-stat">
            <span className="stat-label">Dépenses</span>
            <span className="stat-value negative">{reportData.totalDepenses.toLocaleString('fr-FR')} €</span>
          </div>
          <div className="preview-stat highlight">
            <span className="stat-label">Solde</span>
            <span className={`stat-value ${reportData.solde >= 0 ? 'positive' : 'negative'}`}>
              {reportData.solde >= 0 ? '+' : ''}{reportData.solde.toLocaleString('fr-FR')} €
            </span>
          </div>
        </div>
      </div>

      <button 
        className="btn-generate-report" 
        onClick={generateReport}
        disabled={isGenerating}
      >
        {isGenerating ? (
          <>
            <i className="fas fa-spinner fa-spin"></i>
            Génération...
          </>
        ) : (
          <>
            <i className="fas fa-download"></i>
            Télécharger le rapport PDF
          </>
        )}
      </button>
    </div>
  );
};

// ============================================
// PARTAGE COMPTABLE
// ============================================
export const AccountantShare = () => {
  const [sharedAccess, setSharedAccess] = useState(() => {
    const saved = localStorage.getItem('budgetpro_shared_access');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Données corrompues, utiliser un tableau vide
      }
    }
    return [];
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAccess, setNewAccess] = useState({ email: '', name: '', role: 'readonly' });

  useEffect(() => {
    localStorage.setItem('budgetpro_shared_access', JSON.stringify(sharedAccess));
  }, [sharedAccess]);

  const handleAddAccess = () => {
    if (!newAccess.email) return;
    setSharedAccess([...sharedAccess, { ...newAccess, id: Date.now(), status: 'pending' }]);
    setNewAccess({ email: '', name: '', role: 'readonly' });
    setShowAddModal(false);
  };

  const removeAccess = (id) => {
    setSharedAccess(sharedAccess.filter(a => a.id !== id));
  };

  return (
    <div className="enterprise-card accountant-share">
      <div className="enterprise-card-header">
        <h3><i className="fas fa-users"></i> Partage Comptable</h3>
        {sharedAccess.length < 2 && (
          <button className="btn-add-small" onClick={() => setShowAddModal(true)} title="Inviter un comptable">
            <i className="fas fa-plus"></i>
          </button>
        )}
      </div>

      <p className="enterprise-card-desc">
        Donnez un accès en lecture à votre comptable pour faciliter la collaboration.
      </p>

      <div className="share-limit-info">
        <i className="fas fa-user-friends"></i>
        <span>{sharedAccess.length}/2 accès utilisés</span>
      </div>

      <div className="shared-list">
        {sharedAccess.map(access => (
          <div key={access.id} className="shared-item">
            <div className="shared-avatar">
              <i className="fas fa-user-tie"></i>
            </div>
            <div className="shared-info">
              <span className="shared-name">{access.name || access.email}</span>
              <span className="shared-email">{access.email}</span>
            </div>
            <span className={`shared-status ${access.status}`}>
              {access.status === 'pending' ? 'En attente' : 'Actif'}
            </span>
            <button className="btn-remove" onClick={() => removeAccess(access.id)}>
              <i className="fas fa-times"></i>
            </button>
          </div>
        ))}
        {sharedAccess.length === 0 && (
          <p className="empty-state">Aucun accès partagé</p>
        )}
      </div>

      {showAddModal && (
        <div className="mini-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="mini-modal" onClick={e => e.stopPropagation()}>
            <h4>Inviter un comptable</h4>
            <input
              type="text"
              placeholder="Nom (optionnel)"
              value={newAccess.name}
              onChange={e => setNewAccess({ ...newAccess, name: e.target.value })}
            />
            <input
              type="email"
              placeholder="Email"
              value={newAccess.email}
              onChange={e => setNewAccess({ ...newAccess, email: e.target.value })}
            />
            <select
              value={newAccess.role}
              onChange={e => setNewAccess({ ...newAccess, role: e.target.value })}
            >
              <option value="readonly">Lecture seule</option>
              <option value="export">Lecture + Export</option>
            </select>
            <div className="mini-modal-actions">
              <button className="btn-cancel" onClick={() => setShowAddModal(false)}>Annuler</button>
              <button className="btn-confirm" onClick={handleAddAccess}>Inviter</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default {
  MultiPortfolio,
  RevenueTracker,
  InvoiceTracker,
  TaxCalculator,
  TaxReminders,
  ExpenseReports,
  FinancialReports,
  AccountantShare,
};
