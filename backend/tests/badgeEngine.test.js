import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateBadges } from '../src/lib/gamification/badgeEngine.js';

const baseContext = {
  user_id: 'u1',
  period: '2026-03',
  score: {
    score_total: 50,
    level_number: 3,
    metrics: {
      cashflow: 100,
      cashflow_rate: 0.1,
      savings_months: 1.2,
      savings_balance: 800,
      debt_ratio: 0.2,
      debt_total: 500,
      stability_variation: 0.12,
    },
  },
  gap: { potential_savings_per_month: 120 },
  missions_completed_total: 0,
  consecutive_mission_weeks: 0,
  already_earned_slugs: new Set(),
};

const slugs = (awards) => awards.map((item) => item.badge_slug);

test('1) premier mois positif retourne le badge', () => {
  const awards = evaluateBadges({
    ...baseContext,
    score: { ...baseContext.score, metrics: { ...baseContext.score.metrics, cashflow: 50 } },
    previous_score: undefined,
  });
  assert.ok(slugs(awards).includes('premier-mois-positif'));
});

test('2) pas de doublon si deja obtenu', () => {
  const awards = evaluateBadges({
    ...baseContext,
    already_earned_slugs: new Set(['premier-mois-positif']),
    previous_score: undefined,
  });
  assert.ok(!slugs(awards).includes('premier-mois-positif'));
});

test('3) cashflow_rate 0.22 => cashflow-fort', () => {
  const awards = evaluateBadges({
    ...baseContext,
    score: { ...baseContext.score, metrics: { ...baseContext.score.metrics, cashflow_rate: 0.22 } },
  });
  assert.ok(slugs(awards).includes('cashflow-fort'));
});

test('4) savings>=1000 et savings_months>=3 => double badge', () => {
  const awards = evaluateBadges({
    ...baseContext,
    score: {
      ...baseContext.score,
      metrics: { ...baseContext.score.metrics, savings_balance: 1500, savings_months: 3.2 },
    },
  });
  assert.ok(slugs(awards).includes('epargne-1000'));
  assert.ok(slugs(awards).includes('epargne-3-mois'));
});

test('5) level 4 => niveau-strategist', () => {
  const awards = evaluateBadges({
    ...baseContext,
    score: { ...baseContext.score, level_number: 4 },
  });
  assert.ok(slugs(awards).includes('niveau-strategist'));
});

test('6) level 6 => strategist + master', () => {
  const awards = evaluateBadges({
    ...baseContext,
    score: { ...baseContext.score, level_number: 6 },
  });
  assert.ok(slugs(awards).includes('niveau-strategist'));
  assert.ok(slugs(awards).includes('niveau-master'));
});

test('7) progression +8 => progression-5 seulement', () => {
  const awards = evaluateBadges({
    ...baseContext,
    score: { ...baseContext.score, score_total: 58 },
    previous_score: { score_total: 50, metrics: { debt_total: 500 } },
  });
  assert.ok(slugs(awards).includes('progression-5'));
  assert.ok(!slugs(awards).includes('progression-15'));
});

test('8) previous_score absent => pas de badge progression', () => {
  const awards = evaluateBadges({
    ...baseContext,
    previous_score: undefined,
  });
  assert.ok(!slugs(awards).includes('progression-5'));
  assert.ok(!slugs(awards).includes('progression-15'));
});

test('9) missions_completed_total >=1 => premiere-mission', () => {
  const awards = evaluateBadges({
    ...baseContext,
    missions_completed_total: 1,
  });
  assert.ok(slugs(awards).includes('premiere-mission'));
});

test('10) streak 4 => weekly-streak-4', () => {
  const awards = evaluateBadges({
    ...baseContext,
    consecutive_mission_weeks: 4,
  });
  assert.ok(slugs(awards).includes('weekly-streak-4'));
});
