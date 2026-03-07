import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCoachInput } from '../src/lib/coach/sanitizer.js';

const score = {
  score_total: 58,
  subscores: { cashflow: 18, savings: 14, debt: 20, stability: 16 },
  level_name: 'Saver',
  level_number: 3,
  metrics: { cashflow_rate: 0.12, savings_months: 1.5, debt_ratio: 0.18, stability_variation: 0.09 },
};

const gap = {
  potential_savings_per_month: 127.43,
  potential_score: 72,
  levers: [{ category: 'restaurants', suggested_cut_percent: 15, confidence: 'high' }],
};

const metrics = {
  expenses_by_category: { restaurants: 320, loisirs: 180, loyer: 700 },
};

const streak = { daily: { current: 5 }, weekly: { current: 2 } };
const missions = { completed: 1, total: 3 };

test('1) input sanitise en ratios/pourcentages', () => {
  const input = buildCoachInput(score, gap, metrics, streak, missions);
  assert.equal(typeof input.cashflow_rate, 'number');
  assert.equal(Array.isArray(input.top_categories_percent), true);
});

test('2) aucune donnee personnelle exposee', () => {
  const input = buildCoachInput(score, gap, metrics, streak, missions);
  assert.equal(Object.prototype.hasOwnProperty.call(input, 'user_id'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(input, 'email'), false);
});

test('3) potential_savings arrondi a la dizaine', () => {
  const input = buildCoachInput(score, gap, metrics, streak, missions);
  assert.equal(input.potential_savings_monthly_rounded, 130);
});
