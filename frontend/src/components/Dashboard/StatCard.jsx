import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import Card from '../Common/Card';

// The trend badge only appears when a real comparison is passed in
export default function StatCard({ title, value, change, label, icon: Icon }) {
  const hasTrend = change !== undefined && change !== null;
  const trendUp = change > 0;
  const trendFlat = change === 0;
  const TrendIcon = trendFlat ? Minus : trendUp ? ArrowUpRight : ArrowDownRight;
  const trendClass = trendFlat
    ? 'bg-ink/5 text-ink/60 dark:bg-white/10 dark:text-white/60'
    : trendUp
    ? 'bg-primary/10 text-primary dark:bg-secondary/15 dark:text-secondary'
    : 'bg-red-500/10 text-red-600 dark:text-red-400';

  return (
    <Card hover className="group relative overflow-hidden p-5">
      <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-accent/0 blur-2xl transition-all duration-500 group-hover:bg-accent/60 dark:group-hover:bg-primary/25" />
      <div className="relative flex items-start justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-background text-primary transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 dark:bg-dark-border dark:text-secondary">
          <Icon size={20} />
        </span>
        {hasTrend && (
          <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold ${trendClass}`}>
            <TrendIcon size={12} />
            {Math.abs(change)}%
          </span>
        )}
      </div>
      <div className="relative mt-4">
        <p className="text-sm font-medium text-ink/60 dark:text-white/60">{title}</p>
        <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-ink dark:text-white">{value}</p>
        <p className="mt-1 text-xs text-ink/50 dark:text-white/50">{label}</p>
      </div>
    </Card>
  );
}
