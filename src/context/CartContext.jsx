// src/context/CartContext.jsx
import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  const cartItems = cart?.items || [];
  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const cartTotal = cart?.totalAmount || 0;

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const data = await cartService.getCart();
      setCart(data);
    } catch (error) {
      console.error('Failed to fetch cart:', error.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Fetch cart when user logs in
  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      setCart(null);
    }
  }, [isAuthenticated, fetchCart]);

  const addToCart = useCallback(
    async (menuItemId, quantity = 1) => {
      if (!isAuthenticated) {
        toast.error('PLEASE LOGIN TO ADD ITEMS');
        return;
      }
      setLoading(true);
      try {
        const data = await cartService.addItem(menuItemId, quantity);
        setCart(data);
        toast.success('ADDED TO CART');
      } catch (error) {
        toast.error(error.message || 'FAILED TO ADD ITEM');
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated]
  );

  const updateQuantity = useCallback(
    async (cartItemId, quantity) => {
      if (!isAuthenticated) return;
      setLoading(true);
      try {
        const data = await cartService.updateQuantity(cartItemId, quantity);
        setCart(data);
      } catch (error) {
        toast.error(error.message || 'FAILED TO UPDATE CART');
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated]
  );

  const removeFromCart = useCallback(
    async (cartItemId) => {
      if (!isAuthenticated) return;
      setLoading(true);
      try {
        const data = await cartService.updateQuantity(cartItemId, 0);
        setCart(data);
        toast.success('ITEM REMOVED');
      } catch (error) {
        toast.error(error.message || 'FAILED TO REMOVE ITEM');
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated]
  );

  const clearCart = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const data = await cartService.clearCart();
      setCart(data);
      toast.success('CART CLEARED');
    } catch (error) {
      toast.error(error.message || 'FAILED TO CLEAR CART');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartItems,
        cartCount,
        cartTotal,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
