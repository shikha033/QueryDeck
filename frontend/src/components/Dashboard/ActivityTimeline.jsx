import { Clock, Database, FileText, Sparkles, User } from 'lucide-react';
import Card from '../Common/Card';
import EmptyState from '../Common/EmptyState';

const iconFor = {
  database: Database,
  query: Sparkles,
  template: FileText,
  profile: User,
};

export default function ActivityTimeline({ activities = [], loading = false }) {
  return (
    <Card className="flex h-full flex-col p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold text-ink dark:text-white">
          <Clock size={18} className="text-primary dark:text-secondary" /> Recent activity
        </h2>
        <span className="text-xs text-ink/50 dark:text-white/50">Last 7 days</span>
      </div>

      {loading ? (
        <div className="space-y-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="skeleton h-9 w-9 rounded-full" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="skeleton h-3 w-3/4" />
                <div className="skeleton h-3 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : activities.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No activity yet"
          description="Databases you create, queries you generate and templates you save will show up here."
          actionLabel="Create database"
          actionTo="/databases"
        />
      ) : (
        <ol className="relative space-y-5">
          <span className="absolute bottom-2 left-[17px] top-2 w-px bg-gradient-to-b from-accent via-line to-transparent dark:from-primary/50 dark:via-dark-border" />
          {activities.map((item, index) => {
            const Icon = iconFor[item.type] || Clock;
            return (
              <li
                key={item.id}
                className="animate-fade-up relative flex gap-3"
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-white ring-4 ring-white dark:ring-dark-card">
                  <Icon size={15} />
                </span>
                <div className="min-w-0 pt-1">
                  <p className="text-sm text-ink dark:text-white">
                    {item.text} <span className="font-semibold">{item.target}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-ink/50 dark:text-white/50">{item.time}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}
