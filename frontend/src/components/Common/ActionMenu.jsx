import { useEffect, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';

/**
 * items: [{ label, icon, onClick, danger, disabled }]  or  { section: 'Move to' }
 */
export default function ActionMenu({ items, label = 'More actions' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-ink/50 transition hover:bg-primary/10 hover:text-primary dark:text-white/50 dark:hover:bg-secondary/10 dark:hover:text-secondary"
      >
        <MoreHorizontal size={17} />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-pop-in absolute right-0 z-50 mt-1.5 max-h-96 w-56 origin-top-right overflow-y-auto rounded-xl border border-line bg-white p-1.5 shadow-xl shadow-primary/15 dark:border-dark-border dark:bg-dark-card"
        >
          {items.map((item, i) =>
            item.section ? (
              <p key={`s-${i}`} className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-ink/40 dark:text-white/40">
                {item.section}
              </p>
            ) : (
              <button
                key={item.label + i}
                role="menuitem"
                type="button"
                disabled={item.disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  item.onClick();
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors disabled:opacity-40 ${
                  item.danger
                    ? 'text-red-600 hover:bg-red-500/10 dark:text-red-400'
                    : item.active
                    ? 'bg-primary/10 font-medium text-primary dark:bg-secondary/15 dark:text-secondary'
                    : 'text-ink/80 hover:bg-background hover:text-ink dark:text-white/80 dark:hover:bg-dark-border dark:hover:text-white'
                }`}
              >
                {item.icon && <item.icon size={15} className="shrink-0" />}
                <span className="truncate">{item.label}</span>
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
