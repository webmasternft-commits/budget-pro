import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { createStreakRouter } from '../src/routes/streakRoutes.js';
import { requireFeatureFlag } from '../src/middleware/featureFlags.js';

const makeApp = (router) => {
  const app = express();
  app.use(express.json());
  app.use('/api/streaks', router);
  return app;
};

const authOk = (req, _res, next) => {
  req.userId = 'u1';
  next();
};

test('GET /api/streaks/current retourne etat streak', async () => {
  const router = createStreakRouter({
    auth: authOk,
    featureFlag: (_req, _res, next) => next(),
    controller: {
      getCurrent: (_req, res) => res.json({ streak: { daily: { current: 1 }, weekly: { current: 1 } }, recent_milestones: [] }),
      markDaily: (_req, res) => res.json({}),
      markWeekly: (_req, res) => res.json({}),
    },
  });
  const response = await request(makeApp(router)).get('/api/streaks/current');
  assert.equal(response.status, 200);
  assert.equal(response.body.streak.daily.current, 1);
});

test('GET /api/streaks/current flag off => 404', async () => {
  process.env.SCORE_MODULE_ENABLED = 'false';
  const router = createStreakRouter({
    auth: authOk,
    featureFlag: requireFeatureFlag('SCORE_MODULE_ENABLED'),
    controller: {
      getCurrent: (_req, res) => res.json({ streak: {} }),
      markDaily: (_req, res) => res.json({}),
      markWeekly: (_req, res) => res.json({}),
    },
  });
  const response = await request(makeApp(router)).get('/api/streaks/current');
  assert.equal(response.status, 404);
});

test('POST /api/streaks/mark-daily premiere fois', async () => {
  const router = createStreakRouter({
    auth: authOk,
    featureFlag: (_req, _res, next) => next(),
    controller: {
      getCurrent: (_req, res) => res.json({ streak: {} }),
      markDaily: (_req, res) => res.json({ streak: { daily: { current: 1 } }, milestone_reached: null, new_badges: [], message: 'ok' }),
      markWeekly: (_req, res) => res.json({}),
    },
  });
  const response = await request(makeApp(router)).post('/api/streaks/mark-daily').send({});
  assert.equal(response.status, 200);
  assert.equal(response.body.streak.daily.current, 1);
});

test('POST /api/streaks/mark-daily idempotent meme jour', async () => {
  const router = createStreakRouter({
    auth: authOk,
    featureFlag: (_req, _res, next) => next(),
    controller: {
      getCurrent: (_req, res) => res.json({ streak: {} }),
      markDaily: (_req, res) => res.json({ streak: { daily: { current: 3 } }, milestone_reached: null, new_badges: [], message: 'Activite deja enregistree aujourd\'hui. Revenez demain !' }),
      markWeekly: (_req, res) => res.json({}),
    },
  });
  const response = await request(makeApp(router)).post('/api/streaks/mark-daily').send({});
  assert.equal(response.status, 200);
  assert.equal(response.body.streak.daily.current, 3);
});

test('POST /api/streaks/mark-weekly incremente', async () => {
  const router = createStreakRouter({
    auth: authOk,
    featureFlag: (_req, _res, next) => next(),
    controller: {
      getCurrent: (_req, res) => res.json({ streak: {} }),
      markDaily: (_req, res) => res.json({}),
      markWeekly: (_req, res) => res.json({ streak: { weekly: { current: 4 } }, milestone_reached: 4, new_badges: [{ badge_slug: 'weekly-streak-4' }], message: 'ok' }),
    },
  });
  const response = await request(makeApp(router)).post('/api/streaks/mark-weekly').send({});
  assert.equal(response.status, 200);
  assert.equal(response.body.streak.weekly.current, 4);
});
