import prisma from '../lib/prisma.js';

const getMonthBoundaries = (monthParam) => {
  const now = new Date();
  const [yearStr, monthStr] = String(monthParam || '').split('-');
  const year = Number(yearStr) || now.getFullYear();
  const month = Number(monthStr) || now.getMonth() + 1;
  const monthIndex = Math.min(12, Math.max(1, month)) - 1;
  const from = new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0));
  const to = new Date(Date.UTC(year, monthIndex + 1, 1, 0, 0, 0));
  return { from, to };
};

const diffDays = (fromDate, toDate) => {
  if (!fromDate || !toDate) return null;
  const ms = new Date(toDate).getTime() - new Date(fromDate).getTime();
  return Number.isFinite(ms) ? Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24))) : null;
};

const parseClientMetrics = (client, allBilledAmount) => {
  const invoices = client.invoices || [];
  const billedInvoices = invoices.filter((inv) => inv.status !== 'draft');
  const billedAmount = billedInvoices.reduce((sum, inv) => sum + Number(inv.amount || 0), 0);
  const paidAmount = invoices
    .filter((inv) => inv.status === 'paid')
    .reduce((sum, inv) => sum + Number(inv.amount || 0), 0);

  const paidWithDates = invoices.filter((inv) => inv.status === 'paid' && inv.paidAt && inv.issuedAt);
  const avgDelayDays = paidWithDates.length
    ? Math.round(
      paidWithDates.reduce((sum, inv) => sum + (diffDays(inv.issuedAt, inv.paidAt) || 0), 0) / paidWithDates.length
    )
    : null;

  const now = new Date();
  const overdue30Count = invoices.filter((inv) => {
    if (inv.status === 'paid' || !inv.dueAt) return false;
    return diffDays(inv.dueAt, now) > 30;
  }).length;

  const overdue60Count = invoices.filter((inv) => {
    if (inv.status === 'paid' || !inv.dueAt) return false;
    return diffDays(inv.dueAt, now) > 60;
  }).length;

  const shareOfRevenue = allBilledAmount > 0 ? (billedAmount / allBilledAmount) * 100 : 0;

  return {
    id: client.id,
    name: client.name,
    sector: client.sector,
    type: client.type,
    billedAmount,
    paidAmount,
    unpaidAmount: Math.max(0, billedAmount - paidAmount),
    shareOfRevenue,
    averagePaymentDelayDays: avgDelayDays,
    alerts: {
      dependency: shareOfRevenue > 30,
      overdue30: overdue30Count,
      overdue60: overdue60Count,
    },
  };
};

