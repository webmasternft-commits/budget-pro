const LEGAL_STATUS_SOCIAL_RATE = {
  micro: 0.211,
  eurl: 0.45,
  sasu: 0.65,
  portage: 0.5,
};

const round2 = (value) => Math.round(Number(value || 0) * 100) / 100;

const toUtcDate = (year, monthIndex, day) => {
  // Clamper le jour AVANT de construire la date, sinon Date.UTC déborde sur le mois suivant
  // (ex: 30 février -> 2 mars) et le clamp s'applique au mauvais mois.
  const maxDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, monthIndex, Math.min(day, maxDay), 9, 0, 0));
};

const monthKey = (date) => `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;

const addMonthsUtc = (date, n) => {
  const result = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1, 0, 0, 0));
  result.setUTCMonth(result.getUTCMonth() + n);
  return result;
};

const getSocialRate = (legalStatus) => LEGAL_STATUS_SOCIAL_RATE[String(legalStatus || 'micro').toLowerCase()] || 0.3;

const buildUrssafEntries = ({ profile, fromDate, toDate }) => {
  const monthlyRevenue = Number(profile.monthlyRevenue || 0);
  const socialRate = getSocialRate(profile.legalStatus);
  const frequency = String(profile.urssafFrequency || 'monthly').toLowerCase();
  const entries = [];

  if (frequency === 'quarterly') {
    let cursorYear = fromDate.getUTCFullYear();
    const endYear = toDate.getUTCFullYear();
    while (cursorYear <= endYear) {
      [
        { month: 0, day: 31, quarter: 'Q1' },
        { month: 3, day: 30, quarter: 'Q2' },
        { month: 6, day: 31, quarter: 'Q3' },
        { month: 9, day: 31, quarter: 'Q4' },
      ].forEach(({ month, day, quarter }) => {
        const dueDate = toUtcDate(cursorYear, month, day);
        if (dueDate >= fromDate && dueDate <= toDate) {
          entries.push({
            type: 'urssaf',
            label: `URSSAF ${quarter} ${cursorYear}`,
            amountEstimated: round2(monthlyRevenue * socialRate * 3),
            dueDate,
          });
        }
      });
      cursorYear += 1;
    }
    return entries;
  }

  let cursor = new Date(Date.UTC(fromDate.getUTCFullYear(), fromDate.getUTCMonth(), 1, 0, 0, 0));
  while (cursor <= toDate) {
    const dueDate = toUtcDate(cursor.getUTCFullYear(), cursor.getUTCMonth(), 30);
    if (dueDate >= fromDate && dueDate <= toDate) {
      entries.push({
        type: 'urssaf',
        label: `URSSAF ${monthKey(cursor)}`,
        amountEstimated: round2(monthlyRevenue * socialRate),
        dueDate,
      });
    }
    cursor = addMonthsUtc(cursor, 1);
  }
  return entries;
};

const buildVatEntries = ({ profile, fromDate, toDate }) => {
  const vatLiable = Boolean(profile.vatLiable);
  if (!vatLiable) return [];

  const monthlyRevenue = Number(profile.monthlyRevenue || 0);
  const vatRegime = String(profile.vatRegime || 'reel').toLowerCase();
  const vatRate = 0.2;
  const entries = [];

  if (vatRegime === 'simplifie') {
    let cursorYear = fromDate.getUTCFullYear();
    const endYear = toDate.getUTCFullYear();
    while (cursorYear <= endYear) {
      [
        { month: 6, day: 15, sem: 'S1', factor: 6 },
        { month: 11, day: 15, sem: 'S2', factor: 6 },
      ].forEach(({ month, day, sem, factor }) => {
        const dueDate = toUtcDate(cursorYear, month, day);
        if (dueDate >= fromDate && dueDate <= toDate) {
          entries.push({
            type: 'tva',
            label: `TVA ${sem} ${cursorYear}`,
            amountEstimated: round2(monthlyRevenue * vatRate * factor),
            dueDate,
          });
        }
      });
      cursorYear += 1;
    }
    return entries;
  }

  let cursor = new Date(Date.UTC(fromDate.getUTCFullYear(), fromDate.getUTCMonth(), 1, 0, 0, 0));
  while (cursor <= toDate) {
    const dueDate = toUtcDate(cursor.getUTCFullYear(), cursor.getUTCMonth(), 24);
    entries.push({
      type: 'tva',
      label: `TVA ${monthKey(cursor)}`,
      amountEstimated: round2(monthlyRevenue * vatRate),
      dueDate,
    });
    cursor = addMonthsUtc(cursor, 1);
  }
  return entries.filter((entry) => entry.dueDate >= fromDate && entry.dueDate <= toDate);
};

const buildIncomeTaxEntries = ({ profile, fromDate, toDate }) => {
  if (Boolean(profile.incomeTaxWithholding)) {
    return [];
  }
  const monthlyRevenue = Number(profile.monthlyRevenue || 0);
  const annualTaxEstimate = monthlyRevenue * 12 * 0.1;
  const entries = [];
  let cursorYear = fromDate.getUTCFullYear();
  const endYear = toDate.getUTCFullYear();

  while (cursorYear <= endYear) {
    [
      { month: 1, day: 15, key: 'A1' },
      { month: 4, day: 15, key: 'A2' },
      { month: 7, day: 15, key: 'A3' },
      { month: 10, day: 15, key: 'A4' },
    ].forEach(({ month, day, key }) => {
      const dueDate = toUtcDate(cursorYear, month, day);
      if (dueDate >= fromDate && dueDate <= toDate) {
        entries.push({
          type: 'ir',
          label: `Acompte IR ${key} ${cursorYear}`,
          amountEstimated: round2(annualTaxEstimate / 4),
          dueDate,
        });
      }
    });
    cursorYear += 1;
  }

  return entries;
};

const buildCfeEntries = ({ profile, fromDate, toDate }) => {
  const previousCfeAmount = Number(profile.previousCfeAmount || 1200);
  const entries = [];
  let cursorYear = fromDate.getUTCFullYear();
  const endYear = toDate.getUTCFullYear();

  while (cursorYear <= endYear) {
    const december = toUtcDate(cursorYear, 11, 15);
    if (december >= fromDate && december <= toDate) {
      entries.push({
        type: 'cfe',
        label: `CFE ${cursorYear}`,
        amountEstimated: round2(previousCfeAmount),
        dueDate: december,
      });
    }
    if (previousCfeAmount > 3000) {
      const june = toUtcDate(cursorYear, 5, 15);
      if (june >= fromDate && june <= toDate) {
        entries.push({
          type: 'cfe',
          label: `Acompte CFE ${cursorYear}`,
          amountEstimated: round2(previousCfeAmount * 0.5),
          dueDate: june,
        });
      }
    }
    cursorYear += 1;
  }
  return entries;
};

const buildAnnualDeclarationEntries = ({ fromDate, toDate }) => {
  const entries = [];
  let cursorYear = fromDate.getUTCFullYear();
  const endYear = toDate.getUTCFullYear();
  while (cursorYear <= endYear) {
    const dueDate = toUtcDate(cursorYear, 4, 31);
    if (dueDate >= fromDate && dueDate <= toDate) {
      entries.push({
        type: 'declaration',
        label: `Declaration revenus ${cursorYear}`,
        amountEstimated: 0,
        dueDate,
      });
    }
    cursorYear += 1;
  }
  return entries;
};

export const buildChargeScheduleEntries = ({
  profile,
  monthsAhead = 12,
  startDate = new Date(),
}) => {
  const activityStart = profile?.businessStartDate ? new Date(profile.businessStartDate) : startDate;
  const fromDate = new Date(Math.max(activityStart.getTime(), startDate.getTime()));
  const toDate = addMonthsUtc(fromDate, Math.max(1, Number(monthsAhead || 12)));

  return [
    ...buildUrssafEntries({ profile, fromDate, toDate }),
    ...buildVatEntries({ profile, fromDate, toDate }),
    ...buildIncomeTaxEntries({ profile, fromDate, toDate }),
    ...buildCfeEntries({ profile, fromDate, toDate }),
    ...buildAnnualDeclarationEntries({ fromDate, toDate }),
  ].sort((a, b) => a.dueDate - b.dueDate);
};

export const computeProvisionOverview = (schedule = [], now = new Date()) => {
  const currentYear = now.getUTCFullYear();
  const pendingFuture = schedule.filter((item) => item.status !== 'paid' && new Date(item.dueDate) >= now);
  const totalToProvision = pendingFuture.reduce((sum, item) => sum + Number(item.amountEstimated || 0), 0);
  const monthlyProvision = round2(totalToProvision / 12);
  const monthsElapsed = now.getUTCMonth() + 1;

  const paidThisYear = schedule
    .filter((item) => item.status === 'paid' && item.paidAt && new Date(item.paidAt).getUTCFullYear() === currentYear)
    .reduce((sum, item) => sum + Number(item.amountEstimated || 0), 0);

  const virtualProvisionBalance = round2((monthlyProvision * monthsElapsed) - paidThisYear);
  const nextDue = pendingFuture[0] || null;
  const provisionGap = nextDue
    ? round2(Math.max(0, Number(nextDue.amountEstimated || 0) - Math.max(0, virtualProvisionBalance)))
    : 0;

  return {
    monthlyProvision,
    virtualProvisionBalance,
    nextDue,
    provisionGap,
    isProvisionInsufficient: provisionGap > 0,
  };
};
