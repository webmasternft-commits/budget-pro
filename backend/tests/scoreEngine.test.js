import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFinancialScore, mapScoreToLevel } from '../src/lib/score/scoreEngine.js';

const baseInput = {
  income: 3000,
  expenses: 2400,
  savings_balance: 1000,
  debt_total: 0,
  debt_monthly_payment: 0,
  expenses_last_3_months: [2400, 2450, 2380],
};

test('1) revenus=0 et dépenses=0: pas de crash', () => {
  const result = computeFinancialScore({
    income: 0,
    expenses: 0,
    savings_balance: 0,
    debt_total: 0,
    debt_monthly_payment: 0,
    expenses_last_3_months: [],
  });
  assert.equal(typeof result.score_total, 'number');
  assert.ok(result.score_total >= 0 && result.score_total <= 100);
});

test('2) cas nominal stable: Saver ou Strategist', () => {
  const result = computeFinancialScore(baseInput);
  assert.ok(['Saver', 'Strategist'].includes(result.level_name));
});

test('3) cas déficitaire et dette lourde: Survivor', () => {
  const result = computeFinancialScore({
    income: 3000,
    expenses: 3500,
    savings_balance: 0,
    debt_total: 60000,
    debt_monthly_payment: 1500,
    expenses_last_3_months: [3200, 3600, 3500],
  });
  assert.equal(result.level_name, 'Survivor');
});

test('4) cas très sain: Sage ou Master', () => {
  const result = computeFinancialScore({
    income: 5000,
    expenses: 2000,
    savings_balance: 30000,
    debt_total: 0,
    debt_monthly_payment: 0,
    expenses_last_3_months: [2000, 2010, 1990],
  });
  assert.ok(['Sage', 'Master'].includes(result.level_name));
});

test('5) historique < 3 mois -> fallback stabilité 15', () => {
  const result = computeFinancialScore({
    ...baseInput,
    expenses_last_3_months: [2200, 2100],
  });
  assert.equal(result.subscores.stability, 15);
});

test('6) historique vide -> fallback stabilité 15', () => {
  const result = computeFinancialScore({
    ...baseInput,
    expenses_last_3_months: [],
  });
  assert.equal(result.subscores.stability, 15);
});

test('7) expenses=0 et savings>0 -> savings=25', () => {
  const result = computeFinancialScore({
    ...baseInput,
    expenses: 0,
    savings_balance: 100,
  });
  assert.equal(result.subscores.savings, 25);
});

test('8) income=0 et dette mensuelle >0 -> debt_ratio=0 sans crash', () => {
  const result = computeFinancialScore({
    ...baseInput,
    income: 0,
    debt_monthly_payment: 250,
  });
  assert.equal(result.metrics.debt_ratio, 0);
});

test('9) valeurs négatives -> erreur de validation', () => {
  assert.throws(() => computeFinancialScore({
    ...baseInput,
    income: -1,
  }));
});

test('10) mapping niveaux aux bornes', () => {
  const cases = [
    { score: 25, expected: 'Survivor' },
    { score: 26, expected: 'Spender' },
    { score: 40, expected: 'Spender' },
    { score: 41, expected: 'Saver' },
    { score: 60, expected: 'Saver' },
    { score: 61, expected: 'Strategist' },
    { score: 75, expected: 'Strategist' },
    { score: 76, expected: 'Sage' },
    { score: 90, expected: 'Sage' },
    { score: 91, expected: 'Master' },
  ];
  for (const item of cases) {
    assert.equal(mapScoreToLevel(item.score).level_name, item.expected);
  }
});

test('11) 3 mois identiques -> stabilité maximale', () => {
  const result = computeFinancialScore({
    ...baseInput,
    expenses_last_3_months: [1000, 1000, 1000],
  });
  assert.equal(result.subscores.stability, 25);
});

test('12) 3 mois très différents -> stabilité faible', () => {
  const result = computeFinancialScore({
    ...baseInput,
    expenses_last_3_months: [1000, 3000, 500],
  });
  assert.ok(result.subscores.stability <= 8);
});
