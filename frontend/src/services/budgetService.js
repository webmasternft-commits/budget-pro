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

// Récupérer le portefeuille actif depuis localStorage
const getActivePortfolio = () => {
  return localStorage.getItem('budgetpro_active_portfolio') || 'personal';
};

export const budgetService = {
  async getBudget(month, year, portfolioId = null) {
    validateMonthYear(month, year);
    const portfolio = portfolioId || getActivePortfolio();
    const response = await api.get(`/budgets/${encodeMonth(month)}/${year}?portfolioId=${portfolio}`);
    return response;
  },

  async saveBudget(month, year, data, portfolioId = null) {
    validateMonthYear(month, year);
    if (!data || typeof data !== 'object') {
      throw new Error('Données de budget invalides');
    }
    const portfolio = portfolioId || getActivePortfolio();
    const response = await api.post(`/budgets/${encodeMonth(month)}/${year}?portfolioId=${portfolio}`, { data, portfolioId: portfolio });
    return response;
  },

  async getAllBudgets(portfolioId = null) {
    const portfolio = portfolioId || getActivePortfolio();
    const response = await api.get(`/budgets?portfolioId=${portfolio}`);
    return response;
  },

  async getAllBudgetsAllPortfolios() {
    // Pour les statistiques globales - récupère tous les budgets sans filtre
    const response = await api.get('/budgets');
    return response;
  },

  async exportBudgets(portfolioId = null) {
    const portfolio = portfolioId || getActivePortfolio();
    const response = await api.get(`/budgets?portfolioId=${portfolio}`);
    return response;
  },

  async deleteBudget(month, year, portfolioId = null) {
    validateMonthYear(month, year);
    const portfolio = portfolioId || getActivePortfolio();
    const response = await api.delete(`/budgets/${encodeMonth(month)}/${year}?portfolioId=${portfolio}`);
    return response;
  }
};
