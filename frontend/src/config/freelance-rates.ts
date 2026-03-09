export type LegalStatus =
  | 'micro_bic'
  | 'micro_bnc_liberal'
  | 'micro_bnc_non_liberal'
  | 'eurl_is'
  | 'eurl_ir'
  | 'sasu'
  | 'portage';

export type VatMode = 'franchise' | 0 | 10 | 20;

export const RATES_VERSION = '2025.1';

// Sources de travail (à revoir annuellement):
// - Barèmes micro-social URSSAF 2025 (services BIC: 21.2%, BNC liberal CIPAV: 23.2%, BNC non liberal: 24.6%)
// - Barème IR progressif (approximation pédagogique)
export const FREELANCE_RATES = {
  micro: {
    urssaf: {
      micro_bic: 0.212,
      micro_bnc_liberal: 0.232,
      micro_bnc_non_liberal: 0.246,
    },
    fiscalAbatement: {
      micro_bic: 0.5,
      micro_bnc_liberal: 0.34,
      micro_bnc_non_liberal: 0.34,
    },
  },
  eurl: {
    tnsSocialRate: 0.45,
    isRate: 0.15,
    dividendFlatTaxRate: 0.3,
    remunerationShareForIs: 0.7,
  },
  sasu: {
    employerRate: 0.42,
    employeeRate: 0.22,
  },
  portage: {
    managementFeeRate: 0.08,
    employerRate: 0.42,
    employeeRate: 0.22,
  },
  tax: {
    // Approximation barème IR FR simplifié
    brackets: [
      { upTo: 11294, rate: 0 },
      { upTo: 28797, rate: 0.11 },
      { upTo: 82341, rate: 0.3 },
      { upTo: 177106, rate: 0.41 },
      { upTo: Infinity, rate: 0.45 },
    ],
  },
};

export const LEGAL_STATUS_LABELS: Record<LegalStatus, string> = {
  micro_bic: 'Micro-entreprise BIC',
  micro_bnc_liberal: 'Micro-entreprise BNC liberal',
  micro_bnc_non_liberal: 'Micro-entreprise BNC non liberal',
  eurl_is: 'EURL a l IS',
  eurl_ir: 'EURL a l IR',
  sasu: 'SASU',
  portage: 'Portage salarial',
};

export const LEGAL_STATUS_OPTIONS: Array<{ value: LegalStatus; label: string }> = [
  { value: 'micro_bic', label: LEGAL_STATUS_LABELS.micro_bic },
  { value: 'micro_bnc_liberal', label: LEGAL_STATUS_LABELS.micro_bnc_liberal },
  { value: 'micro_bnc_non_liberal', label: LEGAL_STATUS_LABELS.micro_bnc_non_liberal },
  { value: 'eurl_is', label: LEGAL_STATUS_LABELS.eurl_is },
  { value: 'eurl_ir', label: LEGAL_STATUS_LABELS.eurl_ir },
  { value: 'sasu', label: LEGAL_STATUS_LABELS.sasu },
  { value: 'portage', label: LEGAL_STATUS_LABELS.portage },
];

const clampPositive = (value: number): number => {
  const safe = Number(value);
  if (!Number.isFinite(safe)) return 0;
  return Math.max(0, safe);
};

export const normalizeRevenueFromVat = (grossMonthlyRevenue: number, vatMode: VatMode): number => {
  const gross = clampPositive(grossMonthlyRevenue);
  if (vatMode === 'franchise' || vatMode === 0) return gross;
  const vatMultiplier = 1 + Number(vatMode) / 100;
  return gross / vatMultiplier;
};

export const computeIncomeTax = (annualTaxable: number, taxParts: number): number => {
  const taxable = clampPositive(annualTaxable);
  const parts = Math.max(1, clampPositive(taxParts) || 1);
  const taxablePerPart = taxable / parts;

  let previous = 0;
  let taxPerPart = 0;
  FREELANCE_RATES.tax.brackets.forEach(({ upTo, rate }) => {
    if (taxablePerPart <= previous) return;
    const taxableSlice = Math.max(0, Math.min(taxablePerPart, upTo) - previous);
    taxPerPart += taxableSlice * rate;
    previous = upTo;
  });

  return taxPerPart * parts;
};

