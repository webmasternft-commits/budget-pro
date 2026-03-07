import { z } from 'zod';
import { computeFinancialScore } from '../lib/score/scoreEngine.js';
import { computeFinancialGap } from '../lib/score/gapEngine.js';

const amountSchema = z.number().min(0).max(1_000_000);

const demoSchema = z.object({
  income: amountSchema,
  expenses: amountSchema,
  savings_balance: amountSchema.default(0),
  debt_total: amountSchema.default(0),
  debt_monthly_payment: amountSchema.default(0),
  expenses_by_category: z.record(z.string(), amountSchema).optional(),
}).superRefine((data, ctx) => {
  if (data.expenses_by_category && Object.keys(data.expenses_by_category).length > 20) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['expenses_by_category'],
      message: 'expenses_by_category ne peut pas dépasser 20 catégories',
    });
  }
});

export const computeDemoScore = (req, res) => {
  const parsed = demoSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Payload invalide',
      details: parsed.error.errors,
    });
  }

  const payload = parsed.data;
  const scoreInput = {
    ...payload,
    expenses_last_3_months: [],
  };

  const score = computeFinancialScore(scoreInput);
  const gap = computeFinancialGap(payload, score);

  return res.json({
    score,
    gap,
  });
};

export default {
  computeDemoScore,
};
