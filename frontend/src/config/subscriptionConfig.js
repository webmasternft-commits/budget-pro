/**
 * Configuration centralisée des abonnements et features
 * 3 plans : Gratuit, Pro, Entreprise
 */

// ============================================
// DÉFINITION DES FEATURES
// ============================================

export const FEATURES = {
  // Budgets
  BUDGET_CREATE: 'budget_create',
  BUDGET_UNLIMITED: 'budget_unlimited',
  
  // Catégories
  CATEGORIES_BASIC: 'categories_basic',
  CATEGORIES_CUSTOM: 'categories_custom',
  CATEGORIES_UNLIMITED: 'categories_unlimited',
  
  // Exports
  EXPORT_PDF: 'export_pdf',
  EXPORT_EXCEL: 'export_excel',
  EXPORT_CSV: 'export_csv',
  EXPORT_ACCOUNTING: 'export_accounting', // FEC, formats comptables
  
  // Graphiques & Analyses
  CHARTS_BASIC: 'charts_basic',
  CHARTS_ADVANCED: 'charts_advanced',
  ANALYTICS: 'analytics',
  
  // Épargne
  SAVINGS_GOALS: 'savings_goals',
  SAVINGS_TRACKING: 'savings_tracking',
  
  // Historique
  HISTORY_3_MONTHS: 'history_3_months',
  HISTORY_UNLIMITED: 'history_unlimited',
  HISTORY_10_YEARS: 'history_10_years', // Conservation légale
  
  // Intelligence
  PREDICTIONS: 'predictions',
  SMART_INSIGHTS: 'smart_insights',
  
  // Accès
  ACCESS_WEB: 'access_web',
  
  // Support
  SUPPORT_EMAIL: 'support_email',
  SUPPORT_PRIORITY: 'support_priority',
  SUPPORT_PHONE: 'support_phone', // Support téléphonique
  
  // Stockage
  CLOUD_SAVE: 'cloud_save',
  CLOUD_SYNC: 'cloud_sync',
  
  // === FEATURES ENTREPRISE ===
  
  // Gestion Pro
  MULTI_PORTFOLIO: 'multi_portfolio', // Séparation perso/pro
  REVENUE_TRACKING: 'revenue_tracking', // Suivi CA
  INVOICE_TRACKING: 'invoice_tracking', // Suivi factures
  
  // Comptabilité & Fiscalité
  TAX_CALCULATOR: 'tax_calculator', // Calcul charges URSSAF
  TAX_REMINDERS: 'tax_reminders', // Rappels déclarations
  EXPENSE_REPORTS: 'expense_reports', // Notes de frais
  
  // Rapports
  FINANCIAL_REPORTS: 'financial_reports', // Bilans PDF pro
  
  // Collaboration
  MULTI_USERS: 'multi_users', // Partage comptable
  
  // Onboarding
  ONBOARDING_CALL: 'onboarding_call', // Appel personnalisé
};

// ============================================
// DÉFINITION DES PLANS (3 plans)
// ============================================

export const PLANS = {
  FREE: 'free',
  PRO: 'pro',
  ENTERPRISE: 'enterprise',
};

// ============================================
// LIMITES PAR PLAN
// ============================================

export const PLAN_LIMITS = {
  [PLANS.FREE]: {
    maxBudgets: 1,
    maxCategories: 5,
    maxUsers: 1,
    historyMonths: 3,
    maxPortfolios: 1,
  },
  [PLANS.PRO]: {
    maxBudgets: -1, // -1 = illimité
    maxCategories: -1,
    maxUsers: 1,
    historyMonths: -1, // illimité
    maxPortfolios: 1,
  },
  [PLANS.ENTERPRISE]: {
    maxBudgets: -1,
    maxCategories: -1,
    maxUsers: 3, // Utilisateur + 2 accès comptable
    historyMonths: 120, // 10 ans (conservation légale)
    maxPortfolios: 5, // Perso + plusieurs activités pro
  },
};

// ============================================
// FEATURES PAR PLAN
// ============================================