export type RevenueSimulationInput = {
  legalStatus: LegalStatus;
  monthlyRevenueGross: number;
  vatMode: VatMode;
  fixedChargesMonthly: number;
  taxParts: number;
  isAcreFirstYear?: boolean;
};

export type RevenueSimulationResult = {
  monthlyRevenueHt: number;
  monthlySocialCharges: number;
  monthlyTaxEstimate: number;
  monthlyNetAfterSocial: number;
  monthlyNetAfterTax: number;
  monthlyTakeHome: number;
  details: Record<string, number>;
};

export const simulateRevenueByStatus = (input: RevenueSimulationInput): RevenueSimulationResult => {
  const monthlyRevenueHt = normalizeRevenueFromVat(input.monthlyRevenueGross, input.vatMode);
  const fixedCharges = clampPositive(input.fixedChargesMonthly);
  const taxParts = Math.max(1, clampPositive(input.taxParts) || 1);

  const availableAfterFixed = Math.max(0, monthlyRevenueHt - fixedCharges);

  let monthlySocialCharges = 0;
  let monthlyNetAfterSocial = 0;
  let annualTaxableBase = 0;
  const details: Record<string, number> = {};

  if (
    input.legalStatus === 'micro_bic' ||
    input.legalStatus === 'micro_bnc_liberal' ||
    input.legalStatus === 'micro_bnc_non_liberal'
  ) {
    const urssafRate = getMicroUrssafRate(input.legalStatus, input.isAcreFirstYear);
    const abatement = FREELANCE_RATES.micro.fiscalAbatement[input.legalStatus];
    monthlySocialCharges = monthlyRevenueHt * urssafRate;
    monthlyNetAfterSocial = Math.max(0, monthlyRevenueHt - monthlySocialCharges - fixedCharges);
    annualTaxableBase = monthlyRevenueHt * 12 * (1 - abatement);
    details.urssafRate = urssafRate;
    details.fiscalAbatement = abatement;
  } else if (input.legalStatus === 'eurl_ir') {
    monthlySocialCharges = availableAfterFixed * FREELANCE_RATES.eurl.tnsSocialRate;
    monthlyNetAfterSocial = Math.max(0, availableAfterFixed - monthlySocialCharges);
    annualTaxableBase = monthlyNetAfterSocial * 12;
    details.tnsSocialRate = FREELANCE_RATES.eurl.tnsSocialRate;
  } else if (input.legalStatus === 'eurl_is') {
    const remunerationGross = availableAfterFixed * FREELANCE_RATES.eurl.remunerationShareForIs;
    const tnsCharges = remunerationGross * FREELANCE_RATES.eurl.tnsSocialRate;
    const remunerationNet = Math.max(0, remunerationGross - tnsCharges);

    const residualProfit = Math.max(0, availableAfterFixed - remunerationGross);
    const corpTax = residualProfit * FREELANCE_RATES.eurl.isRate;
    const profitAfterIs = Math.max(0, residualProfit - corpTax);
    const dividendsNet = profitAfterIs * (1 - FREELANCE_RATES.eurl.dividendFlatTaxRate);

    monthlySocialCharges = tnsCharges;
    monthlyNetAfterSocial = remunerationNet + dividendsNet;
    annualTaxableBase = remunerationNet * 12; // dividendes deja ponctionnes PFU dans ce modele

    details.tnsSocialRate = FREELANCE_RATES.eurl.tnsSocialRate;
    details.corpTaxRate = FREELANCE_RATES.eurl.isRate;
    details.dividendFlatTaxRate = FREELANCE_RATES.eurl.dividendFlatTaxRate;
  } else if (input.legalStatus === 'sasu') {
    const salaryGross = availableAfterFixed / (1 + FREELANCE_RATES.sasu.employerRate);
    const employerCharges = salaryGross * FREELANCE_RATES.sasu.employerRate;
    const employeeCharges = salaryGross * FREELANCE_RATES.sasu.employeeRate;
    const salaryNet = Math.max(0, salaryGross - employeeCharges);

    monthlySocialCharges = employerCharges + employeeCharges;
    monthlyNetAfterSocial = salaryNet;
    annualTaxableBase = salaryNet * 12 * 0.9;
    details.employerRate = FREELANCE_RATES.sasu.employerRate;
    details.employeeRate = FREELANCE_RATES.sasu.employeeRate;
  } else {
    const managementFees = monthlyRevenueHt * FREELANCE_RATES.portage.managementFeeRate;
    const remaining = Math.max(0, monthlyRevenueHt - fixedCharges - managementFees);
    const salaryGross = remaining / (1 + FREELANCE_RATES.portage.employerRate);
    const employerCharges = salaryGross * FREELANCE_RATES.portage.employerRate;
    const employeeCharges = salaryGross * FREELANCE_RATES.portage.employeeRate;
    const salaryNet = Math.max(0, salaryGross - employeeCharges);

    monthlySocialCharges = managementFees + employerCharges + employeeCharges;
    monthlyNetAfterSocial = salaryNet;
    annualTaxableBase = salaryNet * 12 * 0.9;
    details.managementFeeRate = FREELANCE_RATES.portage.managementFeeRate;
    details.employerRate = FREELANCE_RATES.portage.employerRate;
    details.employeeRate = FREELANCE_RATES.portage.employeeRate;
  }

  const monthlyTaxEstimate = computeIncomeTax(annualTaxableBase, taxParts) / 12;
  const monthlyNetAfterTax = Math.max(0, monthlyNetAfterSocial - monthlyTaxEstimate);

  return {
    monthlyRevenueHt,
    monthlySocialCharges,
    monthlyTaxEstimate,
    monthlyNetAfterSocial,
    monthlyNetAfterTax,
    monthlyTakeHome: monthlyNetAfterTax,
    details,
  };
};

