import api from './api';

export const coachService = {
  generate() {
    return api.post('/coach/generate');
  },
  chat(message) {
    return api.post('/coach/chat', { message });
  },
  suggestions() {
    return api.get('/coach/suggestions');
  },
  weeklyBrief() {
    return api.get('/coach/weekly-brief');
  },
  proactiveAlert() {
    return api.get('/coach/proactive-alert');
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
