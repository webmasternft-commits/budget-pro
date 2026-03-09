export type LegalStatus =
  | 'micro_bic'
  | 'micro_bnc'
  | 'eurl_is'
  | 'eurl_ir'
  | 'sasu'
  | 'portage';

export type UrssafFrequency = 'monthly' | 'quarterly';

export type VatStatus = 'franchise' | 'real_normal' | 'real_simplified';

export type ClientType = 'recurring' | 'one_time';

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';

export type ChargeType = 'urssaf' | 'vat' | 'income_tax' | 'cfe' | 'insurance' | 'other';

export type ChargeStatus = 'upcoming' | 'paid' | 'overdue';

export type ProvisionType = 'urssaf' | 'vat' | 'income_tax' | 'cfe' | 'emergency';

export interface FreelanceProfile {
  id: string;
  user_id: string;
  legal_status: LegalStatus;
  activity_type: string | null;
  activity_start_date: string | null;
  urssaf_frequency: UrssafFrequency | null;
  vat_status: VatStatus | null;
  target_net_income: number | null;
  daily_rate: number | null;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  user_id: string;
  name: string;
  sector: string | null;
  client_type: ClientType;
  contact_email: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: string;
  user_id: string;
  client_id: string;
  reference: string | null;
  amount_ht: number;
  vat_rate: number;
  amount_ttc: number;
  status: InvoiceStatus;
  issued_at: string;
  due_at: string | null;
  paid_at: string | null;
}

export interface ChargeRecurrence {
  frequency?: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | string;
  next_date?: string;
  [key: string]: unknown;
}

export interface ChargeSchedule {
  id: string;
  user_id: string;
  charge_type: ChargeType;
  label: string;
  amount_estimated: number;
  amount_paid: number;
  due_date: string;
  status: ChargeStatus;
  recurrence: ChargeRecurrence;
}

export interface Provision {
  id: string;
  user_id: string;
  provision_type: ProvisionType;
  target_amount: number;
  current_amount: number;
  updated_at: string;
}

export interface Gamification {
  id: string;
  user_id: string;
  xp_total: number;
  level: number;
  badges: string[];
  streaks: Record<string, unknown>;
  updated_at: string;
}
