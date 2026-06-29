// src/components/ui/PillToggle.jsx
import PropTypes from 'prop-types';

export function PillToggle({ options = [], selected, onChange }) {
  return (
    <div className="flex gap-1.5 overflow-x-auto hide-scrollbar py-1 px-1">
      {options.map((option) => {
        const isActive = selected === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`
              flex-shrink-0 inline-flex items-center gap-1.5
              px-4 py-2.5 rounded-[15px]
              text-sm font-medium uppercase tracking-[0.02em]
              transition-all duration-200 cursor-pointer
              ${
                isActive
                  ? 'bg-impossible-red text-bone-white'
                  : 'bg-transparent text-blush-highlight border border-butcher-black hover:border-blush-highlight/30 hover:text-bone-white'
              }
            `}
          >
            {option.icon && <span className="text-base">{option.icon}</span>}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

PillToggle.propTypes = {
  options: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.string.isRequired,
      icon: PropTypes.node,
    })
  ).isRequired,
  selected: PropTypes.string,
  onChange: PropTypes.func.isRequired,
};
