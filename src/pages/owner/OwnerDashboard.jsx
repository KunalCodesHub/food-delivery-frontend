// src/pages/owner/OwnerDashboard.jsx
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import toast from 'react-hot-toast';

const initialFormData = {
  name: '',
  description: '',
  cuisineType: '',
  address: '',
  imageUrl: '',
  deliveryTime: '',
  deliveryFee: '',
  minimumOrder: '',
  isOpen: true,
};

export default function OwnerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'add',
    selectedRestaurant: null,
  });
  const [formData, setFormData] = useState(initialFormData);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const fetchRestaurants = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/restaurant-owner/my-restaurants');
      setRestaurants(response.data.data);
    } catch (err) {
      setError(err.message || 'Failed to load restaurants');
      toast.error('Failed to load restaurants');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const openAddModal = () => {
    setFormData(initialFormData);
    setFormErrors({});
    setSubmitError(null);
    setModalState({ isOpen: true, mode: 'add', selectedRestaurant: null });
  };

  const openEditModal = (restaurant) => {
    setFormData({
      name: restaurant.name || '',
      description: restaurant.description || '',
      cuisineType: restaurant.cuisineType || '',
      address: restaurant.address || '',
      imageUrl: restaurant.imageUrl || '',
      deliveryTime: restaurant.deliveryTime ?? '',
      deliveryFee: restaurant.deliveryFee ?? '',
      minimumOrder: restaurant.minimumOrder ?? '',
      isOpen: restaurant.isOpen ?? true,
    });
    setFormErrors({});
    setSubmitError(null);
    setModalState({ isOpen: true, mode: 'edit', selectedRestaurant: restaurant });
  };

  const closeModal = () => {
    setModalState({ isOpen: false, mode: 'add', selectedRestaurant: null });
    setFormErrors({});
    setSubmitError(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleToggleChange = () => {
    setFormData((prev) => ({ ...prev, isOpen: !prev.isOpen }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name || formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }
    if (!formData.description || formData.description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters';
    }
    if (!formData.cuisineType || !formData.cuisineType.trim()) {
      errors.cuisineType = 'Cuisine type is required';
    }
    if (!formData.address || !formData.address.trim()) {
      errors.address = 'Address is required';
    }
    const deliveryTime = Number(formData.deliveryTime);
    if (!formData.deliveryTime || isNaN(deliveryTime) || deliveryTime <= 0) {
      errors.deliveryTime = 'Delivery time must be greater than 0';
    }
    const deliveryFee = Number(formData.deliveryFee);
    if (formData.deliveryFee === '' || isNaN(deliveryFee) || deliveryFee < 0) {
      errors.deliveryFee = 'Delivery fee must be 0 or more';
    }
    const minimumOrder = Number(formData.minimumOrder);
    if (formData.minimumOrder === '' || isNaN(minimumOrder) || minimumOrder < 0) {
      errors.minimumOrder = 'Minimum order must be 0 or more';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload = {
        ...formData,
        deliveryTime: Number(formData.deliveryTime),
        deliveryFee: Number(formData.deliveryFee),
        minimumOrder: Number(formData.minimumOrder),
      };

      if (modalState.mode === 'add') {
        const response = await api.post('/restaurant-owner/restaurant', payload);
        setRestaurants((prev) => [...prev, response.data.data]);
        toast.success('Restaurant added successfully!');
      } else {
        const id = modalState.selectedRestaurant.id;
        const response = await api.put(`/restaurant-owner/restaurant/${id}`, payload);
        setRestaurants((prev) =>
          prev.map((r) => (r.id === id ? response.data.data : r))
        );
        toast.success('Restaurant updated successfully!');
      }
      closeModal();
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const calculateAverageRating = (restaurantsList) => {
    const ratings = restaurantsList
      .map((r) => r.rating)
      .filter((r) => r && r > 0);
    if (ratings.length === 0) return 'N/A';
    const avg = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
    return avg.toFixed(1);
  };

  const totalCount = restaurants.length;
  const openCount = restaurants.filter((r) => r.isOpen).length;
  const averageRating = calculateAverageRating(restaurants);

  return (
    <div className="min-h-screen bg-velvet-wine page-enter select-none">
      <main className="max-w-[1280px] mx-auto px-4 md:px-6 py-8">
        {/* Section 1 — Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-butcher-black pb-6 mb-8">
          <div>
            <h1 className="text-[32px] md:text-[48px] font-bold uppercase leading-[0.9] tracking-[0.02em] text-bone-white">
              My Restaurant Dashboard
            </h1>
            <p className="text-blush-highlight/60 text-sm uppercase tracking-[0.02em] mt-2">
              Welcome back, {user.email}
            </p>
          </div>
          <Button variant="primary" size="md" onClick={openAddModal}>
            Add New Restaurant
          </Button>
        </div>

        {/* Section 2 — Stats Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-burgundy-stage border border-butcher-black rounded-[12px] p-4 md:p-6">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🏪</span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.02em] text-blush-highlight/60">
                  Total Restaurants
                </p>
                <p className="text-2xl font-bold text-bone-white mt-1">{totalCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-burgundy-stage border border-butcher-black rounded-[12px] p-4 md:p-6">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🟢</span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.02em] text-blush-highlight/60">
                  Open Now
                </p>
                <p className="text-2xl font-bold text-bone-white mt-1">{openCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-burgundy-stage border border-butcher-black rounded-[12px] p-4 md:p-6">
            <div className="flex items-center gap-3">
              <span className="text-2xl">⭐</span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.02em] text-blush-highlight/60">
                  Average Rating
                </p>
                <p className="text-2xl font-bold text-bone-white mt-1">
                  {averageRating}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Loading State — Skeleton Grid */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className="bg-burgundy-stage border border-butcher-black rounded-[12px] overflow-hidden animate-pulse"
              >
                <div className="h-44 bg-butcher-black" />
                <div className="p-4 md:p-6 space-y-3">
                  <div className="h-5 bg-butcher-black rounded w-3/4" />
                  <div className="h-4 bg-butcher-black rounded w-full" />
                  <div className="h-4 bg-butcher-black rounded w-1/2" />
                  <div className="pt-4 border-t border-butcher-black">
                    <div className="h-4 bg-butcher-black rounded w-2/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-[12px] p-6 text-center">
            <p className="text-red-300 font-bold uppercase tracking-[0.02em] mb-2">
              {error}
            </p>
            <Button variant="danger" size="sm" onClick={fetchRestaurants}>
              Try Again
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && restaurants.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="text-6xl mb-4">🍽️</span>
            <h2 className="text-2xl font-bold uppercase tracking-[0.02em] text-bone-white mb-2">
              No Restaurants Yet
            </h2>
            <p className="text-blush-highlight/60 text-sm uppercase tracking-[0.02em] mb-6">
              Add your first restaurant to get started
            </p>
            <Button variant="primary" size="md" onClick={openAddModal}>
              Add Restaurant
            </Button>
          </div>
        )}

        {/* Section 3 — Restaurant Cards Grid */}
        {!loading && !error && restaurants.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants.map((restaurant) => (
              <div
                key={restaurant.id}
                className="bg-burgundy-stage border border-butcher-black rounded-[12px] overflow-hidden flex flex-col"
              >
                {/* Image + Badges */}
                <div className="relative h-44 w-full bg-butcher-black">
                  {restaurant.imageUrl ? (
                    <img
                      src={restaurant.imageUrl}
                      alt={restaurant.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-burgundy-stage to-butcher-black text-blush-highlight/20 text-4xl">
                      🍔
                    </div>
                  )}
                  <div className="absolute top-3 right-3 z-10 flex gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-[0.02em] px-2.5 py-1 rounded-[15px] border ${
                        restaurant.isOpen
                          ? 'bg-green-500/20 text-green-300 border-green-500/30'
                          : 'bg-red-500/20 text-red-300 border-red-500/30'
                      }`}
                    >
                      {restaurant.isOpen ? 'Open' : 'Closed'}
                    </span>
                  </div>
                  {restaurant.cuisineType && (
                    <div className="absolute bottom-3 left-3 z-10">
                      <span className="bg-butcher-black/85 text-blush-highlight text-[10px] font-bold uppercase tracking-[0.02em] px-2.5 py-1 rounded-[15px] border border-butcher-black">
                        {restaurant.cuisineType}
                      </span>
                    </div>
                  )}
                </div>

                {/* Body */}
                <div className="p-4 md:p-6 flex flex-col flex-1">
                  <h3 className="text-bone-white text-lg font-bold uppercase tracking-[0.02em] line-clamp-1">
                    {restaurant.name}
                  </h3>
                  <p className="text-blush-highlight/60 text-xs tracking-[0.02em] line-clamp-2 mt-1 min-h-[32px]">
                    {restaurant.description}
                  </p>

                  {restaurant.address && (
                    <p className="flex items-center gap-1.5 text-xs text-blush-highlight/60 tracking-[0.02em] mt-3">
                      <span>📍</span>
                      <span className="line-clamp-1">{restaurant.address}</span>
                    </p>
                  )}

                  {/* Rating + Delivery row */}
                  <div className="mt-auto pt-4 border-t border-butcher-black space-y-2">
                    <div className="flex items-center justify-between text-xs tracking-[0.02em] text-blush-highlight">
                      <div className="flex items-center gap-1">
                        <span>⭐</span>
                        <span className="font-bold text-bone-white">
                          {restaurant.rating && restaurant.rating > 0
                            ? Number(restaurant.rating).toFixed(1)
                            : 'No ratings'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <svg
                          className="w-3.5 h-3.5 text-blush-highlight/60"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <span>{restaurant.deliveryTime} MINS</span>
                      </div>
                      <div className="flex items-center gap-1 font-medium text-bone-white">
                        <span>FEE:</span>
                        <span>
                          {restaurant.deliveryFee === 0
                            ? 'FREE'
                            : formatCurrency(restaurant.deliveryFee)}
                        </span>
                      </div>
                    </div>

                    {restaurant.minimumOrder > 0 && (
                      <div className="text-[10px] text-blush-highlight/40 uppercase tracking-[0.02em] text-right">
                        MIN. ORDER: {formatCurrency(restaurant.minimumOrder)}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openEditModal(restaurant)}
                      className="flex-1"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => navigate(`/owner/menu/${restaurant.id}`)}
                      className="flex-1"
                    >
                      Manage Menu
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Section 5 — Add / Edit Restaurant Modal */}
        {modalState.isOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <div className="bg-velvet-wine border border-butcher-black rounded-[12px] w-full max-w-2xl max-h-[90vh] flex flex-col">
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-butcher-black">
                <h2 className="text-lg font-bold uppercase tracking-[0.02em] text-bone-white">
                  {modalState.mode === 'add' ? 'Add New Restaurant' : 'Edit Restaurant'}
                </h2>
                <button
                  type="button"
                  onClick={closeModal}
                  className="text-blush-highlight/60 hover:text-bone-white text-xl leading-none transition-colors cursor-pointer"
                >
                  &times;
                </button>
              </div>

              {/* Modal Body */}
              <form
                onSubmit={handleSubmit}
                className="overflow-y-auto p-6 space-y-5 custom-scrollbar"
              >
                <Input
                  label="Restaurant Name"
                  name="name"
                  placeholder="Enter restaurant name"
                  value={formData.name}
                  onChange={handleInputChange}
                  error={formErrors.name}
                  required
                />

                <div className="w-full">
                  <label className="block text-sm font-medium uppercase tracking-[0.02em] text-blush-highlight mb-2">
                    Description <span className="text-impossible-red ml-1">*</span>
                  </label>
                  <textarea
                    name="description"
                    placeholder="Describe your restaurant..."
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    className={`w-full bg-burgundy-stage border text-bone-white placeholder-blush-highlight/40 rounded-[12px] px-4 py-3 text-sm tracking-[0.02em] transition-all duration-200 focus:outline-none focus:border-impossible-red focus:ring-1 focus:ring-impossible-red disabled:opacity-50 disabled:cursor-not-allowed resize-none ${
                      formErrors.description
                        ? 'border-impossible-red'
                        : 'border-butcher-black'
                    }`}
                  />
                  {formErrors.description && (
                    <p className="mt-1.5 text-xs text-impossible-red tracking-[0.02em] uppercase">
                      {formErrors.description}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Input
                    label="Cuisine Type"
                    name="cuisineType"
                    placeholder="e.g. Italian, Chinese"
                    value={formData.cuisineType}
                    onChange={handleInputChange}
                    error={formErrors.cuisineType}
                    required
                  />
                  <Input
                    label="Address"
                    name="address"
                    placeholder="Restaurant address"
                    value={formData.address}
                    onChange={handleInputChange}
                    error={formErrors.address}
                    required
                  />
                </div>

                <Input
                  label="Image URL"
                  name="imageUrl"
                  placeholder="https://example.com/image.jpg"
                  value={formData.imageUrl}
                  onChange={handleInputChange}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <Input
                    label="Delivery Time (mins)"
                    name="deliveryTime"
                    type="number"
                    placeholder="30"
                    value={formData.deliveryTime}
                    onChange={handleInputChange}
                    error={formErrors.deliveryTime}
                    required
                  />
                  <Input
                    label="Delivery Fee ($)"
                    name="deliveryFee"
                    type="number"
                    placeholder="2.99"
                    value={formData.deliveryFee}
                    onChange={handleInputChange}
                    error={formErrors.deliveryFee}
                    required
                  />
                  <Input
                    label="Minimum Order ($)"
                    name="minimumOrder"
                    type="number"
                    placeholder="10"
                    value={formData.minimumOrder}
                    onChange={handleInputChange}
                    error={formErrors.minimumOrder}
                    required
                  />
                </div>

                {/* Toggle */}
                <div className="flex items-center gap-3 pt-2">
                  <span className="text-sm font-medium uppercase tracking-[0.02em] text-blush-highlight">
                    Currently Open
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleChange}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 cursor-pointer ${
                      formData.isOpen ? 'bg-green-500' : 'bg-butcher-black'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-bone-white transition-transform duration-200 ${
                        formData.isOpen ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Submit Error */}
                {submitError && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-[12px] p-3">
                    <p className="text-red-300 text-xs font-bold uppercase tracking-[0.02em]">
                      {submitError}
                    </p>
                  </div>
                )}

                {/* Modal Footer */}
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-butcher-black">
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={closeModal}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    loading={submitting}
                    disabled={submitting}
                  >
                    {modalState.mode === 'add' ? 'Save Restaurant' : 'Update Restaurant'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
