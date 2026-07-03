const DAILY_MILESTONES = [3, 7, 14, 30, 60, 90, 180, 365];
const WEEKLY_MILESTONES = [4, 8, 12, 26, 52];
const DEFAULT_TIMEZONE = 'Europe/Paris';

const getDateParts = (date, timeZone) => {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
    weekday: 'short',
  });
  const parts = formatter.formatToParts(date);
  const get = (type) => parts.find((item) => item.type === type)?.value;
  const weekdayMap = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
  return {
    year: Number(get('year')),
    month: Number(get('month')),
    day: Number(get('day')),
    hour: Number(get('hour')),
    weekdayIso: weekdayMap[get('weekday')] || 1,
  };
};

const isValidTimezone = (timezone) => {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
};

const resolveTimezoneInput = (...values) => {
  for (const candidate of values) {
    if (!candidate) continue;
    if (isValidTimezone(candidate)) return candidate;
    console.warn(`[STREAK] timezone invalide ignoree: ${candidate}`);
  }
  return DEFAULT_TIMEZONE;
};

const pad = (value) => String(value).padStart(2, '0');
const toDateString = (parts) => `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;

const isoWeekFromDateParts = (parts) => {
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
  return `${date.getUTCFullYear()}-W${pad(weekNo)}`;
};

const parseDateString = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (!match) return null;
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
};

const formatDateUTC = (date) => `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;

const getYesterday = (today) => {
  const parsed = parseDateString(today);
  if (!parsed) return null;
  parsed.setUTCDate(parsed.getUTCDate() - 1);
  return formatDateUTC(parsed);
};

const parseWeek = (week) => {
  const match = /^(\d{4})-W(\d{2})$/.exec(String(week || ''));
  if (!match) return null;
  return { year: Number(match[1]), week: Number(match[2]) };
};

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

// olderWeek est consécutive à newerWeek si elle est exactement la semaine ISO précédente
// (comparaison par date, fiable au passage d'année et pour les années à 53 semaines).
const isConsecutiveWeek = (olderWeek, newerWeek) => {
  if (!parseWeek(olderWeek) || !parseWeek(newerWeek)) return false;
  return previousWeek(newerWeek) === olderWeek;
};

const nextMilestone = (milestones, value) => milestones.find((entry) => entry > value) || null;
const reachedMilestone = (milestones, previousValue, nextValue) => milestones.find(
  (entry) => previousValue < entry && nextValue >= entry
) || null;

const weeklyFromMissions = async (prisma, userId, currentWeek) => {
  const completed = await prisma.userMission.findMany({
    where: { userId, status: 'completed' },
    select: { week: true },
    orderBy: { week: 'desc' },
  });
  const weeks = [...new Set(completed.map((entry) => entry.week))];
  if (weeks.length === 0) return { current: 0, best: 0, lastWeek: null };

  let current = 1;
  for (let i = 1; i < weeks.length; i += 1) {
    if (isConsecutiveWeek(weeks[i], weeks[i - 1])) current += 1;
    else break;
  }
  let best = 1;
  let running = 1;
  for (let i = 1; i < weeks.length; i += 1) {
    if (isConsecutiveWeek(weeks[i], weeks[i - 1])) running += 1;
    else running = 1;
    best = Math.max(best, running);
  }
  // Le streak n'est "courant" que si la chaîne est ancrée sur la semaine en cours
  // ou la semaine précédente (sinon il est rompu et vaut 0).
  const anchored = weeks[0] === currentWeek || weeks[0] === previousWeek(currentWeek);
  return {
    current: anchored ? current : 0,
    best,
    lastWeek: weeks[0] || null,
  };
};

