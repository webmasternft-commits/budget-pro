import crypto from 'crypto';

const LEVELS = [
  { number: 1, name: 'Survivor', threshold: 0, next: 26 },
  { number: 2, name: 'Spender', threshold: 26, next: 41 },
  { number: 3, name: 'Saver', threshold: 41, next: 61 },
  { number: 4, name: 'Strategist', threshold: 61, next: 76 },
  { number: 5, name: 'Sage', threshold: 76, next: 91 },
  { number: 6, name: 'Master', threshold: 91, next: null },
];

const monthLabel = (date = new Date()) => {
  const months = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'];
  return `${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
};

const round10 = (value) => Math.round(Number(value || 0) / 10) * 10;

const topCategoriesPercent = (expensesByCategory = {}) => {
  const entries = Object.entries(expensesByCategory).map(([category, value]) => [category, Number(value || 0)])
    .filter(([, value]) => value > 0);
  const total = entries.reduce((sum, [, value]) => sum + value, 0);
  if (!total) return [];
  return entries
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([category, value]) => ({
      category,
      percent_of_total: Number(((value / total) * 100).toFixed(1)),
    }));
};

export const buildCoachInput = (score, gap, metrics, streak, missions, options = {}) => {
  const currentLevel = LEVELS.find((item) => item.name === score.level_name) || LEVELS[0];
  const next = LEVELS.find((item) => item.number === currentLevel.number + 1) || null;
  const pointsToNext = next ? Math.max(0, next.threshold - Number(score.score_total || 0)) : 0;
  const expensesByCategory = metrics?.expenses_by_category || score.metrics?.expenses_by_category || {};
  const levers = Array.isArray(gap?.levers) ? gap.levers : [];

  return {
    score_total: Number(score.score_total || 0),
    subscores: {
      cashflow: Number(score.subscores?.cashflow || 0),
      savings: Number(score.subscores?.savings || 0),
      debt: Number(score.subscores?.debt || 0),
      stability: Number(score.subscores?.stability || 0),
    },
    level_name: score.level_name,
    level_number: Number(score.level_number || 1),
    cashflow_rate: Number(score.metrics?.cashflow_rate || 0),
    savings_months: Number(score.metrics?.savings_months || 0),
    debt_ratio: Number(score.metrics?.debt_ratio || 0),
    stability_variation: Number.isFinite(Number(score.metrics?.stability_variation))
      ? Number(score.metrics?.stability_variation)
      : null,
    potential_savings_monthly_rounded: round10(gap?.potential_savings_per_month || 0),
    potential_score: Number(gap?.potential_score || score.score_total || 0),
    top_levers: levers.slice(0, 3).map((lever) => ({
      category: String(lever.category || 'autres'),
      suggested_cut_percent: Number(lever.suggested_cut_percent || 0),
      confidence: String(lever.confidence || 'low'),
    })),
    top_categories_percent: topCategoriesPercent(expensesByCategory),
    points_to_next_level: pointsToNext,
    next_level_name: next ? next.name : 'Master',
    streak_daily: Number(streak?.daily?.current || 0),
    streak_weekly: Number(streak?.weekly?.current || 0),
    missions_completed_this_week: Number(missions?.completed || 0),
    missions_total_this_week: Number(missions?.total || 0),
    month: options.month || monthLabel(options.now),
    is_first_report: Boolean(options.is_first_report),
  };
};

export const hashCoachInput = (input) => {
  const stable = JSON.stringify(input);
  return crypto.createHash('sha256').update(stable).digest('hex');
};

export default {
  buildCoachInput,
  hashCoachInput,
};
