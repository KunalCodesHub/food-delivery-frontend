// src/components/restaurant/MenuList.jsx
import { useMemo, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { MenuItem } from './MenuItem';

export function MenuList({ menuItems = [], restaurantId }) {
  const [activeCategory, setActiveCategory] = useState('');

  // Group items by category
  const groupedItems = useMemo(() => {
    if (!menuItems || menuItems.length === 0) return {};
    return menuItems.reduce((acc, item) => {
      const cat = item.category || 'Other';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {});
  }, [menuItems]);

  const categories = useMemo(() => Object.keys(groupedItems), [groupedItems]);

  // Set first category as active initially if not set
  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0]);
    }
  }, [categories, activeCategory]);

  const handleCategoryClick = (category) => {
    setActiveCategory(category);
    const element = document.getElementById(`category-${category.toLowerCase().replace(/\s+/g, '-')}`);
    if (element) {
      const offset = 80; // Offset for sticky navbar + sticky category bar
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  if (!menuItems || menuItems.length === 0) {
    return (
      <div className="text-center py-16 bg-burgundy-stage rounded-[12px] border border-butcher-black">
        <span className="text-5xl mb-4 block">🍳</span>
        <h3 className="text-blush-highlight text-lg uppercase tracking-[0.02em] font-bold">
          Menu coming soon
        </h3>
        <p className="text-blush-highlight/60 text-sm tracking-[0.02em] mt-2">
          We are currently setting up our delicious menu items. Check back shortly!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sticky Category Navigation */}
      <div className="sticky top-16 z-30 bg-velvet-wine/95 backdrop-blur-md py-3 border-b border-butcher-black -mx-4 px-4 md:-mx-6 md:px-6">
        <div className="flex gap-2 overflow-x-auto hide-scrollbar">
          {categories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryClick(category)}
                className={`
                  flex-shrink-0 px-4 py-2 rounded-[15px]
                  text-xs font-bold uppercase tracking-[0.02em]
                  transition-all duration-200 cursor-pointer
                  ${
                    isActive
                      ? 'bg-impossible-red text-bone-white'
                      : 'bg-burgundy-stage text-blush-highlight hover:text-bone-white border border-butcher-black'
                  }
                `}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Sections */}
      <div className="space-y-12">
        {categories.map((category) => (
          <section
            key={category}
            id={`category-${category.toLowerCase().replace(/\s+/g, '-')}`}
            className="scroll-mt-32"
          >
            {/* Category Header */}
            <div className="flex items-center gap-4 mb-6">
              <h2 className="text-xl font-bold uppercase tracking-[0.02em] text-blush-highlight">
                {category}
              </h2>
              <div className="flex-1 h-px bg-butcher-black" />
              <span className="text-xs font-medium bg-burgundy-stage text-blush-highlight/60 border border-butcher-black rounded-[15px] px-3 py-1">
                {groupedItems[category].length} ITEMS
              </span>
            </div>

            {/* Menu Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groupedItems[category].map((item) => (
                <MenuItem key={item.id} item={item} restaurantId={restaurantId} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

MenuList.propTypes = {
  menuItems: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      name: PropTypes.string.isRequired,
      description: PropTypes.string,
      price: PropTypes.number.isRequired,
      imageUrl: PropTypes.string,
      category: PropTypes.string,
      isAvailable: PropTypes.bool,
      isVegetarian: PropTypes.bool,
    })
  ),
  restaurantId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};