export const createStreakService = (prisma) => {
  const ensureRow = async (userId, timezone) => {
    const streak = await prisma.userStreak.upsert({
      where: { userId },
      update: {},
      create: {
        userId,
        timezone: resolveTimezoneInput(timezone),
      },
    });
    return streak;
  };

  const resolveTimezone = (streakRow, overrideTimezone, headerTimezone) => {
    const resolved = resolveTimezoneInput(
      overrideTimezone,
      headerTimezone,
      streakRow?.timezone,
      DEFAULT_TIMEZONE
    );
    return resolved;
  };

  const getTemporalContext = (timezone, now = new Date()) => {
    const parts = getDateParts(now, timezone);
    const today = toDateString(parts);
    const week = isoWeekFromDateParts(parts);
    return {
      timezone,
      today,
      week,
      hour: parts.hour,
      weekdayIso: parts.weekdayIso,
    };
  };

  const buildState = async (userId, options = {}) => {
    const row = await ensureRow(userId, options.timezone);
    const timezone = resolveTimezone(row, options.timezone, options.headerTimezone);
    const temporal = getTemporalContext(timezone, options.now);

    // Validation/fallback weekly depuis missions (lecture seule)
    let weeklyCurrent = Number(row.weeklyCurrent || 0);
    let weeklyBest = Number(row.weeklyBest || 0);
    let weeklyLastWeek = row.weeklyLastWeek || null;
    if (weeklyCurrent === 0 && !weeklyLastWeek) {
      const weeklyFallback = await weeklyFromMissions(prisma, userId, temporal.week);
      weeklyCurrent = weeklyFallback.current;
      weeklyBest = weeklyFallback.best;
      weeklyLastWeek = weeklyFallback.lastWeek;
    }

    const dailyMarkedToday = row.dailyLastDate === temporal.today;
    const weeklyMarkedThisWeek = weeklyLastWeek === temporal.week;

    return {
      row,
      temporal,
      state: {
        daily: {
          current: Number(row.dailyCurrent || 0),
          best: Number(row.dailyBest || 0),
          last_date: row.dailyLastDate || null,
          is_marked_today: dailyMarkedToday,
          is_at_risk: !dailyMarkedToday && Number(row.dailyCurrent || 0) > 0 && temporal.hour >= 20,
        },
        weekly: {
          current: weeklyCurrent,
          best: weeklyBest,
          last_week: weeklyLastWeek,
          is_marked_this_week: weeklyMarkedThisWeek,
          is_at_risk: !weeklyMarkedThisWeek && weeklyCurrent > 0 && temporal.weekdayIso >= 5,
        },
        next_daily_milestone: nextMilestone(DAILY_MILESTONES, Number(row.dailyCurrent || 0)),
        next_weekly_milestone: nextMilestone(WEEKLY_MILESTONES, weeklyCurrent),
        tiger_emotion: (!dailyMarkedToday && Number(row.dailyCurrent || 0) > 0 && temporal.hour >= 20)
          || (!weeklyMarkedThisWeek && weeklyCurrent > 0 && temporal.weekdayIso >= 5)
          ? 'motivation'
          : (Number(row.dailyCurrent || 0) >= 3 ? 'proud' : 'coach'),
      },
    };
  };

  const markDaily = async (userId, options = {}) => {
    const { row, temporal, state } = await buildState(userId, options);
    const today = temporal.today;
    if (row.dailyLastDate === today) {
      return { state, milestone: null, changed: false, timezone: temporal.timezone };
    }

    const yesterday = getYesterday(today);
    const previousCurrent = Number(row.dailyCurrent || 0);
    let nextCurrent = 1;
    if (row.dailyLastDate && row.dailyLastDate === yesterday) {
      nextCurrent = previousCurrent + 1;
    }
    const nextBest = Math.max(Number(row.dailyBest || 0), nextCurrent);
    const milestone = reachedMilestone(DAILY_MILESTONES, previousCurrent, nextCurrent);

    const updated = await prisma.userStreak.update({
      where: { userId },
      data: {
        timezone: temporal.timezone,
        dailyCurrent: nextCurrent,
        dailyBest: nextBest,
        dailyLastDate: today,
      },
    });
    const built = await buildState(userId, { timezone: updated.timezone, now: options.now });
    return { state: built.state, milestone, changed: true, timezone: temporal.timezone };
  };

  const markWeekly = async (userId, options = {}) => {
    const { row, temporal, state } = await buildState(userId, options);
    const currentWeek = temporal.week;
    if (row.weeklyLastWeek === currentWeek) {
      return { state, milestone: null, changed: false, timezone: temporal.timezone };
    }

    const previousCurrent = Number(row.weeklyCurrent || 0);
    const prevWeek = previousWeek(currentWeek);
    let nextCurrent = 1;
    if (row.weeklyLastWeek && row.weeklyLastWeek === prevWeek) {
      nextCurrent = previousCurrent + 1;
    }
    const nextBest = Math.max(Number(row.weeklyBest || 0), nextCurrent);
    const milestone = reachedMilestone(WEEKLY_MILESTONES, previousCurrent, nextCurrent);

    await prisma.userStreak.update({
      where: { userId },
      data: {
        timezone: temporal.timezone,
        weeklyCurrent: nextCurrent,
        weeklyBest: nextBest,
        weeklyLastWeek: currentWeek,
      },
    });

    const built = await buildState(userId, { timezone: temporal.timezone, now: options.now });
    return { state: built.state, milestone, changed: true, timezone: temporal.timezone };
  };

  const getStreakState = async (userId, options = {}) => {
    const built = await buildState(userId, options);
    return built.state;
  };

  return {
    getStreakState,
    markDaily,
    markWeekly,
    resolveTimezoneInput,
    getTemporalContext,
  };
};

export default {
  createStreakService,
};
