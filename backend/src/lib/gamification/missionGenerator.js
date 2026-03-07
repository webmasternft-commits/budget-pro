const MILESTONES = [5, 10, 20, 50];

const roundMissionAmount = (value) => {
  if (!Number.isFinite(value) || value <= 0) return 5;
  let closest = MILESTONES[0];
  for (const step of MILESTONES) {
    if (Math.abs(step - value) < Math.abs(closest - value)) closest = step;
  }
  return closest;
};

const buildMission = (slug, title, description, target) => ({
  slug,
  title,
  description,
  target,
  progress: {},
  status: 'active',
});

export const generateWeeklyMissions = (input) => {
  const missions = [];
  const hasGapLevers = Array.isArray(input.gap?.levers) && input.gap.levers.length > 0;
  const topLever = hasGapLevers ? input.gap.levers[0] : null;
  const savingsMonths = Number(input.score?.metrics?.savings_months || 0);
  const categories = input.expenses_by_category || {};
  const hasSubscriptions = Object.keys(categories).some((key) => String(key).toLowerCase().includes('abonnement'));

  // 1) Toujours une mission d'engagement
  missions.push(buildMission(
    'check-score',
    'Consulter mon score cette semaine',
    'Passez par votre score BudgetPro pour suivre votre progression.',
    { action: 'view_score' }
  ));

  // 2) Mission financière prioritaire basée sur le gap
  if (topLever?.category) {
    missions.push(buildMission(
      'reduce-category',
      `Reduire ${topLever.category} de 10%`,
      `Essayez une reduction douce sur ${topLever.category} cette semaine.`,
      { type: 'reduce_category', category: topLever.category, target_percent: 10 }
    ));
  } else if (savingsMonths < 1) {
    const amount = roundMissionAmount(Number(input.gap?.potential_savings_per_month || 20) / 4);
    missions.push(buildMission(
      'save-fixed-amount',
      `Mettre ${amount} EUR de cote cette semaine`,
      'Un petit montant regulier suffit pour lancer la dynamique.',
      { amount }
    ));
  } else {
    missions.push(buildMission(
      'no-spend-day',
      '1 journee sans depense superflue',
      'Choisissez une journee simple pour consolider vos habitudes.',
      { days: 1 }
    ));
  }

  // 3) Troisième mission contextuelle
  if (input.has_debt) {
    missions.push(buildMission(
      'reduce-debt-payment',
      'Faire un remboursement supplementaire',
      'Un petit effort additionnel peut accelerer la baisse de votre dette.',
      { action: 'extra_payment' }
    ));
  } else if (!input.has_budget_goal) {
    missions.push(buildMission(
      'set-budget-goal',
      'Fixer un objectif de budget mensuel',
      'Definissez un cap simple pour guider vos decisions du mois.',
      { action: 'set_goal' }
    ));
  } else if (hasSubscriptions) {
    missions.push(buildMission(
      'review-subscriptions',
      'Passer en revue mes abonnements',
      'Gardez uniquement les abonnements qui vous servent vraiment.',
      { action: 'review' }
    ));
  } else {
    missions.push(buildMission(
      'track-3-days',
      'Saisir ses depenses 3 jours cette semaine',
      'Trois jours suffisent pour reprendre un bon rythme de suivi.',
      { count: 0, goal: 3 }
    ));
  }

  return missions.slice(0, 3);
};

export default {
  generateWeeklyMissions,
};
