import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { trackOnboardingStarted, trackOnboardingCompleted, trackOnboardingSkipped } from '../lib/analytics';
import './OnboardingWizard.css';

const OnboardingWizard = ({ onComplete, onSkip, forceVisible = false }) => {
  const { t, i18n } = useTranslation();
  const { user, updateUser } = useAuth();
  const isEn = i18n.language === 'en';

  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [startedTracked, setStartedTracked] = useState(false);

  // Données collectées
  const [financialGoal, setFinancialGoal] = useState('');
  const [revenus, setRevenus] = useState([{ source: '', prevu: '', reel: '' }]);
  const [depensesFixes, setDepensesFixes] = useState([{ facture: '', prevu: '', reel: '' }]);
  const [depensesVariables, setDepensesVariables] = useState([{ achat: '', prevu: '', reel: '' }]);
  const [epargne, setEpargne] = useState([{ objectif: '', prevu: '', reel: '' }]);

  useEffect(() => {
    if (!user) return;
    if (forceVisible) {
      setVisible(true);
      return;
    }
    if (!user.onboardingCompleted) {
      const timer = setTimeout(() => setVisible(true), 500);
      return () => clearTimeout(timer);
    }
  }, [user, forceVisible]);

  useEffect(() => {
    if (visible && !startedTracked) {
      trackOnboardingStarted();
      setStartedTracked(true);
    }
  }, [visible, startedTracked]);

  const handleSkip = async () => {
    try {
      const response = await authService.skipOnboarding();
      const updatedUser = response?.data?.data?.user;
      if (updatedUser) {
        updateUser(updatedUser);
      } else {
        updateUser({ onboardingCompleted: true });
      }
      trackOnboardingSkipped(step + 1);
      setVisible(false);
      onSkip?.();
    } catch (err) {
      console.error('Erreur skip onboarding:', err);
      setError(isEn ? 'Failed to skip. Please try again.' : 'Échec du passage. Veuillez réessayer.');
    }
  };

  const handleComplete = async () => {
    setSaving(true);
    setError(null);

    try {
      const monthlyIncome = revenus.reduce((sum, r) => sum + (parseFloat(r.prevu) || 0), 0);
      const fixedExpenses = depensesFixes
        .filter(d => d.facture && (d.prevu || d.reel))
        .map(d => ({ name: d.facture, amount: parseFloat(d.prevu) || 0 }));
      const savingsGoalMonthly = epargne.reduce((sum, e) => sum + (parseFloat(e.prevu) || 0), 0);
      const otherIncome = revenus
        .filter(r => r.source && !/salaire/i.test(r.source))
        .reduce((sum, r) => sum + (parseFloat(r.prevu) || 0), 0);

      const onboardingPayload = {
        professionalStatus: 'salarie',
        activityType: null,
        monthlyIncome,
        otherIncome,
        fixedExpenses,
        savingsGoalMonthly,
        savingsGoalAnnual: savingsGoalMonthly * 12,
        savingsGoalType: financialGoal || null
      };

      const response = await authService.completeOnboarding(onboardingPayload);
      const updatedUser = response?.data?.data?.user;
      if (updatedUser) {
        updateUser(updatedUser);
      } else {
        updateUser({ onboardingCompleted: true });
      }

      trackOnboardingCompleted(steps.length);
      setVisible(false);
      onComplete?.(response?.data?.data?.budget || null);
    } catch (err) {
      console.error('Erreur sauvegarde onboarding:', err);
      setError(isEn ? 'Failed to save. Please try again.' : 'Échec de la sauvegarde. Veuillez réessayer.');
    } finally {
      setSaving(false);
    }
  };

  // Helpers pour gérer les tableaux dynamiques
  const addRow = (setter, template) => {
    setter(prev => [...prev, template]);
  };

  const removeRow = (setter, index) => {
    setter(prev => prev.filter((_, i) => i !== index));
  };

  const updateRow = (setter, index, field, value) => {
    setter(prev => prev.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    ));
  };

  // Suggestions prédéfinies
  const incomeSuggestions = isEn
    ? ['Salary', 'Freelance', 'Rental income', 'Investments', 'Side job', 'Benefits']
    : ['Salaire', 'Freelance', 'Revenus locatifs', 'Investissements', 'Job secondaire', 'Allocations'];

  const fixedExpenseSuggestions = isEn
    ? ['Rent/Mortgage', 'Electricity', 'Water', 'Internet', 'Phone', 'Insurance', 'Streaming', 'Gym']
    : ['Loyer/Crédit', 'Électricité', 'Eau', 'Internet', 'Téléphone', 'Assurance', 'Streaming', 'Sport'];

  const variableExpenseSuggestions = isEn
    ? ['Groceries', 'Dining out', 'Transport', 'Shopping', 'Entertainment', 'Healthcare']
    : ['Courses', 'Restaurants', 'Transport', 'Shopping', 'Loisirs', 'Santé'];

  const savingsGoalSuggestions = isEn
    ? ['Emergency fund', 'Vacation', 'New car', 'Down payment', 'Retirement', 'Education']
    : ['Fonds d\'urgence', 'Vacances', 'Nouvelle voiture', 'Apport immobilier', 'Retraite', 'Études'];

  const financialGoals = [
    { id: 'save', icon: '💰', label: isEn ? 'Save more money' : 'Économiser plus', desc: isEn ? 'Build savings and emergency fund' : 'Construire une épargne de sécurité' },
    { id: 'debt', icon: '📉', label: isEn ? 'Pay off debt' : 'Rembourser mes dettes', desc: isEn ? 'Reduce and eliminate debt' : 'Réduire et éliminer les dettes' },
    { id: 'track', icon: '📊', label: isEn ? 'Track spending' : 'Suivre mes dépenses', desc: isEn ? 'Understand where money goes' : 'Comprendre où va mon argent' },
    { id: 'budget', icon: '🎯', label: isEn ? 'Stick to a budget' : 'Respecter un budget', desc: isEn ? 'Control spending habits' : 'Contrôler mes habitudes' },
  ];

  const steps = [
    // Step 0: Bienvenue & Objectif
    {
      title: isEn ? `Welcome, ${user?.firstName || 'there'}!` : `Bienvenue, ${user?.firstName || ''} !`,
      subtitle: isEn ? 'Let\'s set up your budget in a few steps' : 'Configurons votre budget en quelques étapes',
      content: (
        <div className="wizard-goals">
          <p className="wizard-question">
            {isEn ? 'What\'s your main financial goal?' : 'Quel est votre objectif financier principal ?'}
          </p>
          <div className="wizard-goal-options">
            {financialGoals.map(goal => (
              <button
                key={goal.id}
                className={`wizard-goal-btn ${financialGoal === goal.id ? 'selected' : ''}`}
                onClick={() => setFinancialGoal(goal.id)}
              >
                <span className="goal-icon">{goal.icon}</span>
                <span className="goal-label">{goal.label}</span>
                <span className="goal-desc">{goal.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )
    },
    // Step 1: Revenus
    {
      title: isEn ? 'Your Income' : 'Vos Revenus',
      subtitle: isEn ? 'Add your monthly income sources' : 'Ajoutez vos sources de revenus mensuels',
      content: (
        <div className="wizard-section">
          <div className="wizard-suggestions">
            {incomeSuggestions.map(s => (
              <button
                key={s}
                className="wizard-suggestion-btn"
                onClick={() => {
                  const emptyIndex = revenus.findIndex(r => !r.source);
                  if (emptyIndex >= 0) {
                    updateRow(setRevenus, emptyIndex, 'source', s);
                  } else {
                    addRow(setRevenus, { source: s, prevu: '', reel: '' });
                  }
                }}
              >
                + {s}
              </button>
            ))}
          </div>
          <div className="wizard-entries">
            {revenus.map((item, index) => (
              <div key={index} className="wizard-entry">
                <input
                  type="text"
                  placeholder={isEn ? 'Source (e.g., Salary)' : 'Source (ex: Salaire)'}
                  value={item.source}
                  onChange={(e) => updateRow(setRevenus, index, 'source', e.target.value)}
                />
                <input
                  type="number"
                  placeholder={isEn ? 'Expected' : 'Prévu'}
                  value={item.prevu}
                  onChange={(e) => updateRow(setRevenus, index, 'prevu', e.target.value)}
                />
                <input
                  type="number"
                  placeholder={isEn ? 'Actual' : 'Réel'}
                  value={item.reel}
                  onChange={(e) => updateRow(setRevenus, index, 'reel', e.target.value)}
                />
                {revenus.length > 1 && (
                  <button className="wizard-remove-btn" onClick={() => removeRow(setRevenus, index)}>
                    <i className="fas fa-times"></i>
                  </button>
                )}
              </div>
            ))}
            <button className="wizard-add-btn" onClick={() => addRow(setRevenus, { source: '', prevu: '', reel: '' })}>
              <i className="fas fa-plus"></i> {isEn ? 'Add income' : 'Ajouter un revenu'}
            </button>
          </div>
        </div>
      )
    },
    // Step 2: Dépenses fixes
    {
      title: isEn ? 'Fixed Expenses' : 'Dépenses Fixes',
      subtitle: isEn ? 'Monthly bills that stay the same' : 'Factures mensuelles récurrentes',
      content: (
        <div className="wizard-section">
          <div className="wizard-suggestions">
            {fixedExpenseSuggestions.map(s => (
              <button
                key={s}
                className="wizard-suggestion-btn"
                onClick={() => {
                  const emptyIndex = depensesFixes.findIndex(d => !d.facture);
                  if (emptyIndex >= 0) {
                    updateRow(setDepensesFixes, emptyIndex, 'facture', s);
                  } else {
                    addRow(setDepensesFixes, { facture: s, prevu: '', reel: '' });
                  }
                }}
              >
                + {s}
              </button>
            ))}
          </div>
          <div className="wizard-entries">
            {depensesFixes.map((item, index) => (
              <div key={index} className="wizard-entry">
                <input
                  type="text"
                  placeholder={isEn ? 'Bill name' : 'Nom de la facture'}
                  value={item.facture}
                  onChange={(e) => updateRow(setDepensesFixes, index, 'facture', e.target.value)}
                />
                <input
                  type="number"
                  placeholder={isEn ? 'Expected' : 'Prévu'}
                  value={item.prevu}
                  onChange={(e) => updateRow(setDepensesFixes, index, 'prevu', e.target.value)}
                />
                <input
                  type="number"
                  placeholder={isEn ? 'Actual' : 'Réel'}
                  value={item.reel}
                  onChange={(e) => updateRow(setDepensesFixes, index, 'reel', e.target.value)}
                />
                {depensesFixes.length > 1 && (
                  <button className="wizard-remove-btn" onClick={() => removeRow(setDepensesFixes, index)}>
                    <i className="fas fa-times"></i>
                  </button>
                )}
              </div>
            ))}
            <button className="wizard-add-btn" onClick={() => addRow(setDepensesFixes, { facture: '', prevu: '', reel: '' })}>
              <i className="fas fa-plus"></i> {isEn ? 'Add expense' : 'Ajouter une dépense'}
            </button>
          </div>
        </div>
      )
    },
    // Step 3: Dépenses variables
    {
      title: isEn ? 'Variable Expenses' : 'Dépenses Variables',
      subtitle: isEn ? 'Expenses that change month to month' : 'Dépenses qui varient chaque mois',
      content: (
        <div className="wizard-section">
          <div className="wizard-suggestions">
            {variableExpenseSuggestions.map(s => (
              <button
                key={s}
                className="wizard-suggestion-btn"
                onClick={() => {
                  const emptyIndex = depensesVariables.findIndex(d => !d.achat);
                  if (emptyIndex >= 0) {
                    updateRow(setDepensesVariables, emptyIndex, 'achat', s);
                  } else {
                    addRow(setDepensesVariables, { achat: s, prevu: '', reel: '' });
                  }
                }}
              >
                + {s}
              </button>
            ))}
          </div>
          <div className="wizard-entries">
            {depensesVariables.map((item, index) => (
              <div key={index} className="wizard-entry">
                <input
                  type="text"
                  placeholder={isEn ? 'Purchase type' : 'Type d\'achat'}
                  value={item.achat}
                  onChange={(e) => updateRow(setDepensesVariables, index, 'achat', e.target.value)}
                />
                <input
                  type="number"
                  placeholder={isEn ? 'Budget' : 'Budget'}
                  value={item.prevu}
                  onChange={(e) => updateRow(setDepensesVariables, index, 'prevu', e.target.value)}
                />
                <input
                  type="number"
                  placeholder={isEn ? 'Spent' : 'Dépensé'}
                  value={item.reel}
                  onChange={(e) => updateRow(setDepensesVariables, index, 'reel', e.target.value)}
                />
                {depensesVariables.length > 1 && (
                  <button className="wizard-remove-btn" onClick={() => removeRow(setDepensesVariables, index)}>
                    <i className="fas fa-times"></i>
                  </button>
                )}
              </div>
            ))}
            <button className="wizard-add-btn" onClick={() => addRow(setDepensesVariables, { achat: '', prevu: '', reel: '' })}>
              <i className="fas fa-plus"></i> {isEn ? 'Add expense' : 'Ajouter une dépense'}
            </button>
          </div>
        </div>
      )
    },
    // Step 4: Épargne
    {
      title: isEn ? 'Savings Goals' : 'Objectifs d\'Épargne',
      subtitle: isEn ? 'What are you saving for?' : 'Pour quoi épargnez-vous ?',
      content: (
        <div className="wizard-section">
          <div className="wizard-suggestions">
            {savingsGoalSuggestions.map(s => (
              <button
                key={s}
                className="wizard-suggestion-btn"
                onClick={() => {
                  const emptyIndex = epargne.findIndex(e => !e.objectif);
                  if (emptyIndex >= 0) {
                    updateRow(setEpargne, emptyIndex, 'objectif', s);
                  } else {
                    addRow(setEpargne, { objectif: s, prevu: '', reel: '' });
                  }
                }}
              >
                + {s}
              </button>
            ))}
          </div>
          <div className="wizard-entries">
            {epargne.map((item, index) => (
              <div key={index} className="wizard-entry">
                <input
                  type="text"
                  placeholder={isEn ? 'Goal name' : 'Nom de l\'objectif'}
                  value={item.objectif}
                  onChange={(e) => updateRow(setEpargne, index, 'objectif', e.target.value)}
                />
                <input
                  type="number"
                  placeholder={isEn ? 'Target' : 'Objectif'}
                  value={item.prevu}
                  onChange={(e) => updateRow(setEpargne, index, 'prevu', e.target.value)}
                />
                <input
                  type="number"
                  placeholder={isEn ? 'Saved' : 'Épargné'}
                  value={item.reel}
                  onChange={(e) => updateRow(setEpargne, index, 'reel', e.target.value)}
                />
                {epargne.length > 1 && (
                  <button className="wizard-remove-btn" onClick={() => removeRow(setEpargne, index)}>
                    <i className="fas fa-times"></i>
                  </button>
                )}
              </div>
            ))}
            <button className="wizard-add-btn" onClick={() => addRow(setEpargne, { objectif: '', prevu: '', reel: '' })}>
              <i className="fas fa-plus"></i> {isEn ? 'Add goal' : 'Ajouter un objectif'}
            </button>
          </div>
        </div>
      )
    },
    // Step 5: Résumé
    {
      title: isEn ? 'Your Budget Summary' : 'Résumé de Votre Budget',
      subtitle: isEn ? 'Review and confirm your setup' : 'Vérifiez et confirmez votre configuration',
      content: (
        <div className="wizard-summary">
          <div className="summary-section">
            <div className="summary-header">
              <span className="summary-icon">💰</span>
              <span>{isEn ? 'Income' : 'Revenus'}</span>
            </div>
            <div className="summary-total">
              {revenus.filter(r => r.source && r.prevu).reduce((sum, r) => sum + (parseFloat(r.prevu) || 0), 0).toLocaleString()} €
            </div>
            <div className="summary-items">
              {revenus.filter(r => r.source).map((r, i) => (
                <span key={i} className="summary-item">{r.source}</span>
              ))}
            </div>
          </div>

          <div className="summary-section">
            <div className="summary-header">
              <span className="summary-icon">🏠</span>
              <span>{isEn ? 'Fixed Expenses' : 'Dépenses Fixes'}</span>
            </div>
            <div className="summary-total expense">
              -{depensesFixes.filter(d => d.facture && d.prevu).reduce((sum, d) => sum + (parseFloat(d.prevu) || 0), 0).toLocaleString()} €
            </div>
            <div className="summary-items">
              {depensesFixes.filter(d => d.facture).map((d, i) => (
                <span key={i} className="summary-item">{d.facture}</span>
              ))}
            </div>
          </div>

          <div className="summary-section">
            <div className="summary-header">
              <span className="summary-icon">🛒</span>
              <span>{isEn ? 'Variable Expenses' : 'Dépenses Variables'}</span>
            </div>
            <div className="summary-total expense">
              -{depensesVariables.filter(d => d.achat && d.prevu).reduce((sum, d) => sum + (parseFloat(d.prevu) || 0), 0).toLocaleString()} €
            </div>
            <div className="summary-items">
              {depensesVariables.filter(d => d.achat).map((d, i) => (
                <span key={i} className="summary-item">{d.achat}</span>
              ))}
            </div>
          </div>

          <div className="summary-section">
            <div className="summary-header">
              <span className="summary-icon">🎯</span>
              <span>{isEn ? 'Savings' : 'Épargne'}</span>
            </div>
            <div className="summary-total savings">
              {epargne.filter(e => e.objectif && e.prevu).reduce((sum, e) => sum + (parseFloat(e.prevu) || 0), 0).toLocaleString()} €
            </div>
            <div className="summary-items">
              {epargne.filter(e => e.objectif).map((e, i) => (
                <span key={i} className="summary-item">{e.objectif}</span>
              ))}
            </div>
          </div>

          <div className="summary-balance">
            <span>{isEn ? 'Projected Balance' : 'Solde Prévisionnel'}</span>
            <span className={`balance-amount ${
              (revenus.filter(r => r.prevu).reduce((s, r) => s + (parseFloat(r.prevu) || 0), 0) -
               depensesFixes.filter(d => d.prevu).reduce((s, d) => s + (parseFloat(d.prevu) || 0), 0) -
               depensesVariables.filter(d => d.prevu).reduce((s, d) => s + (parseFloat(d.prevu) || 0), 0) -
               epargne.filter(e => e.prevu).reduce((s, e) => s + (parseFloat(e.prevu) || 0), 0)) >= 0 ? 'positive' : 'negative'
            }`}>
              {(revenus.filter(r => r.prevu).reduce((s, r) => s + (parseFloat(r.prevu) || 0), 0) -
                depensesFixes.filter(d => d.prevu).reduce((s, d) => s + (parseFloat(d.prevu) || 0), 0) -
                depensesVariables.filter(d => d.prevu).reduce((s, d) => s + (parseFloat(d.prevu) || 0), 0) -
                epargne.filter(e => e.prevu).reduce((s, e) => s + (parseFloat(e.prevu) || 0), 0)).toLocaleString()} €
            </span>
          </div>
        </div>
      )
    }
  ];

  if (!visible) return null;

  const currentStepData = steps[step];
  const isLast = step === steps.length - 1;
  const isFirst = step === 0;

  return (
    <div className="wizard-overlay" onClick={(e) => e.target === e.currentTarget && handleSkip()}>
      <div className="wizard-modal">
        <button className="wizard-close" onClick={handleSkip}>
          <i className="fas fa-times"></i>
        </button>

        {/* Progress bar */}
        <div className="wizard-progress">
          <div className="wizard-progress-bar" style={{ width: `${((step + 1) / steps.length) * 100}%` }}></div>
        </div>
        <div className="wizard-step-indicator">
          {isEn ? `Step ${step + 1} of ${steps.length}` : `Étape ${step + 1} sur ${steps.length}`}
        </div>

        {/* Content */}
        <div className="wizard-content">
          <h2 className="wizard-title">{currentStepData.title}</h2>
          <p className="wizard-subtitle">{currentStepData.subtitle}</p>

          <div className="wizard-body">
            {currentStepData.content}
          </div>

          {error && <div className="wizard-error">{error}</div>}
        </div>

        {/* Actions */}
        <div className="wizard-actions">
          {!isFirst && (
            <button className="wizard-btn secondary" onClick={() => setStep(step - 1)} disabled={saving}>
              <i className="fas fa-arrow-left"></i>
              {isEn ? 'Back' : 'Retour'}
            </button>
          )}
          {isFirst && (
            <button className="wizard-btn skip" onClick={handleSkip}>
              {isEn ? 'Skip setup' : 'Passer'}
            </button>
          )}
          <button
            className="wizard-btn primary"
            onClick={isLast ? handleComplete : () => setStep(step + 1)}
            disabled={saving}
          >
            {saving ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                {isEn ? 'Saving...' : 'Sauvegarde...'}
              </>
            ) : isLast ? (
              <>
                {isEn ? 'Create my budget' : 'Créer mon budget'}
                <i className="fas fa-check"></i>
              </>
            ) : (
              <>
                {isEn ? 'Next' : 'Suivant'}
                <i className="fas fa-arrow-right"></i>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingWizard;
