import { KeyRound, Link2 } from 'lucide-react';
import { TYPE_LABEL, TYPE_STYLES } from '../../utils/schemaConstants';

export function DataTypeBadge({ type }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide ${
        TYPE_STYLES[type] || 'bg-ink/5 text-ink/60'
      }`}
    >
      {TYPE_LABEL[type] || type}
    </span>
  );
}

export function KeyBadge({ kind, label }) {
  if (kind === 'pk') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
        <KeyRound size={11} /> PK
      </span>
    );
  }
  return (
    <span
      title={label}
      className="inline-flex max-w-[220px] items-center gap-1 truncate rounded-md bg-sky-500/10 px-1.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300"
    >
      <Link2 size={11} className="shrink-0" /> <span className="truncate">{label}</span>
    </span>
  );
}
