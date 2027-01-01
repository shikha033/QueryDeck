import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Code2, Database } from 'lucide-react';
import Card from '../Common/Card';

const actions = [
  {
    to: '/databases',
    icon: Database,
    title: 'Create new database',
    description: 'Design tables, columns and keys visually.',
  },
  {
    to: '/builder',
    icon: Code2,
    title: 'Build SQL query',
    description: 'Compose SELECT, JOIN and aggregates with dropdowns.',
  },
  {
    to: '/templates',
    icon: BookOpen,
    title: 'Browse templates',
    description: 'Start from proven, ready-to-run SQL patterns.',
  },
];

export default function QuickActions() {
  return (
    <section className="grid gap-4 md:grid-cols-3">
      {actions.map(({ to, icon: Icon, title, description }, index) => (
        <Link
          key={to}
          to={to}
          className="animate-fade-up group block"
          style={{ animationDelay: `${index * 80}ms` }}
        >
          <Card hover className="flex h-full flex-col p-5">
            <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white shadow-md shadow-primary/20 transition-transform duration-300 group-hover:-translate-y-0.5">
              <Icon size={20} />
            </span>
            <h3 className="font-semibold text-ink dark:text-white">{title}</h3>
            <p className="mt-1 flex-1 text-sm text-ink/60 dark:text-white/60">{description}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all group-hover:gap-2.5 dark:text-secondary">
              Get started <ArrowRight size={16} />
            </span>
          </Card>
        </Link>
      ))}
    </section>
  );
}
