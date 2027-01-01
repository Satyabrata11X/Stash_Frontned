import api from './api';

export const userService = {
  async getMyProfile() {
    const { data } = await api.get('/api/v1/users/me');
    // UserProfileResponse: { id, firstName, lastName, email, role, active, createdAt }
    return data;
  },

  async updateMyProfile({ firstName, lastName }) {
    const { data } = await api.patch('/api/v1/users/me', {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    });
    return data;
  },

  async changePassword({ currentPassword, newPassword }) {
    const { data } = await api.patch('/api/v1/users/me/password', {
      currentPassword,
      newPassword,
    });
    return data;
  },

  async deactivateMyAccount() {
    const { data } = await api.delete('/api/v1/users/me');
    return data;
  },
};
