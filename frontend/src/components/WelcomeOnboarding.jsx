import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import './WelcomeOnboarding.css';

const ONBOARDING_KEY = 'budgetpro_onboarding_done';

const WelcomeOnboarding = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  const isEn = i18n.language === 'en';

  useEffect(() => {
    if (!user) return;
    const done = localStorage.getItem(`${ONBOARDING_KEY}_${user.id || user.email}`);
    if (!done) {
      const timer = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const dismiss = () => {
    setVisible(false);
    if (user) {
      localStorage.setItem(`${ONBOARDING_KEY}_${user.id || user.email}`, 'true');
    }
  };

  const steps = [
    {
      icon: 'fa-hand-sparkles',
      title: isEn ? `Welcome, ${user?.firstName}!` : `Bienvenue, ${user?.firstName} !`,
      desc: isEn
        ? 'Your account is ready. Let us show you how to get started in 3 quick steps.'
        : 'Votre compte est prêt. Laissez-nous vous montrer comment démarrer en 3 étapes rapides.',
      visual: '🎉'
    },
    {
      icon: 'fa-wallet',
      title: isEn ? 'Step 1: Add your income' : 'Étape 1 : Ajoutez vos revenus',
      desc: isEn
        ? 'Start by entering your monthly income (salary, freelance, etc.) in the Income section of your budget.'
        : 'Commencez par saisir vos revenus mensuels (salaire, freelance, etc.) dans la section Revenus de votre budget.',
      visual: '💵'
    },
    {
      icon: 'fa-receipt',
      title: isEn ? 'Step 2: Track your expenses' : 'Étape 2 : Suivez vos dépenses',
      desc: isEn
        ? 'Add your fixed expenses (rent, bills) and variable expenses (groceries, dining out). Everything auto-saves!'
        : 'Ajoutez vos dépenses fixes (loyer, factures) et variables (courses, restaurants). Tout se sauvegarde automatiquement !',
      visual: '🏠'
    },
    {
      icon: 'fa-chart-line',
      title: isEn ? 'Step 3: Analyze & save' : 'Étape 3 : Analysez et épargnez',
      desc: isEn
        ? 'Use charts and statistics to understand where your money goes. Set savings goals and watch your progress!'
        : 'Utilisez les graphiques et statistiques pour comprendre où va votre argent. Fixez des objectifs d\'épargne et suivez votre progression !',
      visual: '📊'
    }
  ];

  if (!visible) return null;

  const currentStep = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div className="onboarding-overlay" onClick={(e) => e.target === e.currentTarget && dismiss()}>
      <div className="onboarding-modal">
        <button className="onboarding-close" onClick={dismiss}>
          <i className="fas fa-times"></i>
        </button>

        <div className="onboarding-progress">
          {steps.map((_, i) => (
            <div key={i} className={`onboarding-dot ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`} />
          ))}
        </div>

        <div className="onboarding-visual">{currentStep.visual}</div>

        <div className="onboarding-content">
          <h2>{currentStep.title}</h2>
          <p>{currentStep.desc}</p>
        </div>

        <div className="onboarding-actions">
          {step > 0 && (
            <button className="onboarding-btn secondary" onClick={() => setStep(step - 1)}>
              <i className="fas fa-arrow-left"></i>
              {isEn ? 'Back' : 'Retour'}
            </button>
          )}
          {step === 0 && (
            <button className="onboarding-btn skip" onClick={dismiss}>
              {isEn ? 'Skip' : 'Passer'}
            </button>
          )}
          <button className="onboarding-btn primary" onClick={isLast ? dismiss : () => setStep(step + 1)}>
            {isLast
              ? (isEn ? 'Start managing my budget!' : 'Commencer à gérer mon budget !')
              : (isEn ? 'Next' : 'Suivant')}
            {!isLast && <i className="fas fa-arrow-right"></i>}
            {isLast && <i className="fas fa-rocket"></i>}
          </button>
        </div>

        <div className="onboarding-trial-badge">
          <i className="fas fa-gift"></i>
          {isEn ? '14-day free trial active' : 'Essai gratuit de 14 jours actif'}
        </div>
      </div>
    </div>
  );
};

export default WelcomeOnboarding;