export const PLAN_FEATURES = {
  [PLANS.FREE]: [
    // Fonctionnalités de base
    FEATURES.BUDGET_CREATE,
    FEATURES.CATEGORIES_BASIC,
    FEATURES.CLOUD_SAVE,
    FEATURES.EXPORT_PDF,
    FEATURES.CHARTS_BASIC,
    FEATURES.HISTORY_3_MONTHS,
    FEATURES.ACCESS_WEB,
    FEATURES.SUPPORT_EMAIL,
  ],
  
  [PLANS.PRO]: [
    // Toutes les fonctionnalités Pro
    FEATURES.BUDGET_CREATE,
    FEATURES.BUDGET_UNLIMITED,
    FEATURES.CATEGORIES_BASIC,
    FEATURES.CATEGORIES_CUSTOM,
    FEATURES.CATEGORIES_UNLIMITED,
    FEATURES.CLOUD_SAVE,
    FEATURES.CLOUD_SYNC,
    FEATURES.EXPORT_PDF,
    FEATURES.EXPORT_EXCEL,
    FEATURES.EXPORT_CSV,
    FEATURES.CHARTS_BASIC,
    FEATURES.CHARTS_ADVANCED,
    FEATURES.ANALYTICS,
    FEATURES.SAVINGS_GOALS,
    FEATURES.SAVINGS_TRACKING,
    FEATURES.PREDICTIONS,
    FEATURES.SMART_INSIGHTS,
    FEATURES.HISTORY_3_MONTHS,
    FEATURES.HISTORY_UNLIMITED,
    FEATURES.ACCESS_WEB,
    FEATURES.SUPPORT_EMAIL,
    FEATURES.SUPPORT_PRIORITY,
  ],
  
  [PLANS.ENTERPRISE]: [
    // TOUTES les fonctionnalités Pro +
    FEATURES.BUDGET_CREATE,
    FEATURES.BUDGET_UNLIMITED,
    FEATURES.CATEGORIES_BASIC,
    FEATURES.CATEGORIES_CUSTOM,
    FEATURES.CATEGORIES_UNLIMITED,
    FEATURES.CLOUD_SAVE,
    FEATURES.CLOUD_SYNC,
    FEATURES.EXPORT_PDF,
    FEATURES.EXPORT_EXCEL,
    FEATURES.EXPORT_CSV,
    FEATURES.EXPORT_ACCOUNTING,
    FEATURES.CHARTS_BASIC,
    FEATURES.CHARTS_ADVANCED,
    FEATURES.ANALYTICS,
    FEATURES.SAVINGS_GOALS,
    FEATURES.SAVINGS_TRACKING,
    FEATURES.PREDICTIONS,
    FEATURES.SMART_INSIGHTS,
    FEATURES.HISTORY_3_MONTHS,
    FEATURES.HISTORY_UNLIMITED,
    FEATURES.HISTORY_10_YEARS,
    FEATURES.ACCESS_WEB,
    FEATURES.SUPPORT_EMAIL,
    FEATURES.SUPPORT_PRIORITY,
    FEATURES.SUPPORT_PHONE,
    // Features Entreprise exclusives
    FEATURES.MULTI_PORTFOLIO,
    FEATURES.REVENUE_TRACKING,
    FEATURES.INVOICE_TRACKING,
    FEATURES.TAX_CALCULATOR,
    FEATURES.TAX_REMINDERS,
    FEATURES.EXPENSE_REPORTS,
    FEATURES.FINANCIAL_REPORTS,
    FEATURES.MULTI_USERS,
    FEATURES.ONBOARDING_CALL,
  ],
};

// ============================================
// CONFIGURATION DES PRIX
// ============================================

export const PRICING = {
  [PLANS.FREE]: {
    monthly: 0,
    annual: 0,
    trialDays: 7,
    stripePriceId: {
      monthly: null,
      annual: null,
    },
  },
  [PLANS.PRO]: {
    monthly: 9.90,
    annual: 99,
    savings: '2 mois offerts',
    trialDays: 7,
    stripePriceId: {
      monthly: 'price_1SxW89EUgsgx33NQY7X5KRN7',
      annual: 'price_1SxW9hEUgsgx33NQS6wuR9JK',
    },
  },
  [PLANS.ENTERPRISE]: {
    monthly: 19.90,
    annual: 199,
    savings: '2 mois offerts',
    trialDays: 7,
    stripePriceId: {
      monthly: 'price_1SxZwwEUgsgx33NQfeFeqAZY',
      annual: 'price_1SxZyGEUgsgx33NQijxjo8oY',
    },
  },
};

// ============================================
// CONFIGURATION POUR L'AFFICHAGE (Landing Page)
// ============================================

