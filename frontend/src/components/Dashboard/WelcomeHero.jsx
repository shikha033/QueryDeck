import { Link } from 'react-router-dom';
import { Code2, Plus, Sparkles } from 'lucide-react';
import Button from '../Common/Button';
import { firstName, greeting } from '../../utils/format';

export default function WelcomeHero({ name }) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8 dark:border-dark-border dark:bg-dark-card">
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/50 blur-3xl dark:bg-primary/20" />
      <div className="pointer-events-none absolute -bottom-24 right-40 h-48 w-48 rounded-full bg-secondary/30 blur-3xl dark:bg-secondary/10" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="animate-fade-up">
          <p className="mb-1.5 text-sm font-medium text-primary dark:text-secondary">{greeting()}</p>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl dark:text-white">
            Welcome back, {firstName(name)} 👋
          </h1>
          <p className="mt-2 text-sm text-ink/60 sm:text-base dark:text-white/60">
            Build, manage and organize your SQL workspace.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link to="/databases">
            <Button>
              <Plus size={16} /> Create database
            </Button>
          </Link>
          <Link to="/builder">
            <Button variant="secondary">
              <Code2 size={16} /> Create query
            </Button>
          </Link>
          <Link to="/templates">
            <Button variant="secondary">
              <Sparkles size={16} /> Explore templates
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
