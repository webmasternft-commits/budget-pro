import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const parseWeek = (week) => {
  const match = /^(\d{4})-W(\d{2})$/.exec(String(week || ''));
  if (!match) return null;
  return { year: Number(match[1]), week: Number(match[2]) };
};

const pad = (value) => String(value).padStart(2, '0');

const previousWeek = (week) => {
  const parsed = parseWeek(week);
  if (!parsed) return null;
  // Lundi de la semaine ISO demandée : le 4 janvier est toujours en semaine 1.
  const jan4 = new Date(Date.UTC(parsed.year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const date = new Date(jan4);
  date.setUTCDate(jan4.getUTCDate() - (jan4Day - 1) + (parsed.week - 1) * 7);
  date.setUTCDate(date.getUTCDate() - 7);
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
  return `${date.getUTCFullYear()}-W${pad(weekNo)}`;
};

// Comparaison par date, fiable au passage d'année et pour les années à 53 semaines.
const isConsecutive = (older, newer) => {
  if (!parseWeek(older) || !parseWeek(newer)) return false;
  return previousWeek(newer) === older;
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
