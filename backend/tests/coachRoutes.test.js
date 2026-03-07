import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { createCoachRouter } from '../src/routes/coachRoutes.js';
import { requireFeatureFlag } from '../src/middleware/featureFlags.js';
import { createCoachController } from '../src/controllers/coachController.js';
import { createDemoRouter } from '../src/routes/demoRoutes.js';

const appWith = ({ coachRouter, demoRouter }) => {
  const app = express();
  app.use(express.json());
  if (coachRouter) app.use('/api/coach', coachRouter);
  if (demoRouter) app.use('/api/demo', demoRouter);
  return app;
};

const authOk = (req, _res, next) => {
  req.userId = 'u1';
  next();
};

test('1) POST /api/coach/generate auth ok', async () => {
  const coachRouter = createCoachRouter({
    auth: authOk,
    featureFlag: (_req, _res, next) => next(),
    controller: {
      generate: (_req, res) => res.json({ report: { summary: 'ok' }, meta: { source: 'fallback' } }),
      latest: (_req, res) => res.json({ report: { summary: 'ok' }, meta: { source: 'cache' } }),
      history: (_req, res) => res.json({ reports: [] }),
    },
  });
  const response = await request(appWith({ coachRouter })).post('/api/coach/generate').send({});
  assert.equal(response.status, 200);
});

test('2) POST /api/coach/generate flag off => 404', async () => {
  process.env.AI_COACH_ENABLED = 'false';
  const coachRouter = createCoachRouter({
    auth: authOk,
    featureFlag: requireFeatureFlag('AI_COACH_ENABLED'),
    controller: {
      generate: (_req, res) => res.json({}),
      latest: (_req, res) => res.json({}),
      history: (_req, res) => res.json({}),
    },
  });
  const response = await request(appWith({ coachRouter })).post('/api/coach/generate').send({});
  assert.equal(response.status, 404);
});

test('3) GET /api/coach/latest sans rapport -> 404', async () => {
  const coachRouter = createCoachRouter({
    auth: authOk,
    featureFlag: (_req, _res, next) => next(),
    controller: {
      generate: (_req, res) => res.json({}),
      latest: (_req, res) => res.status(404).json({ report: null }),
      history: (_req, res) => res.json({ reports: [] }),
    },
  });
  const response = await request(appWith({ coachRouter })).get('/api/coach/latest');
  assert.equal(response.status, 404);
});

test('4) POST /api/demo/coach valide', async () => {
  const controller = createCoachController({
    service: {
      generateDemoReport: async () => ({ report: { summary: 'ok' }, meta: { source: 'demo' } }),
    },
  });
  const demoRouter = createDemoRouter({
    controller: (_req, res) => res.json({ score: {} }),
    coach: controller.demo,
    featureFlag: (_req, _res, next) => next(),
    coachFlag: (_req, _res, next) => next(),
  });
  const response = await request(appWith({ demoRouter }))
    .post('/api/demo/coach')
    .send({ score_total: 50, level_name: 'Saver', cashflow_rate: 0.1, savings_months: 1, debt_ratio: 0.2 });
  assert.equal(response.status, 200);
});

test('5) POST /api/demo/coach invalide -> 400', async () => {
  const controller = createCoachController({
    service: { generateDemoReport: async () => ({}) },
  });
  const demoRouter = createDemoRouter({
    controller: (_req, res) => res.json({ score: {} }),
    coach: controller.demo,
    featureFlag: (_req, _res, next) => next(),
    coachFlag: (_req, _res, next) => next(),
  });
  const response = await request(appWith({ demoRouter }))
    .post('/api/demo/coach')
    .send({ score_total: -5, level_name: 'Saver', cashflow_rate: 0.1, savings_months: 1, debt_ratio: 0.2 });
  assert.equal(response.status, 400);
});
