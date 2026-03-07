import api from './api';

export const shareService = {
  generate() {
    return api.post('/share/generate');
  },
  generateDemo(payload) {
    return api.post('/demo/share', payload);
  },
  resolve(token) {
    return api.get(`/share/resolve/${token}`);
  },
};

export default shareService;
