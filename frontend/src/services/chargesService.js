import api, { unwrapApiPayload } from './api';

export const chargesService = {
  async getOverview(params = {}) {
    const query = new URLSearchParams();
    if (params.from) query.set('from', params.from);
    if (params.to) query.set('to', params.to);
    const response = await api.get(`/charges/overview${query.toString() ? `?${query.toString()}` : ''}`);
    return unwrapApiPayload(response);
  },

  async regenerate(payload = {}) {
    const response = await api.post('/charges/regenerate', payload);
    return unwrapApiPayload(response);
  },

  async markPaid(id, payload = {}) {
    const response = await api.post(`/charges/${id}/mark-paid`, payload);
    return unwrapApiPayload(response);
  },
};
