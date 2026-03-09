import { type ChargeEntry, computeProvisionSummary } from './charges-calendar';

export type FlowProfile = {
  userId: string;
  legalStatus: string;
  monthlyRevenue: number;
};

export const completeOnboardingFlow = async (params: {
  profile: FlowProfile;
  saveProfile: (profile: FlowProfile) => Promise<FlowProfile>;
  generateCharges: (profile: FlowProfile) => Promise<ChargeEntry[]>;
}) => {
  const savedProfile = await params.saveProfile(params.profile);
  const charges = await params.generateCharges(savedProfile);
  return { profile: savedProfile, charges };
};

export const addClientAndInvoice = (params: {
  clients: Array<{ id: string; revenue: number }>;
  invoices: Array<{ clientId: string; amount: number }>;
  newClient: { id: string; revenue?: number };
  newInvoice: { clientId: string; amount: number };
}) => {
  const nextClients = [...params.clients, { id: params.newClient.id, revenue: Number(params.newClient.revenue || 0) }];
  const nextInvoices = [...params.invoices, params.newInvoice];
  const totals = new Map<string, number>();
  nextInvoices.forEach((invoice) => {
    totals.set(invoice.clientId, (totals.get(invoice.clientId) || 0) + Number(invoice.amount || 0));
  });
  const totalRevenue = Array.from(totals.values()).reduce((sum, value) => sum + value, 0);
  const maxShare = totalRevenue > 0
    ? Math.max(...Array.from(totals.values()).map((value) => (value / totalRevenue) * 100))
    : 0;
  return {
    clients: nextClients,
    invoices: nextInvoices,
    totalRevenue,
    maxShare,
    diversificationStatus: maxShare <= 30 ? 'ok' : 'risk',
  };
};

export const markChargePaid = (params: {
  schedule: ChargeEntry[];
  chargeLabel: string;
  paidAt?: Date;
}) => {
  const paidAt = params.paidAt || new Date();
  const updated = params.schedule.map((entry) => (
    entry.label === params.chargeLabel
      ? { ...entry, status: 'paid' as const, paidAt }
      : entry
  ));
  const provision = computeProvisionSummary(updated, paidAt);
  return { schedule: updated, provision };
};
