// src/services/authService.js
import api from './api';

export const authService = {
  async login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    return response.data.data;
  },

  async signup(name, email, phone, password, role) {
    const response = await api.post('/auth/signup', {
      name,
      email,
      phone,
      password,
      role,
    });
    return response.data.data;
  },
};
