import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWeeklyMissions } from '../src/lib/gamification/missionGenerator.js';

const baseInput = {
  user_id: 'u1',
  week: '2026-W10',
  score: { metrics: { savings_months: 1.5 } },
  gap: { levers: [], potential_savings_per_month: 120 },
  expenses_by_category: {},
  has_debt: false,
  has_budget_goal: true,
  active_missions_count: 0,
};

const missionSlugs = (missions) => missions.map((m) => m.slug);

test('1) top lever restaurants => mission reduce-category restaurants', () => {
  const missions = generateWeeklyMissions({
    ...baseInput,
    gap: { levers: [{ category: 'restaurants', suggested_cut: 80 }] },
  });
  assert.ok(missions.some((m) => m.slug === 'reduce-category' && m.target.category === 'restaurants'));
});

test('2) has_debt true => mission dette incluse', () => {
  const missions = generateWeeklyMissions({
    ...baseInput,
    has_debt: true,
  });
  assert.ok(missionSlugs(missions).includes('reduce-debt-payment'));
});

test('3) savings_months < 1 => save-fixed-amount presente', () => {
  const missions = generateWeeklyMissions({
    ...baseInput,
    score: { metrics: { savings_months: 0.5 } },
    gap: { levers: [], potential_savings_per_month: 60 },
  });
  assert.ok(missionSlugs(missions).includes('save-fixed-amount'));
});

test('4) contexte pauvre => 3 missions valides', () => {
  const missions = generateWeeklyMissions(baseInput);
  assert.equal(missions.length, 3);
  assert.ok(missionSlugs(missions).includes('check-score'));
});

test('5) simulation idempotence deleguee service (generator pur reste deterministe)', () => {
  const missions1 = generateWeeklyMissions(baseInput);
  const missions2 = generateWeeklyMissions(baseInput);
  assert.deepEqual(missions1.map((m) => m.slug), missions2.map((m) => m.slug));
});

test('6) montants arrondis mission save-fixed-amount', () => {
  const missions = generateWeeklyMissions({
    ...baseInput,
    score: { metrics: { savings_months: 0.4 } },
    gap: { levers: [], potential_savings_per_month: 230 },
  });
  const mission = missions.find((item) => item.slug === 'save-fixed-amount');
  assert.ok([5, 10, 20, 50].includes(mission.target.amount));
});
