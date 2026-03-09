import api, { unwrapApiPayload } from './api';

export const clientService = {
  async getOverview(month) {
    const query = month ? `?month=${encodeURIComponent(month)}` : '';
    const response = await api.get(`/clients/overview${query}`);
    return unwrapApiPayload(response);
  },

  async createClient(payload) {
    const response = await api.post('/clients', payload);
    return unwrapApiPayload(response);
  },

  async updateClient(id, payload) {
    const response = await api.patch(`/clients/${id}`, payload);
    return unwrapApiPayload(response);
  },

  async createInvoice(clientId, payload) {
    const response = await api.post(`/clients/${clientId}/invoices`, payload);
    return unwrapApiPayload(response);
  },

  async updateInvoice(invoiceId, payload) {
    const response = await api.patch(`/clients/invoices/${invoiceId}`, payload);
    return unwrapApiPayload(response);
  },
};
