import { forwardRef } from 'react';
import './Card.css';

const Card = forwardRef(({
  children,
  variant = 'default',
  hover = false,
  padding = 'medium',
  className = '',
  onClick,
  role,
  tabIndex,
  ariaLabel,
  ...props
}, ref) => {
  const isClickable = !!onClick;
  
  const classNames = [
    'ui-card',
    `ui-card--${variant}`,
    `ui-card--padding-${padding}`,
    hover && 'ui-card--hover',
    isClickable && 'ui-card--clickable',
    className
  ].filter(Boolean).join(' ');

  // Handle keyboard interaction for clickable cards
  const handleKeyDown = (e) => {
    if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick(e);
    }
  };

  return (
    <div 
      ref={ref}
      className={classNames} 
      onClick={onClick}
      onKeyDown={isClickable ? handleKeyDown : undefined}
      role={role || (isClickable ? 'button' : undefined)}
      tabIndex={tabIndex ?? (isClickable ? 0 : undefined)}
      aria-label={ariaLabel}
      {...props}
    >
      {children}
    </div>
  );
});

Card.displayName = 'Card';

const CardHeader = ({ children, className = '', as: Component = 'div', ...props }) => (
  <Component className={`ui-card__header ${className}`} {...props}>{children}</Component>
);

const CardBody = ({ children, className = '', ...props }) => (
  <div className={`ui-card__body ${className}`} {...props}>{children}</div>
);

const CardFooter = ({ children, className = '', ...props }) => (
  <div className={`ui-card__footer ${className}`} {...props}>{children}</div>
);

CardHeader.displayName = 'Card.Header';
CardBody.displayName = 'Card.Body';
CardFooter.displayName = 'Card.Footer';

Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;

export default Card;
