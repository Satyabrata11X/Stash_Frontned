import api from './api';

export const snippetService = {
  async getMySnippets() {
    const { data } = await api.get('/api/v1/snippets');
    return Array.isArray(data) ? data : [];
  },

  async getSnippetById(id) {
    const { data } = await api.get(`/api/v1/snippets/${id}`);
    return data;
  },

  async createSnippet({ title, description, language, codeContent, notes, categoryId }) {
    const { data } = await api.post('/api/v1/snippets', {
      title: title.trim(),
      description: description?.trim() || null,
      language: language.trim(),
      codeContent,
      notes: notes?.trim() || null,
      categoryId: categoryId || null,
    });
    return data;
  },

  async updateSnippet(id, { title, description, language, codeContent, notes, categoryId }) {
    const { data } = await api.put(`/api/v1/snippets/${id}`, {
      title: title.trim(),
      description: description?.trim() || null,
      language: language.trim(),
      codeContent,
      notes: notes?.trim() || null,
      categoryId: categoryId || null,
    });
    return data;
  },

  async deleteSnippet(id) {
    await api.delete(`/api/v1/snippets/${id}`);
  },

  async getSnippetTags(id) {
    const { data } = await api.get(`/api/v1/snippets/${id}/tags`);
    return Array.isArray(data) ? data : [];
  },

  async updateSnippetTags(id, tagIds) {
    const { data } = await api.put(`/api/v1/snippets/${id}/tags`, {
      tagIds: Array.from(new Set(tagIds || [])),
    });
    return data;
  },

  async searchSnippets({
    keyword,
    language,
    categoryId,
    tagId,
    visibility,
    page = 0,
    size = 20,
    sortBy = 'updatedAt',
    direction = 'desc',
  } = {}) {
    const params = {
      page,
      size,
      sortBy,
      direction,
    };
    if (keyword && keyword.trim()) params.keyword = keyword.trim();
    if (language && language.trim()) params.language = language.trim();
    if (categoryId) params.categoryId = categoryId;
    if (tagId) params.tagId = tagId;
    if (visibility) params.visibility = visibility;

    const { data } = await api.get('/api/v1/snippets/search', { params });
    return data;
  },
};
