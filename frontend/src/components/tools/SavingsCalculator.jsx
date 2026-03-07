import { useMemo, useState } from 'react';
import TigerMascot from '../TigerMascot';
import { trackToolEvent } from '../../lib/analytics';

const toEuro = (value) => `${Math.round(value).toLocaleString('fr-FR')} €`;

const savingsSubscore = (months) => {
  if (!Number.isFinite(months)) return 25;
  if (months < 0.5) return 0;
  if (months < 1) return 8;
  if (months < 2) return 14;
  if (months < 3) return 19;
  if (months < 6) return 23;
  return 25;
};

const SavingsCalculator = () => {
  const [expenses, setExpenses] = useState(2000);
  const [current, setCurrent] = useState(1500);
  const [monthly, setMonthly] = useState(200);
  const [targetMonths, setTargetMonths] = useState(3);
  const [computed, setComputed] = useState(false);

  const result = useMemo(() => {
    const objective = Number(expenses) * Number(targetMonths);
    const progress = objective > 0 ? Math.min(100, (Number(current) / objective) * 100) : 0;
    const remaining = Math.max(0, objective - Number(current));
    const etaMonths = Number(monthly) > 0 ? Math.ceil(remaining / Number(monthly)) : Infinity;
    const monthsCovered = Number(expenses) > 0 ? Number(current) / Number(expenses) : 0;
    return {
      objective,
      progress,
      remaining,
      etaMonths,
      monthsCovered,
      subscore: savingsSubscore(monthsCovered),
    };
  }, [expenses, current, monthly, targetMonths]);

  const emotion = result.progress >= 100 ? 'celebrate' : result.progress >= 50 ? 'happy' : 'coach';
  const tigerLevel = result.monthsCovered >= 6 ? 'master' : result.monthsCovered >= 3 ? 'sage' : result.monthsCovered >= 2 ? 'strategist' : result.monthsCovered >= 1 ? 'saver' : 'spender';

  const compute = () => {
    setComputed(true);
    trackToolEvent('tool_used', { tool_slug: 'simulateur-epargne', source: 'direct', completed: true });
    trackToolEvent('tool_result_viewed', { tool_slug: 'simulateur-epargne' });
  };

  return (
    <div>
      <div className="demo-widget-form">
        <label>
          Dépenses mensuelles totales
          <input type="number" min="0" value={expenses} onChange={(e) => setExpenses(Number(e.target.value || 0))} />
        </label>
        <label>
          Épargne actuelle
          <input type="number" min="0" value={current} onChange={(e) => setCurrent(Number(e.target.value || 0))} />
        </label>
        <label>
          Capacité d'épargne mensuelle
          <input type="number" min="0" value={monthly} onChange={(e) => setMonthly(Number(e.target.value || 0))} />
        </label>
        <label>
          Objectif en mois de réserve
          <select value={targetMonths} onChange={(e) => setTargetMonths(Number(e.target.value))}>
            {[1, 2, 3, 6, 12].map((value) => <option key={value} value={value}>{value} mois</option>)}
          </select>
        </label>
      </div>
      <button className="btn-primary" onClick={compute} type="button">Calculer mon plan d'épargne</button>

      {computed && (
        <div className="demo-result">
          <TigerMascot level={tigerLevel} emotion={emotion} size="md" />
          <p>Objectif d'épargne: <strong>{toEuro(result.objective)}</strong></p>
          <p>Progression actuelle: <strong>{result.progress.toFixed(1)}%</strong></p>
          <p>Reste à épargner: <strong>{toEuro(result.remaining)}</strong></p>
          <p>
            Temps estimé:{' '}
            <strong>{Number.isFinite(result.etaMonths) ? `${result.etaMonths} mois` : 'Infini (capacité = 0 €/mois)'}</strong>
          </p>
          <p>Sous-score épargne BudgetPro: <strong>{result.subscore}/25</strong></p>
        </div>
      )}
    </div>
  );
};

export default SavingsCalculator;
