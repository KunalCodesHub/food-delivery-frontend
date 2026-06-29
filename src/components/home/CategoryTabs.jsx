// src/components/home/CategoryTabs.jsx
import { PillToggle } from '../ui/PillToggle';
import { FOOD_CATEGORIES } from '../../utils/constants';
import PropTypes from 'prop-types';

const CATEGORY_ICONS = {
  All: '🍽️',
  Burgers: '🍔',
  Pizza: '🍕',
  Sushi: '🍣',
  Chinese: '🥡',
  Indian: '🍛',
  Mexican: '🌮',
  Italian: '🍝',
  Thai: '🍜',
  Desserts: '🍰',
  Drinks: '🥤',
};

export function CategoryTabs({ selectedCategory, onCategoryChange }) {
  const options = FOOD_CATEGORIES.map((cat) => ({
    label: cat,
    value: cat,
    icon: CATEGORY_ICONS[cat] || '🍽️',
  }));

  return (
    <div className="w-full">
      <PillToggle
        options={options}
        selected={selectedCategory}
        onChange={onCategoryChange}
      />
    </div>
  );
}

CategoryTabs.propTypes = {
  selectedCategory: PropTypes.string.isRequired,
  onCategoryChange: PropTypes.func.isRequired,
};
