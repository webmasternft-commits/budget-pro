import api from './api';

export const demoService = {
  score(payload) {
    return api.post('/demo/score', payload);
  },
  coach(payload) {
    return api.post('/demo/coach', payload);
  },
  share(payload) {
    return api.post('/demo/share', payload);
  },
};

export default demoService;
