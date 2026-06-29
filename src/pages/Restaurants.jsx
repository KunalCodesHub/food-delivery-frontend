// src/pages/Restaurants.jsx
import { useState, useMemo, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { restaurantService } from '../services/restaurantService';
import { RestaurantGrid } from '../components/home/RestaurantGrid';
import { PillToggle } from '../components/ui/PillToggle';
import { FOOD_CATEGORIES } from '../utils/constants';
import { Button } from '../ui/Button';

const SORT_OPTIONS = [
  { label: 'Relevance', value: 'Relevance' },
  { label: 'Top Rated', value: 'Top Rated' },
  { label: 'Fastest', value: 'Fastest Delivery' },
];

export default function Restaurants() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const queryCategory = searchParams.get('category') || '';

  // Local filter states
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [isOpenOnly, setIsOpenOnly] = useState(false);
  const [sortBy, setSortBy] = useState('Relevance');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Sync category parameter on load
  useEffect(() => {
    if (queryCategory && queryCategory !== 'All') {
      setSelectedCategories([queryCategory]);
    } else {
      setSelectedCategories([]);
    }
  }, [queryCategory]);

  // Fetch function based on query params
  const fetchFn = useCallback(() => {
    if (searchQuery) {
      return restaurantService.searchRestaurants(searchQuery);
    }
    return restaurantService.getAllRestaurants();
  }, [searchQuery]);

  const {
    data: restaurants = [],
    loading,
    error,
    refetch,
  } = useFetch(fetchFn, [fetchFn]);

  // Filter & sort logic
  const filteredAndSortedRestaurants = useMemo(() => {
    if (!restaurants) return [];

    let result = [...restaurants];

    // Filter by categories
    if (selectedCategories.length > 0) {
      result = result.filter((r) =>
        selectedCategories.some(
          (cat) => cat.toLowerCase() === r.cuisineType?.toLowerCase()
        )
      );
    }

    // Filter by min rating
    if (minRating > 0) {
      result = result.filter((r) => r.rating >= minRating);
    }

    // Filter by open state
    if (isOpenOnly) {
      result = result.filter((r) => r.isOpen);
    }

    // Sorting
    if (sortBy === 'Top Rated') {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'Fastest Delivery') {
      result.sort((a, b) => (a.deliveryTime || 999) - (b.deliveryTime || 999));
    }

    return result;
  }, [restaurants, selectedCategories, minRating, isOpenOnly, sortBy]);

  const handleCategoryToggle = (category) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleResetFilters = () => {
    setSelectedCategories([]);
    setMinRating(0);
    setIsOpenOnly(false);
    setSortBy('Relevance');
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-velvet-wine page-enter select-none">
      <main className="max-w-[1280px] mx-auto px-4 md:px-6 py-8">
        
        {/* Page title / Search summary */}
        <div className="border-b border-butcher-black pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-impossible-red text-xs font-bold uppercase tracking-[0.02em]">
              ◂ FLAVORS & SPICES ▸
            </p>
            <h1 className="text-[32px] md:text-[48px] font-bold uppercase leading-[0.9] tracking-[0.02em] text-bone-white mt-2">
              {searchQuery ? `SEARCH: "${searchQuery}"` : 'Browse Restaurants'}
            </h1>
            <p className="text-blush-highlight/60 text-sm uppercase tracking-[0.02em] mt-2">
              Showing {filteredAndSortedRestaurants.length} matching dining hubs
            </p>
          </div>
          
          {/* Sorting Toggle */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs uppercase font-bold text-blush-highlight/60 tracking-[0.02em] mr-2">
              Sort By:
            </span>
            <PillToggle
              options={SORT_OPTIONS}
              selected={sortBy}
              onChange={setSortBy}
            />
          </div>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block space-y-6">
            <div className="flex items-center justify-between border-b border-butcher-black pb-3">
              <h3 className="text-sm font-bold uppercase tracking-[0.02em] text-bone-white">
                Filters
              </h3>
              <button
                onClick={handleResetFilters}
                className="text-xs text-impossible-red font-bold uppercase tracking-[0.02em] hover:underline cursor-pointer"
              >
                Reset All
              </button>
            </div>

            {/* Category Checks */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-[0.02em] text-blush-highlight">
                Cuisine Category
              </h4>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-2 custom-scrollbar">
                {FOOD_CATEGORIES.filter((cat) => cat !== 'All').map((cat) => (
                  <label
                    key={cat}
                    className="flex items-center gap-3 text-sm text-blush-highlight/80 hover:text-bone-white cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat)}
                      onChange={() => handleCategoryToggle(cat)}
                      className="rounded border-butcher-black bg-burgundy-stage text-impossible-red focus:ring-impossible-red w-4 h-4 cursor-pointer"
                    />
                    <span className="uppercase tracking-[0.02em]">{cat}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Min Rating Slider/Buttons */}
            <div className="space-y-3 pt-4 border-t border-butcher-black">
              <h4 className="text-xs font-bold uppercase tracking-[0.02em] text-blush-highlight">
                Minimum Rating
              </h4>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((rating) => {
                  const isActive = minRating === rating;
                  return (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setMinRating(isActive ? 0 : rating)}
                      className={`
                        w-8 h-8 rounded-[15px] flex items-center justify-center text-xs font-bold transition-all cursor-pointer
                        ${
                          isActive
                            ? 'bg-impossible-red text-bone-white'
                            : 'bg-burgundy-stage border border-butcher-black text-blush-highlight hover:text-bone-white'
                        }
                      `}
                    >
                      {rating}★
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Open Only Toggle */}
            <div className="space-y-3 pt-4 border-t border-butcher-black">
              <label className="flex items-center gap-3 text-sm text-blush-highlight/80 hover:text-bone-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={isOpenOnly}
                  onChange={(e) => setIsOpenOnly(e.target.checked)}
                  className="rounded border-butcher-black bg-burgundy-stage text-impossible-red focus:ring-impossible-red w-4 h-4 cursor-pointer"
                />
                <span className="uppercase tracking-[0.02em] font-bold">Open Hubs Only</span>
              </label>
            </div>
          </aside>

          {/* Mobile Filter Trigger */}
          <div className="lg:hidden flex justify-between items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="w-full border border-butcher-black"
            >
              {showMobileFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>
            {(selectedCategories.length > 0 || minRating > 0 || isOpenOnly) && (
              <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                Reset
              </Button>
            )}
          </div>

          {/* Mobile Filter Overlay drawer */}
          {showMobileFilters && (
            <div className="lg:hidden bg-burgundy-stage border border-butcher-black rounded-[12px] p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-butcher-black pb-2">
                <span className="text-sm font-bold uppercase text-bone-white">Filter Controls</span>
                <button onClick={handleResetFilters} className="text-xs text-impossible-red uppercase font-bold cursor-pointer">
                  Reset
                </button>
              </div>

              {/* Categories */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-blush-highlight block uppercase">Cuisine Category</span>
                <div className="grid grid-cols-2 gap-2">
                  {FOOD_CATEGORIES.filter((cat) => cat !== 'All').map((cat) => (
                    <label key={cat} className="flex items-center gap-2 text-xs text-blush-highlight cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat)}
                        onChange={() => handleCategoryToggle(cat)}
                        className="rounded border-butcher-black bg-velvet-wine text-impossible-red w-3.5 h-3.5"
                      />
                      <span className="uppercase">{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Ratings */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-blush-highlight block uppercase">Min Rating</span>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((rating) => {
                    const isActive = minRating === rating;
                    return (
                      <button
                        key={rating}
                        onClick={() => setMinRating(isActive ? 0 : rating)}
                        className={`px-3 py-1.5 rounded-[15px] text-xs font-bold ${
                          isActive ? 'bg-impossible-red text-bone-white' : 'bg-velvet-wine text-blush-highlight'
                        }`}
                      >
                        {rating}★
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Open Only */}
              <label className="flex items-center gap-2 text-xs text-blush-highlight cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={isOpenOnly}
                  onChange={(e) => setIsOpenOnly(e.target.checked)}
                  className="rounded border-butcher-black bg-velvet-wine text-impossible-red w-3.5 h-3.5"
                />
                <span className="uppercase font-bold">Open Hubs Only</span>
              </label>
            </div>
          )}

          {/* Grid Content */}
          <div className="lg:col-span-3">
            <RestaurantGrid
              restaurants={filteredAndSortedRestaurants}
              loading={loading}
              error={error}
              onRetry={refetch}
            />
          </div>

        </div>
      </main>
    </div>
  );
}
