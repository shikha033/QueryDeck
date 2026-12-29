export function Skeleton({ className = '' }) {
  return <div className={`skeleton rounded-lg ${className}`} />;
}

export function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background dark:bg-dark-bg">
      <div className="flex flex-col items-center gap-4 animate-fade-in">
        <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-accent border-t-primary" />
        <p className="text-sm font-medium text-ink/60 dark:text-white/60">Loading QueryDeck…</p>
      </div>
    </div>
  );
}
