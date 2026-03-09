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

export const blogService = {
  // Récupérer tous les articles
  async getAllPosts(params = {}) {
    const { category, q, limit = 20, offset = 0 } = params;
    const queryParams = new URLSearchParams();
    if (category) queryParams.append('category', category);
    if (q) queryParams.append('q', q);
    queryParams.append('limit', limit);
    queryParams.append('offset', offset);
    
    const response = await api.get(`/blog?${queryParams.toString()}`);
    return normalizeServiceResponse(response);
  },

  // Récupérer un article par son slug
  async getPostBySlug(slug) {
    const response = await api.get(`/blog/${slug}`);
    return normalizeServiceResponse(response);
  },

  // Récupérer les articles par catégorie
  async getPostsByCategory(category, params = {}) {
    const { limit = 10, offset = 0 } = params;
    const queryParams = new URLSearchParams();
    queryParams.append('limit', limit);
    queryParams.append('offset', offset);
    
    const response = await api.get(`/blog/category/${category}?${queryParams.toString()}`);
    return normalizeServiceResponse(response);
  },

  // Récupérer les catégories
  async getCategories() {
    const response = await api.get('/blog/categories');
    return normalizeServiceResponse(response);
  },

  // Récupérer les articles en vedette
  async getFeaturedPosts() {
    const response = await api.get('/blog/featured');
    return normalizeServiceResponse(response);
  }
};

export default blogService;
