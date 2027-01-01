import { useState } from 'react';
import { ArrowRight, ChevronRight, Database, GitBranch, Layers, Table2 } from 'lucide-react';
import Card from '../Common/Card';
import EmptyState from '../Common/EmptyState';
import { DataTypeBadge, KeyBadge } from './Badges';

// One level of the tree: a connector line on the left and a labeled header
function TreeNode({ icon: Icon, label, meta, children, defaultOpen = true, depth = 0 }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="animate-fade-up relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-background dark:hover:bg-dark-border"
      >
        <ChevronRight
          size={15}
          className={`shrink-0 text-ink/40 transition-transform duration-300 dark:text-white/40 ${open ? 'rotate-90' : ''}`}
        />
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
            depth === 0
              ? 'bg-gradient-to-br from-primary to-secondary text-white'
              : 'bg-background text-primary dark:bg-dark-border dark:text-secondary'
          }`}
        >
          <Icon size={14} />
        </span>
        <span className="min-w-0 truncate font-mono text-sm font-semibold text-ink dark:text-white">{label}</span>
        {meta && <span className="ml-auto shrink-0 text-xs text-ink/50 dark:text-white/50">{meta}</span>}
      </button>

      {open && (
        <div className="relative ml-[22px] border-l border-dashed border-line pl-5 dark:border-dark-border">
          {children}
        </div>
      )}
    </div>
  );
}

function ColumnLeaf({ column, referenceLabel }) {
  return (
    <div className="relative flex flex-wrap items-center gap-2 py-1.5 pl-2">
      <span className="absolute -left-5 top-1/2 h-px w-4 bg-line dark:bg-dark-border" />
      <span className="min-w-0 truncate font-mono text-sm text-ink/90 dark:text-white/90">{column.name}</span>
      <DataTypeBadge type={column.dataType} />
      {column.isPrimaryKey && <KeyBadge kind="pk" />}
      {column.isForeignKey && referenceLabel && <KeyBadge kind="fk" label={referenceLabel} />}
      {column.required && <span className="text-[11px] text-ink/45 dark:text-white/45">required</span>}
    </div>
  );
}

export default function SchemaExplorer({ schema }) {
  const { database, tables = [], relationships = [] } = schema;
  const columnCount = tables.reduce((sum, t) => sum + t.columns.length, 0);

  const tableNameById = Object.fromEntries(tables.map((t) => [t.id, t.name]));
  const columnNameById = Object.fromEntries(
    tables.flatMap((t) => t.columns.map((c) => [c.id, `${t.name}.${c.name}`]))
  );

  const referenceLabelFor = (column) => {
    if (!column.referencesColumnId) return null;
    return columnNameById[column.referencesColumnId] || 'unknown';
  };

  if (tables.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={GitBranch}
          title="Nothing to explore yet"
          description="Create tables and columns to see how your schema fits together."
        />
      </Card>
    );
  }

  return (
    <Card className="animate-fade-up p-5 sm:p-6">
      <TreeNode
        icon={Database}
        label={database.name}
        meta={`${tables.length} tables · ${columnCount} columns · ${relationships.length} relationships`}
        depth={0}
      >
        <TreeNode icon={Layers} label="Tables" meta={tables.length} depth={1}>
          {tables.map((table) => (
            <TreeNode
              key={table.id}
              icon={Table2}
              label={table.name}
              meta={`${table.columns.length} cols`}
              defaultOpen
              depth={2}
            >
              {table.columns.length === 0 ? (
                <p className="py-2 pl-2 text-xs text-ink/50 dark:text-white/50">No columns defined</p>
              ) : (
                table.columns.map((column) => (
                  <ColumnLeaf
                    key={column.id}
                    column={column}
                    referenceLabel={referenceLabelFor(column)}
                  />
                ))
              )}
            </TreeNode>
          ))}
        </TreeNode>

        <TreeNode icon={GitBranch} label="Relationships" meta={relationships.length} depth={1}>
          {relationships.length === 0 ? (
            <div className="py-2 pl-2">
              <p className="text-xs text-ink/55 dark:text-white/55">
                No relationships yet. Mark a column as a foreign key to link two tables.
              </p>
            </div>
          ) : (
            <ul className="space-y-2 py-1 pl-1">
              {relationships.map((rel) => (
                <li
                  key={rel.id}
                  className="flex flex-wrap items-center gap-2 rounded-lg border border-sky-500/20 bg-sky-500/5 px-3 py-2 font-mono text-xs text-sky-900 dark:text-sky-200"
                >
                  <span>
                    {tableNameById[rel.fromTableId] || rel.fromTable}.{rel.fromColumn}
                  </span>
                  <ArrowRight size={13} className="shrink-0 text-sky-600 dark:text-sky-300" />
                  <span>
                    {tableNameById[rel.toTableId] || rel.toTable}.{rel.toColumn}
                  </span>
                  <span className="ml-auto rounded bg-white/70 px-1.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-wide text-sky-700 dark:bg-dark-card dark:text-sky-300">
                    many to one
                  </span>
                </li>
              ))}
            </ul>
          )}
        </TreeNode>
      </TreeNode>
    </Card>
  );
}
