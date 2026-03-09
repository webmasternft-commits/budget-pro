import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateBadges } from '../src/lib/gamification/badgeEngine.js';

const baseContext = {
  user_id: 'u1',
  period: '2026-03',
  score: { score_total: 72, level_number: 3, metrics: {} },
  gap: {},
  daily_streak_current: 10,
  provision_months_cover: 1.5,
  diversification_ok_3m: false,
  revenue_goal_hit: false,
  charges_paid_on_time_quarter: false,
  health_score_80_3m: false,
  active_since_12m: false,
  revenue_growth_3m: false,
  already_earned_slugs: new Set(),
};

const slugs = (awards) => awards.map((item) => item.badge_slug);

test('1) daily streak 30 => premier-mois-complet', () => {
  const awards = evaluateBadges({
    ...baseContext,
    daily_streak_current: 30,
  });
  assert.ok(slugs(awards).includes('premier-mois-complet'));
});

test('2) pas de doublon si deja obtenu', () => {
  const awards = evaluateBadges({
    ...baseContext,
    daily_streak_current: 35,
    already_earned_slugs: new Set(['premier-mois-complet']),
  });
  assert.ok(!slugs(awards).includes('premier-mois-complet'));
});

test('3) provision >= 3 mois => provisions-blindees', () => {
  const awards = evaluateBadges({
    ...baseContext,
    provision_months_cover: 3.1,
  });
  assert.ok(slugs(awards).includes('provisions-blindees'));
});

test('4) diversification 3 mois ok => diversifie', () => {
  const awards = evaluateBadges({
    ...baseContext,
    diversification_ok_3m: true,
  });
  assert.ok(slugs(awards).includes('diversifie'));
});

test('5) objectif de CA atteint => objectif-tjm', () => {
  const awards = evaluateBadges({
    ...baseContext,
    revenue_goal_hit: true,
  });
  assert.ok(slugs(awards).includes('objectif-tjm'));
});

test('6) charges payees a temps sur trimestre => ponctuel', () => {
  const awards = evaluateBadges({
    ...baseContext,
    charges_paid_on_time_quarter: true,
  });
  assert.ok(slugs(awards).includes('ponctuel'));
});

test('7) health score >80 sur 3 mois => tiger-mode', () => {
  const awards = evaluateBadges({
    ...baseContext,
    health_score_80_3m: true,
  });
  assert.ok(slugs(awards).includes('tiger-mode'));
});

test('8) 12 mois d anciennete => un-an-freelance-maitrise', () => {
  const awards = evaluateBadges({
    ...baseContext,
    active_since_12m: true,
  });
  assert.ok(slugs(awards).includes('un-an-freelance-maitrise'));
});

test('9) croissance 3 mois consecutive => croissance', () => {
  const awards = evaluateBadges({
    ...baseContext,
    revenue_growth_3m: true,
  });
  assert.ok(slugs(awards).includes('croissance'));
});

test('10) plusieurs conditions vraies => plusieurs badges freelance', () => {
  const awards = evaluateBadges({
    ...baseContext,
    daily_streak_current: 31,
    provision_months_cover: 3.3,
    diversification_ok_3m: true,
    revenue_goal_hit: true,
  });
  assert.ok(slugs(awards).includes('premier-mois-complet'));
  assert.ok(slugs(awards).includes('provisions-blindees'));
  assert.ok(slugs(awards).includes('diversifie'));
  assert.ok(slugs(awards).includes('objectif-tjm'));
});
