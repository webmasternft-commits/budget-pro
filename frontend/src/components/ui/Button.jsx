import { forwardRef } from 'react';
import './Button.css';

const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  onClick,
  type = 'button',
  className = '',
  ariaLabel,
  ...props
}, ref) => {
  const classNames = [
    'ui-button',
    `ui-button--${variant}`,
    `ui-button--${size}`,
    fullWidth && 'ui-button--full-width',
    loading && 'ui-button--loading',
    disabled && 'ui-button--disabled',
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      ref={ref}
      type={type}
      className={classNames}
      onClick={onClick}
      disabled={disabled || loading}
      aria-label={ariaLabel || (loading ? 'Chargement en cours...' : undefined)}
      aria-busy={loading}
      aria-disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="ui-button__spinner" aria-hidden="true">
          <i className="fas fa-spinner fa-spin"></i>
        </span>
      )}
      {!loading && icon && iconPosition === 'left' && (
        <span className="ui-button__icon" aria-hidden="true">
          <i className={`fas ${icon}`}></i>
        </span>
      )}
      <span className="ui-button__text">{children}</span>
      {!loading && icon && iconPosition === 'right' && (
        <span className="ui-button__icon" aria-hidden="true">
          <i className={`fas ${icon}`}></i>
        </span>
      )}
    </button>
  );
});

Button.displayName = 'Button';

export default Button;
