import { z } from 'zod';
import { gamificationService as defaultService } from '../lib/gamification/gamificationService.js';

const progressSchema = z.object({
  mission_id: z.string().min(1),
  action: z.enum(['confirm', 'increment']),
});

export const createGamificationController = ({ service = defaultService } = {}) => {
  const getBadges = async (req, res) => {
    try {
      const payload = await service.getBadgesForUser(req.userId);
      return res.json(payload);
    } catch (error) {
      return res.status(500).json({ error: 'Impossible de charger les badges' });
    }
  };

  const getRecentBadges = async (req, res) => {
    try {
      const items = await service.getRecentBadges(req.userId);
      return res.json({ badges: items });
    } catch (error) {
      return res.status(500).json({ error: 'Impossible de charger les badges recents' });
    }
  };

  const getCurrentMissions = async (req, res) => {
    try {
      const payload = await service.getCurrentMissions(req.userId);
      return res.json(payload);
    } catch (error) {
      return res.status(500).json({ error: 'Impossible de charger les missions courantes' });
    }
  };

  const generateMissions = async (req, res) => {
    try {
      const result = await service.generateWeeklyMissionsForUser(req.userId);
      return res.json({
        missions: result.missions.map((mission) => ({
          id: mission.id,
          slug: mission.slug,
          title: mission.title,
          description: mission.description,
          target: mission.target,
          progress: mission.progress,
          status: mission.status,
        })),
        generated: result.generated,
      });
    } catch (error) {
      return res.status(500).json({ error: 'Impossible de generer les missions' });
    }
  };

  const updateMissionProgress = async (req, res) => {
    const parsed = progressSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Payload invalide' });
    }

    try {
      const payload = await service.updateMissionProgress(
        req.userId,
        parsed.data.mission_id,
        parsed.data.action
      );
      return res.json(payload);
    } catch (error) {
      return res.status(error.statusCode || 500).json({ error: error.message });
    }
  };

  return {
    getBadges,
    getRecentBadges,
    getCurrentMissions,
    generateMissions,
    updateMissionProgress,
  };
};

export const gamificationController = createGamificationController();

export default gamificationController;
