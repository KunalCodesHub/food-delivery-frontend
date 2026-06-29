// src/services/reviewService.js
import api from './api';

export const reviewService = {
  async addReview(restaurantId, orderId, rating, comment) {
    const response = await api.post('/reviews', {
      restaurantId,
      orderId,
      rating,
      comment,
    });
    return response.data.data;
  },

  async getRestaurantReviews(restaurantId) {
    const response = await api.get(`/reviews/restaurant/${restaurantId}`);
    return response.data.data;
  },

  async getMyReviews() {
    const response = await api.get('/reviews/my-reviews');
    return response.data.data;
  },

  async deleteReview(reviewId) {
    const response = await api.delete(`/reviews/${reviewId}`);
    return response.data.data;
  },
};
