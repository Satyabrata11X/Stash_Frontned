import api from './api';

export const tagService = {
  async getMyTags() {
    const { data } = await api.get('/api/v1/tags');
    return Array.isArray(data) ? data : [];
  },

  async getTagById(id) {
    const { data } = await api.get(`/api/v1/tags/${id}`);
    return data;
  },

  async createTag({ name, description }) {
    const { data } = await api.post('/api/v1/tags', {
      name: name.trim(),
      description: description?.trim() || null,
    });
    return data;
  },

  async updateTag(id, { name, description }) {
    const { data } = await api.put(`/api/v1/tags/${id}`, {
      name: name.trim(),
      description: description?.trim() || null,
    });
    return data;
  },

  async deleteTag(id) {
    await api.delete(`/api/v1/tags/${id}`);
  },
};
