// src/components/ui/Card.jsx
import PropTypes from 'prop-types';

export function Card({
  children,
  className = '',
  onClick,
  hoverable = false,
  shadow = false,
}) {
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick(e) : undefined}
      className={`
        bg-burgundy-stage border border-butcher-black
        rounded-[12px] p-4 md:p-6
        transition-all duration-200
        ${hoverable ? 'hover:border-impossible-red/40 hover:bg-burgundy-stage/80 cursor-pointer' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

Card.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  onClick: PropTypes.func,
  hoverable: PropTypes.bool,
  shadow: PropTypes.bool,
};
