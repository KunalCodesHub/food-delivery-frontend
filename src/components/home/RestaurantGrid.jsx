// src/components/home/RestaurantGrid.jsx
import { RestaurantCard } from '../restaurant/RestaurantCard';
import { Button } from '../ui/Button';
import PropTypes from 'prop-types';

function SkeletonCard() {
  return (
    <div className="bg-burgundy-stage border border-butcher-black rounded-[12px] overflow-hidden">
      <div className="skeleton-pulse h-44 w-full" />
      <div className="p-4 space-y-3">
        <div className="skeleton-pulse h-5 w-3/4 rounded" />
        <div className="skeleton-pulse h-4 w-1/2 rounded" />
        <div className="flex gap-3">
          <div className="skeleton-pulse h-4 w-16 rounded" />
          <div className="skeleton-pulse h-4 w-16 rounded" />
          <div className="skeleton-pulse h-4 w-16 rounded" />
        </div>
      </div>
    </div>
  );
}

export function RestaurantGrid({ restaurants = [], loading = false, error = null, onRetry }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <svg className="w-16 h-16 text-impossible-red/40 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
        <p className="text-blush-highlight text-base uppercase tracking-[0.02em] font-medium mb-2">
          Something went wrong
        </p>
        <p className="text-blush-highlight/60 text-sm tracking-[0.02em] mb-6">
          {error}
        </p>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try Again
          </Button>
        )}
      </div>
    );
  }

  if (!restaurants.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <span className="text-6xl mb-4">🍽️</span>
        <p className="text-blush-highlight text-lg uppercase tracking-[0.02em] font-medium mb-2">
          No restaurants found
        </p>
        <p className="text-blush-highlight/60 text-sm tracking-[0.02em]">
          Try adjusting your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
      {restaurants.map((restaurant) => (
        <RestaurantCard key={restaurant.id} restaurant={restaurant} />
      ))}
    </div>
  );
}

RestaurantGrid.propTypes = {
  restaurants: PropTypes.array,
  loading: PropTypes.bool,
  error: PropTypes.string,
  onRetry: PropTypes.func,
};
