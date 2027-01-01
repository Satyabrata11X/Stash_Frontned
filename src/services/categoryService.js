import api from './api';

export const categoryService = {
  async getMyCategories() {
    const { data } = await api.get('/api/v1/categories');
    return Array.isArray(data) ? data : [];
  },

  async getCategoryById(id) {
    const { data } = await api.get(`/api/v1/categories/${id}`);
    return data;
  },

  async createCategory({ name, description }) {
    const { data } = await api.post('/api/v1/categories', {
      name: name.trim(),
      description: description?.trim() || null,
    });
    return data;
  },

  async updateCategory(id, { name, description }) {
    const { data } = await api.put(`/api/v1/categories/${id}`, {
      name: name.trim(),
      description: description?.trim() || null,
    });
    return data;
  },

  async deleteCategory(id) {
    await api.delete(`/api/v1/categories/${id}`);
  },
};
