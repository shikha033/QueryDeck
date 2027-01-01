import { Link } from 'react-router-dom';
import { ArrowUpRight, Database, Pencil, Table2, Trash2 } from 'lucide-react';
import Card from '../Common/Card';
import { formatDate } from '../../utils/format';

export default function DatabaseCard({ database, index = 0, onRename, onDelete }) {
  const iconBtn =
    'flex h-8 w-8 items-center justify-center rounded-lg text-ink/50 transition hover:bg-background hover:text-primary dark:text-white/50 dark:hover:bg-dark-border dark:hover:text-secondary';

  return (
    <Card hover className="animate-fade-up group relative flex flex-col p-5" style={{ animationDelay: `${index * 50}ms` }}>
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white shadow-md shadow-primary/20 transition-transform duration-300 group-hover:scale-105">
          <Database size={20} />
        </span>
        <div className="flex gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
          <button type="button" className={iconBtn} aria-label={`Rename ${database.name}`} title="Rename" onClick={onRename}>
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className={`${iconBtn} hover:!bg-red-500/10 hover:!text-red-500`}
            aria-label={`Delete ${database.name}`}
            title="Delete"
            onClick={onDelete}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <Link to={`/databases/${database.id}`} className="mt-4 block min-w-0 focus-visible:outline-none">
        <h3 className="flex items-center gap-1.5 truncate font-mono text-base font-semibold text-ink group-hover:text-primary dark:text-white dark:group-hover:text-secondary">
          {database.name}
          <ArrowUpRight size={15} className="shrink-0 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
        </h3>
        <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-ink/60 dark:text-white/60">
          {database.description || 'No description'}
        </p>
      </Link>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-ink/55 dark:border-dark-border dark:text-white/55">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-background px-2.5 py-1 font-medium text-primary dark:bg-dark-border dark:text-secondary">
          <Table2 size={12} /> {database.tableCount} {database.tableCount === 1 ? 'table' : 'tables'}
        </span>
        <span>Created {formatDate(database.createdAt)}</span>
      </div>
    </Card>
  );
}
