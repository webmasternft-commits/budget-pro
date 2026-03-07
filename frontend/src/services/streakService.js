import api from './api';

export const streakService = {
  getCurrent() {
    return api.get('/streaks/current');
  },
  markDaily(timezone) {
    return api.post('/streaks/mark-daily', timezone ? { timezone } : {});
  },
  markWeekly(timezone) {
    return api.post('/streaks/mark-weekly', timezone ? { timezone } : {});
  },
};

export default streakService;
