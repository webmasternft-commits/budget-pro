/**
 * Freelance tax & social contribution rates for France — 2025
 * Update this file each year when new rates are published.
 */

// ─── MICRO-ENTREPRISE ────────────────────────────────────────────────────────

export const MICRO_RATES = {
  /** Cotisations URSSAF micro-BIC (vente/achat revente) */
  BIC: 0.128,
  /** Cotisations URSSAF micro-BNC libéral (CIPAV) */
  BNC_LIBERAL: 0.232,
  /** Cotisations URSSAF micro-BNC non libéral */
  BNC_NON_LIBERAL: 0.232,
} as const;

/** Abattement forfaitaire pour le calcul de l'IR en micro */
export const MICRO_ABATEMENT = {
  BIC: 0.5, // 50 % abattement
  BNC: 0.34, // 34 % abattement
} as const;

// ─── EURL / SASU ─────────────────────────────────────────────────────────────

/** EURL IS — TNS social charges (approximate effective rate on net remuneration) */
export const EURL_IS = {
  SOCIAL_CHARGES_RATE: 0.45,
  /** Corporate tax (IS) brackets 2025 */
  IS_BRACKETS: [
    { limit: 42500, rate: 0.15 },
    { limit: Infinity, rate: 0.25 },
  ],
  /** Flat tax on dividends (PFU) */
  DIVIDEND_FLAT_TAX: 0.30,
} as const;

/** EURL IR — TNS, profits taxed as personal income */
export const EURL_IR = {
  SOCIAL_CHARGES_RATE: 0.45,
} as const;

/** SASU — assimilé salarié */
export const SASU = {
  /** Employer + employee charges on gross salary (approximate) */
  TOTAL_CHARGES_RATE: 0.82,
  /** Flat tax on dividends */
  DIVIDEND_FLAT_TAX: 0.30,
  /** IS brackets (same as EURL IS) */
  IS_BRACKETS: [
    { limit: 42500, rate: 0.15 },
    { limit: Infinity, rate: 0.25 },
  ],
} as const;

// ─── PORTAGE SALARIAL ────────────────────────────────────────────────────────

export const PORTAGE = {
  /** Management fee (frais de gestion) */
  MANAGEMENT_FEE_RATE: 0.08,
  /** Total employer + employee charges on remaining amount */
  TOTAL_CHARGES_RATE: 0.50,
} as const;

// ─── IMPÔT SUR LE REVENU (IR) — Barème progressif 2025 ──────────────────────

export const IR_BRACKETS = [
  { limit: 11294, rate: 0.0 },
  { limit: 28797, rate: 0.11 },
  { limit: 82341, rate: 0.30 },
  { limit: 177106, rate: 0.41 },
  { limit: Infinity, rate: 0.45 },
] as const;

// ─── TVA ─────────────────────────────────────────────────────────────────────

export const TVA_OPTIONS = [
  { label: "Franchise en base (0%)", value: 0 },
  { label: "TVA réduite (10%)", value: 0.10 },
  { label: "TVA normale (20%)", value: 0.20 },
] as const;

// ─── STATUTS ─────────────────────────────────────────────────────────────────

export type StatutId =
  | "micro_bic"
  | "micro_bnc_liberal"
  | "micro_bnc_non_liberal"
  | "eurl_is"
  | "eurl_ir"
  | "sasu"
  | "portage";

export interface StatutOption {
  id: StatutId;
  label: string;
  shortLabel: string;
  tooltip: string;
}

export const STATUTS: StatutOption[] = [
  {
    id: "micro_bic",
    label: "Micro-entreprise BIC",
    shortLabel: "Micro BIC",
    tooltip:
      "Activités commerciales (achat/revente, restauration). Cotisations à 12.8% du CA, abattement fiscal de 50%.",
  },
  {
    id: "micro_bnc_liberal",
    label: "Micro-entreprise BNC libéral",
    shortLabel: "Micro BNC lib.",
    tooltip:
      "Professions libérales réglementées (CIPAV). Cotisations à 23.2% du CA, abattement fiscal de 34%.",
  },
  {
    id: "micro_bnc_non_liberal",
    label: "Micro-entreprise BNC non libéral",
    shortLabel: "Micro BNC",
    tooltip:
      "Prestations de services non réglementées. Cotisations à 23.2% du CA, abattement fiscal de 34%.",
  },
  {
    id: "eurl_is",
    label: "EURL à l'IS",
    shortLabel: "EURL IS",
    tooltip:
      "Société unipersonnelle à l'impôt sur les sociétés. Statut TNS, charges ~45% sur la rémunération. Possibilité de se verser des dividendes.",
  },
  {
    id: "eurl_ir",
    label: "EURL à l'IR",
    shortLabel: "EURL IR",
    tooltip:
      "Société unipersonnelle à l'impôt sur le revenu. Statut TNS, bénéfices imposés directement à l'IR.",
  },
  {
    id: "sasu",
    label: "SASU",
    shortLabel: "SASU",
    tooltip:
      "Société par actions simplifiée unipersonnelle. Statut assimilé salarié, charges ~82% du net. Dividendes soumis à la flat tax (30%).",
  },
  {
    id: "portage",
    label: "Portage salarial",
    shortLabel: "Portage",
    tooltip:
      "Vous êtes salarié d'une société de portage. Frais de gestion ~8%, puis charges salariales/patronales ~50%.",
  },
];

// ─── SITUATION PERSONNELLE ───────────────────────────────────────────────────

export interface SituationOption {
  label: string;
  parts: number;
}

export const SITUATIONS: SituationOption[] = [
  { label: "Célibataire sans enfant", parts: 1 },
  { label: "Célibataire 1 enfant", parts: 1.5 },
  { label: "Célibataire 2 enfants", parts: 2 },
  { label: "Couple sans enfant", parts: 2 },
  { label: "Couple 1 enfant", parts: 2.5 },
  { label: "Couple 2 enfants", parts: 3 },
  { label: "Couple 3 enfants", parts: 4 },
];

// ─── HELPER: Calcul IR progressif ───────────────────────────────────────────

export function computeIR(revenuImposable: number, parts: number): number {
  const quotient = revenuImposable / parts;
  let impot = 0;
  let previousLimit = 0;

  for (const bracket of IR_BRACKETS) {
    if (quotient <= previousLimit) break;
    const taxableInBracket = Math.min(quotient, bracket.limit) - previousLimit;
    impot += taxableInBracket * bracket.rate;
    previousLimit = bracket.limit;
  }

  return Math.round(impot * parts);
}

// ─── HELPER: Calcul IS ──────────────────────────────────────────────────────

export function computeIS(
  benefice: number,
  brackets: readonly { limit: number; rate: number }[]
): number {
  let impot = 0;
  let previousLimit = 0;

  for (const bracket of brackets) {
    if (benefice <= previousLimit) break;
    const taxableInBracket = Math.min(benefice, bracket.limit) - previousLimit;
    impot += taxableInBracket * bracket.rate;
    previousLimit = bracket.limit;
  }

  return Math.round(impot);
}