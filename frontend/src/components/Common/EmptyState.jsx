import { Link } from 'react-router-dom';
import Button from './Button';

export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction, actionTo }) {
  const action = actionLabel ? (
    actionTo ? (
      <Link to={actionTo}>
        <Button size="sm">{actionLabel}</Button>
      </Link>
    ) : (
      <Button size="sm" onClick={onAction}>
        {actionLabel}
      </Button>
    )
  ) : null;

  return (
    <div className="animate-fade-up flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="relative mb-5">
        <div className="absolute inset-0 scale-125 rounded-full bg-accent/40 blur-xl dark:bg-primary/20" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-background to-accent dark:from-dark-border dark:to-dark-card">
          <Icon size={28} className="text-primary dark:text-secondary" />
        </div>
      </div>
      <h3 className="text-base font-semibold text-ink dark:text-white">{title}</h3>
      <p className="mt-1.5 max-w-xs text-sm text-ink/60 dark:text-white/60">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
