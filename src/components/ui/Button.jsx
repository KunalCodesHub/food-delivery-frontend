// src/components/ui/Button.jsx
import PropTypes from 'prop-types';

const variantClasses = {
  primary:
    'bg-impossible-red text-bone-white hover:brightness-110 active:brightness-90',
  secondary:
    'bg-burgundy-stage text-bone-white hover:bg-impossible-red/20 active:bg-impossible-red/30',
  outline:
    'bg-transparent border border-bone-white text-bone-white hover:bg-bone-white/10 active:bg-bone-white/20',
  ghost:
    'bg-transparent text-blush-highlight hover:text-bone-white hover:bg-bone-white/5',
  danger:
    'bg-red-600 text-bone-white hover:bg-red-700 active:bg-red-800',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-xs gap-1',
  md: 'px-4 py-2.5 text-sm gap-1.5',
  lg: 'px-6 py-3 text-base gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  onClick,
  children,
  fullWidth = false,
  icon,
  type = 'button',
  className = '',
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center
        font-medium uppercase tracking-[0.02em]
        rounded-[15px] transition-all duration-200
        disabled:opacity-50 disabled:cursor-not-allowed
        cursor-pointer
        ${variantClasses[variant] || variantClasses.primary}
        ${sizeClasses[size] || sizeClasses.md}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
    >
      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
      {icon && !loading && <span className="flex-shrink-0">{icon}</span>}
      {children}
      {variant === 'primary' && !loading && (
        <svg
          className="w-3 h-3 ml-1"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={3}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      )}
    </button>
  );
}

Button.propTypes = {
  variant: PropTypes.oneOf(['primary', 'secondary', 'outline', 'ghost', 'danger']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  onClick: PropTypes.func,
  children: PropTypes.node.isRequired,
  fullWidth: PropTypes.bool,
  icon: PropTypes.node,
  type: PropTypes.string,
  className: PropTypes.string,
};
