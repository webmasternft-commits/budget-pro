import api, { getApiBody, unwrapApiPayload } from './api';

const normalizeServiceResponse = (response) => {
  const body = getApiBody(response);
  const payload = unwrapApiPayload(response);
  return {
    success: typeof body?.success === 'boolean' ? body.success : true,
    data: payload,
    message: body?.message,
  };
};

export const stripeService = {
  async createCheckoutSession(plan, billingCycle = 'monthly') {
    const response = await api.post('/stripe/create-checkout-session', {
      plan,
      billingCycle
    });
    return normalizeServiceResponse(response);
  },

  async createPortalSession() {
    const response = await api.post('/stripe/create-portal-session');
    return normalizeServiceResponse(response);
  },

  async getSubscription() {
    const response = await api.get('/stripe/subscription');
    return normalizeServiceResponse(response);
  }
};
