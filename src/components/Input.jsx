import { useId } from 'react';

export default function Input({
  label,
  error,
  type = 'text',
  leftIcon,
  rightElement,
  className = '',
  id: providedId,
  ...props
}) {
  const generatedId = useId();
  const inputId = providedId || generatedId;
  const errorId = `${inputId}-error`;

  const borderClass = error
    ? 'border-2 border-error focus:border-error focus:ring-error/20'
    : 'border border-light-outline focus:border-light-primary focus:ring-light-primary/20';

  const paddingLeft = leftIcon ? 'pl-11' : 'pl-4';
  const paddingRight = rightElement ? 'pr-12' : 'pr-4';

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="font-label text-label-lg text-light-on-surface">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant text-xl pointer-events-none"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          type={type}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`w-full ${paddingLeft} ${paddingRight} py-3 rounded-md bg-light-surface-container-lowest ${borderClass} text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:ring-2 focus:outline-none transition-colors duration-state-change ${className}`}
          {...props}
        />
        {rightElement}
      </div>
      {error && (
        <span id={errorId} role="alert" className="font-label text-label-sm text-error flex items-center gap-1">
          <span className="material-symbols-outlined text-sm" aria-hidden="true">
            error
          </span>
          <span>{error}</span>
        </span>
      )}
    </div>
  );
}
