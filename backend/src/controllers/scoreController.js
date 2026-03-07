import { z } from 'zod';
import prismaClient from '../lib/prisma.js';
import { computeFinancialScore } from '../lib/score/scoreEngine.js';
import { computeFinancialGap } from '../lib/score/gapEngine.js';
import { createBudgetMetricsService } from '../lib/score/metricsService.js';
import { gamificationService } from '../lib/gamification/gamificationService.js';

const historyQuerySchema = z.object({
  months: z.coerce.number().int().min(1).max(24).default(6),
});

const serializePayload = (record) => ({
  score: {
    ...record.score,
    level_number: Number(record.score.level_number),
  },
  gap: record.gap,
  period: record.period,
  computed_at: record.computed_at,
  warnings: record.warnings || [],
});

const buildLogPayload = ({ userId, period, score }) => ({
  user_id: userId,
  period,
  score_total: score.score_total,
  level_name: score.level_name,
});

const persistPayload = async (prisma, data) => prisma.financialScore.upsert({
  where: {
    userId_period: {
      userId: data.userId,
      period: data.period,
    },
  },
  update: {
    scoreTotal: data.score.score_total,
    subscores: data.score.subscores,
    metrics: data.score.metrics,
    levelName: data.score.level_name,
    levelNumber: data.score.level_number,
    explanations: data.score.explanations,
    gapData: data.gap,
  },
  create: {
    userId: data.userId,
    period: data.period,
    scoreTotal: data.score.score_total,
    subscores: data.score.subscores,
    metrics: data.score.metrics,
    levelName: data.score.level_name,
    levelNumber: data.score.level_number,
    explanations: data.score.explanations,
    gapData: data.gap,
  },
});

const createComputeForUser = ({ prisma, getBudgetMetrics, getNowPeriod }) => async (userId, period = getNowPeriod()) => {
  const metrics = await getBudgetMetrics(userId, period);
  const score = computeFinancialScore(metrics);
  score.metrics.savings_balance = Number(metrics.savings_balance || 0);
  score.metrics.debt_total = Number(metrics.debt_total || 0);
  score.metrics.expenses_by_category = metrics.expenses_by_category || {};
  const gap = computeFinancialGap(metrics, score);

  await persistPayload(prisma, { userId, period, score, gap });
  console.info('[SCORE_MODULE]', JSON.stringify(buildLogPayload({ userId, period, score })));

  return {
    score,
    gap,
    period,
    computed_at: new Date().toISOString(),
    warnings: metrics.warnings || [],
    input_metrics: {
      savings_balance: Number(metrics.savings_balance || 0),
      debt_total: Number(metrics.debt_total || 0),
      debt_monthly_payment: Number(metrics.debt_monthly_payment || 0),
    },
  };
};

const mapRecordToPayload = (record) => serializePayload({
  score: {
    score_total: record.scoreTotal,
    subscores: record.subscores,
    level_name: record.levelName,
    level_number: record.levelNumber,
    explanations: record.explanations || [],
    metrics: record.metrics,
  },
  gap: record.gapData || {
    potential_savings_per_month: 0,
    potential_savings_per_year: 0,
    potential_score: record.scoreTotal,
    levers: [],
    gap_messages: ['Aucun levier détecté pour cette période.'],
  },
  period: record.period,
  computed_at: record.createdAt.toISOString(),
  warnings: [],
});

export const createScoreController = ({ prisma = prismaClient, metricsService, gamification = gamificationService } = {}) => {
  const resolvedMetricsService = metricsService || createBudgetMetricsService(prisma);
  const nowPeriod = () => {
    const date = new Date();
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
  };
  const computeForUser = createComputeForUser({
    prisma,
    getBudgetMetrics: resolvedMetricsService.getBudgetMetrics,
    getNowPeriod: nowPeriod,
  });

  const getCurrentScore = async (req, res) => {
    try {
      const userId = req.userId;
      const period = nowPeriod();

      const existing = await prisma.financialScore.findUnique({
        where: { userId_period: { userId, period } },
      });
      if (existing) {
        return res.json(mapRecordToPayload(existing));
      }

      const payload = await computeForUser(userId, period);
      const newBadges = await gamification.evaluateAndPersistBadges({
        userId,
        period,
        score: payload.score,
        gap: payload.gap,
      });
      return res.json({
        ...serializePayload(payload),
        new_badges: newBadges,
      });
    } catch (error) {
      return res.status(500).json({
        error: 'Impossible de récupérer le score courant',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  };

  const recomputeScore = async (req, res) => {
    try {
      const userId = req.userId;
      const period = nowPeriod();
      const payload = await computeForUser(userId, period);
      const newBadges = await gamification.evaluateAndPersistBadges({
        userId,
        period,
        score: payload.score,
        gap: payload.gap,
      });
      return res.json({
        ...serializePayload(payload),
        new_badges: newBadges,
      });
    } catch (error) {
      return res.status(500).json({
        error: 'Impossible de recalculer le score',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  };

  const getScoreHistory = async (req, res) => {
    try {
      const parseResult = historyQuerySchema.safeParse(req.query || {});
      if (!parseResult.success) {
        return res.status(400).json({ error: 'Paramètre months invalide' });
      }

      const months = parseResult.data.months;
      const records = await prisma.financialScore.findMany({
        where: { userId: req.userId },
        orderBy: { period: 'desc' },
        take: months,
      });

      return res.json(records.map((record) => mapRecordToPayload(record)));
    } catch (error) {
      return res.status(500).json({
        error: "Impossible de récupérer l'historique des scores",
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  };

  return {
    getCurrentScore,
    recomputeScore,
    getScoreHistory,
  };
};

export const scoreController = createScoreController();

export default scoreController;
