import { forwardRef } from 'react';
import './Button.css';

const Button = forwardRef(({
  as: Component = 'button',
  children,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'left',
  loading = false,
  loadingText,
  disabled = false,
  fullWidth = false,
  onClick,
  type = 'button',
  className = '',
  ariaLabel,
  to,
  href,
  ...props
}, ref) => {
  const hasText = children !== undefined && children !== null && children !== false && children !== '';
  const isDisabled = disabled || loading;
  const isNativeButton = Component === 'button';

  const handleClick = (event) => {
    if (isDisabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (onClick) {
      onClick(event);
    }
  };

  const classNames = [
    'ui-button',
    `ui-button--${variant}`,
    `ui-button--${size}`,
    fullWidth && 'ui-button--full-width',
    loading && 'ui-button--loading',
    isDisabled && 'ui-button--disabled',
    !hasText && icon && 'ui-button--icon-only',
    className
  ].filter(Boolean).join(' ');

  const sharedProps = {
    ref,
    className: classNames,
    onClick: handleClick,
    'aria-label': ariaLabel || (loading ? 'Chargement en cours...' : undefined),
    'aria-busy': loading || undefined,
    'aria-disabled': isDisabled,
    ...props
  };

  if (to !== undefined) {
    sharedProps.to = to;
  }

  if (href !== undefined) {
    sharedProps.href = href;
  }

  if (isNativeButton) {
    sharedProps.type = type;
    sharedProps.disabled = isDisabled;
  }

  return (
    <Component {...sharedProps}>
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
      {hasText && (
        <span className="ui-button__text">{loading && loadingText ? loadingText : children}</span>
      )}
      {!loading && icon && iconPosition === 'right' && (
        <span className="ui-button__icon" aria-hidden="true">
          <i className={`fas ${icon}`}></i>
        </span>
      )}
    </Component>
  );
});

Button.displayName = 'Button';

export default Button;