export const PRICING_DISPLAY = [
  {
    name: 'Gratuit',
    plan: PLANS.FREE,
    description: 'Idéal pour découvrir la gestion de budget et faire vos premiers pas',
    monthlyPrice: PRICING[PLANS.FREE].monthly,
    annualPrice: PRICING[PLANS.FREE].annual,
    features: [
      { text: '1 budget mensuel complet', included: true },
      { text: 'Suivi des revenus et dépenses', included: true },
      { text: 'Sauvegarde cloud sécurisée', included: true },
      { text: 'Graphiques de visualisation', included: true },
    ],
    notIncluded: [
      'Conseils IA personnalisés',
      'Import bancaire CSV',
    ],
    trialDays: 0,
    cta: 'Commencer gratuitement',
    ctaIcon: 'fa-rocket',
    popular: false,
    hideTrialBadge: true,
  },
  {
    name: 'Pro',
    plan: PLANS.PRO,
    description: 'Pour ceux qui veulent vraiment reprendre le contrôle de leurs finances',
    monthlyPrice: PRICING[PLANS.PRO].monthly,
    annualPrice: PRICING[PLANS.PRO].annual,
    annualMonthlyEquivalent: 8.22,
    annualTotalPrice: 98.64,
    savings: '2 mois offerts',
    trialDays: 7,
    stripePriceId: PRICING[PLANS.PRO].stripePriceId,
    features: [
      { text: 'Budgets illimités', included: true, highlight: true },
      { text: 'Score de santé financière', included: true },
      { text: 'Objectifs d\'épargne avec suivi', included: true },
      { text: 'Alertes et rappels', included: true },
      { text: 'Exports PDF et CSV', included: true },
      { text: 'Historique illimité', included: true },
      { text: 'Coach IA personnalisé', included: true, highlight: true },
      { text: 'Import bancaire CSV', included: true },
    ],
    notIncluded: [
      'Gestion multi-portefeuilles',
      'Calcul charges URSSAF',
    ],
    cta: 'Essayer 7 jours gratuits',
    ctaSubtext: 'Sans carte bancaire • Annulation libre',
    ctaIcon: 'fa-crown',
    badge: 'Le plus populaire',
    popular: true,
  },
  {
    name: 'Business',
    plan: PLANS.ENTERPRISE,
    description: 'Pour les freelances et indépendants qui veulent séparer perso et pro',
    monthlyPrice: PRICING[PLANS.ENTERPRISE].monthly,
    annualPrice: PRICING[PLANS.ENTERPRISE].annual,
    annualMonthlyEquivalent: 16.58,
    annualTotalPrice: 199,
    savings: '2 mois offerts',
    trialDays: 7,
    stripePriceId: PRICING[PLANS.ENTERPRISE].stripePriceId,
    badge: 'Freelances',
    features: [
      { text: 'Budgets Perso et Pro séparés', included: true, highlight: true },
      { text: 'Suivi du chiffre d\'affaires', included: true },
      { text: 'Calcul automatique URSSAF', included: true, highlight: true },
      { text: 'Rappels des échéances', included: true },
      { text: 'Export comptable', included: true },
      { text: 'Support téléphonique', included: true },
      { text: 'Toutes les fonctionnalités Pro', included: true },
    ],
    cta: 'Essayer 7 jours gratuits',
    ctaSecondary: null,
    ctaSubtext: 'Sans carte bancaire • Annulation libre',
    ctaIcon: 'fa-briefcase',
    popular: false,
    enterprise: true,
  },
];

// ============================================
// STATUTS PROFESSIONNELS (pour calcul charges)
// ============================================

export const PROFESSIONAL_STATUS = {
  MICRO_BIC: 'micro_bic',
  MICRO_BNC: 'micro_bnc',
  EI: 'ei',
  EIRL: 'eirl',
  EURL: 'eurl',
  SASU: 'sasu',
  SAS: 'sas',
  SARL: 'sarl',
};

export const PROFESSIONAL_STATUS_LABELS = {
  [PROFESSIONAL_STATUS.MICRO_BIC]: 'Micro-entreprise BIC',
  [PROFESSIONAL_STATUS.MICRO_BNC]: 'Micro-entreprise BNC',
  [PROFESSIONAL_STATUS.EI]: 'Entreprise Individuelle',
  [PROFESSIONAL_STATUS.EIRL]: 'EIRL',
  [PROFESSIONAL_STATUS.EURL]: 'EURL',
  [PROFESSIONAL_STATUS.SASU]: 'SASU',
  [PROFESSIONAL_STATUS.SAS]: 'SAS',
  [PROFESSIONAL_STATUS.SARL]: 'SARL',
};

// Taux de cotisations URSSAF 2025 (mis à jour)
export const URSSAF_RATES = {
  [PROFESSIONAL_STATUS.MICRO_BIC]: {
    vente: 0.123, // 12.3% - Achat/revente de marchandises
    services: 0.212, // 21.2% - Prestations de services artisanales/commerciales
  },
  [PROFESSIONAL_STATUS.MICRO_BNC]: {
    default: 0.232, // 23.2% - Professions libérales réglementées (BNC)
    cipav: 0.232, // 23.2% pour CIPAV
    nonReglementee: 0.245, // 24.5% - Professions libérales non réglementées (après 2018)
  },
};

