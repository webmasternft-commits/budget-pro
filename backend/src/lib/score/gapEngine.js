const DISCRETIONARY_CATEGORIES = [
  'restaurants',
  'restaurant',
  'loisirs',
  'sorties',
  'abonnements',
  'shopping',
  'transport',
];

const normalizeCategory = (value) => String(value || '').trim().toLowerCase();

const isDiscretionaryCategory = (category) => {
  const normalized = normalizeCategory(category);
  return DISCRETIONARY_CATEGORIES.some((entry) => normalized.includes(entry));
};

const getSuggestedCutPercent = (amount) => {
  if (amount >= 500) return 20;
  if (amount >= 200) return 15;
  return 10;
};

const mapPotentialLevel = (potential_score) => {
  if (potential_score <= 25) return 'Survivor';
  if (potential_score <= 40) return 'Spender';
  if (potential_score <= 60) return 'Saver';
  if (potential_score <= 75) return 'Strategist';
  if (potential_score <= 90) return 'Sage';
  return 'Master';
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const computeFinancialGap = (input, scoreResult) => {
  const expenses = Number(input.expenses || 0);
  const byCategory = input.expenses_by_category;
  const levers = [];
  let potential_savings_per_month = 0;

  if (byCategory && typeof byCategory === 'object' && Object.keys(byCategory).length > 0) {
    Object.entries(byCategory).forEach(([category, amount]) => {
      const safeAmount = Number(amount || 0);
      if (!Number.isFinite(safeAmount) || safeAmount <= 0) return;
      if (!isDiscretionaryCategory(category)) return;

      const suggested_cut_percent = getSuggestedCutPercent(safeAmount);
      const suggested_cut = Math.round((safeAmount * suggested_cut_percent) / 100);

      if (suggested_cut <= 0) return;

      levers.push({
        category,
        current_amount: safeAmount,
        suggested_cut,
        suggested_cut_percent,
        confidence: 'high',
      });
    });

    levers.sort((a, b) => b.suggested_cut - a.suggested_cut);
    potential_savings_per_month = levers.reduce((sum, lever) => sum + lever.suggested_cut, 0);
    if (potential_savings_per_month > 300) {
      const ratio = 300 / potential_savings_per_month;
      let adjustedTotal = 0;
      levers.forEach((lever) => {
        lever.suggested_cut = Math.max(1, Math.round(lever.suggested_cut * ratio));
        lever.suggested_cut_percent = Math.round((lever.suggested_cut / lever.current_amount) * 100);
        adjustedTotal += lever.suggested_cut;
      });
      potential_savings_per_month = adjustedTotal;
    }
  } else if (expenses > 0) {
    potential_savings_per_month = Math.min(200, Math.round(expenses * 0.05));
    if (potential_savings_per_month > 0) {
      levers.push({
        category: 'dépenses variables',
        current_amount: expenses,
        suggested_cut: potential_savings_per_month,
        suggested_cut_percent: Math.round((potential_savings_per_month / expenses) * 100),
        confidence: 'low',
      });
    }
  }

  potential_savings_per_month = Math.max(0, Math.round(potential_savings_per_month));
  const potential_savings_per_year = potential_savings_per_month * 12;
  const estimated_points_gain = Math.min(20, Math.floor(potential_savings_per_month / 50) * 3);
  const potential_score = clamp((scoreResult?.score_total || 0) + estimated_points_gain, 0, 100);
  const potentialLevelName = mapPotentialLevel(potential_score);

  const gap_messages = levers.map((lever) => (
    `En réduisant ${lever.category} de ${lever.suggested_cut}€/mois (${lever.suggested_cut_percent}%), vous pourriez économiser ${lever.suggested_cut * 12}€/an.`
  ));
  gap_messages.push(`Score potentiel estimé : ${potential_score}/100 (${potentialLevelName}).`);

  return {
    potential_savings_per_month,
    potential_savings_per_year,
    potential_score,
    levers,
    gap_messages,
  };
};

export default {
  computeFinancialGap,
};
