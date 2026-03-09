export type SubscriptionPlan = 'essential' | 'pro';
export type BillingCycle = 'monthly' | 'annual';
export type StripeCheckoutPlan = 'essential' | 'pro';

export interface PricingPlanConfig {
  id: SubscriptionPlan;
  name: string;
  description: string;
  badge?: string;
  highlighted?: boolean;
  monthlyPrice: number;
  annualPrice: number;
  annualMonthlyEquivalent: number;
  annualTotalPrice: number;
  annualSavingsPercent: number;
  checkoutPlan: StripeCheckoutPlan;
  stripePriceId: {
    monthly: string | null;
    annual: string | null;
  };
  limits: {
    maxClients: number;
  };
  featuresIncluded: Array<{ text: string; highlight?: boolean }>;
  featuresLocked?: string[];
  cta: string;
  ctaSubtext: string;
}

export const PRICING_PLANS: PricingPlanConfig[] = [
  {
    id: 'essential',
    name: 'Essentiel',
    description: 'Le socle budget freelance pour piloter ton activite sans stress.',
    monthlyPrice: 4.9,
    annualPrice: 46.8,
    annualMonthlyEquivalent: 3.9,
    annualTotalPrice: 46.8,
    annualSavingsPercent: 20,
    checkoutPlan: 'essential',
    stripePriceId: {
      monthly: 'price_1SxW89EUgsgx33NQY7X5KRN7',
      annual: 'price_1SxW9hEUgsgx33NQS6wuR9JK',
    },
    limits: {
      maxClients: 5,
    },
    featuresIncluded: [
      { text: 'Dashboard complet (CA, charges, treso)', highlight: true },
      { text: 'Simulateur de revenu net (comparatif statuts)' },
      { text: 'Calendrier des charges avec rappels' },
      { text: 'Suivi de 5 clients max' },
      { text: 'Budget Health Score' },
      { text: 'Support email' },
    ],
    featuresLocked: [
      'Clients illimites',
      'Coach IA personnalise (conversations illimitees)',
      'Gamification complete (badges, XP, niveaux)',
      'Alertes avancees (treso, retard paiement, dependance client)',
      'Export donnees (CSV, PDF)',
      'Support prioritaire',
    ],
    cta: 'Choisir ce plan',
    ctaSubtext: 'Sans engagement · Annulable en 1 clic · Paiement securise',
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'Pour freelances qui veulent automatiser et accelerer leur pilotage.',
    badge: 'Populaire',
    highlighted: true,
    monthlyPrice: 9.9,
    annualPrice: 94.8,
    annualMonthlyEquivalent: 7.9,
    annualTotalPrice: 94.8,
    annualSavingsPercent: 20,
    checkoutPlan: 'pro',
    stripePriceId: {
      monthly: 'price_1SxZwwEUgsgx33NQfeFeqAZY',
      annual: 'price_1SxZyGEUgsgx33NQijxjo8oY',
    },
    limits: {
      maxClients: -1,
    },
    featuresIncluded: [
      { text: 'Dashboard complet (CA, charges, treso)', highlight: true },
      { text: 'Simulateur de revenu net (comparatif statuts)' },
      { text: 'Calendrier des charges avec rappels' },
      { text: 'Clients illimites', highlight: true },
      { text: 'Coach IA personnalise (conversations illimitees)', highlight: true },
      { text: 'Gamification complete (badges, XP, niveaux)' },
      { text: 'Alertes avancees (treso, retard paiement, dependance client)' },
      { text: 'Export donnees (CSV, PDF)' },
      { text: 'Support prioritaire' },
    ],
    cta: 'Choisir ce plan',
    ctaSubtext: 'Sans engagement · Annulable en 1 clic · Paiement securise',
  },
];

export const getPricingPlanById = (planId: SubscriptionPlan) =>
  PRICING_PLANS.find((plan) => plan.id === planId) || null;

// TODO(pricing-migration): references historiques au plan "free" identifiees
// sans modification pour eviter de casser la compatibilite actuelle.
// Frontend:
// - src/config/subscriptionConfig.js
// - src/context/SubscriptionContext.jsx
// - src/pages/CheckoutSuccess.jsx
// - src/components/FeatureGate.jsx
// - src/components/SubscriptionStatus.jsx
// - src/components/Sidebar.jsx
// - src/pages/Dashboard.jsx
// - src/pages/Demo.jsx
// - src/components/WelcomeOnboarding.jsx
// Backend:
// - src/controllers/stripeController.js
// - src/lib/validation.js
// - src/middleware/subscription.js
// - src/middleware/trialCheck.js
// - src/config/subscriptionConfig.js
// - tests/stripePlanMapping.test.js
