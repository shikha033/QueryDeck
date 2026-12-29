import { ChevronDown } from 'lucide-react';

export default function Select({ label, id, error, children, disabled, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-ink dark:text-white/90">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={`h-11 w-full appearance-none rounded-xl border bg-white pl-3.5 pr-10 text-sm text-ink transition focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-dark-bg dark:text-white ${
            error
              ? 'border-red-400 focus:ring-red-400/15'
              : 'border-line focus:border-primary focus:ring-primary/15 dark:border-dark-border dark:focus:border-secondary'
          }`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/50 dark:text-white/50" />
      </div>
      {error && <p className="animate-fade-in text-xs font-medium text-red-500">{error}</p>}
    </div>
  );
}
