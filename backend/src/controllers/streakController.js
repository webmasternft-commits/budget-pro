import { z } from 'zod';
import { createStreakService } from '../lib/gamification/streakService.js';
import prisma from '../lib/prisma.js';
import { gamificationService } from '../lib/gamification/gamificationService.js';

const timezoneSchema = z.object({
  timezone: z.string().min(1).optional(),
});

const streakService = createStreakService(prisma);

const currentPeriod = () => {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
};

const milestoneMessage = (type, value) => {
  if (!value) return null;
  if (type === 'daily') {
    if (value === 7) return '🔥 Une semaine complete ! Le Tigre est impressionne.';
    if (value === 30) return '🏆 30 jours sans interruption, vous etes remarquable !';
    return `🔥 ${value} jours d'affilee !`;
  }
  return `🔥 ${value} semaines d'affilee !`;
};

const defaultMessage = (result, type) => {
  if (!result.changed) {
    return type === 'daily'
      ? "Activite deja enregistree aujourd'hui. Revenez demain !"
      : 'Semaine deja enregistree. Continuez comme ca.';
  }
  if (type === 'daily' && result.state.daily.current === 1) return "C'est parti ! Jour 1 de votre serie.";
  if (type === 'daily') return `Jour ${result.state.daily.current} d'affilee, bravo !`;
  return `Semaine ${result.state.weekly.current} consecutive en cours, excellent rythme.`;
};

const getRecentMilestones = async (userId) => {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const entries = await prisma.userBadge.findMany({
    where: { userId, earnedAt: { gte: since } },
    include: { badge: true },
    orderBy: { earnedAt: 'desc' },
  });
  return entries
    .map((entry) => {
      const key = entry.badge.ruleKey;
      const dailyMatch = /^daily_streak_(\d+)$/.exec(key);
      if (dailyMatch) {
        return { type: 'daily', value: Number(dailyMatch[1]), reached_at: entry.earnedAt.toISOString() };
      }
      const weeklyMatch = /^weekly_streak_(\d+)$/.exec(key);
      if (weeklyMatch) {
        return { type: 'weekly', value: Number(weeklyMatch[1]), reached_at: entry.earnedAt.toISOString() };
      }
      return null;
    })
    .filter(Boolean);
};

const evaluateBadgesForStreak = async (userId, streakState) => {
  const latestScore = await prisma.financialScore.findFirst({
    where: { userId },
    orderBy: { period: 'desc' },
  });
  if (!latestScore) return [];
  return gamificationService.evaluateAndPersistBadges({
    userId,
    period: currentPeriod(),
    score: {
      score_total: latestScore.scoreTotal,
      level_number: latestScore.levelNumber,
      metrics: latestScore.metrics || {},
    },
    gap: latestScore.gapData || {},
    streak: streakState,
  });
};

export const createStreakController = () => {
  const getCurrent = async (req, res) => {
    try {
      const state = await streakService.getStreakState(req.userId, {
        headerTimezone: req.headers['x-timezone'],
      });
      const recent = await getRecentMilestones(req.userId);
      return res.json({
        streak: state,
        recent_milestones: recent,
      });
    } catch (error) {
      return res.status(500).json({ error: 'Impossible de charger le streak' });
    }
  };

  const markDaily = async (req, res) => {
    try {
      const parsed = timezoneSchema.safeParse(req.body || {});
      const timezone = parsed.success ? parsed.data.timezone : undefined;
      const result = await streakService.markDaily(req.userId, {
        timezone,
        headerTimezone: req.headers['x-timezone'],
      });
      const newBadges = await evaluateBadgesForStreak(req.userId, result.state);
      const message = milestoneMessage('daily', result.milestone) || defaultMessage(result, 'daily');
      return res.json({
        streak: result.state,
        milestone_reached: result.milestone,
        new_badges: newBadges,
        message,
      });
    } catch (error) {
      return res.status(500).json({ error: 'Impossible de marquer le streak quotidien' });
    }
  };

  const markWeekly = async (req, res) => {
    try {
      const parsed = timezoneSchema.safeParse(req.body || {});
      const timezone = parsed.success ? parsed.data.timezone : undefined;
      const result = await streakService.markWeekly(req.userId, {
        timezone,
        headerTimezone: req.headers['x-timezone'],
      });
      const newBadges = await evaluateBadgesForStreak(req.userId, result.state);
      const message = milestoneMessage('weekly', result.milestone) || defaultMessage(result, 'weekly');
      return res.json({
        streak: result.state,
        milestone_reached: result.milestone,
        new_badges: newBadges,
        message,
      });
    } catch (error) {
      return res.status(500).json({ error: 'Impossible de marquer le streak hebdomadaire' });
    }
  };

  return {
    getCurrent,
    markDaily,
    markWeekly,
  };
};

export const streakController = createStreakController();

export default streakController;