export const getMicroUrssafRate = (status: Extract<LegalStatus, 'micro_bic' | 'micro_bnc_liberal' | 'micro_bnc_non_liberal'>, isAcreFirstYear = false): number => {
  const baseRate = FREELANCE_RATES.micro.urssaf[status];
  if (!isAcreFirstYear) return baseRate;
  // Approximation pedagogique ACRE: reduction de 50% la 1ere annee.
  return baseRate * 0.5;
};

export const getMicroAnnualThreshold = (status: Extract<LegalStatus, 'micro_bic' | 'micro_bnc_liberal' | 'micro_bnc_non_liberal'>): number => {
  if (status === 'micro_bic') return 188700;
  return 77700;
};

export const isMicroThresholdExceeded = (
  status: Extract<LegalStatus, 'micro_bic' | 'micro_bnc_liberal' | 'micro_bnc_non_liberal'>,
  annualRevenueHt: number
): boolean => clampPositive(annualRevenueHt) > getMicroAnnualThreshold(status);

export const computeVatAmount = (amountHt: number, vatRate: number): number => {
  const ht = clampPositive(amountHt);
  const rate = clampPositive(vatRate);
  return ht * (rate / 100);
};

export const estimateRequiredRevenueForTarget = ({
  legalStatus,
  vatMode,
  fixedChargesMonthly,
  taxParts,
  targetMonthlyNetAfterTax,
}: {
  legalStatus: LegalStatus;
  vatMode: VatMode;
  fixedChargesMonthly: number;
  taxParts: number;
  targetMonthlyNetAfterTax: number;
}): number => {
  const target = clampPositive(targetMonthlyNetAfterTax);
  if (target <= 0) return 0;

  let low = 0;
  let high = 80000;
  for (let i = 0; i < 28; i += 1) {
    const mid = (low + high) / 2;
    const estimate = simulateRevenueByStatus({
      legalStatus,
      monthlyRevenueGross: mid,
      vatMode,
      fixedChargesMonthly,
      taxParts,
    }).monthlyNetAfterTax;

    if (estimate >= target) {
      high = mid;
    } else {
      low = mid;
    }
  }

  return Math.round(high);
};
