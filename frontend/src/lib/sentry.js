import * as Sentry from '@sentry/react';

let sentryEnabled = false;

// Initialiser Sentry uniquement en production
export const initSentry = () => {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  
  if (!dsn || import.meta.env.DEV) {
    sentryEnabled = false;
    return; // Ne pas initialiser en dev ou sans DSN
  }

  Sentry.init({
    dsn,
    environment: import.meta.env.MODE || 'production',
    release: 'budgetpro@2.0.0',
    
    // Performance monitoring
    tracesSampleRate: 0.1, // 10% des transactions
    
    // Session replay (optionnel)
    replaysSessionSampleRate: 0.01, // 1% des sessions
    replaysOnErrorSampleRate: 0.5, // 50% des sessions avec erreur
    
    // Filtrer les erreurs non pertinentes
    beforeSend(event) {
      // Ignorer les erreurs réseau (401, 403, etc.)
      if (event.exception?.values?.[0]?.type === 'AxiosError') {
        const status = event.exception.values[0]?.value;
        if (status?.includes('401') || status?.includes('403')) {
          return null;
        }
      }
      
      // Ignorer les erreurs de chargement de chunks (lazy loading)
      if (event.exception?.values?.[0]?.value?.includes('Loading chunk')) {
        return null;
      }
      
      return event;
    },
    
    // Ignorer certaines erreurs
    ignoreErrors: [
      'ResizeObserver loop',
      'Network Error',
      'Load failed',
      'AbortError',
      'cancelled',
      'Non-Error promise rejection',
    ]
  });

  sentryEnabled = true;
};

// Helper pour capturer des erreurs manuellement
export const captureError = (error, context = {}) => {
  if (import.meta.env.DEV || !sentryEnabled) {
    console.error('[Sentry would capture]:', error, context);
    return null;
  }
  
  let eventId = null;
  Sentry.withScope((scope) => {
    Object.entries(context).forEach(([key, value]) => {
      scope.setExtra(key, value);
    });
    eventId = Sentry.captureException(error);
  });
  return eventId;
};

// Identifier l'utilisateur (après login)
export const setUser = (user) => {
  if (import.meta.env.DEV || !sentryEnabled) return;
  
  if (user) {
    Sentry.setUser({
      id: user.id,
      email: user.email,
    });
  } else {
    Sentry.setUser(null);
  }
};

export const isSentryEnabled = () => sentryEnabled;

export { Sentry };
