import { z } from 'zod';
import { coachService as defaultService } from '../lib/coach/coachService.js';
import { demoCoachInputSchema } from '../lib/coach/schemas.js';

const historyQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(5),
});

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

  return {
    generate,
    latest,
    history,
    demo,
  };
};

export const coachController = createCoachController();

export default coachController;
