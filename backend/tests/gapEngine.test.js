import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFinancialGap } from '../src/lib/score/gapEngine.js';

const scoreResult = {
  score_total: 60,
};

const baseInput = {
  income: 3000,
  expenses: 2000,
  savings_balance: 500,
  debt_total: 0,
  debt_monthly_payment: 0,
};

test('1) sans catégories: estimation forfaitaire low', () => {
  const result = computeFinancialGap(baseInput, scoreResult);
  assert.equal(result.levers.length, 1);
  assert.equal(result.levers[0].confidence, 'low');
});

test('2) catégories discrétionnaires élevées: cap 300€', () => {
  const result = computeFinancialGap({
    ...baseInput,
    expenses_by_category: {
      restaurants: 900,
      shopping: 600,
      transport: 400,
    },
  }, scoreResult);
  assert.ok(result.levers.length >= 1);
  assert.ok(result.potential_savings_per_month <= 300);
});

test('3) score déjà 95: score potentiel <= 100', () => {
  const result = computeFinancialGap(baseInput, { score_total: 95 });
  assert.ok(result.potential_score <= 100);
});

test('4) dépenses=0: économies=0 et pas de crash', () => {
  const result = computeFinancialGap({
    ...baseInput,
    expenses: 0,
  }, scoreResult);
  assert.equal(result.potential_savings_per_month, 0);
});

test('5) catégories non discrétionnaires: pas de levers auto', () => {
  const result = computeFinancialGap({
    ...baseInput,
    expenses_by_category: {
      loyer: 1200,
      sante: 200,
    },
  }, scoreResult);
  assert.equal(result.levers.length, 0);
});

test('6) un seul levier dépasse cap: cap correctement appliqué', () => {
  const result = computeFinancialGap({
    ...baseInput,
    expenses_by_category: {
      restaurants: 5000,
    },
  }, scoreResult);
  assert.ok(result.potential_savings_per_month <= 300);
});

test('7) score bas avec gros potentiel: gain plafonné à +20', () => {
  const result = computeFinancialGap({
    ...baseInput,
    expenses_by_category: {
      restaurants: 8000,
      loisirs: 8000,
      shopping: 8000,
    },
  }, { score_total: 0 });
  assert.ok(result.potential_score <= 20);
});

test('8) mapping catégories réelles FR vers discrétionnaire', () => {
  const result = computeFinancialGap({
    ...baseInput,
    expenses_by_category: {
      Abonnements: 120,
      SORTIES: 80,
      Courses: 250,
    },
  }, scoreResult);
  const categories = result.levers.map((lever) => lever.category.toLowerCase());
  assert.ok(categories.includes('abonnements'));
  assert.ok(categories.includes('sorties'));
});
