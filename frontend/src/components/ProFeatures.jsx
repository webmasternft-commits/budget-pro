import { useState, useEffect, useMemo, useRef } from 'react';
import { useSubscription } from '../context/SubscriptionContext';
import TigerMascot from './TigerMascot';
import './ProFeatures.css';

// ============================================
// OBJECTIFS D'ÉPARGNE
// ============================================
export const SavingsGoals = ({ budgetData, allBudgets = [] }) => {
  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem('savingsGoals');
    return saved ? JSON.parse(saved) : [
      { id: 1, name: 'Vacances', target: 2000, current: 0, icon: '✈️', color: '#3b82f6', deadline: '2026-08-01' },
      { id: 2, name: 'Fonds d\'urgence', target: 5000, current: 0, icon: '🛡️', color: '#10b981', deadline: null },
      { id: 3, name: 'Nouvelle voiture', target: 15000, current: 0, icon: '🚗', color: '#f59e0b', deadline: '2027-01-01' }
    ];
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [newGoal, setNewGoal] = useState({ name: '', target: '', icon: '🎯', color: '#6366f1', deadline: '' });

  // Calculer l'épargne totale depuis les budgets
  const totalSavings = useMemo(() => {
    if (!allBudgets || allBudgets.length === 0) {
      return budgetData?.epargne?.reduce((sum, e) => sum + parseFloat(e.reel || 0), 0) || 0;
    }
    return allBudgets.reduce((total, budget) => {
      const epargne = budget.data?.epargne || [];
      return total + epargne.reduce((sum, e) => sum + parseFloat(e.reel || 0), 0);
    }, 0);
  }, [budgetData, allBudgets]);

  // Répartir l'épargne entre les objectifs.
  // goals.length dans les deps (et non goals, qui boucherait sur sa propre écriture) :
  // un objectif ajouté/supprimé doit redéclencher la répartition, sinon il reste à 0.
  useEffect(() => {
    if (totalSavings > 0) {
      setGoals(prevGoals => {
        const totalTarget = prevGoals.reduce((sum, g) => sum + g.target, 0);
        if (totalTarget <= 0) return prevGoals;
        return prevGoals.map(goal => ({
          ...goal,
          current: Math.min(goal.target, Math.round((goal.target / totalTarget) * totalSavings))
        }));
      });
    }
  }, [totalSavings, goals.length]);

  // Sauvegarder les objectifs
  useEffect(() => {
    localStorage.setItem('savingsGoals', JSON.stringify(goals));
  }, [goals]);

  const addGoal = () => {
    if (!newGoal.name || !newGoal.target) return;
    const goal = {
      id: Date.now(),
      ...newGoal,
      target: parseFloat(newGoal.target),
      current: 0
    };
    setGoals([...goals, goal]);
    setNewGoal({ name: '', target: '', icon: '🎯', color: '#6366f1', deadline: '' });
    setShowAddModal(false);
  };

  const deleteGoal = (id) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const calculateTimeToGoal = (goal) => {
    if (goal.current >= goal.target) return 'Atteint ! 🎉';
    const monthlyAvg = totalSavings / Math.max(allBudgets?.length || 1, 1);
    if (monthlyAvg <= 0) return 'Commencez à épargner';
    const remaining = goal.target - goal.current;
    const monthsNeeded = Math.ceil(remaining / (monthlyAvg * (goal.target / goals.reduce((s, g) => s + g.target, 0))));
    if (monthsNeeded <= 1) return 'Ce mois-ci !';
    if (monthsNeeded <= 12) return `~${monthsNeeded} mois`;
    return `~${Math.ceil(monthsNeeded / 12)} an(s)`;
  };

  const icons = ['🎯', '✈️', '🚗', '🏠', '💻', '📱', '🎓', '💍', '🛡️', '🎁', '🏖️', '🎮'];

  return (
    <div className="savings-goals">
      <div className="section-header-pro">
        <h3><i className="fas fa-bullseye"></i> Objectifs d'Épargne</h3>
        <button className="btn-add-goal" onClick={() => setShowAddModal(true)}>
          <i className="fas fa-plus"></i> Nouvel objectif
        </button>
      </div>

      <div className="goals-grid">
        {goals.map(goal => {
          const progress = Math.min((goal.current / goal.target) * 100, 100);
          const isComplete = progress >= 100;
          
          return (
            <div key={goal.id} className={`goal-card ${isComplete ? 'complete' : ''}`}>
              <button className="goal-delete" onClick={() => deleteGoal(goal.id)}>
                <i className="fas fa-times"></i>
              </button>
              <div className="goal-icon" style={{ background: goal.color + '20', color: goal.color }}>
                {goal.icon}
              </div>
              <h4>{goal.name}</h4>
              <div className="goal-progress-container">
                <div className="goal-progress-bar">
                  <div 
                    className="goal-progress-fill" 
                    style={{ width: `${progress}%`, background: goal.color }}
                  />
                </div>
                <span className="goal-progress-text">{progress.toFixed(0)}%</span>
              </div>
              <div className="goal-amounts">
                <span className="goal-current">{goal.current.toLocaleString('fr-FR')} €</span>
                <span className="goal-target">/ {goal.target.toLocaleString('fr-FR')} €</span>
              </div>
              <div className="goal-eta">
                <i className="fas fa-clock"></i>
                {calculateTimeToGoal(goal)}
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Nouvel objectif d'épargne</h3>
            <div className="modal-form">
              <div className="form-group">
                <label>Nom de l'objectif</label>
                <input 
                  type="text" 
                  value={newGoal.name}
                  onChange={e => setNewGoal({...newGoal, name: e.target.value})}
                  placeholder="Ex: Vacances d'été"
                />
              </div>
              <div className="form-group">
                <label>Montant cible (€)</label>
                <input 
                  type="number" 
                  value={newGoal.target}
                  onChange={e => setNewGoal({...newGoal, target: e.target.value})}
                  placeholder="2000"
                />
              </div>
              <div className="form-group">
                <label>Icône</label>
                <div className="icon-picker">
                  {icons.map(icon => (
                    <button 
                      key={icon}
                      className={`icon-option ${newGoal.icon === icon ? 'selected' : ''}`}
                      onClick={() => setNewGoal({...newGoal, icon})}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Couleur</label>
                <input 
                  type="color" 
                  value={newGoal.color}
                  onChange={e => setNewGoal({...newGoal, color: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Date limite (optionnel)</label>
                <input 
                  type="date" 
                  value={newGoal.deadline}
                  onChange={e => setNewGoal({...newGoal, deadline: e.target.value})}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowAddModal(false)}>Annuler</button>
              <button className="btn-confirm" onClick={addGoal}>Créer l'objectif</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// SCORE DE SANTÉ FINANCIÈRE
// ============================================
export const FinancialHealthScore = ({ budgetData, allBudgets = [] }) => {
  const score = useMemo(() => {
    if (!budgetData) return { total: 0, details: {} };

    const revenus = budgetData.revenus?.reduce((sum, r) => sum + parseFloat(r.reel || 0), 0) || 0;
    const depensesFixes = budgetData.depensesFixes?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0) || 0;
    const depensesVar = budgetData.depensesVariables?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0) || 0;
    const epargne = budgetData.epargne?.reduce((sum, e) => sum + parseFloat(e.reel || 0), 0) || 0;
    const totalDepenses = depensesFixes + depensesVar;

    // Calculs des ratios
    const tauxEpargne = revenus > 0 ? (epargne / revenus) * 100 : 0;
    const tauxDepensesFixes = revenus > 0 ? (depensesFixes / revenus) * 100 : 0;
    const reste = revenus - totalDepenses - epargne;
    const tauxReste = revenus > 0 ? (reste / revenus) * 100 : 0;

    // Score épargne (max 30 pts) - 20% d'épargne = score max
    const scoreEpargne = Math.min(30, (tauxEpargne / 20) * 30);
    
    // Score dépenses fixes (max 25 pts) - moins de 50% = score max
    const scoreDepensesFixes = Math.max(0, 25 - Math.max(0, tauxDepensesFixes - 30) * 0.5);
    
    // Score budget équilibré (max 25 pts)
    const scoreBudget = reste >= 0 ? Math.min(25, 25 - Math.abs(tauxReste - 5) * 0.5) : Math.max(0, 25 + (reste / revenus) * 50);
    
    // Score régularité (max 20 pts) - basé sur le nombre de budgets
    const scoreRegularite = Math.min(20, (allBudgets?.length || 1) * 5);

    const total = Math.round(scoreEpargne + scoreDepensesFixes + scoreBudget + scoreRegularite);

    return {
      total: Math.min(100, Math.max(0, total)),
      details: {
        epargne: { score: Math.round(scoreEpargne), max: 30, taux: tauxEpargne },
        depenses: { score: Math.round(scoreDepensesFixes), max: 25, taux: tauxDepensesFixes },
        budget: { score: Math.round(scoreBudget), max: 25, reste: reste },
        regularite: { score: Math.round(scoreRegularite), max: 20, mois: allBudgets?.length || 1 }
      }
    };
  }, [budgetData, allBudgets]);

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#3b82f6';
    if (score >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Bon';
    if (score >= 40) return 'À améliorer';
    return 'Critique';
  };

  const getAdvice = (score) => {
    if (score >= 80) return 'Félicitations ! Vous gérez parfaitement vos finances.';
    if (score >= 60) return 'Bonne gestion ! Augmentez légèrement votre épargne.';
    if (score >= 40) return 'Attention à vos dépenses. Essayez de réduire les variables.';
    return 'Situation délicate. Revoyez votre budget en priorité.';
  };

  return (
    <div className="financial-health">
      <div className="section-header-pro">
        <h3><i className="fas fa-heartbeat"></i> Santé Financière</h3>
      </div>
      
      <div className="health-score-container">
        <div className="health-score-circle" style={{ '--score-color': getScoreColor(score.total) }}>
          <svg viewBox="0 0 100 100">
            <circle className="score-bg" cx="50" cy="50" r="45" />
            <circle 
              className="score-progress" 
              cx="50" cy="50" r="45"
              style={{ 
                strokeDasharray: `${score.total * 2.83} 283`,
                stroke: getScoreColor(score.total)
              }}
            />
          </svg>
          <div className="score-value">
            <span className="score-number">{score.total}</span>
            <span className="score-label">{getScoreLabel(score.total)}</span>
          </div>
        </div>

        <div className="health-details">
          <div className="health-detail-item">
            <div className="detail-header">
              <span><i className="fas fa-piggy-bank"></i> Épargne</span>
              <span>{score.details.epargne?.score || 0}/{score.details.epargne?.max || 30}</span>
            </div>
            <div className="detail-bar">
              <div 
                className="detail-fill" 
                style={{ width: `${((score.details.epargne?.score || 0) / 30) * 100}%`, background: '#10b981' }}
              />
            </div>
            <span className="detail-info">Taux: {(score.details.epargne?.taux || 0).toFixed(1)}%</span>
          </div>

          <div className="health-detail-item">
            <div className="detail-header">
              <span><i className="fas fa-home"></i> Charges fixes</span>
              <span>{score.details.depenses?.score || 0}/{score.details.depenses?.max || 25}</span>
            </div>
            <div className="detail-bar">
              <div 
                className="detail-fill" 
                style={{ width: `${((score.details.depenses?.score || 0) / 25) * 100}%`, background: '#3b82f6' }}
              />
            </div>
            <span className="detail-info">Taux: {(score.details.depenses?.taux || 0).toFixed(1)}%</span>
          </div>

          <div className="health-detail-item">
            <div className="detail-header">
              <span><i className="fas fa-balance-scale"></i> Équilibre</span>
              <span>{score.details.budget?.score || 0}/{score.details.budget?.max || 25}</span>
            </div>
            <div className="detail-bar">
              <div 
                className="detail-fill" 
                style={{ width: `${((score.details.budget?.score || 0) / 25) * 100}%`, background: '#8b5cf6' }}
              />
            </div>
            <span className="detail-info">Reste: {(score.details.budget?.reste || 0).toFixed(0)}€</span>
          </div>

          <div className="health-detail-item">
            <div className="detail-header">
              <span><i className="fas fa-calendar-check"></i> Régularité</span>
              <span>{score.details.regularite?.score || 0}/{score.details.regularite?.max || 20}</span>
            </div>
            <div className="detail-bar">
              <div 
                className="detail-fill" 
                style={{ width: `${((score.details.regularite?.score || 0) / 20) * 100}%`, background: '#f59e0b' }}
              />
            </div>
            <span className="detail-info">{score.details.regularite?.mois || 0} mois suivis</span>
          </div>
        </div>
      </div>

      <div className="health-advice" style={{ borderLeftColor: getScoreColor(score.total) }}>
        <i className="fas fa-lightbulb"></i>
        {getAdvice(score.total)}
      </div>
    </div>
  );
};

// ============================================
// ALERTES INTELLIGENTES
// ============================================
export const SmartAlerts = ({ budgetData, allBudgets = [] }) => {
  const alerts = useMemo(() => {
    if (!budgetData) return [];
    const alertsList = [];

    // Vérifier les dépassements de budget par catégorie
    budgetData.depensesFixes?.forEach(d => {
      const prevu = parseFloat(d.prevu || 0);
      const reel = parseFloat(d.reel || 0);
      if (prevu > 0 && reel > prevu * 1.1) {
        alertsList.push({
          type: 'warning',
          icon: 'fa-exclamation-triangle',
          title: `Dépassement: ${d.facture}`,
          message: `+${((reel - prevu) / prevu * 100).toFixed(0)}% du budget prévu`,
          value: `${reel.toFixed(0)}€ / ${prevu.toFixed(0)}€`
        });
      }
    });

    budgetData.depensesVariables?.forEach(d => {
      const prevu = parseFloat(d.prevu || 0);
      const reel = parseFloat(d.reel || 0);
      if (prevu > 0 && reel > prevu * 1.2) {
        alertsList.push({
          type: 'warning',
          icon: 'fa-shopping-cart',
          title: `Dépassement: ${d.achat}`,
          message: `+${((reel - prevu) / prevu * 100).toFixed(0)}% du budget prévu`,
          value: `${reel.toFixed(0)}€ / ${prevu.toFixed(0)}€`
        });
      }
    });

    // Vérifier l'épargne
    const epargnePrevu = budgetData.epargne?.reduce((sum, e) => sum + parseFloat(e.prevu || 0), 0) || 0;
    const epargneReel = budgetData.epargne?.reduce((sum, e) => sum + parseFloat(e.reel || 0), 0) || 0;
    if (epargnePrevu > 0 && epargneReel < epargnePrevu * 0.8) {
      alertsList.push({
        type: 'info',
        icon: 'fa-piggy-bank',
        title: 'Épargne en retard',
        message: `Objectif: ${epargnePrevu.toFixed(0)}€`,
        value: `${epargneReel.toFixed(0)}€ épargnés`
      });
    }

    // Vérifier le solde
    const revenus = budgetData.revenus?.reduce((sum, r) => sum + parseFloat(r.reel || 0), 0) || 0;
    const depenses = (budgetData.depensesFixes?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0) || 0) +
                     (budgetData.depensesVariables?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0) || 0);
    const reste = revenus - depenses - epargneReel;
    
    if (reste < 0) {
      alertsList.push({
        type: 'danger',
        icon: 'fa-exclamation-circle',
        title: 'Budget dépassé !',
        message: 'Vos dépenses dépassent vos revenus',
        value: `${reste.toFixed(0)}€`
      });
    } else if (reste < revenus * 0.05) {
      alertsList.push({
        type: 'warning',
        icon: 'fa-coins',
        title: 'Marge faible',
        message: 'Moins de 5% de marge restante',
        value: `${reste.toFixed(0)}€ disponibles`
      });
    }

    // Succès
    if (alertsList.length === 0) {
      alertsList.push({
        type: 'success',
        icon: 'fa-check-circle',
        title: 'Tout va bien !',
        message: 'Votre budget est sous contrôle',
        value: `+${reste.toFixed(0)}€ de marge`
      });
    }

    return alertsList;
  }, [budgetData]);

  return (
    <div className="smart-alerts">
      <div className="section-header-pro">
        <h3><i className="fas fa-bell"></i> Alertes</h3>
        <span className="alerts-count">{alerts.filter(a => a.type !== 'success').length}</span>
      </div>
      <div className="alerts-list">
        {alerts.map((alert, index) => (
          <div key={index} className={`alert-item alert-${alert.type}`}>
            <div className="alert-icon">
              <i className={`fas ${alert.icon}`}></i>
            </div>
            <div className="alert-content">
              <strong>{alert.title}</strong>
              <span>{alert.message}</span>
            </div>
            <div className="alert-value">{alert.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================
// GAMIFICATION - BADGES & STREAKS
// ============================================
export const Gamification = ({ budgetData, allBudgets = [] }) => {
  const [streak, setStreak] = useState(0);
  const [showCelebrate, setShowCelebrate] = useState(false);
  const previousEarnedCountRef = useRef(0);
  
  const badges = useMemo(() => {
    const earnedBadges = [];
    const totalEpargne = allBudgets?.reduce((total, b) => {
      return total + (b.data?.epargne?.reduce((sum, e) => sum + parseFloat(e.reel || 0), 0) || 0);
    }, 0) || 0;

    // Badge premier budget
    if (allBudgets?.length >= 1) {
      earnedBadges.push({ id: 'first', name: 'Premier pas', icon: '🎯', desc: 'Premier budget créé', earned: true });
    }

    // Badge streak
    if (allBudgets?.length >= 3) {
      earnedBadges.push({ id: 'streak3', name: 'Régulier', icon: '🔥', desc: '3 mois consécutifs', earned: true });
    }

    // Badge épargne
    if (totalEpargne >= 1000) {
      earnedBadges.push({ id: 'saver1k', name: 'Épargnant', icon: '💰', desc: '1000€ épargnés', earned: true });
    }
    if (totalEpargne >= 5000) {
      earnedBadges.push({ id: 'saver5k', name: 'Investisseur', icon: '📈', desc: '5000€ épargnés', earned: true });
    }

    // Badge budget équilibré
    const revenus = budgetData?.revenus?.reduce((sum, r) => sum + parseFloat(r.reel || 0), 0) || 0;
    const depenses = (budgetData?.depensesFixes?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0) || 0) +
                     (budgetData?.depensesVariables?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0) || 0);
    if (revenus > 0 && depenses <= revenus * 0.8) {
      earnedBadges.push({ id: 'balanced', name: 'Équilibré', icon: '⚖️', desc: 'Budget maîtrisé', earned: true });
    }

    // Badges non obtenus
    const allBadges = [
      { id: 'first', name: 'Premier pas', icon: '🎯', desc: 'Premier budget créé' },
      { id: 'streak3', name: 'Régulier', icon: '🔥', desc: '3 mois consécutifs' },
      { id: 'streak6', name: 'Assidu', icon: '⭐', desc: '6 mois consécutifs' },
      { id: 'streak12', name: 'Expert', icon: '🏆', desc: '12 mois consécutifs' },
      { id: 'saver1k', name: 'Épargnant', icon: '💰', desc: '1000€ épargnés' },
      { id: 'saver5k', name: 'Investisseur', icon: '📈', desc: '5000€ épargnés' },
      { id: 'saver10k', name: 'Millionnaire', icon: '💎', desc: '10000€ épargnés' },
      { id: 'balanced', name: 'Équilibré', icon: '⚖️', desc: 'Budget maîtrisé' },
      { id: 'nooverspend', name: 'Maître Zen', icon: '🧘', desc: 'Aucun dépassement' },
    ];

    return allBadges.map(b => ({
      ...b,
      earned: earnedBadges.some(eb => eb.id === b.id)
    }));
  }, [budgetData, allBudgets]);

  useEffect(() => {
    setStreak(allBudgets?.length || 0);
  }, [allBudgets]);

  const earnedCount = badges.filter(b => b.earned).length;

  useEffect(() => {
    if (earnedCount > previousEarnedCountRef.current) {
      setShowCelebrate(true);
      const timeout = setTimeout(() => setShowCelebrate(false), 2500);
      previousEarnedCountRef.current = earnedCount;
      return () => clearTimeout(timeout);
    }
    previousEarnedCountRef.current = earnedCount;
    return undefined;
  }, [earnedCount]);

  return (
    <div className="gamification">
      <div className="section-header-pro">
        <h3><i className="fas fa-trophy"></i> Succès</h3>
        <span className="badges-count">{earnedCount}/{badges.length}</span>
      </div>

      <div className="streak-display">
        <div className="streak-flame">🔥</div>
        <div className="streak-info">
          <span className="streak-number">{streak}</span>
          <span className="streak-label">mois de suivi</span>
        </div>
        <TigerMascot
          level="saver"
          emotion={streak >= 12 ? 'boss' : 'motivation'}
          size="sm"
        />
      </div>

      {showCelebrate && (
        <div className="health-advice">
          <TigerMascot level="saver" emotion="celebrate" size="md" />
          <p>Mission complétée : nouveau badge débloqué.</p>
        </div>
      )}

      <div className="badges-grid">
        {badges.map(badge => (
          <div key={badge.id} className={`badge-item ${badge.earned ? 'earned' : 'locked'}`}>
            <div className="badge-icon">{badge.earned ? badge.icon : '🔒'}</div>
            <div className="badge-info">
              <span className="badge-name">{badge.name}</span>
              <span className="badge-desc">{badge.desc}</span>
            </div>
            <TigerMascot level="saver" size="sm" emotion={badge.earned ? 'celebrate' : 'proud'} />
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================
// PRÉVISIONS INTELLIGENTES
// ============================================
export const SmartPredictions = ({ budgetData, allBudgets = [] }) => {
  const predictions = useMemo(() => {
    if (!allBudgets || allBudgets.length < 2) {
      return { hasData: false };
    }

    // Calculer les moyennes
    const avgRevenus = allBudgets.reduce((sum, b) => {
      return sum + (b.data?.revenus?.reduce((s, r) => s + parseFloat(r.reel || 0), 0) || 0);
    }, 0) / allBudgets.length;

    const avgDepensesFixes = allBudgets.reduce((sum, b) => {
      return sum + (b.data?.depensesFixes?.reduce((s, d) => s + parseFloat(d.reel || 0), 0) || 0);
    }, 0) / allBudgets.length;

    const avgDepensesVar = allBudgets.reduce((sum, b) => {
      return sum + (b.data?.depensesVariables?.reduce((s, d) => s + parseFloat(d.reel || 0), 0) || 0);
    }, 0) / allBudgets.length;

    const avgEpargne = allBudgets.reduce((sum, b) => {
      return sum + (b.data?.epargne?.reduce((s, e) => s + parseFloat(e.reel || 0), 0) || 0);
    }, 0) / allBudgets.length;

    // Tendances (comparer les 2 derniers mois si possible)
    let tendanceDepenses = 0;
    if (allBudgets.length >= 2) {
      const last = allBudgets[allBudgets.length - 1];
      const prev = allBudgets[allBudgets.length - 2];
      const lastTotal = (last.data?.depensesFixes?.reduce((s, d) => s + parseFloat(d.reel || 0), 0) || 0) +
                        (last.data?.depensesVariables?.reduce((s, d) => s + parseFloat(d.reel || 0), 0) || 0);
      const prevTotal = (prev.data?.depensesFixes?.reduce((s, d) => s + parseFloat(d.reel || 0), 0) || 0) +
                        (prev.data?.depensesVariables?.reduce((s, d) => s + parseFloat(d.reel || 0), 0) || 0);
      tendanceDepenses = prevTotal > 0 ? ((lastTotal - prevTotal) / prevTotal) * 100 : 0;
    }

    // Projection sur 6 mois
    const projectionEpargne = avgEpargne * 6;
    const projectionTotal = (avgRevenus - avgDepensesFixes - avgDepensesVar - avgEpargne) * 6;

    return {
      hasData: true,
      nextMonth: {
        revenus: avgRevenus,
        depensesFixes: avgDepensesFixes,
        depensesVar: avgDepensesVar,
        epargne: avgEpargne,
        reste: avgRevenus - avgDepensesFixes - avgDepensesVar - avgEpargne
      },
      tendanceDepenses,
      projection6Mois: {
        epargne: projectionEpargne,
        excedent: projectionTotal
      }
    };
  }, [allBudgets]);

  if (!predictions.hasData) {
    return (
      <div className="smart-predictions">
        <div className="section-header-pro">
          <h3><i className="fas fa-crystal-ball"></i> Prévisions</h3>
        </div>
        <div className="predictions-empty">
          <i className="fas fa-chart-line"></i>
          <p>Ajoutez au moins 2 mois de budget pour voir les prévisions</p>
        </div>
      </div>
    );
  }

  return (
    <div className="smart-predictions">
      <div className="section-header-pro">
        <h3><i className="fas fa-crystal-ball"></i> Prévisions</h3>
      </div>

      <div className="predictions-grid">
        <div className="prediction-card">
          <div className="prediction-icon">📅</div>
          <h4>Mois prochain (estimé)</h4>
          <div className="prediction-details">
            <div className="prediction-row">
              <span>Revenus</span>
              <span className="positive">+{predictions.nextMonth.revenus.toFixed(0)}€</span>
            </div>
            <div className="prediction-row">
              <span>Dépenses</span>
              <span className="negative">-{(predictions.nextMonth.depensesFixes + predictions.nextMonth.depensesVar).toFixed(0)}€</span>
            </div>
            <div className="prediction-row">
              <span>Épargne</span>
              <span className="neutral">{predictions.nextMonth.epargne.toFixed(0)}€</span>
            </div>
            <div className="prediction-row total">
              <span>Reste estimé</span>
              <span className={predictions.nextMonth.reste >= 0 ? 'positive' : 'negative'}>
                {predictions.nextMonth.reste.toFixed(0)}€
              </span>
            </div>
          </div>
        </div>

        <div className="prediction-card">
          <div className="prediction-icon">📈</div>
          <h4>Tendance dépenses</h4>
          <div className={`trend-indicator ${predictions.tendanceDepenses > 0 ? 'up' : 'down'}`}>
            <i className={`fas fa-arrow-${predictions.tendanceDepenses > 0 ? 'up' : 'down'}`}></i>
            <span>{Math.abs(predictions.tendanceDepenses).toFixed(1)}%</span>
          </div>
          <p className="trend-text">
            {predictions.tendanceDepenses > 5 
              ? 'Vos dépenses augmentent, attention !'
              : predictions.tendanceDepenses < -5
              ? 'Bravo, vos dépenses diminuent !'
              : 'Dépenses stables, continuez ainsi !'}
          </p>
        </div>

        <div className="prediction-card highlight">
          <div className="prediction-icon">🎯</div>
          <h4>Dans 6 mois</h4>
          <div className="projection-value">
            <span className="projection-amount">+{predictions.projection6Mois.epargne.toFixed(0)}€</span>
            <span className="projection-label">d'épargne prévue</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// CONSEILS IA
// ============================================
export const AIAdvice = ({ budgetData, allBudgets = [] }) => {
  const advice = useMemo(() => {
    if (!budgetData) return [];
    const tips = [];

    const revenus = budgetData.revenus?.reduce((sum, r) => sum + parseFloat(r.reel || 0), 0) || 0;
    const depensesFixes = budgetData.depensesFixes?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0) || 0;
    const depensesVar = budgetData.depensesVariables?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0) || 0;
    const epargne = budgetData.epargne?.reduce((sum, e) => sum + parseFloat(e.reel || 0), 0) || 0;

    // Conseil épargne
    const tauxEpargne = revenus > 0 ? (epargne / revenus) * 100 : 0;
    if (tauxEpargne < 10) {
      tips.push({
        icon: '💡',
        category: 'Épargne',
        title: 'Augmentez votre épargne',
        text: `Vous épargnez ${tauxEpargne.toFixed(1)}% de vos revenus. Visez au moins 10-20% pour sécuriser votre avenir.`,
        action: 'Automatisez un virement de 50€ en début de mois'
      });
    }

    // Conseil dépenses fixes
    const tauxFixes = revenus > 0 ? (depensesFixes / revenus) * 100 : 0;
    if (tauxFixes > 50) {
      tips.push({
        icon: '🏠',
        category: 'Charges',
        title: 'Charges fixes élevées',
        text: `${tauxFixes.toFixed(0)}% de vos revenus partent en charges fixes. C'est au-dessus de la recommandation de 50%.`,
        action: 'Renégociez vos contrats (assurance, téléphone, énergie)'
      });
    }

    // Conseil dépenses variables
    const tauxVar = revenus > 0 ? (depensesVar / revenus) * 100 : 0;
    if (tauxVar > 30) {
      tips.push({
        icon: '🛒',
        category: 'Dépenses',
        title: 'Dépenses variables importantes',
        text: `${tauxVar.toFixed(0)}% en dépenses variables. Identifiez les postes réductibles.`,
        action: 'Planifiez vos repas et faites une liste de courses'
      });
    }

    // Recherche des plus grosses dépenses variables
    const sortedVar = [...(budgetData.depensesVariables || [])].sort((a, b) => 
      parseFloat(b.reel || 0) - parseFloat(a.reel || 0)
    );
    if (sortedVar.length > 0 && parseFloat(sortedVar[0].reel || 0) > 200) {
      tips.push({
        icon: '📊',
        category: 'Analyse',
        title: `Focus sur: ${sortedVar[0].achat}`,
        text: `C'est votre plus gros poste de dépense variable (${parseFloat(sortedVar[0].reel || 0).toFixed(0)}€).`,
        action: 'Fixez-vous un plafond mensuel pour ce poste'
      });
    }

    // Conseil positif si tout va bien
    if (tips.length === 0) {
      tips.push({
        icon: '🌟',
        category: 'Félicitations',
        title: 'Excellente gestion !',
        text: 'Votre budget est bien équilibré. Continuez sur cette lancée !',
        action: 'Pensez à augmenter vos objectifs d\'épargne'
      });
    }

    return tips;
  }, [budgetData]);

  return (
    <div className="ai-advice">
      <div className="section-header-pro">
        <h3><i className="fas fa-robot"></i> Conseils Personnalisés</h3>
      </div>
      <div className="advice-list">
        {advice.map((tip, index) => (
          <div key={index} className="advice-card">
            <div className="advice-icon">{tip.icon}</div>
            <div className="advice-content">
              <span className="advice-category">{tip.category}</span>
              <h4>{tip.title}</h4>
              <p>{tip.text}</p>
              <div className="advice-action">
                <i className="fas fa-lightbulb"></i>
                {tip.action}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================
// BOUTON SAISIE RAPIDE
// ============================================
export const QuickAddButton = ({ onAddExpense }) => {
  const [showModal, setShowModal] = useState(false);
  const [expense, setExpense] = useState({ type: 'variable', name: '', amount: '' });

  const handleSubmit = () => {
    if (!expense.name || !expense.amount) return;
    onAddExpense(expense);
    setExpense({ type: 'variable', name: '', amount: '' });
    setShowModal(false);
  };

  return (
    <>
      <button className="quick-add-fab" onClick={() => setShowModal(true)}>
        <i className="fas fa-plus"></i>
      </button>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content quick-add-modal" onClick={e => e.stopPropagation()}>
            <h3>Ajouter une dépense</h3>
            <div className="quick-add-type">
              <button 
                className={expense.type === 'fixe' ? 'active' : ''}
                onClick={() => setExpense({...expense, type: 'fixe'})}
              >
                <i className="fas fa-home"></i> Fixe
              </button>
              <button 
                className={expense.type === 'variable' ? 'active' : ''}
                onClick={() => setExpense({...expense, type: 'variable'})}
              >
                <i className="fas fa-shopping-cart"></i> Variable
              </button>
            </div>
            <input 
              type="text"
              placeholder="Description"
              value={expense.name}
              onChange={e => setExpense({...expense, name: e.target.value})}
              autoFocus
            />
            <input 
              type="number"
              placeholder="Montant (€)"
              value={expense.amount}
              onChange={e => setExpense({...expense, amount: e.target.value})}
            />
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>Annuler</button>
              <button className="btn-confirm" onClick={handleSubmit}>Ajouter</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// ============================================
// IMPORT CSV
// ============================================
export const CSVImport = ({ onImport }) => {
  const [showModal, setShowModal] = useState(false);
  const [csvData, setCsvData] = useState(null);
  const [preview, setPreview] = useState([]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split('\n').filter(l => l.trim());
      // Fichier vide ou sans lignes de données : ne pas crasher sur lines[0]
      if (lines.length < 2) {
        setCsvData(null);
        setPreview([]);
        return;
      }
      const headers = lines[0].split(/[,;]/).map(h => h.trim().toLowerCase());
      
      const data = lines.slice(1).map(line => {
        const values = line.split(/[,;]/);
        const row = {};
        headers.forEach((h, i) => {
          row[h] = values[i]?.trim() || '';
        });
        return row;
      }).filter(row => row.montant || row.amount || row.debit || row.credit);

      setCsvData(data);
      setPreview(data.slice(0, 5));
    };
    reader.readAsText(file);
  };

  const handleImport = () => {
    if (!csvData) return;
    onImport(csvData);
    setShowModal(false);
    setCsvData(null);
    setPreview([]);
  };

  return (
    <>
      <button className="btn-import-csv" onClick={() => setShowModal(true)}>
        <i className="fas fa-file-import"></i> Importer CSV
      </button>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content csv-modal" onClick={e => e.stopPropagation()}>
            <h3><i className="fas fa-file-csv"></i> Importer des données bancaires</h3>
            
            <div className="csv-dropzone">
              <input type="file" accept=".csv" onChange={handleFileChange} id="csv-input" />
              <label htmlFor="csv-input">
                <i className="fas fa-cloud-upload-alt"></i>
                <span>Glissez un fichier CSV ou cliquez pour sélectionner</span>
                <small>Export depuis votre banque (format CSV)</small>
              </label>
            </div>

            {preview.length > 0 && (
              <div className="csv-preview">
                <h4>Aperçu ({csvData?.length} transactions)</h4>
                <div className="preview-table">
                  <table>
                    <thead>
                      <tr>
                        {Object.keys(preview[0]).slice(0, 4).map(key => (
                          <th key={key}>{key}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {preview.map((row, i) => (
                        <tr key={i}>
                          {Object.values(row).slice(0, 4).map((val, j) => (
                            <td key={j}>{val}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>Annuler</button>
              <button className="btn-confirm" onClick={handleImport} disabled={!csvData}>
                Importer {csvData?.length || 0} transactions
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// ============================================
// VUE CALENDRIER DES DÉPENSES
// ============================================
// RÉCAPITULATIF MENSUEL DES DÉPENSES
// ============================================
export const ExpenseCalendar = ({ budgetData, allBudgets = [] }) => {
  const [currentMonthIndex, setCurrentMonthIndex] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [showDetails, setShowDetails] = useState(null); // 'fixes' ou 'variables'

  const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

  // Données du mois affiché : suivre la navigation (sinon l'en-tête change de mois
  // mais les chiffres restent ceux du mois courant)
  const shownBudgetData = useMemo(() => {
    const fromAll = allBudgets.find(
      b => b.month === months[currentMonthIndex] && b.year === currentYear
    )?.data;
    if (fromAll) return fromAll;
    const now = new Date();
    const isCurrentMonth = currentMonthIndex === now.getMonth() && currentYear === now.getFullYear();
    return isCurrentMonth ? budgetData : null;
  }, [allBudgets, budgetData, currentMonthIndex, currentYear]);

  // Analyser les dépenses du mois affiché
  const expenseSummary = useMemo(() => {
    if (!shownBudgetData) return { fixes: [], variables: [], totalFixes: 0, totalVariables: 0, totalPrevu: 0, totalReel: 0 };

    const fixes = (shownBudgetData.depensesFixes || []).map(d => ({
      name: d.facture || 'Dépense fixe',
      prevu: parseFloat(d.prevu || 0),
      reel: parseFloat(d.reel || 0),
      ecart: parseFloat(d.reel || 0) - parseFloat(d.prevu || 0)
    }));

    const variables = (shownBudgetData.depensesVariables || []).map(d => ({
      name: d.achat || 'Dépense variable',
      prevu: parseFloat(d.prevu || 0),
      reel: parseFloat(d.reel || 0),
      ecart: parseFloat(d.reel || 0) - parseFloat(d.prevu || 0)
    }));

    const totalFixes = fixes.reduce((sum, d) => sum + d.reel, 0);
    const totalVariables = variables.reduce((sum, d) => sum + d.reel, 0);
    const totalPrevu = fixes.reduce((sum, d) => sum + d.prevu, 0) + variables.reduce((sum, d) => sum + d.prevu, 0);
    const totalReel = totalFixes + totalVariables;

    return { fixes, variables, totalFixes, totalVariables, totalPrevu, totalReel };
  }, [shownBudgetData]);

  // Historique des dépenses sur les derniers mois
  const monthlyHistory = useMemo(() => {
    const history = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const targetMonth = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = months[targetMonth.getMonth()].substring(0, 3);
      const year = targetMonth.getFullYear();
      
      const budget = allBudgets.find(b => 
        b.month === months[targetMonth.getMonth()] && b.year === year
      );
      
      let total = 0;
      if (budget?.data) {
        total = (budget.data.depensesFixes || []).reduce((sum, d) => sum + parseFloat(d.reel || 0), 0) +
                (budget.data.depensesVariables || []).reduce((sum, d) => sum + parseFloat(d.reel || 0), 0);
      }
      
      history.push({ month: monthName, total, year });
    }
    
    return history;
  }, [allBudgets]);

  const maxHistoryValue = Math.max(...monthlyHistory.map(h => h.total), 1);

  const navigateMonth = (direction) => {
    let newMonth = currentMonthIndex + direction;
    let newYear = currentYear;
    
    if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    } else if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    }
    
    setCurrentMonthIndex(newMonth);
    setCurrentYear(newYear);
    setShowDetails(null);
  };

  return (
    <div className="expense-calendar expense-summary">
      <div className="section-header-pro">
        <h3><i className="fas fa-chart-pie"></i> Récapitulatif Mensuel</h3>
        <span className="help-tooltip" title="Vue d'ensemble de vos dépenses du mois avec historique">
          <i className="fas fa-question-circle"></i>
        </span>
      </div>

      <p className="section-description">
        Visualisez vos dépenses fixes et variables du mois en un coup d'œil.
      </p>

      {/* Navigation mois */}
      <div className="calendar-navigation">
        <button onClick={() => navigateMonth(-1)} className="nav-btn">
          <i className="fas fa-chevron-left"></i>
        </button>
        <h4>{months[currentMonthIndex]} {currentYear}</h4>
        <button onClick={() => navigateMonth(1)} className="nav-btn">
          <i className="fas fa-chevron-right"></i>
        </button>
      </div>

      {/* Résumé principal */}
      <div className="expense-overview">
        <div className="overview-total">
          <span className="overview-label">Total dépenses</span>
          <span className="overview-value">{expenseSummary.totalReel.toLocaleString('fr-FR')} €</span>
          {expenseSummary.totalPrevu > 0 && (
            <span className={`overview-comparison ${expenseSummary.totalReel <= expenseSummary.totalPrevu ? 'good' : 'warning'}`}>
              {expenseSummary.totalReel <= expenseSummary.totalPrevu ? '✓' : '⚠'} 
              {' '}Prévu: {expenseSummary.totalPrevu.toLocaleString('fr-FR')} €
            </span>
          )}
        </div>
      </div>

      {/* Cartes dépenses fixes et variables */}
      <div className="expense-cards">
        <div 
          className={`expense-card fixes ${showDetails === 'fixes' ? 'expanded' : ''}`}
          onClick={() => setShowDetails(showDetails === 'fixes' ? null : 'fixes')}
        >
          <div className="card-header">
            <div className="card-icon"><i className="fas fa-home"></i></div>
            <div className="card-info">
              <span className="card-title">Dépenses Fixes</span>
              <span className="card-subtitle">{expenseSummary.fixes.length} postes</span>
            </div>
            <div className="card-amount">{expenseSummary.totalFixes.toLocaleString('fr-FR')} €</div>
            <i className={`fas fa-chevron-${showDetails === 'fixes' ? 'up' : 'down'} expand-icon`}></i>
          </div>
          
          {showDetails === 'fixes' && (
            <div className="card-details">
              <p className="details-info">
                <i className="fas fa-info-circle"></i>
                Dépenses récurrentes chaque mois (loyer, abonnements, assurances...)
              </p>
              {expenseSummary.fixes.length > 0 ? (
                <ul className="details-list">
                  {expenseSummary.fixes.map((expense, i) => (
                    <li key={i} className="detail-item">
                      <span className="detail-name">{expense.name}</span>
                      <span className="detail-amount">{expense.reel.toLocaleString('fr-FR')} €</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-message">Aucune dépense fixe enregistrée</p>
              )}
            </div>
          )}
        </div>

        <div 
          className={`expense-card variables ${showDetails === 'variables' ? 'expanded' : ''}`}
          onClick={() => setShowDetails(showDetails === 'variables' ? null : 'variables')}
        >
          <div className="card-header">
            <div className="card-icon"><i className="fas fa-shopping-cart"></i></div>
            <div className="card-info">
              <span className="card-title">Dépenses Variables</span>
              <span className="card-subtitle">{expenseSummary.variables.length} achats</span>
            </div>
            <div className="card-amount">{expenseSummary.totalVariables.toLocaleString('fr-FR')} €</div>
            <i className={`fas fa-chevron-${showDetails === 'variables' ? 'up' : 'down'} expand-icon`}></i>
          </div>
          
          {showDetails === 'variables' && (
            <div className="card-details">
              <p className="details-info">
                <i className="fas fa-info-circle"></i>
                Dépenses ponctuelles ou qui varient (courses, sorties, achats...)
              </p>
              {expenseSummary.variables.length > 0 ? (
                <ul className="details-list">
                  {expenseSummary.variables.map((expense, i) => (
                    <li key={i} className="detail-item">
                      <span className="detail-name">{expense.name}</span>
                      <span className="detail-amount">{expense.reel.toLocaleString('fr-FR')} €</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-message">Aucune dépense variable enregistrée</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Historique 6 derniers mois */}
      <div className="expense-history">
        <h4><i className="fas fa-chart-bar"></i> Historique (6 mois)</h4>
        <div className="history-chart">
          {monthlyHistory.map((item, i) => (
            <div key={i} className="history-bar-container">
              <div 
                className="history-bar" 
                style={{ height: `${Math.max((item.total / maxHistoryValue) * 100, 5)}%` }}
                title={`${item.month} ${item.year}: ${item.total.toLocaleString('fr-FR')} €`}
              >
                <span className="bar-value">{item.total > 0 ? `${(item.total/1000).toFixed(1)}k` : '0'}</span>
              </div>
              <span className="bar-label">{item.month}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================
// CATÉGORIES PERSONNALISÉES
// ============================================
export const CustomCategories = ({ budgetData, onUpdateCategory }) => {
  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('customCategories');
    return saved ? JSON.parse(saved) : [
      { id: 1, name: 'Logement', icon: '🏠', color: '#3b82f6', keywords: ['loyer', 'electricite', 'eau', 'gaz', 'internet'] },
      { id: 2, name: 'Transport', icon: '🚗', color: '#10b981', keywords: ['essence', 'transport', 'metro', 'bus', 'parking'] },
      { id: 3, name: 'Alimentation', icon: '🛒', color: '#f59e0b', keywords: ['courses', 'restaurant', 'supermarche', 'marche'] },
      { id: 4, name: 'Loisirs', icon: '🎮', color: '#8b5cf6', keywords: ['netflix', 'cinema', 'sport', 'sortie', 'vacances'] },
      { id: 5, name: 'Santé', icon: '💊', color: '#ef4444', keywords: ['pharmacie', 'medecin', 'mutuelle', 'dentiste'] },
      { id: 6, name: 'Shopping', icon: '🛍️', color: '#ec4899', keywords: ['vetement', 'chaussure', 'amazon', 'achat'] }
    ];
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', icon: '📁', color: '#6366f1', keywords: '' });

  useEffect(() => {
    localStorage.setItem('customCategories', JSON.stringify(categories));
  }, [categories]);

  // Catégoriser les dépenses automatiquement
  const categorizedExpenses = useMemo(() => {
    if (!budgetData) return {};
    
    const result = {};
    categories.forEach(cat => {
      result[cat.id] = { ...cat, expenses: [], total: 0 };
    });
    result['other'] = { id: 'other', name: 'Autres', icon: '📦', color: '#6b7280', expenses: [], total: 0 };

    const allExpenses = [
      ...(budgetData.depensesFixes || []).map(d => ({ name: d.facture, amount: parseFloat(d.reel || 0) })),
      ...(budgetData.depensesVariables || []).map(d => ({ name: d.achat, amount: parseFloat(d.reel || 0) }))
    ];

    allExpenses.forEach(expense => {
      let categorized = false;
      const expenseNameLower = expense.name.toLowerCase();
      
      for (const cat of categories) {
        if (cat.keywords.some(kw => expenseNameLower.includes(kw.toLowerCase()))) {
          result[cat.id].expenses.push(expense);
          result[cat.id].total += expense.amount;
          categorized = true;
          break;
        }
      }
      
      if (!categorized) {
        result['other'].expenses.push(expense);
        result['other'].total += expense.amount;
      }
    });

    return result;
  }, [budgetData, categories]);

  const addCategory = () => {
    if (!newCategory.name) return;
    const cat = {
      id: Date.now(),
      ...newCategory,
      keywords: newCategory.keywords.split(',').map(k => k.trim()).filter(k => k)
    };
    setCategories([...categories, cat]);
    setNewCategory({ name: '', icon: '📁', color: '#6366f1', keywords: '' });
    setShowAddModal(false);
  };

  const deleteCategory = (id) => {
    setCategories(categories.filter(c => c.id !== id));
  };

  const icons = ['📁', '🏠', '🚗', '🛒', '🎮', '💊', '🛍️', '✈️', '📚', '💰', '🎁', '🔧', '📱', '🍕', '☕', '🏋️'];

  const totalExpenses = Object.values(categorizedExpenses).reduce((sum, cat) => sum + cat.total, 0);

  return (
    <div className="custom-categories">
      <div className="section-header-pro">
        <h3><i className="fas fa-tags"></i> Catégories Personnalisées</h3>
        <button className="btn-add-goal" onClick={() => setShowAddModal(true)}>
          <i className="fas fa-plus"></i> Nouvelle catégorie
        </button>
      </div>

      <div className="categories-overview">
        {Object.values(categorizedExpenses).filter(cat => cat.total > 0).map(cat => {
          const percentage = totalExpenses > 0 ? (cat.total / totalExpenses) * 100 : 0;
          return (
            <div key={cat.id} className="category-bar">
              <div className="category-info">
                <span className="category-icon" style={{ background: cat.color + '20', color: cat.color }}>
                  {cat.icon}
                </span>
                <span className="category-name">{cat.name}</span>
                <span className="category-amount">{cat.total.toFixed(2)} €</span>
                {cat.id !== 'other' && (
                  <button className="btn-delete-category" onClick={() => deleteCategory(cat.id)}>
                    <i className="fas fa-times"></i>
                  </button>
                )}
              </div>
              <div className="category-progress">
                <div 
                  className="category-progress-fill" 
                  style={{ width: `${percentage}%`, background: cat.color }}
                />
              </div>
              <span className="category-percentage">{percentage.toFixed(0)}%</span>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Nouvelle catégorie</h3>
            <div className="modal-form">
              <div className="form-group">
                <label>Nom</label>
                <input 
                  type="text" 
                  value={newCategory.name}
                  onChange={e => setNewCategory({...newCategory, name: e.target.value})}
                  placeholder="Ex: Abonnements"
                />
              </div>
              <div className="form-group">
                <label>Icône</label>
                <div className="icon-picker">
                  {icons.map(icon => (
                    <button 
                      key={icon}
                      className={`icon-option ${newCategory.icon === icon ? 'selected' : ''}`}
                      onClick={() => setNewCategory({...newCategory, icon})}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Couleur</label>
                <input 
                  type="color" 
                  value={newCategory.color}
                  onChange={e => setNewCategory({...newCategory, color: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Mots-clés (séparés par des virgules)</label>
                <input 
                  type="text" 
                  value={newCategory.keywords}
                  onChange={e => setNewCategory({...newCategory, keywords: e.target.value})}
                  placeholder="netflix, spotify, amazon prime"
                />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowAddModal(false)}>Annuler</button>
              <button className="btn-confirm" onClick={addCategory}>Créer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default {
  SavingsGoals,
  FinancialHealthScore,
  SmartAlerts,
  Gamification,
  SmartPredictions,
  AIAdvice,
  QuickAddButton,
  CSVImport,
  ExpenseCalendar,
  CustomCategories
};
