import api from './api';

export const favoriteService = {
  async getMyFavorites() {
    const { data } = await api.get('/api/v1/favorites');
    return Array.isArray(data) ? data : [];
  },

  async addFavorite(snippetId) {
    const { data } = await api.post(`/api/v1/favorites/${snippetId}`);
    return data;
  },

  async removeFavorite(snippetId) {
    await api.delete(`/api/v1/favorites/${snippetId}`);
  },

  async getFavoriteStatus(snippetId) {
    const { data } = await api.get(`/api/v1/favorites/${snippetId}/status`);
    return data;
  },
};
