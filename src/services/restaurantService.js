// src/services/restaurantService.js
import api from './api';

export const restaurantService = {
  async getAllRestaurants() {
    const response = await api.get('/restaurants/public/all');
    return response.data.data;
  },

  async getRestaurantById(id) {
    const response = await api.get(`/restaurants/public/${id}`);
    return response.data.data;
  },

  async searchRestaurants(keyword) {
    const response = await api.get(`/restaurants/public/search?keyword=${encodeURIComponent(keyword)}`);
    return response.data.data;
  },

  async getMenuByRestaurant(restaurantId) {
    const response = await api.get(`/menu/public/restaurant/${restaurantId}`);
    return response.data.data;
  },

  async createRestaurant(restaurantData) {
    const response = await api.post('/restaurant-owner/restaurant', restaurantData);
    return response.data.data;
  },

  async updateRestaurant(id, restaurantData) {
    const response = await api.put(`/restaurant-owner/restaurant/${id}`, restaurantData);
    return response.data.data;
  },

  async getMyRestaurants() {
    const response = await api.get('/restaurant-owner/my-restaurants');
    return response.data.data;
  },
};
