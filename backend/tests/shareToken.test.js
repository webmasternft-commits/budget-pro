import test from 'node:test';
import assert from 'node:assert/strict';
import { generateShareToken, verifyShareToken } from '../src/lib/share/shareToken.js';

test('token valide -> payload recupere', () => {
  const secret = '12345678901234567890123456789012';
  const payload = { score_total: 72, level_name: 'Strategist', created_at: Date.now() };
  const token = generateShareToken(payload, secret);
  const decoded = verifyShareToken(token, secret);
  assert.equal(decoded.score_total, 72);
});

test('token invalide signature -> null', () => {
  const secret = '12345678901234567890123456789012';
  const payload = { score_total: 72, created_at: Date.now() };
  const token = generateShareToken(payload, secret);
  const tampered = `${token}x`;
  const decoded = verifyShareToken(tampered, secret);
  assert.equal(decoded, null);
});

test('token expire > 7 jours -> null', () => {
  const secret = '12345678901234567890123456789012';
  const payload = { score_total: 72, created_at: Date.now() - (8 * 24 * 60 * 60 * 1000) };
  const token = generateShareToken(payload, secret);
  const decoded = verifyShareToken(token, secret);
  assert.equal(decoded, null);
});
