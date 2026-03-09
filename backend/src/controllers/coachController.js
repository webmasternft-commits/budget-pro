import { z } from 'zod';
import { coachService as defaultService } from '../lib/coach/coachService.js';
import { demoCoachInputSchema } from '../lib/coach/schemas.js';

const historyQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(5),
});
const chatBodySchema = z.object({
  message: z.string().trim().min(2).max(1000),
});

const verifyCronSecret = (req) => {
  const headerSecret = req.headers['x-cron-secret'];
  const authHeader = req.headers.authorization;
  const bearerSecret = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const cronSecret = headerSecret || bearerSecret;
  return Boolean(cronSecret && process.env.CRON_SECRET && cronSecret === process.env.CRON_SECRET);
};

export const createCoachController = ({ service = defaultService } = {}) => {
  const generate = async (req, res) => {
    try {
      const payload = await service.generateReport(req.userId, { timezoneHeader: req.headers['x-timezone'] });
      return res.json(payload);
    } catch (error) {
      return res.status(error.statusCode || 500).json({ error: error.message || 'Erreur coach' });
    }
  };

  const latest = async (req, res) => {
    try {
      const payload = await service.getLatestReport(req.userId);
      if (!payload) return res.status(404).json({ report: null });
      return res.json(payload);
    } catch {
      return res.status(500).json({ error: 'Impossible de charger le dernier rapport' });
    }
  };

  const history = async (req, res) => {
    const parsed = historyQuerySchema.safeParse(req.query || {});
    if (!parsed.success) return res.status(400).json({ error: 'Parametre limit invalide' });
    try {
      const reports = await service.getHistory(req.userId, parsed.data.limit);
      return res.json({ reports });
    } catch {
      return res.status(500).json({ error: 'Impossible de charger l’historique coach' });
    }
  };

  const demo = async (req, res) => {
    const parsed = demoCoachInputSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Payload invalide', details: parsed.error.errors });
    }
    try {
      const payload = await service.generateDemoReport(parsed.data, req.ip, req.headers['x-timezone']);
      return res.json(payload);
    } catch {
      return res.status(500).json({ error: 'Impossible de generer le rapport demo' });
    }
  };

  const suggestions = async (req, res) => {
    try {
      const payload = await service.getSuggestions(req.userId);
      return res.json(payload);
    } catch {
      return res.status(500).json({ error: 'Impossible de charger les suggestions coach' });
    }
  };

  const chat = async (req, res) => {
    const parsed = chatBodySchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Message invalide', details: parsed.error.errors });
    }
    try {
      const payload = await service.chat(req.userId, parsed.data.message);
      return res.json(payload);
    } catch {
      return res.status(500).json({ error: 'Impossible de contacter le coach IA' });
    }
  };

  const weeklyBrief = async (req, res) => {
    try {
      const payload = await service.getWeeklyBrief(req.userId);
      return res.json(payload);
    } catch {
      return res.status(500).json({ error: 'Impossible de charger le bilan hebdo' });
    }
  };

  const proactiveAlert = async (req, res) => {
    try {
      const payload = await service.getLatestProactiveAlert(req.userId);
      return res.json(payload);
    } catch {
      return res.status(500).json({ error: 'Impossible de charger l alerte proactive' });
    }
  };

  const runMondayBriefCron = async (req, res) => {
    if (!verifyCronSecret(req)) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    try {
      const result = await service.runWeeklyBriefBatch();
      return res.status(200).json({ success: true, data: result });
    } catch {
      return res.status(500).json({ success: false, message: 'Erreur cron bilan hebdo' });
    }
  };

  const runProactiveAlertsCron = async (req, res) => {
    if (!verifyCronSecret(req)) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    try {
      const result = await service.runProactiveAlertsBatch();
      return res.status(200).json({ success: true, data: result });
    } catch {
      return res.status(500).json({ success: false, message: 'Erreur cron alertes coach' });
    }
  };

  return {
    generate,
    latest,
    history,
    demo,
    suggestions,
    chat,
    weeklyBrief,
    proactiveAlert,
    runMondayBriefCron,
    runProactiveAlertsCron,
  };
};

export const coachController = createCoachController();

export default coachController;
