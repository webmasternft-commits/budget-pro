import { useMemo, useState } from 'react';
import TigerMascot from './TigerMascot';
import ScoreCircle from './ScoreCircle';
import ScoreBar from './ScoreBar';

const EXAMPLE_VALUES = {
  income: '2500',
  expenses: '2000',
  savings: '3000',
  debt: '150',
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const mapLevel = (score) => {
  if (score <= 25) return { key: 'survivor', name: 'Survivor', number: 1 };
  if (score <= 40) return { key: 'spender', name: 'Spender', number: 2 };
  if (score <= 60) return { key: 'saver', name: 'Saver', number: 3 };
  if (score <= 75) return { key: 'strategist', name: 'Strategist', number: 4 };
  if (score <= 90) return { key: 'sage', name: 'Sage', number: 5 };
  return { key: 'master', name: 'Master', number: 6 };
};

const emotionFromScore = (score) => {
  if (score <= 25) return 'alert';
  if (score <= 40) return 'focused';
  if (score <= 60) return 'proud';
  if (score <= 75) return 'happy';
  return 'celebrate';
};

const cashflowPoints = (income, expenses) => {
  const rate = (income - expenses) / income;
  if (rate <= -0.1) return 0;
  if (rate <= 0) return 10;
  if (rate <= 0.1) return 18;
  if (rate <= 0.2) return 22;
  return 25;
};

const savingsPoints = (savings, expenses) => {
  if (expenses === 0 && savings > 0) return 25;
  const months = expenses > 0 ? savings / expenses : 0;
  if (months < 0.5) return 0;
  if (months < 1) return 8;
  if (months < 2) return 14;
  if (months < 3) return 19;
  if (months < 6) return 23;
  return 25;
};

const debtPoints = (income, debt) => {
  const ratio = income > 0 ? debt / income : 0;
  if (ratio >= 0.45) return 0;
  if (ratio >= 0.35) return 8;
  if (ratio >= 0.25) return 14;
  if (ratio >= 0.15) return 20;
  if (ratio >= 0.05) return 23;
  return 25;
};

const DemoWidget = () => {
  const [inputs, setInputs] = useState({ income: '', expenses: '', savings: '', debt: '' });
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState({});

  const hasErrors = useMemo(() => Object.values(errors).some(Boolean), [errors]);

  const validate = () => {
    const nextErrors = {};
    const max = 1_000_000;
    const income = Number(inputs.income || 0);
    const expenses = Number(inputs.expenses || 0);
    const savings = Number(inputs.savings || 0);
    const debt = Number(inputs.debt || 0);

    if (!inputs.income || income <= 0) nextErrors.income = 'Le revenu est requis et doit être supérieur à 0.';
    if (income > max) nextErrors.income = 'Le revenu ne peut pas dépasser 1 000 000.';
    if (inputs.expenses === '') nextErrors.expenses = 'Les dépenses sont requises.';
    if (expenses < 0) nextErrors.expenses = 'Les dépenses doivent être positives.';
    if (expenses > max) nextErrors.expenses = 'Les dépenses ne peuvent pas dépasser 1 000 000.';
    if (savings < 0 || savings > max) nextErrors.savings = "L'épargne doit être comprise entre 0 et 1 000 000.";
    if (debt < 0 || debt > max) nextErrors.debt = 'La dette doit être comprise entre 0 et 1 000 000.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (key, value) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const loadExample = () => {
    setInputs(EXAMPLE_VALUES);
    setErrors({});
  };

  const compute = () => {
    if (!validate()) return;
    const income = Number(inputs.income || 0);
    const expenses = Number(inputs.expenses || 0);
    const savings = Number(inputs.savings || 0);
    const debt = Number(inputs.debt || 0);
    setStatus('loading');

    window.setTimeout(() => {
      const cashflow = cashflowPoints(income, expenses);
      const saving = savingsPoints(savings, expenses);
      const debtScore = debtPoints(income, debt);
      const stability = 15;
      const total = clamp(cashflow + saving + debtScore + stability, 0, 100);
      const level = mapLevel(total);
      const monthlyGap = Math.round(expenses * 0.08);

      setResult({
        score: total,
        level,
        bars: [
          { label: 'Cashflow', value: cashflow, max: 25, color: '#0D9488' },
          { label: 'Épargne', value: saving, max: 25, color: '#10B981' },
          { label: 'Dettes', value: debtScore, max: 25, color: '#F59E0B' },
          { label: 'Stabilité', value: stability, max: 25, color: '#9CA3AF' },
        ],
        monthlyGap,
        yearlyGap: monthlyGap * 12,
      });
      setStatus('success');
    }, 520);
  };

  return (
    <div className="lp-demo-card">
      <div className="lp-demo-grid">
        <section className="lp-demo-form">
          <div className="lp-demo-form__head">
            <h3>Vos données</h3>
            <button type="button" onClick={loadExample} className="lp-chip-btn">
              📋 Données d'exemple
            </button>
          </div>

          <DemoField label="💰 Revenus mensuels nets" name="income" value={inputs.income} onChange={handleChange} error={errors.income} required />
          <DemoField label="🛒 Dépenses mensuelles" name="expenses" value={inputs.expenses} onChange={handleChange} error={errors.expenses} required />
          <DemoField label="🐷 Épargne disponible" name="savings" value={inputs.savings} onChange={handleChange} error={errors.savings} />
          <DemoField label="📋 Mensualité de dettes" name="debt" value={inputs.debt} onChange={handleChange} error={errors.debt} />

          <button type="button" className="lp-btn lp-btn--primary lp-btn--block" onClick={compute}>
            Calculer mon score →
          </button>
          {hasErrors && <p className="lp-form-error">Corrigez les champs en erreur pour continuer.</p>}
        </section>

        <section className="lp-demo-result" aria-live="polite">
          {status === 'idle' && (
            <div className="lp-result-idle">
              <TigerMascot emotion="coach" size={140} />
              <p>Remplissez vos données pour découvrir votre score de santé financière 🐯</p>
            </div>
          )}

          {status === 'loading' && (
            <div className="lp-result-loading">
              <div className="lp-spinner" />
              <p>Le Tigre analyse vos finances...</p>
            </div>
          )}

          {status === 'success' && result && (
            <div className="lp-result-success">
              <TigerMascot emotion={emotionFromScore(result.score)} size={120} animate={false} />
              <ScoreCircle score={result.score} level={result.level.key} />
              <div className={`lp-level-badge lp-level-badge--${result.level.key}`}>
                🐯 Niveau {result.level.name} ({result.level.number}/6)
              </div>
              <div className="lp-score-bars">
                {result.bars.map((bar) => (
                  <ScoreBar key={bar.label} {...bar} />
                ))}
              </div>
              <div className="lp-gap-box">
                <h4>💡 Financial Gap</h4>
                <p>Économie potentielle : ~{result.monthlyGap}€/mois · ~{result.yearlyGap}€/an</p>
              </div>
              <button type="button" className="lp-btn lp-btn--primary lp-btn--block">
                Créer mon compte pour sauvegarder
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

const DemoField = ({ label, name, value, onChange, error, required = false }) => (
  <label className="lp-field">
    <span>
      {label} {required && '*'}
    </span>
    <div className="lp-field__control">
      <input
        type="number"
        min="0"
        step="1"
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        placeholder="Ex : 2 500"
        inputMode="numeric"
      />
      <em>€</em>
    </div>
    {error && <small>{error}</small>}
  </label>
);

export default DemoWidget;
