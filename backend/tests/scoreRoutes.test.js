import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { createScoreRouter } from '../src/routes/scoreRoutes.js';
import { createScoreController } from '../src/controllers/scoreController.js';
import { requireFeatureFlag } from '../src/middleware/featureFlags.js';
import { authMiddleware } from '../src/middleware/auth.js';

const appWithRouter = (router) => {
  const app = express();
  app.use(express.json());
  app.use('/api/score', router);
  return app;
};

const passAuth = (req, _res, next) => {
  req.userId = 'user-test';
  next();
};

test('route score: flag OFF -> 404', async () => {
  process.env.SCORE_MODULE_ENABLED = 'false';
  const router = createScoreRouter({
    featureFlag: requireFeatureFlag('SCORE_MODULE_ENABLED'),
    auth: passAuth,
    controller: {
      getCurrentScore: (_req, res) => res.json({ ok: true }),
      recomputeScore: (_req, res) => res.json({ ok: true }),
      getScoreHistory: (_req, res) => res.json([]),
    },
  });

  const response = await request(appWithRouter(router)).get('/api/score/current');
  assert.equal(response.status, 404);
});

test('route score: non authentifié -> 401', async () => {
  process.env.SCORE_MODULE_ENABLED = 'true';
  process.env.JWT_SECRET = 'test-secret';

  const router = createScoreRouter({
    featureFlag: (_req, _res, next) => next(),
    auth: authMiddleware,
    controller: {
      getCurrentScore: (_req, res) => res.json({ ok: true }),
      recomputeScore: (_req, res) => res.json({ ok: true }),
      getScoreHistory: (_req, res) => res.json([]),
    },
  });

  const response = await request(appWithRouter(router)).get('/api/score/current');
  assert.equal(response.status, 401);
});

test('route score history: validation months invalide -> 400', async () => {
  const controller = createScoreController({
    prisma: {
      financialScore: { findMany: async () => [] },
    },
    metricsService: { getBudgetMetrics: async () => ({}) },
    gamification: { evaluateAndPersistBadges: async () => [] },
  });

  const router = createScoreRouter({
    featureFlag: (_req, _res, next) => next(),
    auth: passAuth,
    controller,
  });

  const response = await request(appWithRouter(router)).get('/api/score/history?months=99');
  assert.equal(response.status, 400);
});

test('route score current: happy path', async () => {
  const controller = createScoreController({
    prisma: {
      financialScore: {
        findUnique: async () => null,
        upsert: async () => ({}),
      },
    },
    metricsService: {
      getBudgetMetrics: async () => ({
        income: 3000,
        expenses: 2000,
        savings_balance: 1000,
        debt_total: 0,
        debt_monthly_payment: 0,
        expenses_last_3_months: [2000, 2100, 1900],
        expenses_by_category: { restaurants: 300, shopping: 150 },
        warnings: [],
      }),
    },
    gamification: { evaluateAndPersistBadges: async () => [] },
  });

  const router = createScoreRouter({
    featureFlag: (_req, _res, next) => next(),
    auth: passAuth,
    controller,
  });

  const response = await request(appWithRouter(router)).get('/api/score/current');
  assert.equal(response.status, 200);
  assert.equal(typeof response.body.score.score_total, 'number');
  assert.equal(typeof response.body.gap.potential_savings_per_month, 'number');
});
