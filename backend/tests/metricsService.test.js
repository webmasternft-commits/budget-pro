import test from 'node:test';
import assert from 'node:assert/strict';
import { createBudgetMetricsService } from '../src/lib/score/metricsService.js';

const buildMockPrisma = () => {
  const budgets = new Map();
  const key = (userId, year, month) => `${userId}:${year}:${month}`;

  budgets.set(key('u1', 2026, 'Mars'), {
    data: {
      revenus: [{ reel: 3000 }],
      depensesFixes: [{ facture: 'loyer', reel: 1000 }, { facture: 'transport', reel: 200 }],
      depensesVariables: [{ achat: 'restaurants', reel: 300 }, { achat: 'shopping', reel: 150 }],
      epargne: [{ reel: 250 }],
    },
  });
  budgets.set(key('u1', 2026, 'Février'), { data: { depensesFixes: [{ facture: 'loyer', reel: 1000 }], depensesVariables: [{ achat: 'restaurants', reel: 280 }] } });
  budgets.set(key('u1', 2026, 'Janvier'), { data: { depensesFixes: [{ facture: 'loyer', reel: 1000 }], depensesVariables: [{ achat: 'restaurants', reel: 300 }] } });

  return {
    budget: {
      findFirst: async ({ where }) => budgets.get(key(where.userId, where.year, where.month)) || null,
    },
    user: {
      findUnique: async () => ({
        savingsBalance: 1200,
        debtTotal: 5000,
        debtMonthlyPayment: 220,
      }),
    },
  };
};

test('agrège correctement income/expenses/categories/top5', async () => {
  const service = createBudgetMetricsService(buildMockPrisma());
  const result = await service.getBudgetMetrics('u1', '2026-03');

  assert.equal(result.income, 3000);
  assert.equal(result.expenses, 1650);
  assert.equal(result.savings_balance, 1200);
  assert.equal(result.debt_total, 5000);
  assert.equal(result.debt_monthly_payment, 220);
  assert.ok(result.expenses_by_category.restaurants > 0);
});

test('retourne fallback warnings si profil incomplet', async () => {
  const prisma = buildMockPrisma();
  prisma.user.findUnique = async () => ({ savingsBalance: null, debtTotal: null, debtMonthlyPayment: null });

  const service = createBudgetMetricsService(prisma);
  const result = await service.getBudgetMetrics('u1', '2026-03');
  assert.equal(result.savings_balance, 0);
  assert.ok(result.warnings.length >= 3);
});

test('historique 3 mois incomplet -> expenses_last_3_months < 3', async () => {
  const prisma = buildMockPrisma();
  prisma.budget.findFirst = async ({ where }) => {
    if (where.month === 'Mars') return { data: { depensesFixes: [{ facture: 'loyer', reel: 1000 }] } };
    return null;
  };

  const service = createBudgetMetricsService(prisma);
  const result = await service.getBudgetMetrics('u1', '2026-03');
  assert.ok(result.expenses_last_3_months.length < 3);
});
