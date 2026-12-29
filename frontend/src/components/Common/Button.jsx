const variants = {
  primary:
    'bg-gradient-to-br from-primary to-secondary text-white shadow-md shadow-primary/25 hover:-translate-y-px hover:shadow-lg hover:shadow-primary/35 hover:brightness-105',
  secondary:
    'bg-white/80 text-ink border border-line shadow-sm hover:border-primary/50 hover:text-primary hover:bg-white dark:bg-dark-card dark:text-white dark:border-dark-border dark:hover:border-secondary/60 dark:hover:text-secondary',
  ghost: 'text-ink/75 hover:bg-primary/10 hover:text-primary dark:text-white/75 dark:hover:bg-secondary/10 dark:hover:text-secondary',
  danger:
    'bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-md shadow-red-500/25 hover:-translate-y-px hover:shadow-lg hover:shadow-red-500/35',
};

const sizes = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-6 text-[15px] gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-xl font-semibold tracking-tight transition-all duration-200
        active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25
        disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:translate-y-0 disabled:active:scale-100
        ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}
