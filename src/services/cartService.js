// src/services/cartService.js
import api from './api';

export const cartService = {
  async getCart() {
    const response = await api.get('/cart');
    return response.data.data;
  },

  async addItem(menuItemId, quantity) {
    const response = await api.post('/cart/add', { menuItemId, quantity });
    return response.data.data;
  },

  async updateQuantity(cartItemId, quantity) {
    const response = await api.put(`/cart/update/${cartItemId}?quantity=${quantity}`);
    return response.data.data;
  },

  async clearCart() {
    const response = await api.delete('/cart/clear');
    return response.data.data;
  },
};
