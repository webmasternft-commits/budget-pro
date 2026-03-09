import { describe, expect, it } from 'vitest';
import {
  computeCoefficientOfVariation,
  computeDiversificationScore,
  computeFreelanceHealthScore,
  computeProvisionScore,
  computeRegularityScore,
  computeSavingsScore,
} from './health-score';

describe('health-score', () => {
  it('score provisions: 0%, 50%, 100%', () => {
    expect(computeProvisionScore(0)).toBe(0);
    expect(computeProvisionScore(0.5)).toBe(13);
    expect(computeProvisionScore(1)).toBe(25);
  });

  it('score epargne: 0, 1, 3, 6 mois', () => {
    expect(computeSavingsScore(0)).toBe(0);
    expect(computeSavingsScore(1)).toBe(5);
    expect(computeSavingsScore(3)).toBe(15);
    expect(computeSavingsScore(6)).toBe(25);
  });

  it('score diversification: 1 client, 3 clients, client dominant', () => {
    expect(computeDiversificationScore({ maxClientSharePercent: 90, activeClients: 1 })).toBe(0);
    expect(computeDiversificationScore({ maxClientSharePercent: 24, activeClients: 3 })).toBe(20);
    expect(computeDiversificationScore({ maxClientSharePercent: 45, activeClients: 2 })).toBe(10);
  });

  it('score regularite: revenus stables vs tres variables', () => {
    const cvStable = computeCoefficientOfVariation([5000, 5100, 4900, 5000, 5050, 4950]);
    const cvVolatile = computeCoefficientOfVariation([100, 10000, 100, 10000, 100, 10000]);
    expect(computeRegularityScore(cvStable)).toBe(15);
    expect(computeRegularityScore(cvVolatile)).toBe(0);
  });

  it('score global: respecte la ponderation', () => {
    const result = computeFreelanceHealthScore({
      provisionCoverageRatio: 1,
      safetyMonths: 6,
      maxClientSharePercent: 20,
      activeClients: 4,
      monthlyRevenues: [5000, 5000, 5000, 5000, 5000, 5000],
      plannedPersonalExpenses: 2000,
      realPersonalExpenses: 1800,
      provisionInsufficient: false,
    });
    expect(result.categories.provisions).toBe(25);
    expect(result.categories.savings).toBe(25);
    expect(result.categories.diversification).toBe(20);
    expect(result.categories.regularity).toBe(15);
    expect(result.categories.discipline).toBe(15);
    expect(result.total).toBe(100);
  });
});
