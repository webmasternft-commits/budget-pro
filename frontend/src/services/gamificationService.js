import api from './api';

export const gamificationService = {
  getBadges() {
    return api.get('/badges');
  },
  getRecentBadges() {
    return api.get('/badges/recent');
  },
  getCurrentMissions() {
    return api.get('/missions/current');
  },
  generateMissions() {
    return api.post('/missions/generate');
  },
  progressMission(missionId, action = 'confirm') {
    return api.post('/missions/progress', { mission_id: missionId, action });
  },
};

export default gamificationService;
