import api from './api';

export const shareService = {
  async shareSnippet(snippetId, { recipientEmail, permission }) {
    const { data } = await api.post(`/api/v1/shares/snippets/${snippetId}`, {
      recipientEmail: recipientEmail.trim().toLowerCase(),
      permission,
    });
    return data;
  },

  async getSentShares() {
    const { data } = await api.get('/api/v1/shares/sent');
    return Array.isArray(data) ? data : [];
  },

  async getReceivedShares() {
    const { data } = await api.get('/api/v1/shares/received');
    return Array.isArray(data) ? data : [];
  },

  async updateSharePermission(shareId, permission) {
    const { data } = await api.put(`/api/v1/shares/${shareId}/permission`, {
      permission,
    });
    return data;
  },

  async revokeShare(shareId) {
    await api.delete(`/api/v1/shares/${shareId}`);
  },

  async getSharedSnippet(snippetId) {
    const { data } = await api.get(`/api/v1/shares/snippets/${snippetId}`);
    return data;
  },
};
