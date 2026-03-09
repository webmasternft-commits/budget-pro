import { describe, expect, it } from 'vitest';
import {
  FREELANCE_RATES,
  computeVatAmount,
  getMicroUrssafRate,
  isMicroThresholdExceeded,
  simulateRevenueByStatus,
} from './freelance-rates';

describe('freelance-rates', () => {
  it('calcule les taux URSSAF micro BIC/BNC 2025', () => {
    expect(getMicroUrssafRate('micro_bic')).toBe(FREELANCE_RATES.micro.urssaf.micro_bic);
    expect(getMicroUrssafRate('micro_bnc_liberal')).toBe(FREELANCE_RATES.micro.urssaf.micro_bnc_liberal);
    expect(getMicroUrssafRate('micro_bnc_non_liberal')).toBe(FREELANCE_RATES.micro.urssaf.micro_bnc_non_liberal);
  });

  it('calcule les charges sociales EURL et SASU', () => {
    const eurl = simulateRevenueByStatus({
      legalStatus: 'eurl_is',
      monthlyRevenueGross: 8000,
      vatMode: 0,
      fixedChargesMonthly: 500,
      taxParts: 1,
    });
    const sasu = simulateRevenueByStatus({
      legalStatus: 'sasu',
      monthlyRevenueGross: 8000,
      vatMode: 0,
      fixedChargesMonthly: 500,
      taxParts: 1,
    });
    expect(eurl.monthlySocialCharges).toBeGreaterThan(0);
    expect(sasu.monthlySocialCharges).toBeGreaterThan(0);
    expect(eurl.monthlySocialCharges).not.toBe(sasu.monthlySocialCharges);
  });

  it('calcule la TVA correctement', () => {
    expect(computeVatAmount(1000, 20)).toBe(200);
    expect(computeVatAmount(1000, 10)).toBe(100);
  });

  it('calcule le revenu net apres IR avec abattement micro', () => {
    const microBic = simulateRevenueByStatus({
      legalStatus: 'micro_bic',
      monthlyRevenueGross: 5000,
      vatMode: 0,
      fixedChargesMonthly: 300,
      taxParts: 1,
    });
    const microBnc = simulateRevenueByStatus({
      legalStatus: 'micro_bnc_liberal',
      monthlyRevenueGross: 5000,
      vatMode: 0,
      fixedChargesMonthly: 300,
      taxParts: 1,
    });
    expect(microBic.details.fiscalAbatement).toBe(0.5);
    expect(microBnc.details.fiscalAbatement).toBe(0.34);
    expect(microBic.monthlyTaxEstimate).toBeLessThan(microBnc.monthlyTaxEstimate);
  });

  it('gere les edge cases: CA=0, seuil micro, ACRE premiere annee', () => {
    const zero = simulateRevenueByStatus({
      legalStatus: 'micro_bic',
      monthlyRevenueGross: 0,
      vatMode: 0,
      fixedChargesMonthly: 0,
      taxParts: 1,
    });
    expect(zero.monthlyTakeHome).toBe(0);

    expect(isMicroThresholdExceeded('micro_bic', 188701)).toBe(true);
    expect(isMicroThresholdExceeded('micro_bnc_liberal', 77701)).toBe(true);

    const noAcre = simulateRevenueByStatus({
      legalStatus: 'micro_bic',
      monthlyRevenueGross: 4000,
      vatMode: 0,
      fixedChargesMonthly: 0,
      taxParts: 1,
    });
    const withAcre = simulateRevenueByStatus({
      legalStatus: 'micro_bic',
      monthlyRevenueGross: 4000,
      vatMode: 0,
      fixedChargesMonthly: 0,
      taxParts: 1,
      isAcreFirstYear: true,
    });
    expect(withAcre.monthlySocialCharges).toBeLessThan(noAcre.monthlySocialCharges);
  });
});
