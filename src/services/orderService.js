// src/services/orderService.js
import api from './api';

export const orderService = {
  async placeOrder(orderData) {
    const response = await api.post('/orders/place', orderData);
    return response.data.data;
  },

  async getMyOrders() {
    const response = await api.get('/orders/my-orders');
    return response.data.data;
  },

  async getOrderById(id) {
    const response = await api.get(`/orders/${id}`);
    return response.data.data;
  },

  async cancelOrder(id) {
    const response = await api.put(`/orders/${id}/cancel`);
    return response.data.data;
  },

  async updateOrderStatus(id, status) {
    const response = await api.put(`/orders/${id}/status?status=${status}`);
    return response.data.data;
  },
};
