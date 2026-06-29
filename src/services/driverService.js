// src/services/driverService.js
import api from './api';

export const driverService = {
  async registerDriver(driverData) {
    const response = await api.post('/driver/register', driverData);
    return response.data.data;
  },

  async getProfile() {
    const response = await api.get('/driver/profile');
    return response.data.data;
  },

  async goOnline() {
    const response = await api.put('/driver/go-online');
    return response.data.data;
  },

  async goOffline() {
    const response = await api.put('/driver/go-offline');
    return response.data.data;
  },

  async updateLocation(latitude, longitude) {
    const response = await api.put('/driver/update-location', {
      latitude,
      longitude,
    });
    return response.data.data;
  },

  async acceptOrder(orderId) {
    const response = await api.put(`/driver/accept-order/${orderId}`);
    return response.data.data;
  },

  async markDelivered(orderId) {
    const response = await api.put(`/driver/mark-delivered/${orderId}`);
    return response.data.data;
  },

  async getActiveOrder() {
    const response = await api.get('/driver/active-order');
    return response.data.data;
  },

  async getOrderHistory() {
    const response = await api.get('/driver/order-history');
    return response.data.data;
  },
};
