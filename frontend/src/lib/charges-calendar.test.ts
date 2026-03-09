import { describe, expect, it } from 'vitest';
import { generateChargesCalendar, getNextPayment } from './charges-calendar';

describe('charges-calendar', () => {
  it('genere URSSAF mensuel vs trimestriel', () => {
    const monthly = generateChargesCalendar({
      profile: { legalStatus: 'micro', monthlyRevenue: 3000, urssafFrequency: 'monthly' },
      monthsAhead: 6,
      startDate: new Date('2026-01-01T00:00:00Z'),
    }).filter((entry) => entry.type === 'urssaf');

    const quarterly = generateChargesCalendar({
      profile: { legalStatus: 'micro', monthlyRevenue: 3000, urssafFrequency: 'quarterly' },
      monthsAhead: 6,
      startDate: new Date('2026-01-01T00:00:00Z'),
    }).filter((entry) => entry.type === 'urssaf');

    expect(monthly.length).toBeGreaterThan(quarterly.length);
    expect(quarterly.some((entry) => entry.label.includes('Q1'))).toBe(true);
  });

  it('genere les dates TVA selon regime', () => {
    const reel = generateChargesCalendar({
      profile: { legalStatus: 'micro', monthlyRevenue: 4000, vatLiable: true, vatRegime: 'reel' },
      monthsAhead: 6,
      startDate: new Date('2026-01-01T00:00:00Z'),
    }).filter((entry) => entry.type === 'tva');

    const simplifie = generateChargesCalendar({
      profile: { legalStatus: 'micro', monthlyRevenue: 4000, vatLiable: true, vatRegime: 'simplifie' },
      monthsAhead: 12,
      startDate: new Date('2026-01-01T00:00:00Z'),
    }).filter((entry) => entry.type === 'tva');

    expect(reel.length).toBeGreaterThan(simplifie.length);
    expect(simplifie.some((entry) => entry.label.includes('S1'))).toBe(true);
    expect(simplifie.some((entry) => entry.label.includes('S2'))).toBe(true);
  });

  it('genere la CFE avec et sans acompte', () => {
    const noDeposit = generateChargesCalendar({
      profile: { legalStatus: 'micro', monthlyRevenue: 3000, previousCfeAmount: 2500 },
      monthsAhead: 12,
      startDate: new Date('2026-01-01T00:00:00Z'),
    }).filter((entry) => entry.type === 'cfe');

    const withDeposit = generateChargesCalendar({
      profile: { legalStatus: 'micro', monthlyRevenue: 3000, previousCfeAmount: 4000 },
      monthsAhead: 12,
      startDate: new Date('2026-01-01T00:00:00Z'),
    }).filter((entry) => entry.type === 'cfe');

    expect(noDeposit.some((entry) => entry.label.includes('Acompte'))).toBe(false);
    expect(withDeposit.some((entry) => entry.label.includes('Acompte'))).toBe(true);
  });

  it('retourne le prochain paiement le plus proche', () => {
    const entries = generateChargesCalendar({
      profile: { legalStatus: 'micro', monthlyRevenue: 2000, urssafFrequency: 'monthly' },
      monthsAhead: 3,
      startDate: new Date('2026-01-01T00:00:00Z'),
    });
    const next = getNextPayment(entries, new Date('2026-01-05T00:00:00Z'));
    expect(next).not.toBeNull();
    expect(next?.dueDate).toBeInstanceOf(Date);
  });
});
