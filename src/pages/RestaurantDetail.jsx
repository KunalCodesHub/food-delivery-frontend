// src/pages/RestaurantDetail.jsx
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useFetch } from '../hooks/useFetch';
import { restaurantService } from '../services/restaurantService';
import { reviewService } from '../services/reviewService';
import { orderService } from '../services/orderService';
import { MenuList } from '../components/restaurant/MenuList';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { formatCurrency, formatDate, getRatingStars } from '../utils/helpers';
import { ROLES, ROUTES } from '../utils/constants';
import toast from 'react-hot-toast';

export default function RestaurantDetail() {
  const { id } = useParams();
  const { user, hasRole, isAuthenticated } = useAuth();
  const { cart, cartTotal, cartCount } = useCart();

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [writeModalOpen, setWriteModalOpen] = useState(false);
  const [userOrders, setUserOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Review form state
  const [reviewForm, setReviewForm] = useState({
    orderId: '',
    rating: 5,
    comment: '',
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  // Fetch restaurant details
  const {
    data: restaurant,
    loading: restaurantLoading,
    error: restaurantError,
  } = useFetch(() => restaurantService.getRestaurantById(id), [id]);

  // Fetch menu
  const {
    data: menuItems = [],
    loading: menuLoading,
    error: menuError,
  } = useFetch(() => restaurantService.getMenuByRestaurant(id), [id]);

  // Fetch reviews function
  const fetchReviews = useCallback(async () => {
    setReviewsLoading(true);
    try {
      const data = await reviewService.getRestaurantReviews(id);
      setReviews(data || []);
    } catch (err) {
      console.error('Failed to fetch reviews:', err.message);
    } finally {
      setReviewsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // Load user's delivered orders for review capability
  const loadEligibleOrders = async () => {
    if (!isAuthenticated || !hasRole(ROLES.CUSTOMER)) return;
    setOrdersLoading(true);
    try {
      const allOrders = await orderService.getMyOrders();
      // Filter orders from this restaurant that are DELIVERED
      const eligible = allOrders.filter(
        (o) => String(o.restaurantId) === String(id) && o.status === 'DELIVERED'
      );
      setUserOrders(eligible);
      if (eligible.length > 0) {
        setReviewForm((prev) => ({ ...prev, orderId: eligible[0].id }));
      }
    } catch (err) {
      console.error('Failed to load eligible orders for reviews:', err.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleOpenReviewModal = async () => {
    await loadEligibleOrders();
    setWriteModalOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.orderId) {
      toast.error('PLEASE SELECT A COMPLETED ORDER TO REVIEW');
      return;
    }
    if (!reviewForm.comment.trim()) {
      toast.error('COMMENT IS REQUIRED');
      return;
    }

    setSubmittingReview(true);
    try {
      await reviewService.addReview(
        id,
        reviewForm.orderId,
        reviewForm.rating,
        reviewForm.comment
      );
      toast.success('REVIEW SUBMITTED');
      setReviewForm({ orderId: '', rating: 5, comment: '' });
      setWriteModalOpen(false);
      fetchReviews();
    } catch (err) {
      toast.error(err.message || 'FAILED TO SUBMIT REVIEW');
    } finally {
      setSubmittingReview(false);
    }
  };

  const averageRating = useMemo(() => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
    return sum / reviews.length;
  }, [reviews]);

  if (restaurantLoading || menuLoading || reviewsLoading) {
    return (
      <div className="min-h-screen bg-velvet-wine flex justify-center items-center">
        <div className="text-center space-y-4">
          <svg className="animate-spin h-10 w-10 text-impossible-red mx-auto" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-blush-highlight uppercase tracking-[0.02em] text-xs font-bold">
            LOADING RESTAURANT...
          </p>
        </div>
      </div>
    );
  }

  if (restaurantError || !restaurant) {
    return (
      <div className="min-h-screen bg-velvet-wine flex flex-col justify-center items-center text-center px-4">
        <span className="text-5xl mb-4">🏚️</span>
        <h2 className="text-blush-highlight text-lg uppercase tracking-[0.02em] font-bold">
          Restaurant not found
        </h2>
        <p className="text-blush-highlight/60 text-sm tracking-[0.02em] mt-2 mb-6">
          {restaurantError || 'The restaurant you are looking for does not exist.'}
        </p>
        <Link to={ROUTES.RESTAURANTS}>
          <Button variant="outline" size="md">
            Back to Restaurants
          </Button>
        </Link>
      </div>
    );
  }

  const isOpen = restaurant.isOpen;

  return (
    <div className="min-h-screen bg-velvet-wine page-enter select-none pb-16">
      
      {/* Restaurant Header Banner */}
      <div className="relative h-64 md:h-80 w-full bg-gradient-to-r from-burgundy-stage to-velvet-wine border-b border-butcher-black overflow-hidden">
        {restaurant.imageUrl && (
          <img
            src={restaurant.imageUrl}
            alt={restaurant.name}
            className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-30"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-velvet-wine via-velvet-wine/50 to-transparent" />
        
        {/* Banner Details */}
        <div className="absolute bottom-0 left-0 right-0 max-w-[1280px] mx-auto px-4 md:px-6 pb-6 flex flex-col justify-end h-full">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <span className="bg-impossible-red text-bone-white text-[10px] font-bold uppercase tracking-[0.02em] px-2.5 py-1 rounded-[15px]">
              {restaurant.cuisineType}
            </span>
            <span
              className={`text-[10px] font-bold uppercase tracking-[0.02em] px-2.5 py-1 rounded-[15px] border ${
                isOpen
                  ? 'bg-green-500/20 text-green-300 border-green-500/30'
                  : 'bg-red-500/20 text-red-300 border-red-500/30'
              }`}
            >
              {isOpen ? 'Open Now' : 'Closed'}
            </span>
          </div>

          <h1 className="text-[32px] md:text-[56px] font-bold uppercase leading-none tracking-[0.02em] text-bone-white">
            {restaurant.name}
          </h1>

          <p className="mt-2 text-blush-highlight/70 text-sm tracking-[0.02em] max-w-xl">
            {restaurant.description}
          </p>

          <p className="mt-1 text-blush-highlight/40 text-xs tracking-[0.02em]">
            📍 {restaurant.address}
          </p>
        </div>
      </div>

      {/* Info strip */}
      <div className="bg-butcher-black/60 border-b border-butcher-black">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-4 flex flex-wrap gap-6 md:gap-12 text-sm tracking-[0.02em]">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-impossible-red" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="font-bold text-bone-white">{restaurant.rating?.toFixed(1) || '0.0'} Rating</span>
            <span className="text-blush-highlight/40">({reviews.length} reviews)</span>
          </div>

          <div className="flex items-center gap-2 text-blush-highlight/85">
            <span className="font-bold text-bone-white">SPEED:</span>
            <span>{restaurant.deliveryTime} MINS</span>
          </div>

          <div className="flex items-center gap-2 text-blush-highlight/85">
            <span className="font-bold text-bone-white">DELIVERY:</span>
            <span>{restaurant.deliveryFee === 0 ? 'FREE' : formatCurrency(restaurant.deliveryFee)}</span>
          </div>

          {restaurant.minimumOrder > 0 && (
            <div className="flex items-center gap-2 text-blush-highlight/85">
              <span className="font-bold text-bone-white">MIN. ORDER:</span>
              <span>{formatCurrency(restaurant.minimumOrder)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Menu List Column */}
          <div className="lg:col-span-2 space-y-12">
            <div>
              <MenuList menuItems={menuItems} restaurantId={id} />
            </div>

            {/* Reviews Section */}
            <div className="border-t border-butcher-black pt-12 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-butcher-black pb-4">
                <div>
                  <h3 className="text-xl font-bold uppercase tracking-[0.02em] text-bone-white">
                    Ratings & Reviews
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-2xl font-bold text-impossible-red">
                      {averageRating > 0 ? averageRating.toFixed(1) : 'No Ratings'}
                    </span>
                    {averageRating > 0 && (
                      <span className="text-xs text-blush-highlight/60 uppercase tracking-[0.02em]">
                        Based on {reviews.length} order reviews
                      </span>
                    )}
                  </div>
                </div>

                {/* Write Review Button */}
                {isAuthenticated && hasRole(ROLES.CUSTOMER) && (
                  <Button variant="outline" size="sm" onClick={handleOpenReviewModal}>
                    Write a Review
                  </Button>
                )}
              </div>

              {/* Review Cards list */}
              {reviews.length === 0 ? (
                <div className="py-8 text-center text-blush-highlight/40 text-sm uppercase tracking-[0.02em]">
                  No reviews yet for this restaurant.
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <Card key={review.id} className="bg-burgundy-stage border border-butcher-black p-4 flex flex-col gap-2">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <span className="font-bold text-sm text-bone-white uppercase tracking-[0.02em]">
                            {review.customerName || 'Anonymous Customer'}
                          </span>
                          <div className="flex gap-0.5 mt-0.5">
                            {getRatingStars(review.rating).map((star, idx) => (
                              <span key={idx} className="text-xs text-impossible-red">
                                {star === 'full' ? '★' : '☆'}
                              </span>
                            ))}
                          </div>
                        </div>
                        <span className="text-[10px] text-blush-highlight/40">
                          {formatDate(review.createdAt || review.date)}
                        </span>
                      </div>
                      <p className="text-sm text-blush-highlight/80 tracking-[0.02em] leading-relaxed">
                        {review.comment}
                      </p>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Cart Sidebar Column */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="sticky top-28 space-y-4">
              <Card className="bg-burgundy-stage border border-butcher-black p-6 flex flex-col gap-4 select-none">
                <div className="flex items-center justify-between border-b border-butcher-black pb-3">
                  <h3 className="text-sm font-bold uppercase tracking-[0.02em] text-bone-white">
                    Your Basket
                  </h3>
                  <span className="text-xs font-bold bg-butcher-black border border-butcher-black px-2.5 py-1 rounded-[15px] text-blush-highlight">
                    {cartCount} ITEMS
                  </span>
                </div>

                {cartCount === 0 ? (
                  <div className="py-12 text-center text-blush-highlight/40 text-xs uppercase tracking-[0.02em]">
                    Cart is empty. Add items from the menu to start.
                  </div>
                ) : (
                  <>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                      {cart?.items?.map((item) => (
                        <div key={item.id} className="flex justify-between text-xs tracking-[0.02em]">
                          <span className="text-blush-highlight truncate max-w-[160px]">
                            {item.menuItem?.name} <span className="font-bold text-bone-white">x{item.quantity}</span>
                          </span>
                          <span className="font-bold text-bone-white">
                            {formatCurrency(item.menuItem?.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-butcher-black pt-3 flex justify-between items-center text-sm font-bold">
                      <span className="text-blush-highlight uppercase">Subtotal</span>
                      <span className="text-bone-white text-base">{formatCurrency(cartTotal)}</span>
                    </div>

                    <Link to={ROUTES.CART} className="w-full">
                      <Button variant="primary" size="md" fullWidth>
                        Go to Checkout
                      </Button>
                    </Link>
                  </>
                )}
              </Card>
            </div>
          </div>

        </div>
      </div>

      {/* Review Modal */}
      {writeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-butcher-black/80 px-4">
          <Card className="bg-burgundy-stage border border-butcher-black w-full max-w-md p-6 relative">
            
            {/* Close Button */}
            <button
              onClick={() => setWriteModalOpen(false)}
              className="absolute right-4 top-4 text-blush-highlight hover:text-impossible-red cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="text-lg font-bold uppercase tracking-[0.02em] text-bone-white border-b border-butcher-black pb-3 mb-4">
              Write a Review
            </h3>

            {ordersLoading ? (
              <div className="text-center py-6 text-xs text-blush-highlight uppercase">
                Loading orders...
              </div>
            ) : userOrders.length === 0 ? (
              <div className="text-center py-6 space-y-4">
                <p className="text-xs text-blush-highlight uppercase tracking-[0.02em]">
                  You can only review restaurants where you have completed delivery orders.
                </p>
                <Button variant="outline" size="sm" onClick={() => setWriteModalOpen(false)}>
                  Close
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                
                {/* Order Selector */}
                <div>
                  <label htmlFor="review-order-select" className="block text-xs font-bold uppercase text-blush-highlight mb-1.5">
                    Select Delivered Order
                  </label>
                  <select
                    id="review-order-select"
                    value={reviewForm.orderId}
                    onChange={(e) => setReviewForm((p) => ({ ...p, orderId: e.target.value }))}
                    className="w-full bg-velvet-wine border border-butcher-black text-bone-white rounded-[12px] px-3 py-2.5 text-xs focus:outline-none focus:border-impossible-red cursor-pointer"
                    required
                  >
                    {userOrders.map((order) => (
                      <option key={order.id} value={order.id}>
                        Order #{order.id.slice(-6).toUpperCase()} ({formatDate(order.createdAt)})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Rating Choice */}
                <div>
                  <span className="block text-xs font-bold uppercase text-blush-highlight mb-1.5">
                    Rating
                  </span>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((stars) => (
                      <button
                        key={stars}
                        type="button"
                        onClick={() => setReviewForm((p) => ({ ...p, rating: stars }))}
                        className={`w-9 h-9 rounded-[15px] flex items-center justify-center text-sm font-bold transition-colors cursor-pointer ${
                          reviewForm.rating >= stars
                            ? 'bg-impossible-red text-bone-white'
                            : 'bg-velvet-wine border border-butcher-black text-blush-highlight'
                        }`}
                      >
                        {stars}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Review Comment */}
                <div>
                  <label htmlFor="review-comment" className="block text-xs font-bold uppercase text-blush-highlight mb-1.5">
                    Review Description
                  </label>
                  <textarea
                    id="review-comment"
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm((p) => ({ ...p, comment: e.target.value }))}
                    placeholder="Describe your dining experience..."
                    className="w-full h-24 bg-velvet-wine border border-butcher-black text-bone-white rounded-[12px] p-3 text-xs focus:outline-none focus:border-impossible-red resize-none"
                    maxLength={300}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  fullWidth
                  loading={submittingReview}
                >
                  Submit Review
                </Button>

              </form>
            )}

          </Card>
        </div>
      )}

    </div>
  );
}
