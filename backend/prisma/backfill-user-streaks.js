import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const parseWeek = (week) => {
  const match = /^(\d{4})-W(\d{2})$/.exec(String(week || ''));
  if (!match) return null;
  return { year: Number(match[1]), week: Number(match[2]) };
};

const weekValue = (week) => {
  const parsed = parseWeek(week);
  if (!parsed) return null;
  return parsed.year * 53 + parsed.week;
};

const isConsecutive = (older, newer) => {
  const a = weekValue(older);
  const b = weekValue(newer);
  if (a == null || b == null) return false;
  return b - a === 1;
};

const computeWeekly = (weeksDesc) => {
  if (!weeksDesc.length) return { current: 0, best: 0, lastWeek: null };
  let current = 1;
  for (let i = 1; i < weeksDesc.length; i += 1) {
    if (isConsecutive(weeksDesc[i], weeksDesc[i - 1])) current += 1;
    else break;
  }
  let best = 1;
  let running = 1;
  for (let i = 1; i < weeksDesc.length; i += 1) {
    if (isConsecutive(weeksDesc[i], weeksDesc[i - 1])) running += 1;
    else running = 1;
    best = Math.max(best, running);
  }
  return { current, best, lastWeek: weeksDesc[0] || null };
};

const run = async () => {
  const users = await prisma.user.findMany({ select: { id: true } });
  for (const user of users) {
    const missions = await prisma.userMission.findMany({
      where: { userId: user.id, status: 'completed' },
      select: { week: true },
      orderBy: { week: 'desc' },
    });
    const weeks = [...new Set(missions.map((item) => item.week))];
    const weekly = computeWeekly(weeks);
    await prisma.userStreak.upsert({
      where: { userId: user.id },
      update: {
        weeklyCurrent: weekly.current,
        weeklyBest: weekly.best,
        weeklyLastWeek: weekly.lastWeek,
      },
      create: {
        userId: user.id,
        timezone: 'Europe/Paris',
        weeklyCurrent: weekly.current,
        weeklyBest: weekly.best,
        weeklyLastWeek: weekly.lastWeek,
      },
    });
  }
  console.log(`[backfill-user-streaks] ${users.length} utilisateur(s) traites.`);
};

run()
  .catch((error) => {
    console.error('[backfill-user-streaks] echec:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
