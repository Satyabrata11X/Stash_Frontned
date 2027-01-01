import api from './api';

export const authService = {
  async register({ firstName, lastName, email, password }) {
    const { data } = await api.post('/api/v1/users/register', {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      password,
    });
    return data;
  },

  async login({ email, password }) {
    const { data } = await api.post('/api/v1/users/login', {
      email: email.trim().toLowerCase(),
      password,
    });
    // LoginResponse: { accessToken, tokenType, userId, email, firstName, lastName, role }
    return data;
  },
};
