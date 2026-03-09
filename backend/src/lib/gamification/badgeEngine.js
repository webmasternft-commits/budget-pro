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

  push('premier-mois-complet', Number(context.daily_streak_current || 0) >= 30);
  push('provisions-blindees', Number(context.provision_months_cover || 0) >= 3);
  push('diversifie', context.diversification_ok_3m === true);
  push('objectif-tjm', context.revenue_goal_hit === true);
  push('ponctuel', context.charges_paid_on_time_quarter === true);
  push('tiger-mode', context.health_score_80_3m === true);
  push('un-an-freelance-maitrise', context.active_since_12m === true);
  push('croissance', context.revenue_growth_3m === true);

  return awards;
};

export default {
  evaluateBadges,
};
