import { z } from 'zod';

export const EMOTIONS = [
  'proud',
  'coach',
  'alert',
  'happy',
  'focused',
  'celebrate',
  'investor',
  'bill_paid',
  'tax_ouch',
  'coffee',
  'motivation',
  'boss',
];

export const coachOutputSchema = z.object({
  summary: z.string().min(1),
  tiger_emotion: z.enum(EMOTIONS),
  why_this_score: z.array(z.string().min(1)).min(3).max(5),
  financial_gap: z.object({
    monthly: z.string().min(1),
    yearly: z.string().min(1),
    top_levers: z.array(z.object({
      lever: z.string().min(1),
      action: z.string().min(1),
      estimated_savings: z.string().min(1),
    })),
  }),
  next_level: z.object({
    name: z.string().min(1),
    points_needed: z.number().int().min(0),
    message: z.string().min(1),
  }),
  streak_nudge: z.object({
    daily: z.number().int().min(0),
    weekly: z.number().int().min(0),
    message: z.string().min(1),
  }),
  top_actions: z.array(z.object({
    title: z.string().min(1),
    impact_description: z.string().min(1),
    steps: z.array(z.string().min(1)).min(1),
    effort_minutes: z.number().int().min(1),
    category: z.enum(['quick_win', 'medium_effort', 'long_term']),
  })).min(3).max(5),
  plan_14_days: z.array(z.object({
    day: z.number().int().min(1).max(14),
    task: z.string().min(1),
    effort_minutes: z.number().int().min(1),
    category: z.string().min(1),
  })).length(14),
  mission_boost: z.object({
    suggestion: z.string().min(1),
    why_it_works: z.string().min(1),
    estimated_impact: z.string().min(1),
  }),
  tiger_line: z.string().max(100).endsWith('🐯'),
});

export const demoCoachInputSchema = z.object({
  score_total: z.number().min(0).max(100),
  level_name: z.string().min(1),
  cashflow_rate: z.number().min(-1).max(1),
  savings_months: z.number().min(0).max(120),
  debt_ratio: z.number().min(0).max(2),
  top_categories: z.array(z.object({
    category: z.string().min(1),
    percent: z.number().min(0).max(100),
  })).max(5).optional(),
  timezone: z.string().optional(),
});

export default {
  coachOutputSchema,
  demoCoachInputSchema,
  EMOTIONS,
};
