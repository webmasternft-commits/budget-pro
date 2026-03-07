import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ResultCard from './ResultCard';
import demoService from '../services/demoService';
import { unwrapApiPayload } from '../services/api';
import { trackTestCompleted, trackTestStarted, trackToolEvent } from '../lib/analytics';
import FEATURE_FLAGS from '../config/featureFlags';

const EXAMPLE_DATA = {
  income: 2500,
  expenses: 2000,
  savings_balance: 3000,
  debt_monthly_payment: 150,
  debt_total: 5000,
};

const clampInput = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(1_000_000, num));
};

const estimateDebtMonthlyPayment = (totalDebt) => {
  const estimated = Math.round(clampInput(totalDebt) * 0.03);
  return clampInput(estimated);
};

const getWeakestSubscore = (subscores = {}) => Object.entries(subscores)
  .sort((a, b) => Number(a[1]) - Number(b[1]))[0]?.[0] || 'cashflow';

const getDemoMission = (score, gap) => {
  const weakest = getWeakestSubscore(score?.subscores || {});
  const mainCategory = gap?.levers?.[0]?.category || 'vos dépenses variables';
  const missions = {
    cashflow: {
      title: 'Cette semaine, notez toutes vos dépenses pendant 3 jours',
      description: 'Prendre conscience de ses dépenses est la première étape.',
      icon: '📝',
    },
    savings: {
      title: 'Mettez 50 EUR de côté cette semaine',
      description: 'Même un petit montant régulier fait la différence.',
      icon: '🐷',
    },
    debt: {
      title: "Listez toutes vos dettes et leurs taux d'intérêt",
      description: 'Avoir une vue claire est essentiel pour un plan de remboursement.',
      icon: '📋',
    },
    stability: {
      title: `Fixez un plafond pour ${mainCategory}`,
      description: 'Un budget régulier réduit les mauvaises surprises.',
      icon: '📊',
    },
  };
  return missions[weakest];
};

const emotionFromScore = (scoreTotal = 0) => {
  const value = Number(scoreTotal || 0);
  if (value >= 91) return 'boss';
  if (value >= 76) return 'proud';
  if (value >= 61) return 'happy';
  if (value >= 41) return 'focused';
  if (value >= 26) return 'coach';
  return 'motivation';
};

const getLocalizedLevelName = (levelName = '', isEn = false) => {
  const normalized = String(levelName || '').toLowerCase();
  if (isEn) return levelName;
  const map = {
    survivor: 'Survivant',
    spender: 'Depensier',
    saver: 'Epargnant',
    strategist: 'Strategiste',
    sage: 'Sage',
    master: 'Maitre',
  };
  return map[normalized] || levelName;
};

