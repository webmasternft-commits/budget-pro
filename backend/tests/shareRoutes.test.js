import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { createShareRouter } from '../src/routes/shareRoutes.js';
import { generateShareToken } from '../src/lib/share/shareToken.js';

process.env.SHARE_TOKEN_SECRET = '12345678901234567890123456789012';

const authOk = (req, _res, next) => {
  req.userId = 'u1';
  next();
};

test('POST /api/share/demo genere token sans PII', async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/share', createShareRouter({ auth: authOk, featureFlag: (_req, _res, next) => next() }));
  const response = await request(app).post('/api/share/demo').send({
    score_total: 60,
    level_name: 'Saver',
    level_number: 3,
    potential_savings_monthly: 127.4,
    potential_score: 70,
  });
  assert.equal(response.status, 200);
  const token = response.body.token;
  const [payloadB64] = token.split('.');
  const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  assert.equal(Object.prototype.hasOwnProperty.call(payload, 'user_id'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(payload, 'email'), false);
});

test('GET /api/share/resolve/:token invalide -> 400', async () => {
  const app = express();
  app.use('/api/share', createShareRouter({ auth: authOk, featureFlag: (_req, _res, next) => next() }));
  const response = await request(app).get('/api/share/resolve/invalid.token');
  assert.equal(response.status, 400);
});

test('GET /api/share/resolve/:token expire -> 400', async () => {
  const app = express();
  app.use('/api/share', createShareRouter({ auth: authOk, featureFlag: (_req, _res, next) => next() }));
  const token = generateShareToken({
    score_total: 20,
    level_name: 'Survivor',
    level_number: 1,
    potential_savings_monthly: 20,
    potential_score: 30,
    tiger_emotion: 'proud',
    created_at: Date.now() - (8 * 24 * 60 * 60 * 1000),
  }, process.env.SHARE_TOKEN_SECRET);
  const response = await request(app).get(`/api/share/resolve/${token}`);
  assert.equal(response.status, 400);
});

test('GET /api/share/og retourne image', async () => {
  const app = express();
  app.use('/api/share', createShareRouter({ auth: authOk, featureFlag: (_req, _res, next) => next() }));
  const response = await request(app).get('/api/share/og?score=72&level=strategist&emotion=proud');
  assert.equal(response.status, 200);
  assert.match(response.headers['content-type'], /image\/svg\+xml/);
});

test('GET /api/share/og echappe le contenu injecte', async () => {
  const app = express();
  app.use('/api/share', createShareRouter({ auth: authOk, featureFlag: (_req, _res, next) => next() }));
  const response = await request(app).get('/api/share/og?score=72&level=%3Cscript%3Eboom%3C%2Fscript%3E&emotion=%22onload%3Dalert(1)%22');
  const svg = response.text || response.body?.toString?.('utf8') || '';
  assert.equal(response.status, 200);
  assert.match(response.headers['content-type'], /image\/svg\+xml/);
  assert.equal(svg.includes('<script>boom</script>'), false);
  assert.equal(svg.includes('"onload=alert(1)"'), false);
  assert.equal(svg.includes('&lt;script&gt;boom&lt;/script&gt;'), true);
});
