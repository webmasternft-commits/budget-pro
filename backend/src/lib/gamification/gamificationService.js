import prismaClient from '../prisma.js';
import { evaluateBadges } from './badgeEngine.js';
import { generateWeeklyMissions } from './missionGenerator.js';
import { createStreakService } from './streakService.js';
import { BADGE_DEFINITIONS } from './badgeCatalog.js';
import { computeProvisionOverview } from '../charges/scheduleGenerator.js';

const toISOWeek = (dateInput = new Date()) => {
  const date = new Date(Date.UTC(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
};

const getNowPeriod = () => {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
};

const MONTH_INDEX = {
  Janvier: 0,
  Février: 1,
  Mars: 2,
  Avril: 3,
  Mai: 4,
  Juin: 5,
  Juillet: 6,
  Août: 7,
  Septembre: 8,
  Octobre: 9,
  Novembre: 10,
  Décembre: 11,
};

const levelFromXp = (xpTotal) => {
  if (xpTotal >= 5000) return 'Tigre Legendaire';
  if (xpTotal >= 2000) return 'Tigre Expert';
  if (xpTotal >= 500) return 'Tigre Confirme';
  return 'Tigre Debutant';
};

const toMonthDate = (entry) => new Date(Date.UTC(Number(entry.year || 0), MONTH_INDEX[entry.month] ?? 0, 1));

const mapMissionToPayload = (mission) => ({
  id: mission.id,
  slug: mission.slug,
  title: mission.title,
  description: mission.description,
  target: mission.target,
  progress: mission.progress,
  status: mission.status,
  completed_at: mission.completedAt ? mission.completedAt.toISOString() : null,
});

const selectTigerEmotion = ({ streak, newBadges }) => {
  if (Array.isArray(newBadges) && newBadges.some((badge) => badge.rarity === 'legendary')) return 'boss';
  if (Array.isArray(newBadges) && newBadges.length > 0) return 'celebrate';
  if (streak?.daily?.is_at_risk || streak?.weekly?.is_at_risk) return 'motivation';
  if (streak?.weekly?.current && [4, 8, 12, 26, 52].includes(streak.weekly.current)) return 'boss';
  if (streak?.daily?.current >= 3) return 'proud';
  return 'coach';
};

export const createGamificationService = (prisma = prismaClient) => {
  const streakService = createStreakService(prisma);

  const syncBadgeCatalog = async () => {
    if (typeof prisma.badge?.upsert !== 'function') return;
    await Promise.all(
      BADGE_DEFINITIONS.map((badge) => prisma.badge.upsert({
        where: { slug: badge.slug },
        update: {
          title: badge.title,
          description: badge.description,
          iconKey: badge.icon_key,
          ruleKey: badge.rule_key,
          rarity: badge.rarity,
          category: badge.category,
          sortOrder: badge.sort_order,
        },
        create: {
          slug: badge.slug,
          title: badge.title,
          description: badge.description,
          iconKey: badge.icon_key,
          ruleKey: badge.rule_key,
          rarity: badge.rarity,
          category: badge.category,
          sortOrder: badge.sort_order,
        },
      }))
    );
  };

  const computeFreelanceSignals = async (userId) => {
    const now = new Date();
    const quarterAgo = new Date(now);
    quarterAgo.setUTCMonth(now.getUTCMonth() - 3);

    const [user, profile, streak, scores, budgets, invoices, chargeSchedule] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { createdAt: true } }),
      prisma.freelanceProfile.findUnique({ where: { userId } }),
      streakService.getStreakState(userId),
      prisma.financialScore.findMany({
        where: { userId },
        orderBy: { period: 'desc' },
        take: 12,
      }),
      prisma.budget.findMany({
        where: { userId, portfolioId: 'professional' },
        orderBy: [{ year: 'desc' }],
        take: 12,
      }),
      prisma.invoice.findMany({
        where: { userId },
        select: { amount: true, clientId: true, issuedAt: true },
        orderBy: { issuedAt: 'desc' },
        take: 300,
      }),
      prisma.chargeSchedule.findMany({
        where: { userId },
        select: { amountEstimated: true, dueDate: true, paidAt: true, status: true, type: true },
      }),
    ]);

    const budgetsChrono = [...budgets].sort((a, b) => toMonthDate(a).getTime() - toMonthDate(b).getTime());
    const recentBudgets = budgetsChrono.slice(-3);
    const revenues3m = recentBudgets.map((budget) => (budget.data?.revenus || []).reduce((sum, row) => sum + Number(row.reel || 0), 0));
    const latestRevenue = revenues3m[revenues3m.length - 1] || 0;
    const revenueConfigured = latestRevenue > 0;
    const revenueGrowth3m = revenues3m.length === 3 && revenues3m[0] < revenues3m[1] && revenues3m[1] < revenues3m[2];
    const revenueGoalHit = Number(profile?.monthlyRevenue || 0) > 0 && latestRevenue >= Number(profile?.monthlyRevenue || 0);

    const byMonthClient = new Map();
    invoices.forEach((invoice) => {
      const issued = new Date(invoice.issuedAt);
      const monthKey = `${issued.getUTCFullYear()}-${String(issued.getUTCMonth() + 1).padStart(2, '0')}`;
      if (!byMonthClient.has(monthKey)) byMonthClient.set(monthKey, new Map());
      const map = byMonthClient.get(monthKey);
      map.set(invoice.clientId, (map.get(invoice.clientId) || 0) + Number(invoice.amount || 0));
    });
    const monthKeys = Array.from(byMonthClient.keys()).sort().slice(-3);
    const diversificationOk3m = monthKeys.length === 3 && monthKeys.every((key) => {
      const map = byMonthClient.get(key);
      const totals = Array.from(map.values());
      const total = totals.reduce((sum, value) => sum + value, 0);
      const max = totals.reduce((current, value) => Math.max(current, value), 0);
      return total > 0 && ((max / total) * 100) <= 30;
    });

    const pendingRelevant = chargeSchedule.filter((item) => {
      const type = String(item.type || '').toLowerCase();
      return ['urssaf', 'tva', 'ir'].includes(type) && String(item.status || '').toLowerCase() !== 'paid' && new Date(item.dueDate) >= now;
    });
    const nextDue3m = pendingRelevant
      .filter((item) => new Date(item.dueDate) <= new Date(now.getTime() + (1000 * 60 * 60 * 24 * 90)))
      .reduce((sum, item) => sum + Number(item.amountEstimated || 0), 0);
    const provisionOverview = computeProvisionOverview(chargeSchedule, now);
    const provisionMonthsCover = nextDue3m <= 0 ? 3 : (Number(provisionOverview.virtualProvisionBalance || 0) / Math.max(nextDue3m / 3, 1));

    const dueThisQuarter = chargeSchedule.filter((item) => new Date(item.dueDate) >= quarterAgo && new Date(item.dueDate) <= now);
    const paidOnTimeQuarter = dueThisQuarter.length > 0 && dueThisQuarter.every((item) => {
      const paidAt = item.paidAt ? new Date(item.paidAt) : null;
      return paidAt && paidAt.getTime() <= new Date(item.dueDate).getTime();
    });
    const onTimePaidCount = chargeSchedule.filter((item) => {
      const paidAt = item.paidAt ? new Date(item.paidAt) : null;
      return paidAt && paidAt.getTime() <= new Date(item.dueDate).getTime();
    }).length;

    const scoreSeries = scores.slice(0, 3);
    const scoreLatest = Number(scores[0]?.scoreTotal || 0);
    const scorePrevious = Number(scores[1]?.scoreTotal || 0);
    const scoreImproved10 = scores.length >= 2 && (scoreLatest - scorePrevious) >= 10;
    const healthScore80_3m = scoreSeries.length === 3 && scoreSeries.every((row) => Number(row.scoreTotal || 0) > 80);
    const weeksOver80 = scores.filter((row) => Number(row.scoreTotal || 0) > 80).length * 4;

    const activeSince12m = Boolean(user?.createdAt) && user.createdAt <= new Date(now.getTime() - (1000 * 60 * 60 * 24 * 365));
    const dayTracking = Number(streak?.daily?.current || 0);
    const perfectWeek = dayTracking >= 7 && Number(scores[0]?.metrics?.cashflow || 0) >= 0;

    const xpTotal = (
      (revenueConfigured ? 50 : 0)
      + (onTimePaidCount * 30)
      + (revenueGoalHit ? 100 : 0)
      + (scoreImproved10 ? 75 : 0)
      + (weeksOver80 * 25)
    );

    return {
      daily_streak_current: dayTracking,
      provision_months_cover: Number(provisionMonthsCover.toFixed(2)),
      diversification_ok_3m: diversificationOk3m,
      revenue_goal_hit: revenueGoalHit,
      charges_paid_on_time_quarter: paidOnTimeQuarter,
      health_score_80_3m: healthScore80_3m,
      active_since_12m: activeSince12m,
      revenue_growth_3m: revenueGrowth3m,
      xp_total: xpTotal,
      streaks: {
        day_tracking_current: dayTracking,
        week_perfect_current: perfectWeek ? 1 : 0,
      },
      latest_score_total: scoreLatest,
    };
  };

  const persistGamificationSnapshot = async (userId, data) => {
    if (typeof prisma.gamification?.upsert !== 'function') {
      return {
        xp_total: data.xp_total,
        level: levelFromXp(data.xp_total),
        streaks: data.streaks,
      };
    }
    const row = await prisma.gamification.upsert({
      where: { userId },
      update: {
        xpTotal: data.xp_total,
        level: levelFromXp(data.xp_total),
        streaks: data.streaks,
      },
      create: {
        userId,
        badges: {},
        xpTotal: data.xp_total,
        level: levelFromXp(data.xp_total),
        streaks: data.streaks,
      },
    });
    return {
      xp_total: row.xpTotal,
      level: row.level,
      streaks: row.streaks || data.streaks,
    };
  };

  const getAlreadyEarnedSlugs = async (userId) => {
    const records = await prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
    });
    return new Set(records.map((record) => record.badge.slug));
  };

  const buildBadgeContext = async ({ userId, period, score, gap, streak: streakOverride }) => {
    const already_earned_slugs = await getAlreadyEarnedSlugs(userId);
    const streak = streakOverride || await streakService.getStreakState(userId);
    const signals = await computeFreelanceSignals(userId);
    return {
      user_id: userId,
      period,
      score,
      gap,
      already_earned_slugs,
      weekly_streak_current: streak.weekly.current,
      daily_streak_current: streak.daily.current,
      ...signals,
    };
  };

  const persistAwards = async (userId, period, awards) => {
    if (!awards.length) return [];
    const slugs = awards.map((award) => award.badge_slug);
    const badgeRows = await prisma.badge.findMany({
      where: { slug: { in: slugs } },
    });
    const bySlug = new Map(badgeRows.map((badge) => [badge.slug, badge]));
    const created = [];

    for (const award of awards) {
      const badge = bySlug.get(award.badge_slug);
      if (!badge) continue;
      try {
        const row = await prisma.userBadge.create({
          data: {
            userId,
            badgeId: badge.id,
            period,
          },
        });
        created.push({
          ...award,
          earned_at: row.earnedAt.toISOString(),
        });
      } catch (error) {
        if (error.code !== 'P2002') throw error;
      }
    }
    return created;
  };

  const evaluateAndPersistBadges = async ({ userId, period, score, gap, streak }) => {
    await syncBadgeCatalog();
    const context = await buildBadgeContext({ userId, period, score, gap, streak });
    const awards = evaluateBadges(context);
    const persisted = await persistAwards(userId, period, awards);
    await persistGamificationSnapshot(userId, context);
    if (typeof prisma.gamification?.update === 'function') {
      try {
        const badgesMeta = {
          earned_slugs: [...new Set([...Array.from(context.already_earned_slugs), ...persisted.map((item) => item.badge_slug)])],
          last_new_badges: persisted.map((item) => item.badge_slug),
        };
        await prisma.gamification.update({
          where: { userId },
          data: { badges: badgesMeta },
        });
      } catch {
        // no-op
      }
    }
    return persisted;
  };

  const getBadgesForUser = async (userId) => {
    await syncBadgeCatalog();
    const expectedSlugs = BADGE_DEFINITIONS.map((item) => item.slug);
    const [badges, userBadges] = await Promise.all([
      prisma.badge.findMany({
        where: { slug: { in: expectedSlugs } },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
      prisma.userBadge.findMany({ where: { userId }, include: { badge: true } }),
    ]);
    const earnedMap = new Map(userBadges.map((entry) => [entry.badge.slug, entry]));
    const result = badges.map((badge) => {
      const earned = earnedMap.get(badge.slug);
      return {
        slug: badge.slug,
        title: badge.title,
        description: badge.description,
        icon_key: badge.iconKey,
        rarity: badge.rarity,
        category: badge.category,
        earned: Boolean(earned),
        earned_at: earned ? earned.earnedAt.toISOString() : null,
        earned_period: earned ? earned.period : null,
      };
    });
    const earnedCount = result.filter((item) => item.earned).length;
    const signals = await computeFreelanceSignals(userId);
    const snapshot = await persistGamificationSnapshot(userId, signals);
    return {
      badges: result,
      stats: {
        total: result.length,
        earned: earnedCount,
        completion_percent: result.length ? Math.round((earnedCount / result.length) * 100) : 0,
      },
      gamification: {
        xp_total: snapshot.xp_total,
        level: snapshot.level,
        streaks: snapshot.streaks,
        level_ranges: [
          { level: 'Tigre Debutant', min: 0, max: 500 },
          { level: 'Tigre Confirme', min: 500, max: 2000 },
          { level: 'Tigre Expert', min: 2000, max: 5000 },
          { level: 'Tigre Legendaire', min: 5000, max: null },
        ],
        latest_health_score: signals.latest_score_total,
      },
    };
  };

  const getRecentBadges = async (userId) => {
    const expectedSlugs = new Set(BADGE_DEFINITIONS.map((item) => item.slug));
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const rows = await prisma.userBadge.findMany({
      where: { userId, earnedAt: { gte: since } },
      include: { badge: true },
      orderBy: { earnedAt: 'desc' },
    });
    return rows
      .filter((entry) => expectedSlugs.has(entry.badge.slug))
      .map((entry) => ({
      slug: entry.badge.slug,
      title: entry.badge.title,
      rarity: entry.badge.rarity,
      earned_at: entry.earnedAt.toISOString(),
      period: entry.period,
      }));
  };

  const getLatestScoreWithGap = async (userId) => {
    const scoreRow = await prisma.financialScore.findFirst({
      where: { userId },
      orderBy: { period: 'desc' },
    });
    if (!scoreRow) return null;
    return {
      score: {
        score_total: scoreRow.scoreTotal,
        level_number: scoreRow.levelNumber,
        metrics: scoreRow.metrics || {},
      },
      gap: scoreRow.gapData || {},
    };
  };

  const generateWeeklyMissionsForUser = async (userId, week = toISOWeek(new Date())) => {
    const existing = await prisma.userMission.findMany({
      where: { userId, week },
      orderBy: { createdAt: 'asc' },
    });
    if (existing.length > 0) return { missions: existing, generated: false };

    const latest = await getLatestScoreWithGap(userId);
    const score = latest?.score || { metrics: {}, level_number: 1, score_total: 0 };
    const gap = latest?.gap || {};
    const byCategory = await prisma.financialScore.findFirst({
      where: { userId },
      orderBy: { period: 'desc' },
      select: { metrics: true },
    });
    const generated = generateWeeklyMissions({
      user_id: userId,
      week,
      score,
      gap,
      expenses_by_category: byCategory?.metrics?.expenses_by_category || {},
      has_debt: Number(score.metrics?.debt_total || 0) > 0,
      has_budget_goal: true,
      active_missions_count: 0,
    });

    const rows = [];
    for (const mission of generated) {
      const created = await prisma.userMission.create({
        data: {
          userId,
          week,
          slug: mission.slug,
          title: mission.title,
          description: mission.description,
          target: mission.target,
          progress: mission.progress || {},
          status: 'active',
        },
      });
      rows.push(created);
    }
    return { missions: rows, generated: true };
  };

  const getCurrentMissions = async (userId, now = new Date()) => {
    const week = toISOWeek(now);
    const missions = await prisma.userMission.findMany({
      where: { userId, week },
      orderBy: { createdAt: 'asc' },
    });
    const streak = await streakService.getStreakState(userId, { now });
    return {
      week,
      missions: missions.map(mapMissionToPayload),
      streak,
      tiger_emotion: selectTigerEmotion({ streak, newBadges: [] }),
      suggestion: missions.length === 0 ? 'generate' : null,
    };
  };

  const updateMissionProgress = async (userId, missionId, action) => {
    const mission = await prisma.userMission.findFirst({
      where: { id: missionId, userId },
    });
    if (!mission) {
      const error = new Error('Mission introuvable');
      error.statusCode = 404;
      throw error;
    }
    if (mission.status !== 'active') {
      const error = new Error('Mission non active');
      error.statusCode = 400;
      throw error;
    }

    let nextProgress = mission.progress || {};
    let nextStatus = mission.status;
    let completedAt = mission.completedAt;
    if (action === 'confirm') {
      nextProgress = { ...nextProgress, confirmed: true };
      nextStatus = 'completed';
      completedAt = new Date();
    } else if (action === 'increment') {
      const goal = Number(nextProgress.goal || mission.target?.goal || 0);
      if (!goal) {
        const error = new Error('Cette mission ne supporte pas increment');
        error.statusCode = 400;
        throw error;
      }
      const count = Number(nextProgress.count || 0) + 1;
      nextProgress = { ...nextProgress, count, goal };
      if (count >= goal) {
        nextStatus = 'completed';
        completedAt = new Date();
      }
    } else {
      const error = new Error('Action invalide');
      error.statusCode = 400;
      throw error;
    }

    const updated = await prisma.userMission.update({
      where: { id: mission.id },
      data: {
        progress: nextProgress,
        status: nextStatus,
        completedAt,
      },
    });

    let newBadges = [];
    let streak = await streakService.getStreakState(userId);
    if (nextStatus === 'completed') {
      const weeklyMark = await streakService.markWeekly(userId);
      streak = weeklyMark.state;
      const latest = await getLatestScoreWithGap(userId);
      if (latest) {
        newBadges = await evaluateAndPersistBadges({
          userId,
          period: getNowPeriod(),
          score: latest.score,
          gap: latest.gap,
        });
      }
    }
    return {
      mission: mapMissionToPayload(updated),
      new_badges: newBadges,
      streak,
      tiger_emotion: selectTigerEmotion({ streak, newBadges }),
    };
  };

  return {
    toISOWeek,
    evaluateAndPersistBadges,
    getBadgesForUser,
    getRecentBadges,
    generateWeeklyMissionsForUser,
    getCurrentMissions,
    updateMissionProgress,
  };
};

export const gamificationService = createGamificationService();

export default {
  createGamificationService,
  gamificationService,
};
