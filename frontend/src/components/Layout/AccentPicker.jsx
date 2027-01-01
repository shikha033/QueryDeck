import { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import useTheme from '../../hooks/useTheme';

export default function AccentPicker() {
  const { accent, setAccent, accents } = useTheme();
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
        onClick={() => setOpen((o) => !o)}
        aria-label="Choose colour theme"
        aria-expanded={open}
        title="Colour theme"
        className="flex h-9 w-9 items-center justify-center rounded-xl text-ink/70 transition-colors hover:bg-primary/10 hover:text-primary dark:text-white/70 dark:hover:bg-secondary/10 dark:hover:text-secondary"
      >
        <Palette size={18} />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-60 animate-pop-in origin-top-right rounded-2xl border border-line bg-white p-2 shadow-xl shadow-primary/15 dark:border-dark-border dark:bg-dark-card">
          <p className="px-2.5 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-ink/45 dark:text-white/45">
            Colour theme
          </p>
          {Object.entries(accents).map(([key, theme]) => {
            const active = accent === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setAccent(key);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                  active ? 'bg-primary/10 dark:bg-secondary/15' : 'hover:bg-background dark:hover:bg-dark-border'
                }`}
              >
                <span className="flex -space-x-1.5">
                  {theme.swatch.map((c) => (
                    <span key={c} className="h-5 w-5 rounded-full ring-2 ring-white dark:ring-dark-card" style={{ background: c }} />
                  ))}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink dark:text-white">{theme.label}</span>
                  <span className="block text-[11px] text-ink/50 dark:text-white/50">{theme.description}</span>
                </span>
                {active && <Check size={16} className="text-primary dark:text-secondary" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
