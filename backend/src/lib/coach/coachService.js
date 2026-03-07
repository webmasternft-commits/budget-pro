import crypto from 'crypto';
import prismaClient from '../prisma.js';
import { createStreakService } from '../gamification/streakService.js';
import { createBudgetMetricsService } from '../score/metricsService.js';
import { buildCoachInput, hashCoachInput } from './sanitizer.js';
import { callCoachLLM } from './llmClient.js';
import { parseAndValidateCoachOutput } from './parser.js';
import { generateFallbackReport } from './fallback.js';
import { validateCoachOutput } from './policy.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const scoreToPayload = (row) => ({
  score_total: row.scoreTotal,
  subscores: row.subscores || {},
  level_name: row.levelName,
  level_number: row.levelNumber,
  explanations: row.explanations || [],
  metrics: row.metrics || {},
});

const toLocalDayKey = (date, timezone) => {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = formatter.formatToParts(date);
  const get = (type) => parts.find((item) => item.type === type)?.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
};

const hashIp = (ip) => crypto.createHash('sha256').update(String(ip || 'unknown')).digest('hex');

const getNowPeriod = () => {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
};

const getLlmConfig = () => {
  const provider = process.env.COACH_LLM_PROVIDER || (process.env.OPENAI_API_KEY ? 'openai' : 'anthropic');
  return {
    provider,
    apiKey: process.env.COACH_LLM_API_KEY || process.env.OPENAI_API_KEY || '',
    model: process.env.COACH_LLM_MODEL || (provider === 'anthropic' ? 'claude-sonnet-4-20250514' : 'gpt-4o-mini'),
    max_tokens: 2000,
    temperature: 0.3,
    timeout_ms: 15000,
  };
};

const nextMeta = ({ source, model, cached, rateLimited, remaining }) => ({
  source,
  model: model || null,
  generated_at: new Date().toISOString(),
  cached: Boolean(cached),
  rate_limited: Boolean(rateLimited),
  remaining_generations: remaining,
});

