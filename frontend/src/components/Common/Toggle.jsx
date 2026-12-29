export default function Toggle({ checked, onChange, label, description, disabled = false }) {
  return (
    <label
      className={`flex items-start justify-between gap-4 rounded-xl border border-line p-3.5 transition dark:border-dark-border ${
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:bg-background/60 dark:hover:bg-dark-border/40'
      }`}
    >
      <span>
        <span className="block text-sm font-medium text-ink dark:text-white">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-ink/55 dark:text-white/55">{description}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="h-6 w-11 rounded-full bg-line transition-colors duration-300 peer-checked:bg-primary peer-focus-visible:ring-4 peer-focus-visible:ring-primary/20 dark:bg-dark-border dark:peer-checked:bg-secondary" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 peer-checked:translate-x-5" />
      </span>
    </label>
  );
}