// ============================================
// FONCTIONS UTILITAIRES
// ============================================

/**
 * Vérifie si un plan a accès à une feature
 * @param {string} plan - Le plan de l'utilisateur
 * @param {string} feature - La feature à vérifier
 * @returns {boolean}
 */
export const hasFeature = (plan, feature) => {
  const planFeatures = PLAN_FEATURES[plan] || PLAN_FEATURES[PLANS.FREE];
  return planFeatures.includes(feature);
};

/**
 * Récupère les limites d'un plan
 * @param {string} plan - Le plan de l'utilisateur
 * @returns {object}
 */
export const getPlanLimits = (plan) => {
  return PLAN_LIMITS[plan] || PLAN_LIMITS[PLANS.FREE];
};

/**
 * Vérifie si une limite est atteinte
 * @param {string} plan - Le plan de l'utilisateur
 * @param {string} limitKey - La clé de limite (maxBudgets, maxCategories, etc.)
 * @param {number} currentValue - La valeur actuelle
 * @returns {boolean}
 */
export const isLimitReached = (plan, limitKey, currentValue) => {
  const limits = getPlanLimits(plan);
  const limit = limits[limitKey];
  if (limit === -1) return false; // Illimité
  return currentValue >= limit;
};

/**
 * Récupère le plan supérieur
 * @param {string} currentPlan - Le plan actuel
 * @returns {string|null}
 */
export const getUpgradePlan = (currentPlan) => {
  if (currentPlan === PLANS.FREE) {
    return PLANS.PRO;
  }
  if (currentPlan === PLANS.PRO) {
    return PLANS.ENTERPRISE;
  }
  return null; // Déjà au maximum
};

/**
 * Récupère le nom d'affichage d'un plan
 * @param {string} plan - Le plan
 * @returns {string}
 */
export const getPlanDisplayName = (plan) => {
  const names = {
    [PLANS.FREE]: 'Gratuit',
    [PLANS.PRO]: 'Pro',
    [PLANS.ENTERPRISE]: 'Business (Freelance)',
  };
  return names[plan] || 'Gratuit';
};

/**
 * Récupère le prix d'un plan
 * @param {string} plan - Le plan
 * @param {boolean} isAnnual - Si c'est un plan annuel
 * @returns {number}
 */
export const getPlanPrice = (plan, isAnnual = false) => {
  const pricing = PRICING[plan] || PRICING[PLANS.FREE];
  return isAnnual ? pricing.annual : pricing.monthly;
};

/**
 * Compare deux plans
 * @param {string} plan1 
 * @param {string} plan2 
 * @returns {number} -1 si plan1 < plan2, 0 si égaux, 1 si plan1 > plan2
 */
export const comparePlans = (plan1, plan2) => {
  const planOrder = { [PLANS.FREE]: 0, [PLANS.PRO]: 1, [PLANS.ENTERPRISE]: 2 };
  return (planOrder[plan1] || 0) - (planOrder[plan2] || 0);
};

/**
 * Vérifie si un plan est payant
 * @param {string} plan 
 * @returns {boolean}
 */
export const isPaidPlan = (plan) => {
  return plan === PLANS.PRO || plan === PLANS.ENTERPRISE;
};

/**
 * Vérifie si un plan est Entreprise
 * @param {string} plan 
 * @returns {boolean}
 */
export const isEnterprisePlan = (plan) => {
  return plan === PLANS.ENTERPRISE;
};

/**
 * Calcule les charges URSSAF estimées
 * @param {string} status - Statut professionnel
 * @param {number} revenue - Chiffre d'affaires
 * @param {string} activityType - Type d'activité (vente, services, etc.)
 * @returns {number}
 */
export const calculateURSSAF = (status, revenue, activityType = 'services') => {
  const rates = URSSAF_RATES[status];
  if (!rates) return 0;
  
  const rate = rates[activityType] || rates.default || 0.22;
  return revenue * rate;
};

export default {
  FEATURES,
  PLANS,
  PLAN_LIMITS,
  PLAN_FEATURES,
  PRICING,
  PRICING_DISPLAY,
  PROFESSIONAL_STATUS,
  PROFESSIONAL_STATUS_LABELS,
  URSSAF_RATES,
  hasFeature,
  getPlanLimits,
  isLimitReached,
  getUpgradePlan,
  getPlanDisplayName,
  getPlanPrice,
  comparePlans,
  isPaidPlan,
  isEnterprisePlan,
  calculateURSSAF,
};