const LandingDemoWidget = ({
  toolSlug = 'simulateur-budget',
  source = 'landing',
}) => {
  const { i18n } = useTranslation();
  const isEn = i18n.language === 'en';
  const navigate = useNavigate();
  const [inputs, setInputs] = useState({ ...EXAMPLE_DATA });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [shareLink, setShareLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [showExitPrompt, setShowExitPrompt] = useState(false);
  const [exitPromptDismissed, setExitPromptDismissed] = useState(false);
  const incomeInputRef = useRef(null);
  const resultCardRef = useRef(null);
  const estimatedDebtPayment = useMemo(
    () => estimateDebtMonthlyPayment(inputs.debt_total),
    [inputs.debt_total]
  );

  const mission = useMemo(() => (result ? getDemoMission(result.score, result.gap) : null), [result]);

  const validate = () => {
    const nextErrors = {};
    if (!Number.isFinite(Number(inputs.income)) || Number(inputs.income) <= 0) {
      nextErrors.income = isEn ? 'Enter your income to calculate your score' : 'Entrez vos revenus pour calculer votre score';
    }
    ['income', 'expenses', 'savings_balance', 'debt_total'].forEach((key) => {
      const value = Number(inputs[key] || 0);
      if (value < 0) nextErrors[key] = isEn ? 'Value must be positive' : 'La valeur doit etre positive';
      if (value > 1_000_000) nextErrors[key] = isEn ? 'Maximum value is 1,000,000' : 'La valeur maximale est 1 000 000';
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    trackTestStarted({ testType: 'financial_health', source });
    trackToolEvent('tool_used', { tool_slug: toolSlug, source, completed: false });
    setStatus('loading');
    setError(null);
    try {
      const payload = {
        income: clampInput(inputs.income),
        expenses: clampInput(inputs.expenses),
        savings_balance: clampInput(inputs.savings_balance || 0),
        debt_total: clampInput(inputs.debt_total || 0),
        // Keep API contract intact while showing only one debt field in UI
        debt_monthly_payment: clampInput(inputs.debt_monthly_payment || estimateDebtMonthlyPayment(inputs.debt_total)),
      };
      const response = await demoService.score(payload);
      const resultPayload = unwrapApiPayload(response);
      setResult(resultPayload);
      setStatus('success');
      trackTestCompleted({ testType: 'financial_health', source, completion: 'success' });
      trackToolEvent('tool_used', { tool_slug: toolSlug, source, completed: true });
      trackToolEvent('tool_result_viewed', {
        tool_slug: toolSlug,
        score: resultPayload.score.score_total,
        level: resultPayload.score.level_name,
      });
      trackToolEvent('gap_viewed', {
        tool_slug: toolSlug,
        potential_savings_rounded: Math.round(resultPayload.gap.potential_savings_per_month / 10) * 10,
      });
    } catch (err) {
      setStatus('error');
      trackTestCompleted({ testType: 'financial_health', source, completion: 'error' });
      setError(err.response?.data?.error || (isEn ? 'Error while running the demo' : 'Erreur pendant le calcul de la demo'));
    }
  };

  const fillExample = () => {
    setInputs({ ...EXAMPLE_DATA });
    setErrors({});
  };

  const handleDebtTotalChange = (event) => {
    const nextTotalDebt = event.target.value;
    setInputs((state) => ({
      ...state,
      debt_total: nextTotalDebt,
      debt_monthly_payment: estimateDebtMonthlyPayment(nextTotalDebt),
    }));
  };

  const gate = (action) => {
    trackToolEvent('signup_clicked', {
      tool_slug: toolSlug,
      placement: action === 'save' ? 'widget_result' : 'teaser_card',
      from: source,
    });
    navigate(`/signup?from=${toolSlug}&action=${action}`);
  };

  useEffect(() => {
    if (!result) return undefined;

    const onBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [result]);

  useEffect(() => {
    if (!result || exitPromptDismissed) return undefined;

    const onMouseOut = (event) => {
      if (event.relatedTarget || event.clientY > 0) return;
      setShowExitPrompt(true);
    };

    document.addEventListener('mouseout', onMouseOut);
    return () => document.removeEventListener('mouseout', onMouseOut);
  }, [result, exitPromptDismissed]);

  useEffect(() => {
    if (!result) return;
    resultCardRef.current?.focus({ preventScroll: true });
  }, [result]);

  const generateShare = async () => {
    if (!result) return;
    const response = await demoService.share({
      score_total: result.score.score_total,
      level_name: result.score.level_name,
      level_number: result.score.level_number,
      potential_savings_monthly: result.gap.potential_savings_per_month,
      potential_score: result.gap.potential_score,
    });
    const sharePayload = unwrapApiPayload(response);
    setShareLink(sharePayload?.share_url || '');
  };

  const onCopy = async () => {
    if (!shareLink) return;
    await navigator.clipboard.writeText(shareLink);
    trackToolEvent('share_clicked', { tool_slug: toolSlug, platform: 'copy_link', score: result?.score?.score_total });
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const focusFormFromResult = useCallback(() => {
    const target = incomeInputRef.current;
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.focus({ preventScroll: true });
  }, []);

  const handleShareClick = useCallback((platform) => {
    trackToolEvent('share_clicked', { tool_slug: toolSlug, platform, score: result?.score?.score_total });
  }, [result?.score?.score_total, toolSlug]);

  return (
    <section id="demo-widget" className="landing-demo-widget">
      <div className="demo-widget-header">
        <h2>{isEn ? 'Calculate your financial health score' : 'Faites le test maintenant'}</h2>
        <p>{isEn ? 'Enter your monthly numbers to get a clear diagnosis in under 30 seconds.' : 'En 30 secondes, obtenez un aperçu simple de votre situation et des idées pour progresser.'}</p>
        <div className="demo-widget-reassurance">
          <span>{isEn ? '100% free' : '100% gratuit'}</span>
          <span>{isEn ? 'No signup required' : 'Sans inscription'}</span>
          <span>{isEn ? 'No data saved' : 'Aucune donnée sauvegardée'}</span>
        </div>
      </div>
      <div className="demo-widget-card">
        <button type="button" className="btn-secondary demo-fill-example" onClick={fillExample}>
          {isEn ? 'Fill with example data' : 'Remplir avec un exemple'}
        </button>
        <form onSubmit={onSubmit} className="demo-widget-form">
          <label className="demo-field">
            <span className="demo-field-title"><i className="fas fa-wallet" aria-hidden="true"></i>{isEn ? 'Net monthly income' : 'Revenus mensuels'}</span>
            <span className="demo-field-helper">{isEn ? 'Your average net income each month.' : 'Votre revenu net moyen par mois.'}</span>
            <input ref={incomeInputRef} id="demo-income" name="income" type="number" min="0" max="1000000" required value={inputs.income} onChange={(e) => setInputs((s) => ({ ...s, income: e.target.value }))} placeholder="Ex : 2 500 €" />
            <span className="demo-field-feedback">{errors.income || ''}</span>
          </label>
          <label className="demo-field">
            <span className="demo-field-title"><i className="fas fa-receipt" aria-hidden="true"></i>{isEn ? 'Total monthly expenses' : 'Dépenses mensuelles'}</span>
            <span className="demo-field-helper">{isEn ? 'Rent, food, transport, subscriptions...' : 'Loyer, courses, transport, abonnements...'}</span>
            <input id="demo-expenses" name="expenses" type="number" min="0" max="1000000" required value={inputs.expenses} onChange={(e) => setInputs((s) => ({ ...s, expenses: e.target.value }))} placeholder="Ex : 2 000 €" />
            <span className="demo-field-feedback">{errors.expenses || ''}</span>
          </label>
          <label className="demo-field">
            <span className="demo-field-title"><i className="fas fa-piggy-bank" aria-hidden="true"></i>{isEn ? 'Available savings' : 'Épargne disponible'}</span>
            <span className="demo-field-helper">{isEn ? 'Your current emergency or savings balance.' : 'Votre épargne de précaution actuelle.'}</span>
            <input id="demo-savings-balance" name="savings_balance" type="number" min="0" max="1000000" value={inputs.savings_balance} onChange={(e) => setInputs((s) => ({ ...s, savings_balance: e.target.value }))} placeholder="Ex : 3 000 €" />
            <span className="demo-field-feedback">{errors.savings_balance || ''}</span>
          </label>
          <label className="demo-field">
            <span className="demo-field-title"><i className="fas fa-credit-card" aria-hidden="true"></i>{isEn ? 'Total debt remaining' : 'Dettes restantes'}</span>
            <span className="demo-field-helper">
              {isEn
                ? `Estimated monthly payment: about ${estimatedDebtPayment.toLocaleString('fr-FR')} €`
                : `Mensualité estimée automatiquement : environ ${estimatedDebtPayment.toLocaleString('fr-FR')} €`}
            </span>
            <input id="demo-debt-total" name="debt_total" type="number" min="0" max="1000000" value={inputs.debt_total} onChange={handleDebtTotalChange} placeholder="Ex : 8 000 €" />
            <span className="demo-field-feedback">{errors.debt_total || ''}</span>
          </label>
          <button type="submit" className="btn-primary demo-submit" disabled={status === 'loading'}>
            {status === 'loading' ? (isEn ? 'Calculating...' : 'Calcul en cours...') : (isEn ? 'Calculate my score' : 'Calculer mon score')}
          </button>
          <p className="demo-cta-reassurance" aria-live="polite">
            100% gratuit • Sans inscription • Aucune donnée sauvegardée
          </p>
          {error && <p className="field-error">{error}</p>}
        </form>
      </div>

      {result && (
        <ResultCard
          ref={resultCardRef}
          result={result}
          isEn={isEn}
          mission={mission}
          shareLink={shareLink}
          copied={copied}
          shareEnabled={FEATURE_FLAGS.SHARE_DEMO_ENABLED}
          getLocalizedLevelName={getLocalizedLevelName}
          emotionFromScore={emotionFromScore}
          onPrimaryAction={() => gate('save')}
          onGenerateShare={generateShare}
          onEditNumbers={focusFormFromResult}
          onOpenExitPrompt={() => setShowExitPrompt(true)}
          onCopy={onCopy}
          onShareClick={handleShareClick}
          onGate={gate}
        />
      )}
      {showExitPrompt && (
        <div className="demo-exit-overlay" role="dialog" aria-modal="true" aria-labelledby="demo-exit-title">
          <div className="demo-exit-modal">
            <h3 id="demo-exit-title">{isEn ? "Don't lose your result" : 'Ne perdez pas votre resultat'}</h3>
            <p>{isEn ? 'Your demo is not saved. Create a free account to keep your score and recommendations.' : 'Votre demo n est pas sauvegardee. Creez un compte gratuit pour conserver votre score et vos recommandations.'}</p>
            <div className="demo-exit-actions">
              <button type="button" className="btn-primary" onClick={() => gate('save')}>
                {isEn ? 'Create my account' : 'Creer mon compte'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setShowExitPrompt(false);
                  setExitPromptDismissed(true);
                }}
              >
                {isEn ? 'Continue without saving' : 'Continuer sans sauvegarder'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default LandingDemoWidget;
