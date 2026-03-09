import { describe, expect, it, vi } from 'vitest';
import { addClientAndInvoice, completeOnboardingFlow, markChargePaid } from './freelance-flows';
import type { ChargeEntry } from './charges-calendar';

describe('integration freelance flows', () => {
  it('flow onboarding complet: profil + charges crees', async () => {
    const saveProfile = vi.fn(async (profile) => ({ ...profile }));
    const generateCharges = vi.fn(async () => ([
      { type: 'urssaf', label: 'URSSAF 2026-01', amountEstimated: 500, dueDate: new Date('2026-01-30T00:00:00Z'), status: 'pending' },
    ] as ChargeEntry[]));

    const result = await completeOnboardingFlow({
      profile: { userId: 'u1', legalStatus: 'micro', monthlyRevenue: 3500 },
      saveProfile,
      generateCharges,
    });

    expect(saveProfile).toHaveBeenCalledTimes(1);
    expect(generateCharges).toHaveBeenCalledTimes(1);
    expect(result.profile.userId).toBe('u1');
    expect(result.charges.length).toBeGreaterThan(0);
  });

  it('ajout client + facture: calcule CA et diversification', () => {
    const result = addClientAndInvoice({
      clients: [{ id: 'c1', revenue: 0 }, { id: 'c2', revenue: 0 }],
      invoices: [
        { clientId: 'c1', amount: 1000 },
        { clientId: 'c2', amount: 900 },
      ],
      newClient: { id: 'c3' },
      newInvoice: { clientId: 'c3', amount: 800 },
    });

    expect(result.totalRevenue).toBe(2700);
    expect(result.maxShare).toBeLessThanOrEqual(40);
    expect(result.diversificationStatus).toBe('risk');
  });

  it('marquage charge payee: met a jour la provision', () => {
    const schedule: ChargeEntry[] = [
      { type: 'urssaf', label: 'URSSAF 2026-01', amountEstimated: 400, dueDate: new Date('2026-01-30T00:00:00Z'), status: 'pending' },
      { type: 'tva', label: 'TVA 2026-01', amountEstimated: 300, dueDate: new Date('2026-01-24T00:00:00Z'), status: 'pending' },
    ];

    const result = markChargePaid({
      schedule,
      chargeLabel: 'TVA 2026-01',
      paidAt: new Date('2026-01-15T00:00:00Z'),
    });

    const paidCharge = result.schedule.find((entry) => entry.label === 'TVA 2026-01');
    expect(paidCharge?.status).toBe('paid');
    expect(result.provision.monthlyProvision).toBeGreaterThanOrEqual(0);
  });
});
