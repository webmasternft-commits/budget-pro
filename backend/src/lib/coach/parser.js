import { coachOutputSchema } from './schemas.js';
import { validateCoachOutput } from './policy.js';

const extractJsonFromMarkdown = (raw) => {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(raw || '');
  if (fenced) return fenced[1].trim();
  return raw;
};

export const parseAndValidateCoachOutput = (raw) => {
  const candidates = [String(raw || ''), extractJsonFromMarkdown(String(raw || ''))];

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      const validated = coachOutputSchema.safeParse(parsed);
      if (!validated.success) continue;
      const days = validated.data.plan_14_days.map((item) => item.day).sort((a, b) => a - b);
      const uniqueDays = new Set(days);
      const validDays = uniqueDays.size === 14 && days[0] === 1 && days[13] === 14;
      if (!validDays) return null;
      const contentCheck = validateCoachOutput(validated.data);
      if (!contentCheck.valid) return null;
      return validated.data;
    } catch {
      // try next candidate
    }
  }
  return null;
};

export default {
  parseAndValidateCoachOutput,
};
