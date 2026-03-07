export const resolveTigerEmotion = (context = {}) => {
  const c = context || {};
  const dailyMilestone = c.daily_streak_milestone === true;
  const weeklyMilestone = c.weekly_streak_milestone === true;
  const legacyMilestone = c.streak_milestone === true;
  const dailyRisk = c.daily_streak_at_risk === true;
  const weeklyRisk = c.weekly_streak_at_risk === true;
  const legacyRisk = c.streak_at_risk === true;

  if (c.is_over_budget === true) return 'alert';
  if (c.mission_completed === true) return 'celebrate';
  if (c.badge_earned === true) return 'celebrate';
  if (dailyMilestone || weeklyMilestone || legacyMilestone) return 'boss';
  if (dailyRisk || weeklyRisk || legacyRisk) return 'motivation';
  if (c.bill_paid === true) return 'bill_paid';
  if (c.has_tax_category === true) return 'tax_ouch';
  if (c.current_page === 'coach') return 'coach';
  if (c.current_page === 'analysis') return 'focused';
  if (c.streak_maintained === true) return 'proud';
  if (c.savings_up === true) return 'happy';
  if (typeof c.score_change === 'number' && c.score_change > 0) return 'proud';
  if (typeof c.score_change === 'number' && c.score_change < 0) return 'motivation';
  if (c.is_demo === true) return 'happy';
  return 'proud';
};

export default {
  resolveTigerEmotion,
};
