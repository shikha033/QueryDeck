import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { label, error, icon: Icon, rightSlot, id, className = '', ...props },
  ref
) {
  const inputId = id || props.name;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-ink dark:text-white/90">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40 dark:text-white/40"
          />
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`h-11 w-full rounded-xl border bg-white text-sm text-ink placeholder:text-ink/40
            transition-all duration-200 focus:outline-none focus:ring-4
            dark:bg-dark-bg dark:text-white dark:placeholder:text-white/35
            disabled:cursor-not-allowed disabled:opacity-60
            ${Icon ? 'pl-10' : 'pl-3.5'} ${rightSlot ? 'pr-11' : 'pr-3.5'}
            ${
              error
                ? 'border-red-400 focus:border-red-400 focus:ring-red-400/15'
                : 'border-line focus:border-primary focus:ring-primary/15 dark:border-dark-border dark:focus:border-secondary'
            } ${className}`}
          {...props}
        />
        {rightSlot && <div className="absolute right-2 top-1/2 -translate-y-1/2">{rightSlot}</div>}
      </div>
      {error && (
        <p id={`${inputId}-error`} className="animate-fade-in text-xs font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
});

export default Input;
