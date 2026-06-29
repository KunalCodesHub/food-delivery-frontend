// src/components/restaurant/RestaurantCard.jsx
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { Card } from '../ui/Card';
import { formatCurrency } from '../../utils/helpers';

export function RestaurantCard({ restaurant }) {
  const navigate = useNavigate();

  const {
    id,
    name,
    description,
    cuisineType,
    imageUrl,
    rating = 0,
    deliveryTime = 30,
    deliveryFee = 0,
    isOpen = true,
    minimumOrder = 0,
  } = restaurant;

  const handleClick = () => {
    navigate(`/restaurants/${id}`);
  };

  return (
    <Card
      onClick={handleClick}
      hoverable
      className="relative overflow-hidden flex flex-col h-full select-none"
    >
      {/* Closed Overlay */}
      {!isOpen && (
        <div className="absolute inset-0 bg-butcher-black/75 z-10 flex items-center justify-center pointer-events-none">
          <span className="bg-impossible-red text-bone-white font-bold uppercase tracking-[0.06em] text-lg px-4 py-2 border border-butcher-black rounded-[15px]">
            Closed
          </span>
        </div>
      )}

      {/* Image container */}
      <div className="relative h-44 w-full bg-butcher-black overflow-hidden rounded-[12px] border border-butcher-black">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-burgundy-stage/40 text-blush-highlight/20 text-4xl">
            🍔
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-3 right-3 z-10">
          <span
            className={`text-[10px] font-bold uppercase tracking-[0.02em] px-2.5 py-1 rounded-[15px] border ${
              isOpen
                ? 'bg-green-500/20 text-green-300 border-green-500/30'
                : 'bg-red-500/20 text-red-300 border-red-500/30'
            }`}
          >
            {isOpen ? 'Open' : 'Closed'}
          </span>
        </div>

        {/* Cuisine Type */}
        <div className="absolute bottom-3 left-3 z-10">
          <span className="bg-butcher-black/85 text-blush-highlight text-[10px] font-bold uppercase tracking-[0.02em] px-2.5 py-1 rounded-[15px] border border-butcher-black">
            {cuisineType}
          </span>
        </div>
      </div>

      {/* Details */}
      <div className="mt-4 flex flex-col flex-1">
        <h3 className="text-bone-white text-lg font-bold uppercase tracking-[0.02em] line-clamp-1">
          {name}
        </h3>
        <p className="text-blush-highlight/60 text-xs tracking-[0.02em] line-clamp-2 mt-1 min-h-[32px]">
          {description}
        </p>

        {/* Ratings, Time, Fee */}
        <div className="mt-auto pt-4 border-t border-butcher-black flex items-center justify-between text-xs tracking-[0.02em] text-blush-highlight">
          {/* Rating */}
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4 text-impossible-red" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="font-bold text-bone-white">{Number(rating).toFixed(1)}</span>
          </div>

          {/* Delivery Time */}
          <div className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5 text-blush-highlight/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{deliveryTime} MINS</span>
          </div>

          {/* Delivery Fee */}
          <div className="flex items-center gap-1 font-medium text-bone-white">
            <span>FEE:</span>
            <span>{deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}</span>
          </div>
        </div>

        {/* Minimum Order */}
        {minimumOrder > 0 && (
          <div className="mt-2 text-[10px] text-blush-highlight/40 uppercase tracking-[0.02em] text-right">
            MIN. ORDER: {formatCurrency(minimumOrder)}
          </div>
        )}
      </div>
    </Card>
  );
}

RestaurantCard.propTypes = {
  restaurant: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string,
    cuisineType: PropTypes.string,
    address: PropTypes.string,
    imageUrl: PropTypes.string,
    rating: PropTypes.number,
    deliveryTime: PropTypes.number,
    deliveryFee: PropTypes.number,
    isOpen: PropTypes.bool,
    minimumOrder: PropTypes.number,
  }).isRequired,
};
