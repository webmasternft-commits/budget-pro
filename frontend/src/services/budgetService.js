import api from './api';

// Validation des paramètres
const validateMonthYear = (month, year) => {
  if (!month || typeof month !== 'string') {
    throw new Error('Mois invalide');
  }
  if (!year || typeof year !== 'number' || year < 2000 || year > 2100) {
    throw new Error('Année invalide');
  }
};

// Encoder les paramètres URL pour éviter les problèmes avec les accents
const encodeMonth = (month) => encodeURIComponent(month);

export const budgetService = {
  async getBudget(month, year) {
    validateMonthYear(month, year);
    const response = await api.get(`/budgets/${encodeMonth(month)}/${year}`);
    return response;
  },

  async saveBudget(month, year, data) {
    validateMonthYear(month, year);
    if (!data || typeof data !== 'object') {
      throw new Error('Données de budget invalides');
    }
    const response = await api.post(`/budgets/${encodeMonth(month)}/${year}`, { data });
    return response;
  },

  async getAllBudgets() {
    const response = await api.get('/budgets');
    return response;
  },

  async exportBudgets() {
    const response = await api.get('/budgets');
    return response;
  },

  async deleteBudget(month, year) {
    validateMonthYear(month, year);
    const response = await api.delete(`/budgets/${encodeMonth(month)}/${year}`);
    return response;
  }
};
