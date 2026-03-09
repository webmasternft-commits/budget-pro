export const normalizeBillingCycle = (value) => {
  const safeValue = String(value || '').toLowerCase();
  if (safeValue === 'annual' || safeValue === 'yearly' || safeValue === 'year') {
    return 'annual';
  }
  return 'monthly';
};

export const resolveCheckoutPlanFromIntent = ({ rawPlan, displayPlan }) => {
  const safeRawPlan = String(rawPlan || '').toLowerCase();
  const safeDisplayPlan = String(displayPlan || '').toLowerCase();

  if (safeDisplayPlan === 'essential') return 'essential';
  if (safeDisplayPlan === 'pro') return 'pro';

  // Compatibilité legacy: anciens slugs Stripe
  if (safeRawPlan === 'enterprise') return 'pro';
  if (safeRawPlan === 'essential') return 'essential';
  if (safeRawPlan === 'pro') return 'pro';

  return null;
};
