import test from 'node:test';
import assert from 'node:assert/strict';
import { createCoachService } from '../src/lib/coach/coachService.js';

const makeCoachJson = () => JSON.stringify({
  summary: 'ok',
  tiger_emotion: 'coach',
  why_this_score: ['a', 'b', 'c'],
  financial_gap: { monthly: 'x', yearly: 'y', top_levers: [{ lever: 'restaurants', action: 'a', estimated_savings: '20-40' }] },
  next_level: { name: 'Strategist', points_needed: 3, message: 'm' },
  streak_nudge: { daily: 1, weekly: 1, message: 's' },
  top_actions: [
    { title: 'a', impact_description: 'x', steps: ['1'], effort_minutes: 10, category: 'quick_win' },
    { title: 'b', impact_description: 'x', steps: ['1'], effort_minutes: 15, category: 'medium_effort' },
    { title: 'c', impact_description: 'x', steps: ['1'], effort_minutes: 30, category: 'long_term' },
  ],
  plan_14_days: Array.from({ length: 14 }, (_, i) => ({ day: i + 1, task: `t${i + 1}`, effort_minutes: 10, category: 'budget' })),
  mission_boost: { suggestion: 's', why_it_works: 'w', estimated_impact: '2-3' },
  tiger_line: 'Continuez comme ca 🐯',
});

const createMockPrisma = () => {
  const coachRows = [];
  let scoreCounter = 58;
  return {
    _coachRows: coachRows,
    financialScore: {
      findFirst: async () => ({
        id: 'fs1',
        userId: 'u1',
        period: '2026-03',
        scoreTotal: scoreCounter,
        subscores: { cashflow: 18, savings: 14, debt: 20, stability: 16 },
        metrics: { cashflow_rate: 0.12, savings_months: 1.2, debt_ratio: 0.18, stability_variation: 0.09, expenses_by_category: { restaurants: 200 } },
        levelName: 'Saver',
        levelNumber: 3,
        explanations: [],
        gapData: { potential_savings_per_month: 120, potential_score: 70, levers: [{ category: 'restaurants', suggested_cut_percent: 15, confidence: 'medium' }] },
        createdAt: new Date(),
      }),
      _setScoreCounter: (value) => { scoreCounter = value; },
    },
    coachReport: {
      findMany: async ({ where } = {}) => coachRows.filter((row) => {
        if (where?.userId !== undefined && row.userId !== where.userId) return false;
        if (where?.source && row.source !== where.source) return false;
        return true;
      }),
      findFirst: async ({ where, orderBy } = {}) => {
        let rows = [...coachRows];
        if (where?.userId !== undefined) rows = rows.filter((r) => r.userId === where.userId);
        if (where?.requestIpHash) rows = rows.filter((r) => r.requestIpHash === where.requestIpHash);
        if (where?.inputHash) rows = rows.filter((r) => r.inputHash === where.inputHash);
        if (where?.createdAt?.gte) rows = rows.filter((r) => r.createdAt >= where.createdAt.gte);
        rows.sort((a, b) => (orderBy?.createdAt === 'desc' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt));
        return rows[0] || null;
      },
      create: async ({ data }) => {
        const row = { id: `c${coachRows.length + 1}`, createdAt: new Date(), ...data };
        coachRows.push(row);
        return row;
      },
      count: async ({ where } = {}) => coachRows.filter((row) => {
        if (where?.userId !== undefined && row.userId !== where.userId) return false;
        return true;
      }).length,
    },
    userMission: { findMany: async () => [{ status: 'completed' }, { status: 'active' }] },
    userStreak: {
      upsert: async () => ({
        id: 's1',
        userId: 'u1',
        dailyCurrent: 2,
        dailyBest: 5,
        dailyLastDate: '2026-03-05',
        weeklyCurrent: 1,
        weeklyBest: 2,
        weeklyLastWeek: '2026-W10',
        timezone: 'Europe/Paris',
      }),
      update: async () => ({}),
    },
    budget: { findFirst: async () => ({ data: { revenus: [], depensesFixes: [], depensesVariables: [], epargne: [] } }) },
    user: { findUnique: async () => ({ savingsBalance: 0, debtTotal: 0, debtMonthlyPayment: 0 }) },
  };
};

test('cache hit <24h evite nouvel appel llm', async () => {
  process.env.AI_COACH_ENABLED = 'true';
  const prisma = createMockPrisma();
  let llmCalls = 0;
  const service = createCoachService(prisma, {
    callCoachLLM: async () => {
      llmCalls += 1;
      return { raw: makeCoachJson(), model: 'test-model', tokens: 100 };
    },
  });
  await service.generateReport('u1');
  await service.generateReport('u1');
  assert.equal(llmCalls, 1);
});

test('meme hash >24h relance generation', async () => {
  process.env.AI_COACH_ENABLED = 'true';
  const prisma = createMockPrisma();
  let llmCalls = 0;
  const service = createCoachService(prisma, {
    callCoachLLM: async () => {
      llmCalls += 1;
      return { raw: makeCoachJson(), model: 'test-model', tokens: 100 };
    },
  });
  await service.generateReport('u1');
  prisma._coachRows[0].createdAt = new Date(Date.now() - 25 * 60 * 60 * 1000);
  await service.generateReport('u1');
  assert.equal(llmCalls, 2);
});

test('hash different (score change) relance generation', async () => {
  process.env.AI_COACH_ENABLED = 'true';
  const prisma = createMockPrisma();
  let llmCalls = 0;
  const service = createCoachService(prisma, {
    callCoachLLM: async () => {
      llmCalls += 1;
      return { raw: makeCoachJson(), model: 'test-model', tokens: 100 };
    },
  });
  await service.generateReport('u1');
  prisma.financialScore._setScoreCounter(61);
  await service.generateReport('u1');
  assert.equal(llmCalls, 2);
});

test('limite user depassee -> rate_limited true', async () => {
  process.env.AI_COACH_ENABLED = 'true';
  process.env.COACH_RATE_LIMIT_USER = '5';
  const prisma = createMockPrisma();
  const service = createCoachService(prisma, {
    callCoachLLM: async () => ({ raw: makeCoachJson(), model: 'test-model', tokens: 100 }),
  });
  for (let i = 0; i < 5; i += 1) {
    prisma.financialScore._setScoreCounter(50 + i);
    await service.generateReport('u1');
  }
  prisma.financialScore._setScoreCounter(90);
  const limited = await service.generateReport('u1');
  assert.equal(limited.meta.rate_limited, true);
});
