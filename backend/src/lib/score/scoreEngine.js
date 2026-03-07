const LEVELS = [
  { min: 0, max: 25, level_name: 'Survivor', level_number: 1 },
  { min: 26, max: 40, level_name: 'Spender', level_number: 2 },
  { min: 41, max: 60, level_name: 'Saver', level_number: 3 },
  { min: 61, max: 75, level_name: 'Strategist', level_number: 4 },
  { min: 76, max: 90, level_name: 'Sage', level_number: 5 },
  { min: 91, max: 100, level_name: 'Master', level_number: 6 },
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const stddev = (values) => {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
};

const assertValidNumber = (value, field) => {
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isFinite(value)) {
    throw new Error(`Champ invalide: ${field}`);
  }
  if (value < 0) {
    throw new Error(`Champ invalide (négatif): ${field}`);
  }
};

const assertScoreInput = (input) => {
  assertValidNumber(input.income, 'income');
  assertValidNumber(input.expenses, 'expenses');
  assertValidNumber(input.savings_balance, 'savings_balance');
  assertValidNumber(input.debt_total, 'debt_total');
  assertValidNumber(input.debt_monthly_payment, 'debt_monthly_payment');
  if (!Array.isArray(input.expenses_last_3_months)) {
    throw new Error('Champ invalide: expenses_last_3_months');
  }
  input.expenses_last_3_months.forEach((value, index) => assertValidNumber(value, `expenses_last_3_months[${index}]`));
};

const cashflowSubscore = (income, expenses) => {
  const cashflow = income - expenses;
  const cashflow_rate = income > 0 ? cashflow / income : 0;
  let score = 0;

  if (cashflow_rate <= -0.1) score = 0;
  else if (cashflow_rate <= 0) score = 10;
  else if (cashflow_rate <= 0.1) score = 18;
  else if (cashflow_rate <= 0.2) score = 22;
  else score = 25;

  return { score, cashflow, cashflow_rate };
};

const savingsSubscore = (savings_balance, expenses) => {
  let savings_months = 0;
  if (expenses > 0) {
    savings_months = savings_balance / expenses;
  } else if (savings_balance > 0) {
    savings_months = Infinity;
  }

  let score = 0;
  if (savings_months === Infinity) score = 25;
  else if (savings_months < 0.5) score = 0;
  else if (savings_months < 1) score = 8;
  else if (savings_months < 2) score = 14;
  else if (savings_months < 3) score = 19;
  else if (savings_months < 6) score = 23;
  else score = 25;

  return { score, savings_months };
};

const debtSubscore = (income, debt_monthly_payment) => {
  // Spécification demandée: income=0 -> ratio 0 pour éviter crash.
  const debt_ratio = income > 0 ? debt_monthly_payment / income : 0;
  let score = 0;

  if (debt_ratio >= 0.45) score = 0;
  else if (debt_ratio >= 0.35) score = 8;
  else if (debt_ratio >= 0.25) score = 14;
  else if (debt_ratio >= 0.15) score = 20;
  else if (debt_ratio >= 0.05) score = 23;
  else score = 25;

  return { score, debt_ratio };
};

const stabilitySubscore = (expenses_last_3_months) => {
  if (!Array.isArray(expenses_last_3_months) || expenses_last_3_months.length < 3) {
    return { score: 15, stability_variation: null, is_fallback: true };
  }

  const mean = expenses_last_3_months.reduce((sum, value) => sum + value, 0) / expenses_last_3_months.length;
  if (mean === 0) {
    return { score: 15, stability_variation: null, is_fallback: true };
  }

  const variation = stddev(expenses_last_3_months) / mean;
  let score = 0;
  if (variation >= 0.3) score = 0;
  else if (variation >= 0.2) score = 8;
  else if (variation >= 0.1) score = 16;
  else if (variation >= 0.05) score = 21;
  else score = 25;

  return { score, stability_variation: variation, is_fallback: false };
};

