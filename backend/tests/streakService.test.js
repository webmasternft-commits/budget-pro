import test from 'node:test';
import assert from 'node:assert/strict';
import { createStreakService } from '../src/lib/gamification/streakService.js';

const createMockPrisma = ({ initialStreak = {}, weeks = [] } = {}) => {
  const row = {
    id: 's1',
    userId: 'u1',
    dailyCurrent: 0,
    dailyBest: 0,
    dailyLastDate: null,
    weeklyCurrent: 0,
    weeklyBest: 0,
    weeklyLastWeek: null,
    timezone: 'Europe/Paris',
    ...initialStreak,
  };
  return {
    userStreak: {
      upsert: async () => row,
      update: async ({ data }) => Object.assign(row, data),
    },
    userMission: {
      findMany: async () => weeks.map((week) => ({ week })),
    },
  };
};

test('daily premier mark initialise a 1', async () => {
  const service = createStreakService(createMockPrisma());
  const result = await service.markDaily('u1', { now: new Date('2026-03-05T10:00:00Z'), timezone: 'Europe/Paris' });
  assert.equal(result.state.daily.current, 1);
  assert.equal(result.state.daily.last_date, '2026-03-05');
});

test('daily mark consecutif incremente', async () => {
  const service = createStreakService(createMockPrisma({
    initialStreak: { dailyCurrent: 5, dailyBest: 5, dailyLastDate: '2026-03-04' },
  }));
  const result = await service.markDaily('u1', { now: new Date('2026-03-05T10:00:00Z'), timezone: 'Europe/Paris' });
  assert.equal(result.state.daily.current, 6);
});

test('daily idempotent meme jour', async () => {
  const service = createStreakService(createMockPrisma({
    initialStreak: { dailyCurrent: 5, dailyBest: 8, dailyLastDate: '2026-03-05' },
  }));
  const result = await service.markDaily('u1', { now: new Date('2026-03-05T12:00:00Z'), timezone: 'Europe/Paris' });
  assert.equal(result.changed, false);
  assert.equal(result.state.daily.current, 5);
});

test('daily reset apres jour manque', async () => {
  const service = createStreakService(createMockPrisma({
    initialStreak: { dailyCurrent: 10, dailyBest: 20, dailyLastDate: '2026-03-03' },
  }));
  const result = await service.markDaily('u1', { now: new Date('2026-03-05T10:00:00Z'), timezone: 'Europe/Paris' });
  assert.equal(result.state.daily.current, 1);
  assert.equal(result.state.daily.best, 20);
});

test('daily milestone 7 detecte', async () => {
  const service = createStreakService(createMockPrisma({
    initialStreak: { dailyCurrent: 6, dailyBest: 6, dailyLastDate: '2026-03-04' },
  }));
  const result = await service.markDaily('u1', { now: new Date('2026-03-05T10:00:00Z'), timezone: 'Europe/Paris' });
  assert.equal(result.milestone, 7);
});

test('weekly premier mark initialise a 1', async () => {
  const service = createStreakService(createMockPrisma());
  const result = await service.markWeekly('u1', { now: new Date('2026-03-05T10:00:00Z'), timezone: 'Europe/Paris' });
  assert.equal(result.state.weekly.current, 1);
});

test('weekly semaine consecutive incremente', async () => {
  const service = createStreakService(createMockPrisma({
    initialStreak: { weeklyCurrent: 3, weeklyBest: 3, weeklyLastWeek: '2026-W09' },
  }));
  const result = await service.markWeekly('u1', { now: new Date('2026-03-05T10:00:00Z'), timezone: 'Europe/Paris' });
  assert.equal(result.state.weekly.current, 4);
  assert.equal(result.milestone, 4);
});

test('weekly idempotent meme semaine', async () => {
  const service = createStreakService(createMockPrisma({
    initialStreak: { weeklyCurrent: 3, weeklyBest: 8, weeklyLastWeek: '2026-W10' },
  }));
  const result = await service.markWeekly('u1', { now: new Date('2026-03-05T10:00:00Z'), timezone: 'Europe/Paris' });
  assert.equal(result.changed, false);
});

test('at risk daily a 21h non marque', async () => {
  const service = createStreakService(createMockPrisma({
    initialStreak: { dailyCurrent: 5, dailyBest: 6, dailyLastDate: '2026-03-04' },
  }));
  const state = await service.getStreakState('u1', { now: new Date('2026-03-05T20:30:00Z'), timezone: 'Europe/Paris' });
  assert.equal(state.daily.is_at_risk, true);
});

test('timezone fallback invalide', async () => {
  const service = createStreakService(createMockPrisma());
  const state = await service.getStreakState('u1', { now: new Date('2026-03-05T10:00:00Z'), timezone: 'Invalid/Zone' });
  assert.equal(typeof state.daily.current, 'number');
});
