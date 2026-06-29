// src/pages/Home.jsx
import { useState, useMemo } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { CategoryTabs } from '../components/home/CategoryTabs';
import { RestaurantGrid } from '../components/home/RestaurantGrid';
import { restaurantService } from '../services/restaurantService';
import { useFetch } from '../hooks/useFetch';

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch all restaurants
  const {
    data: restaurants = [],
    loading,
    error,
    refetch,
  } = useFetch(() => restaurantService.getAllRestaurants(), []);

  // Filter restaurants client-side based on Category and Search Query
  const filteredRestaurants = useMemo(() => {
    if (!restaurants) return [];
    return restaurants.filter((restaurant) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        restaurant.cuisineType?.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        restaurant.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [restaurants, selectedCategory, searchQuery]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  const handleSearch = (query) => {
    setSearchQuery(query.trim());
  };

  return (
    <div className="min-h-screen bg-velvet-wine page-enter flex flex-col">
      {/* Hero Section */}
      <HeroSection onSearch={handleSearch} />

      {/* Main Content Area */}
      <main className="max-w-[1280px] w-full mx-auto px-4 md:px-6 py-12 flex-1 flex flex-col gap-10">
        
        {/* Category Tabs Section */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-butcher-black pb-4">
            <div>
              <p className="text-impossible-red text-xs font-bold uppercase tracking-[0.02em]">
                ◂ CUISINES & TASTES ▸
              </p>
              <h2 className="text-2xl font-bold uppercase tracking-[0.02em] text-bone-white mt-1">
                Explore Cuisines
              </h2>
            </div>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-impossible-red font-bold uppercase tracking-[0.02em] hover:underline cursor-pointer text-left"
              >
                Clear Search: "{searchQuery}"
              </button>
            )}
          </div>
          <CategoryTabs
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
          />
        </section>

        {/* Restaurant List Section */}
        <section className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold uppercase tracking-[0.02em] text-blush-highlight">
              {selectedCategory === 'All' ? 'ALL RESTAURANTS' : `${selectedCategory} RESTAURANTS`}
            </h2>
            <span className="text-xs font-medium bg-burgundy-stage text-blush-highlight/60 border border-butcher-black rounded-[15px] px-3 py-1">
              {filteredRestaurants.length} AVAILABLE
            </span>
          </div>

          <RestaurantGrid
            restaurants={filteredRestaurants}
            loading={loading}
            error={error}
            onRetry={refetch}
          />
        </section>
      </main>
    </div>
  );
}
