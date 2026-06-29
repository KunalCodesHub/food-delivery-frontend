// src/pages/Cart.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { restaurantService } from '../services/restaurantService';
import { CartItem } from '../components/cart/CartItem';
import { CartSummary } from '../components/cart/CartSummary';
import { Button } from '../ui/Button';
import { ROUTES } from '../utils/constants';

export default function Cart() {
  const { cart, cartItems, cartCount, fetchCart, loading } = useCart();
  const [restaurantName, setRestaurantName] = useState('');
  const [restaurantLoading, setRestaurantLoading] = useState(false);

  // Fetch cart on mount
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Fetch restaurant details when cart's restaurantId changes
  useEffect(() => {
    if (cart?.restaurantId) {
      setRestaurantLoading(true);
      restaurantService
        .getRestaurantById(cart.restaurantId)
        .then((data) => {
          setRestaurantName(data?.name || '');
        })
        .catch((err) => {
          console.error('Failed to fetch restaurant details for cart:', err.message);
        })
        .finally(() => {
          setRestaurantLoading(false);
        });
    } else {
      setRestaurantName('');
    }
  }, [cart?.restaurantId]);

  if (loading && cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-velvet-wine flex justify-center items-center">
        <div className="text-center space-y-4">
          <svg className="animate-spin h-10 w-10 text-impossible-red mx-auto" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-blush-highlight uppercase tracking-[0.02em] text-xs font-bold">
            LOADING BASKET...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-velvet-wine page-enter select-none">
      <main className="max-w-[1280px] mx-auto px-4 md:px-6 py-12">
        {/* Header */}
        <div className="border-b border-butcher-black pb-6 mb-8">
          <p className="text-impossible-red text-xs font-bold uppercase tracking-[0.02em]">
            ◂ CHECKOUT PROGRESS ▸
          </p>
          <h1 className="text-[32px] md:text-[48px] font-bold uppercase tracking-[0.02em] text-bone-white mt-2">
            Your Basket
          </h1>
        </div>

        {/* Content */}
        {cartItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-burgundy-stage border border-butcher-black rounded-[12px] p-6 max-w-xl mx-auto">
            <span className="text-6xl mb-6">🛒</span>
            <h2 className="text-blush-highlight text-lg uppercase tracking-[0.02em] font-bold mb-2">
              Your basket is empty
            </h2>
            <p className="text-blush-highlight/60 text-sm tracking-[0.02em] mb-8 max-w-sm leading-relaxed">
              Looks like you haven't added anything to your basket yet. Choose from our partner restaurants and start ordering!
            </p>
            <Link to={ROUTES.RESTAURANTS}>
              <Button variant="primary" size="md">
                Browse Restaurants
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-6">
              {/* Restaurant Header */}
              {restaurantName && (
                <div className="bg-burgundy-stage border border-butcher-black rounded-[12px] p-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-blush-highlight/60 uppercase font-bold tracking-[0.02em]">
                      Ordering From
                    </span>
                    <h2 className="text-base font-bold text-bone-white uppercase tracking-[0.02em] mt-0.5">
                      {restaurantName}
                    </h2>
                  </div>
                  <Link
                    to={`/restaurants/${cart.restaurantId}`}
                    className="text-xs text-impossible-red font-bold uppercase tracking-[0.02em] hover:underline"
                  >
                    View Menu
                  </Link>
                </div>
              )}

              {/* Items */}
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <CartItem key={item.id} item={item} />
                ))}
              </div>
            </div>

            {/* Cart Summary */}
            <div className="lg:col-span-1">
              <CartSummary cart={cart} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
