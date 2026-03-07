import api from './api';

export const scoreService = {
  getCurrent() {
    return api.get('/score/current');
  },
  recompute() {
    return api.post('/score/recompute');
  },
  getHistory(months = 6) {
    return api.get('/score/history', { params: { months } });
  },
};

export default scoreService;
