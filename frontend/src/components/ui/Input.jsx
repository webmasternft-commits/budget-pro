import { useState, forwardRef, useId } from 'react';
import './Input.css';

const Input = forwardRef(({
  label,
  type = 'text',
  icon,
  error,
  success,
  helper,
  hint,
  required = false,
  disabled = false,
  className = '',
  id: providedId,
  'aria-describedby': externalAriaDescribedBy,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const generatedId = useId();
  const inputId = providedId || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;
  const successId = `${inputId}-success`;
  const helperText = helper ?? hint;
  
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  const containerClasses = [
    'ui-input',
    error && 'ui-input--error',
    success && 'ui-input--success',
    disabled && 'ui-input--disabled',
    isFocused && 'ui-input--focused',
    className
  ].filter(Boolean).join(' ');

  // Determine aria-describedby based on messages
  const ariaDescribedBy = [
    externalAriaDescribedBy,
    error && errorId,
    !error && helperText && helperId,
    !error && !helperText && success && successId
  ].filter(Boolean).join(' ') || undefined;

  return (
    <div className={containerClasses}>
      {label && (
        <label htmlFor={inputId} className="ui-input__label">
          {icon && <i className={`fas ${icon} ui-input__label-icon`} aria-hidden="true"></i>}
          {label}
          {required && <span className="ui-input__required" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="ui-input__wrapper">
        <input
          ref={ref}
          id={inputId}
          type={inputType}
          className="ui-input__field"
          disabled={disabled}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={ariaDescribedBy}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="ui-input__toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            aria-pressed={showPassword}
          >
            <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true"></i>
          </button>
        )}
        <div className="ui-input__border" aria-hidden="true"></div>
      </div>
      {(error || helperText || success) && (
        <div className="ui-input__message" role={error ? 'alert' : undefined} aria-live={error ? 'assertive' : 'polite'}>
          {error && (
            <span id={errorId} className="ui-input__error-text">
              <i className="fas fa-exclamation-circle" aria-hidden="true"></i> {error}
            </span>
          )}
          {!error && success && (
            <span id={successId} className="ui-input__success-text">
              <i className="fas fa-check-circle" aria-hidden="true"></i> {success}
            </span>
          )}
          {helperText && !error && !success && (
            <span id={helperId} className="ui-input__hint">{helperText}</span>
          )}
        </div>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
