import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import rateLimit from 'express-rate-limit';
import { createDemoRouter } from '../src/routes/demoRoutes.js';
import { computeDemoScore } from '../src/controllers/demoScoreController.js';

const appWithRouter = (router) => {
  const app = express();
  app.use(express.json());
  app.use('/api/demo', router);
  return app;
};

test('route demo: happy path', async () => {
  const router = createDemoRouter({
    featureFlag: (_req, _res, next) => next(),
    limiter: (_req, _res, next) => next(),
    controller: computeDemoScore,
  });
  const response = await request(appWithRouter(router))
    .post('/api/demo/score')
    .send({ income: 3000, expenses: 2000, savings_balance: 500 });

  assert.equal(response.status, 200);
  assert.equal(typeof response.body.score.score_total, 'number');
});

test('route demo: validation rejetée -> 400', async () => {
  const router = createDemoRouter({
    featureFlag: (_req, _res, next) => next(),
    limiter: (_req, _res, next) => next(),
    controller: computeDemoScore,
  });
  const response = await request(appWithRouter(router))
    .post('/api/demo/score')
    .send({ income: -1, expenses: 2000 });

  assert.equal(response.status, 400);
});

test('route demo: rate limit activé', async () => {
  const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 1,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests' },
  });

  const router = createDemoRouter({
    featureFlag: (_req, _res, next) => next(),
    limiter,
    controller: computeDemoScore,
  });

  const app = appWithRouter(router);
  const payload = { income: 3000, expenses: 2000 };

  const first = await request(app).post('/api/demo/score').send(payload);
  const second = await request(app).post('/api/demo/score').send(payload);

  assert.equal(first.status, 200);
  assert.equal(second.status, 429);
});
