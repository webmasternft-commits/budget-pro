import api from './api';

export const coachService = {
  generate() {
    return api.post('/coach/generate');
  },
  latest() {
    return api.get('/coach/latest');
  },
  history(limit = 5) {
    return api.get('/coach/history', { params: { limit } });
  },
  demo(payload) {
    return api.post('/demo/coach', payload);
  },
};

export default coachService;
