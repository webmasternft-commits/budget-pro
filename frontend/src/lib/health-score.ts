const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export const computeProvisionScore = (coverageRatio: number): number => {
  return Math.round(25 * clamp(coverageRatio, 0, 1));
};

export const computeSavingsScore = (monthsCovered: number): number => {
  if (monthsCovered >= 6) return 25;
  if (monthsCovered >= 3) return 15;
  if (monthsCovered >= 1) return 5;
  return 0;
};

export const computeDiversificationScore = (params: { maxClientSharePercent: number; activeClients: number }): number => {
  const maxShare = Number(params.maxClientSharePercent || 0);
  const activeClients = Number(params.activeClients || 0);
  if (maxShare <= 25 && activeClients >= 3) return 20;
  if (maxShare <= 50) return 10;
  return 0;
};

export const computeCoefficientOfVariation = (values: number[]): number => {
  if (!values.length) return 1;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  if (mean <= 0) return 1;
  const variance = values.reduce((sum, value) => sum + ((value - mean) ** 2), 0) / values.length;
  return Math.sqrt(variance) / mean;
};

export const computeRegularityScore = (cv: number): number => {
  if (cv < 0.2) return 15;
  if (cv > 0.8) return 0;
  return Math.round(15 * ((0.8 - cv) / 0.6));
};

export const computeDisciplineScore = (params: {
  plannedPersonalExpenses: number;
  realPersonalExpenses: number;
  provisionInsufficient: boolean;
}): number => {
  const threshold = params.plannedPersonalExpenses > 0 ? params.plannedPersonalExpenses * 1.05 : 0;
  const real = Number(params.realPersonalExpenses || 0);
  const budgetPart = threshold <= 0
    ? (real <= 0 ? 10 : 3)
    : (real <= threshold ? 10 : clamp(Math.round(10 * (threshold / Math.max(real, 1))), 0, 10));
  const noProvisionDipPart = params.provisionInsufficient ? 0 : 5;
  return budgetPart + noProvisionDipPart;
};

export const computeFreelanceHealthScore = (input: {
  provisionCoverageRatio: number;
  safetyMonths: number;
  maxClientSharePercent: number;
  activeClients: number;
  monthlyRevenues: number[];
  plannedPersonalExpenses: number;
  realPersonalExpenses: number;
  provisionInsufficient: boolean;
}) => {
  const provisions = computeProvisionScore(input.provisionCoverageRatio);
  const savings = computeSavingsScore(input.safetyMonths);
  const diversification = computeDiversificationScore({
    maxClientSharePercent: input.maxClientSharePercent,
    activeClients: input.activeClients,
  });
  const cv = computeCoefficientOfVariation(input.monthlyRevenues);
  const regularity = computeRegularityScore(cv);
  const discipline = computeDisciplineScore({
    plannedPersonalExpenses: input.plannedPersonalExpenses,
    realPersonalExpenses: input.realPersonalExpenses,
    provisionInsufficient: input.provisionInsufficient,
  });
  const total = provisions + savings + diversification + regularity + discipline;
  return {
    total,
    categories: {
      provisions,
      savings,
      diversification,
      regularity,
      discipline,
    },
  };
};
