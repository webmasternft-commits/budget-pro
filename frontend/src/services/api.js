import axios from 'axios';

// URL API - variable d'environnement, fallback via proxy front (/api)
const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL.trim(),
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 15000, // 15 secondes timeout
});

export const getApiBody = (response) => response?.data ?? response ?? null;

export const unwrapApiPayload = (response) => {
  const body = getApiBody(response);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return body;
  }
  return Object.prototype.hasOwnProperty.call(body, 'data') ? body.data : body;
};

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timezone) {
      config.headers['X-Timezone'] = timezone;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Gestion du timeout
    if (error.code === 'ECONNABORTED') {
      error.message = 'La requête a pris trop de temps. Veuillez réessayer.';
    }
    
    // Gestion des erreurs réseau
    if (!error.response) {
      error.message = 'Erreur de connexion. Vérifiez votre connexion internet.';
    }
    
    // Gestion des erreurs 401 (non autorisé)
    if (error.response?.status === 401) {
      // Éviter la redirection en boucle et ne pas casser certains flux publics.
      const path = window.location.pathname || '';
      const isSafePublicRoute = [
        '/login',
        '/register',
        '/checkout/success',
        '/verify-email',
        '/share',
      ].some((route) => path.includes(route));
      
      if (!isSafePublicRoute) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }

    // Gestion de l'erreur 403 - Période d'essai expirée
    if (error.response?.status === 403 && error.response?.data?.code === 'TRIAL_EXPIRED') {
      // Émettre un événement personnalisé pour que le SubscriptionContext puisse le capter
      window.dispatchEvent(new CustomEvent('trialExpired', {
        detail: error.response.data.data
      }));
      // Ne pas rediriger, le modal s'en charge
    }
    
    // Gestion des erreurs 500 (serveur)
    if (error.response?.status >= 500) {
      error.message = 'Erreur serveur. Veuillez réessayer plus tard.';
    }
    
    return Promise.reject(error);
  }
);

export default api;