const explainCashflow = (score, cashflow_rate) => {
  const percent = Math.round(cashflow_rate * 100);
  if (score >= 22) return `Bon cashflow : vous épargnez environ ${percent}% de vos revenus.`;
  if (score >= 18) return `Cashflow correct : vous dégagez environ ${percent}% de marge.`;
  if (score >= 10) return `Cashflow fragile : votre marge mensuelle est très faible (${percent}%).`;
  return `Cashflow négatif : vos dépenses dépassent vos revenus d'environ ${Math.abs(percent)}%.`;
};

const explainSavings = (score, savings_months) => {
  if (savings_months === Infinity) return 'Épargne de précaution excellente : vos dépenses mensuelles sont couvertes.';
  if (score >= 23) return `Très bon matelas de sécurité : environ ${savings_months.toFixed(1)} mois de dépenses couverts.`;
  if (score >= 19) return `Matelas correct : environ ${savings_months.toFixed(1)} mois de dépenses couverts.`;
  if (score >= 8) return 'Épargne de précaution limitée : moins de deux mois de dépenses couvertes.';
  return "Épargne de précaution faible : moins d'un demi-mois de dépenses couvert.";
};

const explainDebt = (score, debt_ratio) => {
  const percent = Math.round(debt_ratio * 100);
  if (score === 25) return 'Aucune dette significative, excellent.';
  if (score >= 20) return `Dette maîtrisée : mensualités autour de ${percent}% des revenus.`;
  if (score >= 14) return `Dette modérée : mensualités autour de ${percent}% des revenus.`;
  if (score >= 8) return `Dette lourde : mensualités autour de ${percent}% des revenus.`;
  return `Dette très lourde : mensualités autour de ${percent}% des revenus.`;
};

const explainStability = (score, variation, is_fallback) => {
  if (is_fallback) return "Pas assez d'historique pour évaluer la stabilité — score neutre appliqué.";
  const percent = Math.round(variation * 100);
  if (score >= 21) return `Dépenses très stables : variation d'environ ${percent}% sur 3 mois.`;
  if (score >= 16) return `Dépenses assez régulières : variation d'environ ${percent}% sur 3 mois.`;
  if (score >= 8) return `Dépenses volatiles : variation d'environ ${percent}% sur 3 mois.`;
  return `Dépenses très irrégulières : variation d'environ ${percent}% sur 3 mois.`;
};

export const mapScoreToLevel = (score_total) => {
  const level = LEVELS.find((entry) => score_total >= entry.min && score_total <= entry.max);
  return level || LEVELS[0];
};

export const computeFinancialScore = (input) => {
  assertScoreInput(input);

  const cashflowData = cashflowSubscore(input.income, input.expenses);
  const savingsData = savingsSubscore(input.savings_balance, input.expenses);
  const debtData = debtSubscore(input.income, input.debt_monthly_payment);
  const stabilityData = stabilitySubscore(input.expenses_last_3_months);

  const score_total = clamp(
    Math.round(cashflowData.score + savingsData.score + debtData.score + stabilityData.score),
    0,
    100
  );

  const level = mapScoreToLevel(score_total);

  return {
    score_total,
    subscores: {
      cashflow: cashflowData.score,
      savings: savingsData.score,
      debt: debtData.score,
      stability: stabilityData.score,
    },
    level_name: level.level_name,
    level_number: level.level_number,
    explanations: [
      explainCashflow(cashflowData.score, cashflowData.cashflow_rate),
      explainSavings(savingsData.score, savingsData.savings_months),
      explainDebt(debtData.score, debtData.debt_ratio),
      explainStability(stabilityData.score, stabilityData.stability_variation, stabilityData.is_fallback),
    ],
    metrics: {
      cashflow: cashflowData.cashflow,
      cashflow_rate: cashflowData.cashflow_rate,
      savings_months: savingsData.savings_months,
      debt_ratio: debtData.debt_ratio,
      stability_variation: stabilityData.stability_variation,
    },
  };
};

export default {
  computeFinancialScore,
  mapScoreToLevel,
};
