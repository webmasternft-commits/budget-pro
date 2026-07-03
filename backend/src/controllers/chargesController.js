import prisma from '../lib/prisma.js';
import { buildChargeScheduleEntries, computeProvisionOverview } from '../lib/charges/scheduleGenerator.js';

const DEFAULT_MONTHS_AHEAD = 12;

const normalizeProfileForSchedule = (profile, fallbackBody = {}) => {
  if (!profile) {
    return {
      legalStatus: fallbackBody.legalStatus || 'micro',
      monthlyRevenue: Number(fallbackBody.monthlyRevenue || 0),
      primaryGoal: fallbackBody.primaryGoal || 'anticiper_charges',
      businessStartDate: fallbackBody.businessStartDate || new Date().toISOString(),
      urssafFrequency: fallbackBody.urssafFrequency || 'monthly',
      vatLiable: Boolean(fallbackBody.vatLiable),
      vatRegime: fallbackBody.vatRegime || null,
      incomeTaxWithholding: Boolean(fallbackBody.incomeTaxWithholding),
      previousCfeAmount: Number(fallbackBody.previousCfeAmount || 1200),
    };
  }

  return {
    legalStatus: profile.legalStatus,
    monthlyRevenue: Number(profile.monthlyRevenue || 0),
    primaryGoal: profile.primaryGoal,
    businessStartDate: profile.businessStartDate || new Date().toISOString(),
    urssafFrequency: profile.urssafFrequency || 'monthly',
    vatLiable: Boolean(profile.vatLiable),
    vatRegime: profile.vatRegime || null,
    incomeTaxWithholding: Boolean(profile.incomeTaxWithholding),
    previousCfeAmount: Number(profile.previousCfeAmount || 1200),
  };
};

export const regenerateChargeScheduleForUser = async ({
  userId,
  profile,
  monthsAhead = DEFAULT_MONTHS_AHEAD,
  now = new Date(),
}) => {
  const entries = buildChargeScheduleEntries({
    profile,
    monthsAhead,
    startDate: now,
  });

  const keySet = new Set(entries.map((entry) => `${entry.type}|${entry.label}|${entry.dueDate.toISOString()}`));

  await prisma.$transaction(async (tx) => {
    for (const entry of entries) {
      const existing = await tx.chargeSchedule.findUnique({
        where: {
          userId_type_label_dueDate: {
            userId,
            type: entry.type,
            label: entry.label,
            dueDate: entry.dueDate,
          },
        },
      });

      if (existing) {
        await tx.chargeSchedule.update({
          where: { id: existing.id },
          data: {
            amountEstimated: entry.amountEstimated,
          },
        });
      } else {
        await tx.chargeSchedule.create({
          data: {
            userId,
            type: entry.type,
            label: entry.label,
            amountEstimated: entry.amountEstimated,
            dueDate: entry.dueDate,
            status: 'pending',
          },
        });
      }
    }

    const existingFuture = await tx.chargeSchedule.findMany({
      where: {
        userId,
        dueDate: { gte: now },
        status: { not: 'paid' },
      },
    });

    for (const row of existingFuture) {
      const key = `${row.type}|${row.label}|${new Date(row.dueDate).toISOString()}`;
      if (!keySet.has(key)) {
        await tx.chargeSchedule.delete({ where: { id: row.id } });
      }
    }
  });
};

const refreshOverdueStatuses = async (userId, now = new Date()) => {
  await prisma.chargeSchedule.updateMany({
    where: {
      userId,
      status: 'pending',
      dueDate: { lt: now },
    },
    data: { status: 'overdue' },
  });
};

export const getChargesOverview = async (req, res) => {
  try {
    const userId = req.userId;
    const now = new Date();
    await refreshOverdueStatuses(userId, now);

    // Valider les dates de query : une valeur invalide ferait échouer Prisma en 500
    const fromRaw = req.query.from ? new Date(req.query.from) : now;
    const from = Number.isNaN(fromRaw.getTime()) ? now : fromRaw;
    const toDefault = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 6, 1, 0, 0, 0));
    const toRaw = req.query.to ? new Date(req.query.to) : toDefault;
    const to = Number.isNaN(toRaw.getTime()) ? toDefault : toRaw;

    const [schedule, profile] = await Promise.all([
      prisma.chargeSchedule.findMany({
        where: {
          userId,
          dueDate: { gte: from, lte: to },
        },
        orderBy: { dueDate: 'asc' },
      }),
      prisma.freelanceProfile.findUnique({ where: { userId } }),
    ]);

    const fullSchedule = await prisma.chargeSchedule.findMany({
      where: { userId },
      orderBy: { dueDate: 'asc' },
    });
    const provision = computeProvisionOverview(fullSchedule, now);

    return res.json({
      success: true,
      data: {
        profile,
        schedule,
        provision,
      },
    });
  } catch (error) {
    console.error('Get charges overview error:', error);
    return res.status(500).json({
      success: false,
      message: 'Impossible de charger le calendrier des charges',
    });
  }
};

export const regenerateChargesSchedule = async (req, res) => {
  try {
    const userId = req.userId;
    const profileInDb = await prisma.freelanceProfile.findUnique({ where: { userId } });
    const profile = normalizeProfileForSchedule(profileInDb, req.body || {});
    await regenerateChargeScheduleForUser({
      userId,
      profile,
      monthsAhead: Number(req.body?.monthsAhead || DEFAULT_MONTHS_AHEAD),
    });

    return res.json({
      success: true,
      message: 'Calendrier des charges regenere',
    });
  } catch (error) {
    console.error('Regenerate charges schedule error:', error);
    return res.status(500).json({
      success: false,
      message: 'Impossible de regenerer le calendrier des charges',
    });
  }
};

export const markChargeAsPaid = async (req, res) => {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const existing = await prisma.chargeSchedule.findFirst({
      where: { id, userId },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Echeance introuvable',
      });
    }

    const paidAt = req.body?.paidAt ? new Date(req.body.paidAt) : new Date();
    const updated = await prisma.chargeSchedule.update({
      where: { id },
      data: {
        status: 'paid',
        paidAt,
      },
    });

    return res.json({
      success: true,
      message: 'Echeance marquee comme payee',
      data: { charge: updated },
    });
  } catch (error) {
    console.error('Mark charge as paid error:', error);
    return res.status(500).json({
      success: false,
      message: 'Impossible de marquer cette echeance comme payee',
    });
  }
};
