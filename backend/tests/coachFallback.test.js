import test from 'node:test';
import assert from 'node:assert/strict';
import { generateFallbackReport } from '../src/lib/coach/fallback.js';

const makeInput = (scoreTotal, subscores = { cashflow: 5, savings: 10, debt: 10, stability: 10 }) => ({
  score_total: scoreTotal,
  subscores,
  next_level_name: 'Strategist',
  points_to_next_level: 3,
  potential_savings_monthly_rounded: 120,
  top_levers: [{ category: 'restaurants', suggested_cut_percent: 15, confidence: 'medium' }],
  streak_daily: 2,
  streak_weekly: 1,
});

test('1) fallback genere structure complete', () => {
  const out = generateFallbackReport(makeInput(50), { seed: 'u1:2026-03' });
  assert.equal(out.plan_14_days.length, 14);
  assert.equal(out.tiger_emotion, 'coach');
});

test('2) score Survivor -> summary sous pression', () => {
  const out = generateFallbackReport(makeInput(15));
  assert.match(out.summary, /sous pression/i);
});

test('3) score Master -> summary excellent', () => {
  const out = generateFallbackReport(makeInput(95, { cashflow: 24, savings: 24, debt: 24, stability: 24 }));
  assert.match(out.summary, /Excellent/i);
});

test('4) dette faible sous-score -> actions dette priorisees', () => {
  const out = generateFallbackReport(makeInput(40, { cashflow: 20, savings: 20, debt: 0, stability: 20 }));
  assert.match(out.top_actions[0].title, /dette/i);
});

test('5) plan_14_days exact 1..14 sans doublon', () => {
  const out = generateFallbackReport(makeInput(60));
  const days = out.plan_14_days.map((d) => d.day);
  assert.equal(new Set(days).size, 14);
  assert.equal(Math.min(...days), 1);
  assert.equal(Math.max(...days), 14);
});
