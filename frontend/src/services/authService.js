import api, { getApiBody, unwrapApiPayload } from './api';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';
export const authService = {
  async register(data) {
    const response = await api.post('/auth/register', data);
    const body = getApiBody(response);
    const payload = unwrapApiPayload(response);
    if (body?.success && payload?.token && payload?.user) {
      this.setSession(payload.token, payload.user);
    }
    return response;
  },

  async login(data) {
    const response = await api.post('/auth/login', data);
    const body = getApiBody(response);
    const payload = unwrapApiPayload(response);
    if (body?.success && payload?.token && payload?.user) {
      this.setSession(payload.token, payload.user);
    }
    return response;
  },

  async getProfile() {
    const response = await api.get('/auth/profile');
    return response;
  },

  async getTrialStatus() {
    try {
      const response = await api.get('/auth/trial-status');
      return getApiBody(response);
    } catch (error) {
      if (error.response?.status !== 401) {
        console.warn('Trial status unavailable');
      }
      return { success: false, data: null };
    }
  },

  // Complete onboarding et pre-remplir le budget
  async completeOnboarding(data) {
    const response = await api.post('/auth/onboarding', data);
    const body = getApiBody(response);
    const payload = unwrapApiPayload(response);
    if (body?.success && payload?.user) {
      const currentUser = this.getCurrentUser();
      const updatedUser = { ...currentUser, ...payload.user };
      localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
    }
    return response;
  },

  async saveFreelanceProfile(data) {
    const response = await api.post('/auth/freelance-profile', data);
    return response;
  },

  // Skip onboarding
  async skipOnboarding() {
    const response = await api.post('/auth/onboarding/skip');
    return response;
  },

  setSession(token, user) {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    }
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  },

  updateUser(user) {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  getCurrentUser() {
    try {
      const userStr = localStorage.getItem(USER_KEY);
      if (!userStr) return null;
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Erreur parsing user:', error);
      this.logout();
      return null;
    }
  },

  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },

  async forgotPassword(email) {
    const response = await api.post('/auth/forgot-password', { email });
    return response;
  },

  async resetPassword(token, password) {
    const response = await api.post('/auth/reset-password', { token, password });
    return response;
  },

  isAuthenticated() {
    return !!this.getToken();
  }
};
