import { Pencil, Trash2 } from 'lucide-react';
import { DataTypeBadge, KeyBadge } from './Badges';

export default function ColumnRow({ column, referenceLabel, onEdit, onDelete }) {
  const actionBtn =
    'flex h-7 w-7 items-center justify-center rounded-md text-ink/40 transition hover:bg-background hover:text-primary dark:text-white/40 dark:hover:bg-dark-border dark:hover:text-secondary';

  return (
    <li className="group flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 transition-colors hover:bg-background/60 dark:hover:bg-dark-border/40">
      <span className="min-w-0 flex-1 truncate font-mono text-sm font-medium text-ink dark:text-white">
        {column.name}
      </span>

      <div className="flex flex-wrap items-center gap-1.5">
        <DataTypeBadge type={column.dataType} />
        {column.isPrimaryKey && <KeyBadge kind="pk" />}
        {column.isForeignKey && referenceLabel && <KeyBadge kind="fk" label={referenceLabel} />}
        {column.required && (
          <span className="rounded-md bg-ink/5 px-1.5 py-0.5 text-[11px] font-medium text-ink/60 dark:bg-white/10 dark:text-white/60">
            Required
          </span>
        )}
      </div>

      <div className="flex gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
        <button type="button" onClick={onEdit} aria-label={`Edit ${column.name}`} className={actionBtn}>
          <Pencil size={14} />
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${column.name}`}
          className={`${actionBtn} hover:!bg-red-500/10 hover:!text-red-500`}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </li>
  );
}
