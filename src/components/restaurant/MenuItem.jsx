// src/components/restaurant/MenuItem.jsx
import PropTypes from 'prop-types';
import { useCart } from '../../context/CartContext';
import { Button } from '../ui/Button';
import { formatCurrency, truncateText } from '../../utils/helpers';

export function MenuItem({ item, restaurantId }) {
  const { cartItems, addToCart, updateQuantity, removeFromCart, loading } = useCart();

  const {
    id,
    name,
    description,
    price,
    imageUrl,
    isAvailable = true,
    isVegetarian = false,
  } = item;

  // Find if this menu item is already in the cart
  const cartItem = cartItems.find((ci) => ci.menuItem?.id === id);

  const handleAddClick = async (e) => {
    e.stopPropagation();
    if (!isAvailable) return;
    await addToCart(id, 1);
  };

  const handleDecreaseClick = async (e) => {
    e.stopPropagation();
    if (loading) return;
    if (cartItem) {
      if (cartItem.quantity <= 1) {
        await removeFromCart(cartItem.id);
      } else {
        await updateQuantity(cartItem.id, cartItem.quantity - 1);
      }
    }
  };

  const handleIncreaseClick = async (e) => {
    e.stopPropagation();
    if (loading) return;
    if (cartItem) {
      await updateQuantity(cartItem.id, cartItem.quantity + 1);
    }
  };

  return (
    <div
      className={`
        relative bg-burgundy-stage border border-butcher-black rounded-[12px] p-4 flex gap-4 overflow-hidden
        ${!isAvailable ? 'opacity-65' : ''}
      `}
    >
      {/* Unavailable Overlay */}
      {!isAvailable && (
        <div className="absolute inset-0 bg-butcher-black/60 z-10 flex items-center justify-center pointer-events-none">
          <span className="bg-butcher-black border border-impossible-red text-impossible-red text-[10px] font-bold uppercase tracking-[0.06em] px-2.5 py-1.5 rounded-[15px]">
            Sold Out
          </span>
        </div>
      )}

      {/* Item Image */}
      <div className="relative w-24 h-24 sm:w-28 sm:h-28 bg-butcher-black rounded-[12px] border border-butcher-black overflow-hidden flex-shrink-0">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-burgundy-stage/40 text-blush-highlight/20 text-3xl">
            🍲
          </div>
        )}

        {/* Vegetarian Dot */}
        {isVegetarian && (
          <div className="absolute top-2 left-2 bg-butcher-black/80 rounded-full p-1 border border-butcher-black">
            <span className="block w-2.5 h-2.5 bg-green-500 rounded-full" title="Vegetarian" />
          </div>
        )}
      </div>

      {/* Item Info */}
      <div className="flex flex-col flex-1 min-w-0">
        <div className="flex justify-between items-start gap-2">
          <h4 className="text-sm sm:text-base font-bold uppercase tracking-[0.02em] text-bone-white line-clamp-1">
            {name}
          </h4>
          <span className="text-sm font-bold text-impossible-red whitespace-nowrap">
            {formatCurrency(price)}
          </span>
        </div>

        <p className="mt-1 text-xs text-blush-highlight/60 tracking-[0.02em] line-clamp-2 sm:line-clamp-3">
          {truncateText(description, 100)}
        </p>

        {/* Action Button / Quantity Controls */}
        <div className="mt-auto pt-3 flex justify-end">
          {cartItem ? (
            <div className="flex items-center bg-butcher-black border border-butcher-black rounded-[15px] p-0.5">
              <button
                type="button"
                onClick={handleDecreaseClick}
                disabled={loading}
                className="w-8 h-8 rounded-[15px] flex items-center justify-center text-blush-highlight hover:text-impossible-red disabled:opacity-50 transition-colors cursor-pointer"
                title="Decrease quantity"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 12H6" />
                </svg>
              </button>
              <span className="px-3 text-xs font-bold text-bone-white tracking-[0.02em] min-w-[24px] text-center">
                {cartItem.quantity}
              </span>
              <button
                type="button"
                onClick={handleIncreaseClick}
                disabled={loading}
                className="w-8 h-8 rounded-[15px] flex items-center justify-center text-blush-highlight hover:text-impossible-red disabled:opacity-50 transition-colors cursor-pointer"
                title="Increase quantity"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              disabled={!isAvailable || loading}
              onClick={handleAddClick}
              className="py-1 px-3 text-[11px]"
            >
              Add
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

MenuItem.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string,
    price: PropTypes.number.isRequired,
    imageUrl: PropTypes.string,
    category: PropTypes.string,
    isAvailable: PropTypes.bool,
    isVegetarian: PropTypes.bool,
  }).isRequired,
  restaurantId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};
