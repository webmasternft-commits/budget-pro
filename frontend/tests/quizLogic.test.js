import { describe, it, expect } from 'vitest';
import { computeQuizResult } from '../src/components/tools/quizLogic';

describe('quizLogic', () => {
  it('calcule un score maximal cohérent', () => {
    const result = computeQuizResult(new Array(10).fill(10));
    expect(result.total_points).toBe(100);
    expect(result.level_name).toBe('Master');
    expect(result.subscores.cashflow).toBe(25);
  });

  it('retourne des recommandations liées au plus faible sous-score', () => {
    const result = computeQuizResult([0, 0, 10, 10, 10, 10, 10, 10, 0, 10]);
    expect(result.subscores.cashflow).toBeLessThan(result.subscores.savings);
    expect(result.recommendations.length).toBe(3);
  });
});