export const createCoachService = (prisma = prismaClient, deps = {}) => {
  const streakService = createStreakService(prisma);
  const metricsService = createBudgetMetricsService(prisma);

  const getRemainingGenerations = async (userId, timezone = 'Europe/Paris') => {
    const limit = Number(process.env.COACH_RATE_LIMIT_USER || 5);
    const rows = await prisma.coachReport.findMany({
      where: { userId, source: 'llm' },
      select: { createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    const todayKey = toLocalDayKey(new Date(), timezone);
    const used = rows.filter((row) => toLocalDayKey(row.createdAt, timezone) === todayKey).length;
    return Math.max(0, limit - used);
  };

  const getDemoRemaining = async (requestIpHash, timezone = 'Europe/Paris') => {
    const limit = Number(process.env.COACH_RATE_LIMIT_DEMO || 1);
    const rows = await prisma.coachReport.findMany({
      where: { requestIpHash, source: 'demo' },
      select: { createdAt: true, model: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    const todayKey = toLocalDayKey(new Date(), timezone);
    const used = rows.filter((row) => row.model && toLocalDayKey(row.createdAt, timezone) === todayKey).length;
    return Math.max(0, limit - used);
  };

  const persistReport = async ({
    userId = null,
    requestIpHash = null,
    inputHash,
    output,
    source,
    model = null,
    tokensUsed = null,
    generationMs = null,
  }) => prisma.coachReport.create({
    data: {
      userId,
      requestIpHash,
      inputHash,
      output,
      source,
      model,
      tokensUsed,
      generationMs,
    },
  });

  const findCached = async ({ userId = null, requestIpHash = null, inputHash }) => {
    const since = new Date(Date.now() - ONE_DAY_MS);
    const where = {
      inputHash,
      createdAt: { gte: since },
      ...(userId ? { userId } : { userId: null, requestIpHash }),
    };
    return prisma.coachReport.findFirst({
      where,
      orderBy: { createdAt: 'desc' },
    });
  };

  const getLatestReport = async (userId) => {
    const row = await prisma.coachReport.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    if (!row) return null;
    const streak = await streakService.getStreakState(userId);
    const remaining = await getRemainingGenerations(userId, streak?.timezone || 'Europe/Paris');
    return {
      report: row.output,
      meta: {
        source: row.source,
        model: row.model,
        generated_at: row.createdAt.toISOString(),
        cached: false,
        rate_limited: false,
        remaining_generations: remaining,
      },
    };
  };

  const buildUserData = async (userId, timezoneHeader) => {
    const scoreRow = await prisma.financialScore.findFirst({
      where: { userId },
      orderBy: { period: 'desc' },
    });
    if (!scoreRow) {
      const error = new Error("Score non disponible. Calculez d'abord votre score.");
      error.statusCode = 400;
      throw error;
    }
    const score = scoreToPayload(scoreRow);
    const gap = scoreRow.gapData || {};
    const period = scoreRow.period || getNowPeriod();
    const streak = await streakService.getStreakState(userId, { headerTimezone: timezoneHeader });
    const metrics = await metricsService.getBudgetMetrics(userId, period);
    const week = streakService.getTemporalContext(streak.timezone || 'Europe/Paris').week;
    const missionsRows = await prisma.userMission.findMany({
      where: { userId, week },
      select: { status: true },
    });
    const missions = {
      total: missionsRows.length,
      completed: missionsRows.filter((item) => item.status === 'completed').length,
    };
    const isFirst = await prisma.coachReport.count({ where: { userId } }) === 0;
    return { score, gap, metrics, streak, missions, isFirst, period };
  };

  const llmCaller = deps.callCoachLLM || callCoachLLM;
  const fallbackGenerator = deps.generateFallbackReport || generateFallbackReport;

  const tryGenerateWithLLM = async (input) => {
    const config = getLlmConfig();
    const startedAt = Date.now();
    const llm = await llmCaller(input, config);
    const parsed = parseAndValidateCoachOutput(llm.raw);
    if (!parsed) throw new Error('Coach LLM JSON invalide');
    const safety = validateCoachOutput(parsed);
    if (!safety.valid) throw new Error(`Coach LLM violation: ${safety.violations.join(', ')}`);
    return {
      report: parsed,
      model: llm.model || config.model,
      tokensUsed: llm.tokens || null,
      generationMs: Date.now() - startedAt,
      source: 'llm',
    };
  };

  const generateReport = async (userId, options = {}) => {
    const aiEnabled = String(process.env.AI_COACH_ENABLED || 'false').toLowerCase() === 'true';
    const payload = await buildUserData(userId, options.timezoneHeader);
    const input = buildCoachInput(payload.score, payload.gap, payload.metrics, payload.streak, payload.missions, {
      is_first_report: payload.isFirst,
    });
    const inputHash = hashCoachInput({ ...input, is_first_report: false });

    const cached = await findCached({ userId, inputHash });
    const remainingBefore = await getRemainingGenerations(userId, payload.streak.timezone || 'Europe/Paris');
    if (cached) {
      return {
        report: cached.output,
        meta: {
          source: 'cache',
          model: cached.model,
          generated_at: cached.createdAt.toISOString(),
          cached: true,
          rate_limited: false,
          remaining_generations: remainingBefore,
        },
      };
    }

    if (remainingBefore <= 0 && aiEnabled) {
      const latest = await prisma.coachReport.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
      if (latest) {
        return {
          report: latest.output,
          meta: {
            source: 'cache',
            model: latest.model,
            generated_at: latest.createdAt.toISOString(),
            cached: true,
            rate_limited: true,
            remaining_generations: 0,
          },
        };
      }
      const fallback = fallbackGenerator(input, { seed: `${userId}:${payload.period}` });
      await persistReport({ userId, inputHash, output: fallback, source: 'fallback' });
      return { report: fallback, meta: nextMeta({ source: 'fallback', cached: false, rateLimited: true, remaining: 0 }) };
    }

    let generated;
    if (aiEnabled) {
      try {
        generated = await tryGenerateWithLLM(input);
      } catch (error) {
        console.warn('[COACH]', JSON.stringify({ user_id: userId, reason: 'fallback', error: error.message }));
      }
    }
    if (!generated) {
      generated = {
        report: fallbackGenerator(input, { seed: `${userId}:${payload.period}` }),
        source: 'fallback',
        model: null,
        tokensUsed: null,
        generationMs: null,
      };
    }

    await persistReport({
      userId,
      inputHash,
      output: generated.report,
      source: generated.source,
      model: generated.model,
      tokensUsed: generated.tokensUsed,
      generationMs: generated.generationMs,
    });
    const remainingAfter = generated.source === 'llm'
      ? Math.max(0, remainingBefore - 1)
      : remainingBefore;
    return {
      report: generated.report,
      meta: nextMeta({
        source: generated.source,
        model: generated.model,
        cached: false,
        rateLimited: false,
        remaining: remainingAfter,
      }),
    };
  };

  const generateDemoReport = async (input, ip, timezoneHeader) => {
    const aiEnabled = String(process.env.AI_COACH_ENABLED || 'false').toLowerCase() === 'true';
    const ipHash = hashIp(ip);
    const timezone = streakService.resolveTimezoneInput(input.timezone, timezoneHeader, 'Europe/Paris');
    const normalized = {
      score_total: input.score_total,
      subscores: { cashflow: 12, savings: 12, debt: 12, stability: 12 },
      level_name: input.level_name,
      level_number: 3,
      cashflow_rate: input.cashflow_rate,
      savings_months: input.savings_months,
      debt_ratio: input.debt_ratio,
      stability_variation: null,
      potential_savings_monthly_rounded: 80,
      potential_score: Math.min(100, input.score_total + 6),
      top_levers: (input.top_categories || []).slice(0, 3).map((item) => ({
        category: item.category,
        suggested_cut_percent: 10,
        confidence: 'medium',
      })),
      top_categories_percent: (input.top_categories || []).slice(0, 5).map((item) => ({
        category: item.category,
        percent_of_total: item.percent,
      })),
      points_to_next_level: Math.max(0, 61 - Number(input.score_total || 0)),
      next_level_name: 'Strategist',
      streak_daily: 0,
      streak_weekly: 0,
      missions_completed_this_week: 0,
      missions_total_this_week: 0,
      month: `demo ${toLocalDayKey(new Date(), timezone)}`,
      is_first_report: true,
    };
    const inputHash = hashCoachInput({ ...normalized, is_first_report: false });

    const cached = await findCached({ requestIpHash: ipHash, inputHash });
    const remainingBefore = await getDemoRemaining(ipHash, timezone);
    if (cached) {
      return {
        report: cached.output,
        meta: {
          source: 'cache',
          model: cached.model,
          generated_at: cached.createdAt.toISOString(),
          cached: true,
          rate_limited: false,
          remaining_generations: remainingBefore,
        },
      };
    }

    if (aiEnabled && remainingBefore <= 0) {
      const latest = await prisma.coachReport.findFirst({ where: { requestIpHash: ipHash, source: 'demo' }, orderBy: { createdAt: 'desc' } });
      if (latest) {
        return {
          report: latest.output,
          meta: {
            source: 'cache',
            model: latest.model,
            generated_at: latest.createdAt.toISOString(),
            cached: true,
            rate_limited: true,
            remaining_generations: 0,
          },
        };
      }
      const fallback = fallbackGenerator(normalized, { seed: `demo:${ipHash}` });
      await persistReport({ requestIpHash: ipHash, inputHash, output: fallback, source: 'demo' });
      return { report: fallback, meta: nextMeta({ source: 'demo', model: null, cached: false, rateLimited: true, remaining: 0 }) };
    }

    let generated = null;
    if (aiEnabled) {
      try {
        generated = await tryGenerateWithLLM(normalized);
      } catch {
        generated = null;
      }
    }
    if (!generated) {
      generated = {
        report: fallbackGenerator(normalized, { seed: `demo:${ipHash}` }),
        model: null,
        tokensUsed: null,
        generationMs: null,
      };
    }

    await persistReport({
      requestIpHash: ipHash,
      inputHash,
      output: generated.report,
      source: 'demo',
      model: generated.model,
      tokensUsed: generated.tokensUsed,
      generationMs: generated.generationMs,
    });
    const remainingAfter = aiEnabled && generated.model ? Math.max(0, remainingBefore - 1) : remainingBefore;
    return {
      report: generated.report,
      meta: nextMeta({
        source: 'demo',
        model: generated.model,
        cached: false,
        rateLimited: false,
        remaining: remainingAfter,
      }),
    };
  };

  const getHistory = async (userId, limit = 5) => {
    const rows = await prisma.coachReport.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    return rows.map((row) => ({
      report: row.output,
      meta: {
        source: row.source,
        model: row.model,
        generated_at: row.createdAt.toISOString(),
        cached: false,
        rate_limited: false,
        remaining_generations: 0,
      },
    }));
  };

  return {
    generateReport,
    getLatestReport,
    generateDemoReport,
    getHistory,
    getRemainingGenerations,
  };
};

export const coachService = createCoachService();

export default {
  createCoachService,
  coachService,
};