export const getClientsOverview = async (req, res) => {
  try {
    const userId = req.userId;
    const { month } = req.query;
    const { from, to } = getMonthBoundaries(month);

    const clients = await prisma.client.findMany({
      where: { userId },
      include: {
        invoices: {
          orderBy: { issuedAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const allBilledAmount = clients.reduce((total, client) => {
      const billed = (client.invoices || [])
        .filter((inv) => inv.status !== 'draft')
        .reduce((sum, inv) => sum + Number(inv.amount || 0), 0);
      return total + billed;
    }, 0);

    const clientsMetrics = clients.map((client) => parseClientMetrics(client, allBilledAmount));

    const monthlyInvoices = clients.flatMap((client) => (
      (client.invoices || []).filter((inv) => (
        inv.status !== 'draft'
        && inv.issuedAt
        && new Date(inv.issuedAt) >= from
        && new Date(inv.issuedAt) < to
      )).map((inv) => ({
        clientId: client.id,
        clientName: client.name,
        amount: Number(inv.amount || 0),
      }))
    ));

    const donutByClientMap = monthlyInvoices.reduce((acc, invoice) => {
      if (!acc[invoice.clientId]) {
        acc[invoice.clientId] = {
          label: invoice.clientName,
          value: 0,
        };
      }
      acc[invoice.clientId].value += invoice.amount;
      return acc;
    }, {});

    const donutByClient = Object.values(donutByClientMap).sort((a, b) => b.value - a.value);

    const pipeline = {
      quotesPending: clients.reduce((sum, client) => (
        sum + (client.invoices || []).filter((inv) => inv.status === 'draft').length
      ), 0),
      missionsInProgress: clients.reduce((sum, client) => (
        sum + (client.invoices || []).filter((inv) => inv.status === 'sent').length
      ), 0),
      billedNotReceived: clients.reduce((sum, client) => (
        sum + (client.invoices || []).filter((inv) => inv.status === 'sent' || inv.status === 'overdue').length
      ), 0),
    };

    const invoices = clients
      .flatMap((client) => (client.invoices || []).map((invoice) => {
        const lateDays = invoice.status === 'paid'
          ? 0
          : (invoice.dueAt ? diffDays(invoice.dueAt, new Date()) : 0);

        return {
          id: invoice.id,
          clientId: client.id,
          clientName: client.name,
          amount: Number(invoice.amount || 0),
          status: invoice.status,
          issuedAt: invoice.issuedAt,
          dueAt: invoice.dueAt,
          paidAt: invoice.paidAt,
          lateDays: lateDays || 0,
        };
      }))
      .sort((a, b) => new Date(b.issuedAt) - new Date(a.issuedAt))
      .slice(0, 40);

    res.json({
      success: true,
      data: {
        clients: clientsMetrics,
        totals: {
          billedAmount: allBilledAmount,
          paidAmount: clientsMetrics.reduce((sum, c) => sum + c.paidAmount, 0),
          clientsCount: clientsMetrics.length,
        },
        alerts: {
          dependencyClients: clientsMetrics.filter((client) => client.alerts.dependency).map((client) => ({
            id: client.id,
            name: client.name,
            shareOfRevenue: client.shareOfRevenue,
          })),
          overdueClients: clientsMetrics.filter((client) => (
            client.alerts.overdue30 > 0 || client.alerts.overdue60 > 0
          )),
        },
        monthly: {
          month: from.toISOString().slice(0, 7),
          distributionByClient: donutByClient,
        },
        pipeline,
        invoices,
      },
    });
  } catch (error) {
    console.error('Get clients overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Impossible de charger le suivi clients',
    });
  }
};

export const createClient = async (req, res) => {
  try {
    const userId = req.userId;
    const client = await prisma.client.create({
      data: {
        userId,
        name: req.body.name,
        sector: req.body.sector || null,
        type: req.body.type,
      },
    });

    res.status(201).json({ success: true, data: { client } });
  } catch (error) {
    console.error('Create client error:', error);
    res.status(500).json({ success: false, message: 'Impossible de creer le client' });
  }
};

export const updateClient = async (req, res) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    const existing = await prisma.client.findFirst({ where: { id, userId } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Client introuvable' });
    }

    const client = await prisma.client.update({
      where: { id },
      data: {
        ...(req.body.name !== undefined ? { name: req.body.name } : {}),
        ...(req.body.sector !== undefined ? { sector: req.body.sector || null } : {}),
        ...(req.body.type !== undefined ? { type: req.body.type } : {}),
      },
    });

    return res.json({ success: true, data: { client } });
  } catch (error) {
    console.error('Update client error:', error);
    return res.status(500).json({ success: false, message: 'Impossible de mettre a jour le client' });
  }
};

export const createInvoice = async (req, res) => {
  try {
    const userId = req.userId;
    const { clientId } = req.params;
    const client = await prisma.client.findFirst({ where: { id: clientId, userId } });

    if (!client) {
      return res.status(404).json({ success: false, message: 'Client introuvable' });
    }

    const invoice = await prisma.invoice.create({
      data: {
        userId,
        clientId,
        amount: req.body.amount,
        status: req.body.status,
        issuedAt: new Date(req.body.issuedAt),
        dueAt: req.body.dueAt ? new Date(req.body.dueAt) : null,
        paidAt: req.body.paidAt ? new Date(req.body.paidAt) : null,
      },
    });

    return res.status(201).json({ success: true, data: { invoice } });
  } catch (error) {
    console.error('Create invoice error:', error);
    return res.status(500).json({ success: false, message: 'Impossible de creer la facture' });
  }
};

export const updateInvoice = async (req, res) => {
  try {
    const userId = req.userId;
    const { invoiceId } = req.params;

    const existing = await prisma.invoice.findFirst({
      where: { id: invoiceId, userId },
    });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Facture introuvable' });
    }

    const status = req.body.status || existing.status;
    const paidAt = status === 'paid'
      ? (req.body.paidAt ? new Date(req.body.paidAt) : existing.paidAt || new Date())
      : (req.body.paidAt === null ? null : (req.body.paidAt ? new Date(req.body.paidAt) : existing.paidAt));

    const invoice = await prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        ...(req.body.amount !== undefined ? { amount: req.body.amount } : {}),
        ...(req.body.status !== undefined ? { status: req.body.status } : {}),
        ...(req.body.issuedAt !== undefined ? { issuedAt: new Date(req.body.issuedAt) } : {}),
        ...(req.body.dueAt !== undefined ? { dueAt: req.body.dueAt ? new Date(req.body.dueAt) : null } : {}),
        paidAt,
      },
    });

    return res.json({ success: true, data: { invoice } });
  } catch (error) {
    console.error('Update invoice error:', error);
    return res.status(500).json({ success: false, message: 'Impossible de mettre a jour la facture' });
  }
};
