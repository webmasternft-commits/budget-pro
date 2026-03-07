import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAndValidateCoachOutput } from '../src/lib/coach/parser.js';

const validOutput = {
  summary: 'Resume',
  tiger_emotion: 'coach',
  why_this_score: ['a', 'b', 'c'],
  financial_gap: {
    monthly: '100 EUR/mois',
    yearly: '1200 EUR/an',
    top_levers: [{ lever: 'restaurants', action: 'moins sortir', estimated_savings: '20-40 EUR/mois' }],
  },
  next_level: { name: 'Strategist', points_needed: 3, message: 'Encore 3 points' },
  streak_nudge: { daily: 3, weekly: 1, message: 'Continuez' },
  top_actions: [
    { title: 'A', impact_description: 'x', steps: ['1'], effort_minutes: 10, category: 'quick_win' },
    { title: 'B', impact_description: 'y', steps: ['1'], effort_minutes: 15, category: 'medium_effort' },
    { title: 'C', impact_description: 'z', steps: ['1'], effort_minutes: 30, category: 'long_term' },
  ],
  plan_14_days: Array.from({ length: 14 }, (_, i) => ({ day: i + 1, task: `Task ${i + 1}`, effort_minutes: 10, category: 'budget' })),
  mission_boost: { suggestion: 'S', why_it_works: 'W', estimated_impact: '2-3 points' },
  tiger_line: 'Vous avancez bien 🐯',
};

test('1) JSON valide conforme', () => {
  const parsed = parseAndValidateCoachOutput(JSON.stringify(validOutput));
  assert.ok(parsed);
});

test('2) champ manquant -> null', () => {
  const invalid = { ...validOutput };
  delete invalid.plan_14_days;
  const parsed = parseAndValidateCoachOutput(JSON.stringify(invalid));
  assert.equal(parsed, null);
});

test('3) plan_14_days longueur invalide -> null', () => {
  const invalid = { ...validOutput, plan_14_days: validOutput.plan_14_days.slice(0, 10) };
  const parsed = parseAndValidateCoachOutput(JSON.stringify(invalid));
  assert.equal(parsed, null);
});

test('4) JSON dans backticks markdown', () => {
  const raw = `\`\`\`json\n${JSON.stringify(validOutput)}\n\`\`\``;
  const parsed = parseAndValidateCoachOutput(raw);
  assert.ok(parsed);
});

test('5) reponse non json -> null', () => {
  const parsed = parseAndValidateCoachOutput('texte libre');
  assert.equal(parsed, null);
});

test('6) contenu interdit investissement -> null', () => {
  const invalid = {
    ...validOutput,
    top_actions: [{
      title: 'Investissement ETF',
      impact_description: 'Achetez un ETF',
      steps: ['ouvrir un compte'],
      effort_minutes: 10,
      category: 'quick_win',
    }, ...validOutput.top_actions.slice(1)],
  };
  const parsed = parseAndValidateCoachOutput(JSON.stringify(invalid));
  assert.equal(parsed, null);
});
