import { useState } from 'react';
import { ChevronDown, Layers, Pencil, Plus, Table2, Trash2 } from 'lucide-react';
import Card from '../Common/Card';
import Button from '../Common/Button';
import ColumnRow from './ColumnRow';
import EmptyState from '../Common/EmptyState';

export default function TableCard({ table, referenceLabelFor, onRename, onDelete, onAddColumn, onEditColumn, onDeleteColumn }) {
  const [expanded, setExpanded] = useState(true);
  const columns = table.columns || [];
  const pkCount = columns.filter((c) => c.isPrimaryKey).length;
  const fkCount = columns.filter((c) => c.isForeignKey).length;

  const iconBtn =
    'flex h-8 w-8 items-center justify-center rounded-lg text-ink/50 transition hover:bg-background hover:text-primary dark:text-white/50 dark:hover:bg-dark-border dark:hover:text-secondary';

  return (
    <Card className="animate-fade-up overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 px-5 py-4">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white shadow-sm shadow-primary/20">
            <Table2 size={17} />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-mono font-semibold text-ink dark:text-white">{table.name}</span>
            <span className="mt-0.5 block text-xs text-ink/50 dark:text-white/50">
              {columns.length} {columns.length === 1 ? 'column' : 'columns'}
              {pkCount > 0 && ` · ${pkCount} PK`}
              {fkCount > 0 && ` · ${fkCount} FK`}
            </span>
          </span>
          <ChevronDown
            size={18}
            className={`ml-auto shrink-0 text-ink/40 transition-transform duration-300 dark:text-white/40 ${expanded ? 'rotate-180' : ''}`}
          />
        </button>

        <div className="flex items-center gap-1">
          <button type="button" className={iconBtn} aria-label="Rename table" title="Rename" onClick={onRename}>
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className={`${iconBtn} hover:!bg-red-500/10 hover:!text-red-500`}
            aria-label="Delete table"
            title="Delete"
            onClick={onDelete}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {table.description && (
        <p className="-mt-1 px-5 pb-3 text-sm text-ink/60 dark:text-white/60">{table.description}</p>
      )}

      {expanded && (
        <div className="animate-fade-in border-t border-line dark:border-dark-border">
          {columns.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No columns yet"
              description="Add columns to define what this table stores."
              actionLabel="Add first column"
              onAction={onAddColumn}
            />
          ) : (
            <ul className="divide-y divide-line/70 dark:divide-dark-border">
              {columns.map((column) => (
                <ColumnRow
                  key={column.id}
                  column={column}
                  referenceLabel={column.isForeignKey ? referenceLabelFor(column) : null}
                  onEdit={() => onEditColumn(column)}
                  onDelete={() => onDeleteColumn(column)}
                />
              ))}
            </ul>
          )}

          {columns.length > 0 && (
            <div className="border-t border-line px-4 py-3 dark:border-dark-border">
              <Button variant="ghost" size="sm" onClick={onAddColumn} className="text-primary dark:text-secondary">
                <Plus size={15} /> Add column
              </Button>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
