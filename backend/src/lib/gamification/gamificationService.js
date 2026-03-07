import prismaClient from '../prisma.js';
import { evaluateBadges } from './badgeEngine.js';
import { generateWeeklyMissions } from './missionGenerator.js';
import { createStreakService } from './streakService.js';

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

  const getAlreadyEarnedSlugs = async (userId) => {
    const records = await prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
    });
    return new Set(records.map((record) => record.badge.slug));
  };

  const buildBadgeContext = async ({ userId, period, score, gap, streak: streakOverride }) => {
    const previousScores = await prisma.financialScore.findMany({
      where: {
        userId,
        period: { lt: period },
      },
      orderBy: { period: 'desc' },
      take: 12,
    });
    const previous = previousScores[0];

    const previous_score = previous
      ? {
          score_total: previous.scoreTotal,
          level_number: previous.levelNumber,
          metrics: previous.metrics || {},
        }
      : undefined;

    const previous_gap = previous?.gapData || undefined;
    const hadPositiveCashflowBefore = previousScores.some(
      (entry) => Number(entry.metrics?.cashflow || 0) > 0
    );
    const stabilities = [
      Number(score.metrics?.stability_variation),
      Number(previousScores[0]?.metrics?.stability_variation),
      Number(previousScores[1]?.metrics?.stability_variation),
    ];
    const stability3mConsecutive = stabilities.every((value) => Number.isFinite(value) && value < 0.1);
    const already_earned_slugs = await getAlreadyEarnedSlugs(userId);
    const missions_completed_total = await prisma.userMission.count({
      where: { userId, status: 'completed' },
    });
    const streak = streakOverride || await streakService.getStreakState(userId);

    return {
      user_id: userId,
      period,
      score,
      previous_score,
      gap,
      previous_gap,
      missions_completed_total,
      consecutive_mission_weeks: streak.weekly.current,
      daily_streak_current: streak.daily.current,
      daily_streak_best: streak.daily.best,
      weekly_streak_current: streak.weekly.current,
      weekly_streak_best: streak.weekly.best,
      already_earned_slugs,
      had_positive_cashflow_before: hadPositiveCashflowBefore,
      stability_3m_consecutive: stability3mConsecutive,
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
    const context = await buildBadgeContext({ userId, period, score, gap, streak });
    const awards = evaluateBadges(context);
    const persisted = await persistAwards(userId, period, awards);
    return persisted;
  };

  const getBadgesForUser = async (userId) => {
    const [badges, userBadges] = await Promise.all([
      prisma.badge.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] }),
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
    return {
      badges: result,
      stats: {
        total: result.length,
        earned: earnedCount,
        completion_percent: result.length ? Math.round((earnedCount / result.length) * 100) : 0,
      },
    };
  };

  const getRecentBadges = async (userId) => {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const rows = await prisma.userBadge.findMany({
      where: { userId, earnedAt: { gte: since } },
      include: { badge: true },
      orderBy: { earnedAt: 'desc' },
    });
    return rows.map((entry) => ({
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
