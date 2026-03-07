import prismaClient from '../prisma.js';

const MONTHS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

const parsePeriod = (period) => {
  const match = /^(\d{4})-(\d{2})$/.exec(String(period || ''));
  if (!match) {
    throw new Error('Période invalide. Format attendu: YYYY-MM');
  }
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  if (year < 2000 || year > 2100 || monthIndex < 0 || monthIndex > 11) {
    throw new Error('Période invalide');
  }
  return { year, monthIndex, monthName: MONTHS_FR[monthIndex] };
};

const toPeriod = (year, monthIndex) => `${year}-${String(monthIndex + 1).padStart(2, '0')}`;

const shiftPeriod = (period, deltaMonths) => {
  const { year, monthIndex } = parsePeriod(period);
  const date = new Date(Date.UTC(year, monthIndex, 1));
  date.setUTCMonth(date.getUTCMonth() + deltaMonths);
  return toPeriod(date.getUTCFullYear(), date.getUTCMonth());
};

const sumBy = (items, key) => (Array.isArray(items)
  ? items.reduce((sum, item) => sum + (Number(item?.[key] || 0) || 0), 0)
  : 0);

const normalizeCategory = (value) => String(value || '').trim().toLowerCase();

const pushCategory = (target, category, amount) => {
  const normalized = normalizeCategory(category);
  if (!normalized) return;
  target[normalized] = (target[normalized] || 0) + amount;
};

const summarizeBudgetData = (data) => {
  const revenus = Array.isArray(data?.revenus) ? data.revenus : [];
  const depensesFixes = Array.isArray(data?.depensesFixes) ? data.depensesFixes : [];
  const depensesVariables = Array.isArray(data?.depensesVariables) ? data.depensesVariables : [];
  const epargne = Array.isArray(data?.epargne) ? data.epargne : [];

  const income = sumBy(revenus, 'reel');
  const fixedExpenses = sumBy(depensesFixes, 'reel');
  const variableExpenses = sumBy(depensesVariables, 'reel');
  const expenses = fixedExpenses + variableExpenses;
  const savings = sumBy(epargne, 'reel');

  const byCategory = {};
  depensesFixes.forEach((item) => pushCategory(byCategory, item.facture || item.type, Number(item.reel || 0) || 0));
  depensesVariables.forEach((item) => pushCategory(byCategory, item.achat || item.type, Number(item.reel || 0) || 0));

  return {
    income,
    expenses,
    savings,
    byCategory,
  };
};

const getBudgetForPeriod = async (prisma, userId, period) => {
  const { year, monthName } = parsePeriod(period);
  return prisma.budget.findFirst({
    where: {
      userId,
      year,
      month: monthName,
      portfolioId: 'personal',
    },
    select: {
      data: true,
    },
  });
};

const buildTopCategories = (categoryMap) => {
  const entries = Object.entries(categoryMap || {})
    .map(([key, value]) => [key, Number(value || 0)])
    .filter(([, value]) => Number.isFinite(value) && value > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (entries.length === 0) return undefined;
  return Object.fromEntries(entries);
};

export const createBudgetMetricsService = (prisma = prismaClient) => {
  const getBudgetMetrics = async (userId, period) => {
    if (!userId) {
      throw new Error('userId requis');
    }

    const baseBudget = await getBudgetForPeriod(prisma, userId, period);
    const baseSummary = summarizeBudgetData(baseBudget?.data || {});

    const [periodM2, periodM1] = [shiftPeriod(period, -2), shiftPeriod(period, -1)];
    const budgets3m = await Promise.all([
      getBudgetForPeriod(prisma, userId, periodM2),
      getBudgetForPeriod(prisma, userId, periodM1),
      getBudgetForPeriod(prisma, userId, period),
    ]);

    const expenses_last_3_months = budgets3m
      .map((budget) => summarizeBudgetData(budget?.data || {}).expenses)
      .filter((value) => value > 0);

    const profile = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        savingsBalance: true,
        debtTotal: true,
        debtMonthlyPayment: true,
      },
    });

    const warnings = [];
    if (!profile?.savingsBalance) warnings.push("Champ 'savingsBalance' absent ou null, fallback 0 appliqué.");
    if (!profile?.debtTotal) warnings.push("Champ 'debtTotal' absent ou null, fallback 0 appliqué.");
    if (!profile?.debtMonthlyPayment) warnings.push("Champ 'debtMonthlyPayment' absent ou null, fallback 0 appliqué.");
    if (expenses_last_3_months.length < 3) warnings.push('Historique insuffisant sur 3 mois, fallback stabilité appliqué.');

    return {
      income: baseSummary.income,
      expenses: baseSummary.expenses,
      savings_balance: Number(profile?.savingsBalance || 0),
      debt_total: Number(profile?.debtTotal || 0),
      debt_monthly_payment: Number(profile?.debtMonthlyPayment || 0),
      expenses_last_3_months,
      expenses_by_category: buildTopCategories(baseSummary.byCategory),
      warnings,
    };
  };

  return {
    getBudgetMetrics,
    parsePeriod,
  };
};

export const { getBudgetMetrics } = createBudgetMetricsService();

export default {
  createBudgetMetricsService,
  getBudgetMetrics,
  parsePeriod,
};
