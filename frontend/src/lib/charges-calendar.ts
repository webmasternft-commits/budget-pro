export type ChargesProfile = {
  legalStatus: 'micro' | 'eurl' | 'sasu' | 'portage';
  monthlyRevenue: number;
  urssafFrequency?: 'monthly' | 'quarterly';
  vatLiable?: boolean;
  vatRegime?: 'reel' | 'simplifie';
  incomeTaxWithholding?: boolean;
  previousCfeAmount?: number;
  businessStartDate?: string | Date;
};

export type ChargeEntry = {
  type: 'urssaf' | 'tva' | 'ir' | 'cfe' | 'declaration';
  label: string;
  amountEstimated: number;
  dueDate: Date;
  status?: 'pending' | 'paid' | 'overdue';
  paidAt?: Date | null;
};

const toUtcDate = (year: number, monthIndex: number, day: number) => {
  const date = new Date(Date.UTC(year, monthIndex, day, 9, 0, 0));
  const maxDay = new Date(Date.UTC(year, monthIndex + 1, 0, 9, 0, 0)).getUTCDate();
  if (day > maxDay) date.setUTCDate(maxDay);
  return date;
};

const addMonthsUtc = (date: Date, months: number) => {
  const next = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  next.setUTCMonth(next.getUTCMonth() + months);
  return next;
};

const socialRateByStatus = (status: ChargesProfile['legalStatus']) => {
  if (status === 'eurl') return 0.45;
  if (status === 'sasu') return 0.65;
  if (status === 'portage') return 0.5;
  return 0.211;
};

export const generateChargesCalendar = (params: {
  profile: ChargesProfile;
  monthsAhead?: number;
  startDate?: Date;
}): ChargeEntry[] => {
  const { profile, monthsAhead = 12, startDate = new Date() } = params;
  const fromDate = profile.businessStartDate
    ? new Date(Math.max(new Date(profile.businessStartDate).getTime(), startDate.getTime()))
    : startDate;
  const toDate = addMonthsUtc(fromDate, monthsAhead);
  const entries: ChargeEntry[] = [];

  const monthlyRevenue = Number(profile.monthlyRevenue || 0);
  const urssafRate = socialRateByStatus(profile.legalStatus);

  if ((profile.urssafFrequency || 'monthly') === 'quarterly') {
    for (let year = fromDate.getUTCFullYear(); year <= toDate.getUTCFullYear(); year += 1) {
      [
        { month: 0, day: 31, q: 'Q1' },
        { month: 3, day: 30, q: 'Q2' },
        { month: 6, day: 31, q: 'Q3' },
        { month: 9, day: 31, q: 'Q4' },
      ].forEach(({ month, day, q }) => {
        const dueDate = toUtcDate(year, month, day);
        if (dueDate >= fromDate && dueDate <= toDate) {
          entries.push({
            type: 'urssaf',
            label: `URSSAF ${q} ${year}`,
            amountEstimated: monthlyRevenue * urssafRate * 3,
            dueDate,
          });
        }
      });
    }
  } else {
    let cursor = new Date(Date.UTC(fromDate.getUTCFullYear(), fromDate.getUTCMonth(), 1));
    while (cursor <= toDate) {
      const dueDate = toUtcDate(cursor.getUTCFullYear(), cursor.getUTCMonth(), 30);
      if (dueDate >= fromDate && dueDate <= toDate) {
        entries.push({
          type: 'urssaf',
          label: `URSSAF ${cursor.getUTCFullYear()}-${String(cursor.getUTCMonth() + 1).padStart(2, '0')}`,
          amountEstimated: monthlyRevenue * urssafRate,
          dueDate,
        });
      }
      cursor = addMonthsUtc(cursor, 1);
    }
  }

  if (profile.vatLiable) {
    const vatRate = 0.2;
    if ((profile.vatRegime || 'reel') === 'simplifie') {
      for (let year = fromDate.getUTCFullYear(); year <= toDate.getUTCFullYear(); year += 1) {
        [
          { month: 6, day: 15, sem: 'S1', factor: 6 },
          { month: 11, day: 15, sem: 'S2', factor: 6 },
        ].forEach(({ month, day, sem, factor }) => {
          const dueDate = toUtcDate(year, month, day);
          if (dueDate >= fromDate && dueDate <= toDate) {
            entries.push({
              type: 'tva',
              label: `TVA ${sem} ${year}`,
              amountEstimated: monthlyRevenue * vatRate * factor,
              dueDate,
            });
          }
        });
      }
    } else {
      let cursor = new Date(Date.UTC(fromDate.getUTCFullYear(), fromDate.getUTCMonth(), 1));
      while (cursor <= toDate) {
        entries.push({
          type: 'tva',
          label: `TVA ${cursor.getUTCFullYear()}-${String(cursor.getUTCMonth() + 1).padStart(2, '0')}`,
          amountEstimated: monthlyRevenue * vatRate,
          dueDate: toUtcDate(cursor.getUTCFullYear(), cursor.getUTCMonth(), 24),
        });
        cursor = addMonthsUtc(cursor, 1);
      }
    }
  }

  const cfe = Number(profile.previousCfeAmount || 1200);
  for (let year = fromDate.getUTCFullYear(); year <= toDate.getUTCFullYear(); year += 1) {
    const dueDecember = toUtcDate(year, 11, 15);
    if (dueDecember >= fromDate && dueDecember <= toDate) {
      entries.push({ type: 'cfe', label: `CFE ${year}`, amountEstimated: cfe, dueDate: dueDecember });
    }
    if (cfe > 3000) {
      const dueJune = toUtcDate(year, 5, 15);
      if (dueJune >= fromDate && dueJune <= toDate) {
        entries.push({ type: 'cfe', label: `Acompte CFE ${year}`, amountEstimated: cfe * 0.5, dueDate: dueJune });
      }
    }
  }

  return entries.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
};

export const getNextPayment = (entries: ChargeEntry[], now = new Date()) => {
  return entries
    .filter((entry) => entry.dueDate >= now && entry.status !== 'paid')
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())[0] || null;
};

export const computeProvisionSummary = (entries: ChargeEntry[], now = new Date()) => {
  const pending = entries.filter((entry) => entry.status !== 'paid' && entry.dueDate >= now);
  const totalPending = pending.reduce((sum, entry) => sum + Number(entry.amountEstimated || 0), 0);
  const paid = entries
    .filter((entry) => entry.status === 'paid' && entry.paidAt && new Date(entry.paidAt).getUTCFullYear() === now.getUTCFullYear())
    .reduce((sum, entry) => sum + Number(entry.amountEstimated || 0), 0);
  const monthly = totalPending / 12;
  const balance = (monthly * (now.getUTCMonth() + 1)) - paid;
  return {
    monthlyProvision: monthly,
    virtualBalance: balance,
    nextPayment: getNextPayment(entries, now),
  };
};
