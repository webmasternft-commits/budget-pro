/**
 * Configuration centralisée des abonnements et features (Backend)
 * 3 plans : Gratuit, Pro, Entreprise
 * Ce fichier doit être synchronisé avec frontend/src/config/subscriptionConfig.js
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
  EXPORT_ACCOUNTING: 'export_accounting',
  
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
  HISTORY_10_YEARS: 'history_10_years',
  
  // Intelligence
  PREDICTIONS: 'predictions',
  SMART_INSIGHTS: 'smart_insights',
  
  // Accès
  ACCESS_WEB: 'access_web',
  
  // Support
  SUPPORT_EMAIL: 'support_email',
  SUPPORT_PRIORITY: 'support_priority',
  SUPPORT_PHONE: 'support_phone',
  
  // Stockage
  CLOUD_SAVE: 'cloud_save',
  CLOUD_SYNC: 'cloud_sync',
  
  // Features Entreprise
  MULTI_PORTFOLIO: 'multi_portfolio',
  REVENUE_TRACKING: 'revenue_tracking',
  INVOICE_TRACKING: 'invoice_tracking',
  TAX_CALCULATOR: 'tax_calculator',
  TAX_REMINDERS: 'tax_reminders',
  EXPENSE_REPORTS: 'expense_reports',
  FINANCIAL_REPORTS: 'financial_reports',
  MULTI_USERS: 'multi_users',
  ONBOARDING_CALL: 'onboarding_call',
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
    historyMonths: 120, // 10 ans
    maxPortfolios: 5,
  },
};

// ============================================
// FEATURES PAR PLAN
// ============================================

export const PLAN_FEATURES = {
  [PLANS.FREE]: [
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
    // Toutes les features Pro +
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
// FONCTIONS UTILITAIRES
// ============================================

/**
 * Vérifie si un plan a accès à une feature
 */
export const hasFeature = (plan, feature) => {
  const planFeatures = PLAN_FEATURES[plan] || PLAN_FEATURES[PLANS.FREE];
  return planFeatures.includes(feature);
};

/**
 * Récupère les limites d'un plan
 */
export const getPlanLimits = (plan) => {
  return PLAN_LIMITS[plan] || PLAN_LIMITS[PLANS.FREE];
};

/**
 * Vérifie si une limite est atteinte
 */
export const isLimitReached = (plan, limitKey, currentValue) => {
  const limits = getPlanLimits(plan);
  const limit = limits[limitKey];
  if (limit === -1) return false;
  return currentValue >= limit;
};

/**
 * Vérifie si un plan est payant
 */
export const isPaidPlan = (plan) => {
  return plan === PLANS.PRO || plan === PLANS.ENTERPRISE;
};

/**
 * Vérifie si un plan est Entreprise
 */
export const isEnterprisePlan = (plan) => {
  return plan === PLANS.ENTERPRISE;
};

export default {
  FEATURES,
  PLANS,
  PLAN_LIMITS,
  PLAN_FEATURES,
  hasFeature,
  getPlanLimits,
  isLimitReached,
  isPaidPlan,
  isEnterprisePlan,
};
