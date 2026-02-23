const gtag = (...args) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag(...args);
  }
};

export const trackEvent = (eventName, params = {}) => {
  gtag('event', eventName, params);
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
  trackEvent('trial_started', { trial_days: 14 });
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
