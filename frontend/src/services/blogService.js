import api from './api';

export const blogService = {
  // Récupérer tous les articles
  async getAllPosts(params = {}) {
    const { category, limit = 20, offset = 0 } = params;
    const queryParams = new URLSearchParams();
    if (category) queryParams.append('category', category);
    queryParams.append('limit', limit);
    queryParams.append('offset', offset);
    
    const response = await api.get(`/blog?${queryParams.toString()}`);
    return response.data;
  },

  // Récupérer un article par son slug
  async getPostBySlug(slug) {
    const response = await api.get(`/blog/${slug}`);
    return response.data;
  },

  // Récupérer les articles par catégorie
  async getPostsByCategory(category, params = {}) {
    const { limit = 10, offset = 0 } = params;
    const queryParams = new URLSearchParams();
    queryParams.append('limit', limit);
    queryParams.append('offset', offset);
    
    const response = await api.get(`/blog/category/${category}?${queryParams.toString()}`);
    return response.data;
  },

  // Récupérer les catégories
  async getCategories() {
    const response = await api.get('/blog/categories');
    return response.data;
  },

  // Récupérer les articles en vedette
  async getFeaturedPosts() {
    const response = await api.get('/blog/featured');
    return response.data;
  }
};

export default blogService;
