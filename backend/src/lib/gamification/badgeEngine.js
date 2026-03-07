import { BADGE_DEFINITIONS } from './badgeCatalog.js';

const asSet = (value) => (value instanceof Set ? value : new Set(value || []));

const findBadge = (slug) => BADGE_DEFINITIONS.find((item) => item.slug === slug);

const makeAward = (slug) => {
  const badge = findBadge(slug);
  if (!badge) return null;
  return {
    badge_slug: badge.slug,
    badge_title: badge.title,
    rarity: badge.rarity,
  };
};

export const evaluateBadges = (context) => {
  const already = asSet(context.already_earned_slugs);
  const awards = [];
  const push = (slug, condition) => {
    if (!condition) return;
    if (already.has(slug)) return;
    const award = makeAward(slug);
    if (!award) return;
    awards.push(award);
  };

  const score = context.score || {};
  const previousScore = context.previous_score || null;
  const gap = context.gap || {};
  const previousGap = context.previous_gap || null;

  const cashflow = Number(score.metrics?.cashflow || 0);
  const cashflowRate = Number(score.metrics?.cashflow_rate || 0);
  const savingsBalance = Number(score.metrics?.savings_balance || score.input?.savings_balance || 0);
  const savingsMonths = Number(score.metrics?.savings_months || 0);
  const debtRatio = Number(score.metrics?.debt_ratio || 0);
  const debtTotal = Number(score.metrics?.debt_total || score.input?.debt_total || 0);
  const previousDebtTotal = Number(previousScore?.metrics?.debt_total || previousScore?.input?.debt_total || 0);
  const stabilityVariation = Number(score.metrics?.stability_variation ?? 1);
  const previousScoreTotal = previousScore ? Number(previousScore.score_total || 0) : null;
  const scoreDiff = previousScoreTotal == null ? null : Number(score.score_total || 0) - previousScoreTotal;
  const currentPotentialSavings = Number(gap.potential_savings_per_month || 0);
  const previousPotentialSavings = previousGap ? Number(previousGap.potential_savings_per_month || 0) : null;

  push('premier-mois-positif', cashflow > 0 && context.had_positive_cashflow_before !== true);
  push('cashflow-fort', cashflowRate >= 0.2);
  push('epargne-1000', savingsBalance >= 1000);
  push('epargne-3-mois', savingsMonths >= 3);
  push('epargne-6-mois', savingsMonths >= 6);
  push('dette-saine', debtTotal > 0 && debtRatio < 0.15);
  push('zero-dette', debtTotal === 0 && previousDebtTotal > 0);
  push('budget-stable', context.stability_3m_consecutive === true || stabilityVariation < 0.1);
  push('progression-5', scoreDiff != null && scoreDiff >= 5);
  push('progression-15', scoreDiff != null && scoreDiff >= 15);
  push('gap-reduit', previousPotentialSavings != null && currentPotentialSavings < previousPotentialSavings);
  push('premiere-mission', Number(context.missions_completed_total || 0) >= 1);
  const weeklyStreakCurrent = Number(
    context.weekly_streak_current ?? context.consecutive_mission_weeks ?? 0
  );
  const dailyStreakCurrent = Number(context.daily_streak_current || 0);
  push('weekly-streak-4', weeklyStreakCurrent >= 4);
  push('weekly-streak-12', weeklyStreakCurrent >= 12);
  push('streak-3-jours', dailyStreakCurrent >= 3);
  push('streak-7-jours', dailyStreakCurrent >= 7);
  push('streak-14-jours', dailyStreakCurrent >= 14);
  push('streak-30-jours', dailyStreakCurrent >= 30);
  push('streak-90-jours', dailyStreakCurrent >= 90);
  push('streak-365-jours', dailyStreakCurrent >= 365);
  push('niveau-strategist', Number(score.level_number || 0) >= 4);
  push('niveau-master', Number(score.level_number || 0) === 6);

  return awards;
};

export default {
  evaluateBadges,
};
