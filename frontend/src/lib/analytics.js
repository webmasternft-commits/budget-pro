const gtag = (...args) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag(...args);
  }
};

export const trackEvent = (eventName, params = {}) => {
  gtag('event', eventName, params);
};

export const hasAnalyticsConsent = () => {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem('cookieConsent');
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Boolean(parsed?.analytics);
  } catch {
    return false;
  }
};

export const trackToolEvent = (eventName, properties = {}) => {
  if (!hasAnalyticsConsent()) return;
  trackEvent(eventName, properties);
};

const sanitizeValue = (value, fallback = 'unknown') => {
  const normalized = String(value ?? '').trim().toLowerCase();
  return normalized || fallback;
};

export const trackSignup = (method = 'email') => {
  trackEvent('sign_up', { method });
};

export const trackLogin = (method = 'email') => {
  trackEvent('login', { method });
};

export const trackCheckoutStarted = (plan, price) => {
  trackEvent('begin_checkout', {
    currency: 'EUR',
    value: price,
    items: [{ item_name: `BudgetPro ${plan}`, item_category: 'subscription' }]
  });
};

export const trackCheckoutCompleted = (plan) => {
  trackEvent('purchase', {
    currency: 'EUR',
    items: [{ item_name: `BudgetPro ${plan}`, item_category: 'subscription' }]
  });
};

export const trackTrialStarted = () => {
  trackEvent('trial_started', { trial_days: 7 });
};

export const trackOnboardingStarted = () => {
  trackEvent('onboarding_started');
};

export const trackOnboardingCompleted = (steps = 6) => {
  trackEvent('onboarding_completed', { steps });
};

export const trackOnboardingSkipped = (step = 0) => {
  trackEvent('onboarding_skipped', { step });
};

export const trackActivationCheckpoint = (checkpoint) => {
  trackEvent('activation_checkpoint', { checkpoint });
};

export const trackPageView = (pageName) => {
  trackEvent('page_view', { page_title: pageName });
};

export const trackBudgetCreated = (month, year) => {
  trackEvent('budget_created', { month, year });
};

export const trackExport = (format) => {
  trackEvent('export_budget', { format });
};

export const trackDemoViewed = () => {
  trackEvent('demo_viewed');
};

export const trackPricingViewed = (plan) => {
  trackEvent('view_item', {
    currency: 'EUR',
    items: [{ item_name: `BudgetPro ${plan}`, item_category: 'subscription' }]
  });
};

export const trackPricingView = ({
  source = 'pricing_page',
  billingCycle = 'monthly',
} = {}) => {
  trackToolEvent('pricing_view', {
    source: sanitizeValue(source),
    billing_cycle: sanitizeValue(billingCycle),
  });
};

export const trackCheckoutClick = ({
  plan = 'unknown',
  billingCycle = 'monthly',
  location = 'pricing_page',
} = {}) => {
  trackToolEvent('checkout_click', {
    plan: sanitizeValue(plan),
    billing_cycle: sanitizeValue(billingCycle),
    location: sanitizeValue(location),
  });
};

export const trackCheckoutSuccess = ({
  plan = 'unknown',
  source = 'stripe_checkout',
} = {}) => {
  trackToolEvent('checkout_success', {
    plan: sanitizeValue(plan),
    source: sanitizeValue(source),
  });
};

export const trackUpgradeModalOpen = ({
  feature = 'pro-experience',
  source = 'dashboard',
} = {}) => {
  trackToolEvent('upgrade_modal_open', {
    feature: sanitizeValue(feature),
    source: sanitizeValue(source),
  });
};

export const trackFeatureLockedClick = ({
  feature = 'unknown',
  source = 'unknown',
  location = 'unknown',
} = {}) => {
  trackToolEvent('feature_locked_click', {
    feature: sanitizeValue(feature),
    source: sanitizeValue(source),
    location: sanitizeValue(location),
  });
};

export const trackLandingCtaClick = ({
  placement = 'unknown',
  ctaType = 'primary',
  destination = 'unknown',
  source = 'landing',
} = {}) => {
  trackToolEvent('landing_cta_clicked', {
    placement: sanitizeValue(placement),
    cta_type: sanitizeValue(ctaType),
    destination: sanitizeValue(destination),
    source: sanitizeValue(source),
  });
};

export const trackTestStarted = ({
  testType = 'financial_health',
  source = 'unknown',
} = {}) => {
  trackToolEvent('test_started', {
    test_type: sanitizeValue(testType),
    source: sanitizeValue(source),
  });
};

export const trackTestCompleted = ({
  testType = 'financial_health',
  source = 'unknown',
  completion = 'success',
} = {}) => {
  trackToolEvent('test_completed', {
    test_type: sanitizeValue(testType),
    source: sanitizeValue(source),
    completion: sanitizeValue(completion),
  });
};

export const trackSignupStepCompleted = ({
  step = 1,
  source = 'register',
  flow = 'default',
} = {}) => {
  const parsedStep = Number(step);
  trackToolEvent('signup_step_completed', {
    step: Number.isFinite(parsedStep) ? Math.max(1, Math.min(parsedStep, 5)) : 1,
    source: sanitizeValue(source),
    flow: sanitizeValue(flow),
  });
};
