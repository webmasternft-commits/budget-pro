import crypto from 'crypto';
import prismaClient from '../prisma.js';
import { createStreakService } from '../gamification/streakService.js';
import { createBudgetMetricsService } from '../score/metricsService.js';
import { isFeatureEnabled } from '../../middleware/featureFlags.js';
import { buildCoachInput, hashCoachInput } from './sanitizer.js';
import { callCoachLLM, callCoachChatLLM } from './llmClient.js';
import { parseAndValidateCoachOutput } from './parser.js';
import { generateFallbackReport } from './fallback.js';
import { validateCoachOutput } from './policy.js';
import { FREELANCE_AI_COACH_SYSTEM_PROMPT } from './freelancePrompt.js';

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

const getWeeklyDateRange = () => {
  const now = new Date();
  const day = now.getUTCDay() || 7;
  const monday = new Date(now);
  monday.setUTCDate(now.getUTCDate() - day + 1);
  monday.setUTCHours(0, 0, 0, 0);
  const prevMonday = new Date(monday);
  prevMonday.setUTCDate(monday.getUTCDate() - 7);
  return { from: prevMonday, to: monday };
};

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
  const chatLlmCaller = deps.callCoachChatLLM || callCoachChatLLM;
  const fallbackGenerator = deps.generateFallbackReport || generateFallbackReport;

  const buildFreelanceContext = async (userId) => {
    const [latestScore, profile, clients, invoices, chargeRows, budgets] = await Promise.all([
      prisma.financialScore.findFirst({ where: { userId }, orderBy: { period: 'desc' } }),
      prisma.freelanceProfile.findUnique({ where: { userId } }),
      prisma.client.findMany({ where: { userId }, select: { id: true, name: true } }),
      prisma.invoice.findMany({
        where: { userId },
        select: { amount: true, status: true, dueAt: true, issuedAt: true, paidAt: true, clientId: true },
        orderBy: { issuedAt: 'desc' },
        take: 100,
      }),
      prisma.chargeSchedule.findMany({
        where: {
          userId,
          status: { in: ['pending', 'overdue'] },
          dueDate: { gte: new Date(), lte: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90) },
        },
        select: { type: true, amountEstimated: true, dueDate: true },
      }),
      prisma.budget.findMany({ where: { userId, portfolioId: 'professional' }, orderBy: { year: 'desc' }, take: 8 }),
    ]);

    const totalInvoiced = invoices.reduce((sum, row) => sum + Number(row.amount || 0), 0);
    const clientTotals = invoices.reduce((acc, row) => {
      acc[row.clientId] = (acc[row.clientId] || 0) + Number(row.amount || 0);
      return acc;
    }, {});
    const maxClientShare = totalInvoiced > 0
      ? Object.values(clientTotals).reduce((max, value) => Math.max(max, (value / totalInvoiced) * 100), 0)
      : 0;
    const overdueInvoices = invoices.filter((row) => row.status === 'overdue').length;
    const dueIn30Days = chargeRows
      .filter((row) => new Date(row.dueDate).getTime() <= Date.now() + (1000 * 60 * 60 * 24 * 30))
      .reduce((sum, row) => sum + Number(row.amountEstimated || 0), 0);

    const budgetsChrono = [...budgets].sort((a, b) => {
      const da = new Date(Date.UTC(Number(a.year || 0), MONTH_INDEX[a.month] ?? 0, 1)).getTime();
      const db = new Date(Date.UTC(Number(b.year || 0), MONTH_INDEX[b.month] ?? 0, 1)).getTime();
      return da - db;
    });
    const revenueSeries = budgetsChrono.slice(-6).map((budget) => {
      const revenus = (budget.data?.revenus || []).reduce((sum, item) => sum + Number(item.reel || 0), 0);
      return revenus;
    });

    return {
      score_total: latestScore?.scoreTotal || null,
      score_level: latestScore?.levelName || null,
      legal_status: profile?.legalStatus || null,
      monthly_revenue_target: profile?.monthlyRevenue || null,
      active_clients: clients.length,
      max_client_share_percent: Number(maxClientShare.toFixed(1)),
      overdue_invoices: overdueInvoices,
      due_charges_next_30_days: Number(dueIn30Days.toFixed(2)),
      revenue_last_6_months: revenueSeries,
    };
  };

  const buildContextualSuggestions = (context) => {
    const items = [];
    if (Number(context.max_client_share_percent || 0) > 35) {
      items.push('Comment reduire ma dependance a un client principal ?');
    }
    if (Number(context.due_charges_next_30_days || 0) > 0) {
      items.push('Est-ce que mes provisions sont suffisantes pour mes prochaines charges ?');
    }
    items.push('Comment optimiser mon TJM sans perdre mes clients ?');
    if ((context.legal_status || '').toLowerCase() === 'micro') {
      items.push('Dois-je envisager de passer en EURL ?');
    }
    return items.slice(0, 3);
  };

  const generateWeeklyBriefText = async (userId) => {
    const { from, to } = getWeeklyDateRange();
    const [invoices, charges, scoreRow] = await Promise.all([
      prisma.invoice.findMany({
        where: { userId, issuedAt: { gte: from, lt: to } },
        select: { amount: true, status: true },
      }),
      prisma.chargeSchedule.findMany({
        where: { userId, dueDate: { gte: from, lt: to } },
        select: { label: true, status: true, amountEstimated: true },
      }),
      prisma.financialScore.findFirst({ where: { userId }, orderBy: { period: 'desc' } }),
    ]);

    const billed = invoices.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const overdue = invoices.filter((item) => item.status === 'overdue').length;
    const pendingCharges = charges.filter((item) => item.status !== 'paid').length;
    const score = scoreRow?.scoreTotal ?? 'n/a';
    return `Semaine precedente: ${billed.toFixed(0)}€ factures, ${overdue} facture(s) en retard, ${pendingCharges} echeance(s) charge a surveiller. Score actuel: ${score}/100. Cette semaine, tu pourrais bloquer 30 minutes pour securiser ta tresorerie et prioriser 1 relance client.`;
  };

  const getLatestAutoMessage = async (userId, source) => {
    const row = await prisma.coachReport.findFirst({
      where: { userId, source },
      orderBy: { createdAt: 'desc' },
      select: { output: true, createdAt: true },
    });
    if (!row) return null;
    const text = typeof row.output === 'string' ? row.output : row.output?.message;
    return { text, createdAt: row.createdAt };
  };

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
    const aiEnabled = isFeatureEnabled('AI_COACH_ENABLED');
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
    const aiEnabled = isFeatureEnabled('AI_COACH_ENABLED');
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

  const getSuggestions = async (userId) => {
    const context = await buildFreelanceContext(userId);
    return {
      suggestions: buildContextualSuggestions(context),
      context,
    };
  };

  const chat = async (userId, message) => {
    const context = await buildFreelanceContext(userId);
    const userContext = JSON.stringify(context, null, 2);
    const reply = await chatLlmCaller({
      systemPrompt: FREELANCE_AI_COACH_SYSTEM_PROMPT,
      userContext,
      message,
    });
    return { reply, context };
  };

  const getWeeklyBrief = async (userId) => {
    const latest = await getLatestAutoMessage(userId, 'weekly_brief');
    if (latest) return { brief: latest.text, generatedAt: latest.createdAt.toISOString() };
    const brief = await generateWeeklyBriefText(userId);
    await persistReport({
      userId,
      inputHash: hashCoachInput({ userId, kind: 'weekly_brief', day: toLocalDayKey(new Date(), 'Europe/Paris') }),
      output: { message: brief },
      source: 'weekly_brief',
      model: null,
    });
    return { brief, generatedAt: new Date().toISOString() };
  };

  const getLatestProactiveAlert = async (userId) => {
    const latest = await getLatestAutoMessage(userId, 'proactive_alert');
    if (!latest) return { alert: null, generatedAt: null };
    return { alert: latest.text, generatedAt: latest.createdAt.toISOString() };
  };

  const runWeeklyBriefBatch = async () => {
    const now = new Date();
    const day = now.getUTCDay();
    if (day !== 1) return { processed: 0, skipped: true, reason: 'not_monday' };
    const users = await prisma.user.findMany({ select: { id: true } });
    let processed = 0;
    for (const user of users) {
      const todayKey = toLocalDayKey(now, 'Europe/Paris');
      const existing = await prisma.coachReport.findFirst({
        where: {
          userId: user.id,
          source: 'weekly_brief',
          createdAt: { gte: new Date(now.getTime() - ONE_DAY_MS) },
        },
      });
      if (existing) continue;
      const brief = await generateWeeklyBriefText(user.id);
      await persistReport({
        userId: user.id,
        inputHash: hashCoachInput({ userId: user.id, kind: 'weekly_brief', day: todayKey }),
        output: { message: brief },
        source: 'weekly_brief',
        model: null,
      });
      processed += 1;
    }
    return { processed, skipped: false };
  };

  const runProactiveAlertsBatch = async () => {
    const users = await prisma.user.findMany({ select: { id: true } });
    let alertsSent = 0;
    for (const user of users) {
      const context = await buildFreelanceContext(user.id);
      const degraded = Number(context.max_client_share_percent || 0) > 50 || Number(context.overdue_invoices || 0) > 2;
      if (!degraded) continue;
      const message = Number(context.max_client_share_percent || 0) > 50
        ? `Alerte proactive: un client depasse ${context.max_client_share_percent}% de ton CA. Cette semaine, tu pourrais lancer 2 actions de prospection ciblees pour diversifier ton portefeuille.`
        : `Alerte proactive: tu as ${context.overdue_invoices} factures en retard. Cette semaine, tu pourrais planifier 3 relances avec date limite et suivi de paiement.`;
      await persistReport({
        userId: user.id,
        inputHash: hashCoachInput({ userId: user.id, kind: 'proactive_alert', payload: message.slice(0, 80) }),
        output: { message },
        source: 'proactive_alert',
        model: null,
      });
      alertsSent += 1;
    }
    return { alertsSent };
  };

  return {
    generateReport,
    getLatestReport,
    generateDemoReport,
    getHistory,
    getRemainingGenerations,
    getSuggestions,
    chat,
    getWeeklyBrief,
    getLatestProactiveAlert,
    runWeeklyBriefBatch,
    runProactiveAlertsBatch,
  };
};

export const coachService = createCoachService();

export default {
  createCoachService,
  coachService,
};
