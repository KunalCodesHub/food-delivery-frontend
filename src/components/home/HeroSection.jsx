// src/components/home/HeroSection.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import PropTypes from 'prop-types';

export function HeroSection({ onSearch }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchQuery);
    } else if (searchQuery.trim()) {
      navigate(`/restaurants?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <section className="relative bg-velvet-wine overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-10 right-10 w-40 h-40 md:w-64 md:h-64 bg-impossible-red/8 rounded-full blur-3xl" />
      <div className="absolute bottom-10 left-10 w-32 h-32 md:w-48 md:h-48 bg-impossible-red/5 rounded-full blur-3xl" />

      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-16 md:py-24 lg:py-32 relative">
        <div className="flex flex-col items-center text-center">
          {/* Eyebrow */}
          <p className="text-impossible-red text-sm md:text-base font-medium uppercase tracking-[0.02em] mb-4">
            ◂ DELIVERY THAT HITS DIFFERENT ▸
          </p>

          {/* Display Headline */}
          <h1 className="text-impossible-red font-bold uppercase leading-[0.75] tracking-[0.06em] text-[48px] sm:text-[72px] md:text-[103px] lg:text-[140px]">
            FOOD
            <br />
            <span className="text-blush-highlight">(DELIVERED)</span>
          </h1>

          {/* Subheadline */}
          <p className="mt-6 md:mt-8 text-blush-highlight/80 text-base md:text-lg max-w-xl tracking-[0.02em] leading-relaxed">
            Your favorite restaurants, delivered impossibly fast. Browse menus, order with one tap, and track it all in real time.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-8 md:mt-10 w-full max-w-lg flex gap-2"
          >
            <div className="relative flex-1">
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blush-highlight/40"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="SEARCH FOR RESTAURANTS OR FOOD..."
                className="w-full bg-burgundy-stage border border-butcher-black text-bone-white placeholder-blush-highlight/40 rounded-[15px] pl-12 pr-4 py-3.5 text-sm tracking-[0.02em] focus:outline-none focus:border-impossible-red transition-colors"
              />
            </div>
            <Button type="submit" variant="primary" size="md">
              Search
            </Button>
          </form>

          {/* CTA */}
          <div className="mt-6 flex gap-3">
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/restaurants')}
            >
              Browse All
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

HeroSection.propTypes = {
  onSearch: PropTypes.func,
};
