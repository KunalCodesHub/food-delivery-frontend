// src/components/cart/CartItem.jsx
import PropTypes from 'prop-types';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/helpers';

export function CartItem({ item }) {
  const { updateQuantity, removeFromCart, loading } = useCart();
  const { id: cartItemId, menuItem, quantity } = item;

  if (!menuItem) return null;

  const { name, imageUrl, price } = menuItem;
  const subtotal = price * quantity;

  const handleDecrease = async () => {
    if (loading) return;
    if (quantity <= 1) {
      await removeFromCart(cartItemId);
    } else {
      await updateQuantity(cartItemId, quantity - 1);
    }
  };

  const handleIncrease = async () => {
    if (loading) return;
    await updateQuantity(cartItemId, quantity + 1);
  };

  const handleRemove = async () => {
    if (loading) return;
    await removeFromCart(cartItemId);
  };

  return (
    <div className="flex items-center gap-4 bg-burgundy-stage border border-butcher-black rounded-[12px] p-4">
      {/* Item Image */}
      <div className="w-16 h-16 bg-butcher-black border border-butcher-black rounded-[12px] overflow-hidden flex-shrink-0">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-burgundy-stage/40 text-blush-highlight/20 text-2xl">
            🍲
          </div>
        )}
      </div>

      {/* Name and Price */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-bold uppercase tracking-[0.02em] text-bone-white truncate">
          {name}
        </h4>
        <p className="text-xs text-blush-highlight/60 tracking-[0.02em] mt-0.5">
          {formatCurrency(price)} EACH
        </p>
      </div>

      {/* Quantity controls */}
      <div className="flex items-center bg-butcher-black border border-butcher-black rounded-[15px] p-0.5">
        <button
          type="button"
          onClick={handleDecrease}
          disabled={loading}
          className="w-8 h-8 rounded-[15px] flex items-center justify-center text-blush-highlight hover:text-impossible-red disabled:opacity-50 transition-colors cursor-pointer"
          aria-label="Decrease quantity"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 12H6" />
          </svg>
        </button>
        <span className="px-2 text-xs font-bold text-bone-white tracking-[0.02em] min-w-[20px] text-center select-none">
          {quantity}
        </span>
        <button
          type="button"
          onClick={handleIncrease}
          disabled={loading}
          className="w-8 h-8 rounded-[15px] flex items-center justify-center text-blush-highlight hover:text-impossible-red disabled:opacity-50 transition-colors cursor-pointer"
          aria-label="Increase quantity"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Subtotal */}
      <div className="text-sm font-bold text-bone-white tracking-[0.02em] w-20 text-right">
        {formatCurrency(subtotal)}
      </div>

      {/* Remove (X) Button */}
      <button
        type="button"
        onClick={handleRemove}
        disabled={loading}
        className="text-blush-highlight/40 hover:text-impossible-red transition-colors p-1 cursor-pointer"
        aria-label="Remove item from cart"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

CartItem.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    menuItem: PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      name: PropTypes.string.isRequired,
      price: PropTypes.number.isRequired,
      imageUrl: PropTypes.string,
    }),
    quantity: PropTypes.number.isRequired,
    subtotal: PropTypes.number,
  }).isRequired,
};
