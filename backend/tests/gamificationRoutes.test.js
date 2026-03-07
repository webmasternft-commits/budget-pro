import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { createBadgeRouter } from '../src/routes/badgeRoutes.js';
import { createMissionRouter } from '../src/routes/missionRoutes.js';
import { requireFeatureFlag } from '../src/middleware/featureFlags.js';

const appWith = ({ badgeRouter, missionRouter }) => {
  const app = express();
  app.use(express.json());
  if (badgeRouter) app.use('/api/badges', badgeRouter);
  if (missionRouter) app.use('/api/missions', missionRouter);
  return app;
};

const authOk = (req, _res, next) => {
  req.userId = 'u1';
  next();
};

test('1) GET /api/badges auth ok retourne liste/statuts', async () => {
  const badgeRouter = createBadgeRouter({
    auth: authOk,
    featureFlag: (_req, _res, next) => next(),
    controller: {
      getBadges: (_req, res) => res.json({
        badges: [{ slug: 'x', earned: true }],
        stats: { total: 1, earned: 1, completion_percent: 100 },
      }),
      getRecentBadges: (_req, res) => res.json({ badges: [] }),
    },
  });
  const response = await request(appWith({ badgeRouter })).get('/api/badges');
  assert.equal(response.status, 200);
  assert.equal(Array.isArray(response.body.badges), true);
});

test('2) GET /api/badges flag OFF => 404', async () => {
  process.env.SCORE_MODULE_ENABLED = 'false';
  const badgeRouter = createBadgeRouter({
    auth: authOk,
    featureFlag: requireFeatureFlag('SCORE_MODULE_ENABLED'),
    controller: { getBadges: (_req, res) => res.json({ badges: [] }), getRecentBadges: (_req, res) => res.json({ badges: [] }) },
  });
  const response = await request(appWith({ badgeRouter })).get('/api/badges');
  assert.equal(response.status, 404);
});

test('3) POST /api/missions/progress mission autre user => 403', async () => {
  const missionRouter = createMissionRouter({
    auth: authOk,
    featureFlag: (_req, _res, next) => next(),
    controller: {
      getCurrentMissions: (_req, res) => res.json({ week: '2026-W10', missions: [], streak: {} }),
      generateMissions: (_req, res) => res.json({ missions: [], generated: true }),
      updateMissionProgress: (_req, res) => res.status(403).json({ error: 'forbidden' }),
    },
  });
  const response = await request(appWith({ missionRouter }))
    .post('/api/missions/progress')
    .send({ mission_id: 'm2', action: 'confirm' });
  assert.equal(response.status, 403);
});

test('4) POST /api/missions/progress mission deja completed => 400', async () => {
  const missionRouter = createMissionRouter({
    auth: authOk,
    featureFlag: (_req, _res, next) => next(),
    controller: {
      getCurrentMissions: (_req, res) => res.json({ week: '2026-W10', missions: [], streak: {} }),
      generateMissions: (_req, res) => res.json({ missions: [], generated: true }),
      updateMissionProgress: (_req, res) => res.status(400).json({ error: 'Mission non active' }),
    },
  });
  const response = await request(appWith({ missionRouter }))
    .post('/api/missions/progress')
    .send({ mission_id: 'm1', action: 'confirm' });
  assert.equal(response.status, 400);
});

test('5) POST /api/missions/progress confirm => completed + new_badges', async () => {
  const missionRouter = createMissionRouter({
    auth: authOk,
    featureFlag: (_req, _res, next) => next(),
    controller: {
      getCurrentMissions: (_req, res) => res.json({ week: '2026-W10', missions: [], streak: {} }),
      generateMissions: (_req, res) => res.json({ missions: [], generated: true }),
      updateMissionProgress: (_req, res) => res.json({
        mission: { id: 'm1', status: 'completed' },
        new_badges: [{ badge_slug: 'premiere-mission' }],
        streak: { current_weeks: 1 },
      }),
    },
  });
  const response = await request(appWith({ missionRouter }))
    .post('/api/missions/progress')
    .send({ mission_id: 'm1', action: 'confirm' });
  assert.equal(response.status, 200);
  assert.equal(response.body.mission.status, 'completed');
  assert.equal(response.body.new_badges.length, 1);
});

test('6) GET /api/missions/current sans missions => semaine vide + suggestion', async () => {
  const missionRouter = createMissionRouter({
    auth: authOk,
    featureFlag: (_req, _res, next) => next(),
    controller: {
      getCurrentMissions: (_req, res) => res.json({
        week: '2026-W10',
        missions: [],
        streak: { current_weeks: 0, is_at_risk: false },
        suggestion: 'generate',
      }),
      generateMissions: (_req, res) => res.json({ missions: [], generated: true }),
      updateMissionProgress: (_req, res) => res.status(400).json({ error: 'bad' }),
    },
  });
  const response = await request(appWith({ missionRouter })).get('/api/missions/current');
  assert.equal(response.status, 200);
  assert.equal(response.body.week, '2026-W10');
  assert.equal(response.body.missions.length, 0);
  assert.equal(response.body.suggestion, 'generate');
});
