import { useEffect, useState } from 'react';
import Modal from './Modal';

const GROUPS = [
  {
    title: 'Anywhere',
    items: [
      ['Ctrl / ⌘ + K', 'Open global search'],
      ['?', 'Show keyboard shortcuts'],
      ['Esc', 'Close dialogs and menus'],
    ],
  },
  {
    title: 'Go to (press g, then)',
    items: [
      ['d', 'Dashboard'],
      ['b', 'Databases'],
      ['s', 'SQL builder'],
      ['p', 'Playground'],
      ['q', 'Saved queries'],
      ['h', 'History'],
      ['t', 'Templates'],
      ['c', 'Collections'],
      ['f', 'Favorites'],
    ],
  },
  {
    title: 'SQL editor',
    items: [
      ['Ctrl / ⌘ + Enter', 'Run the query'],
      ['Tab', 'Indent'],
    ],
  },
];

const Key = ({ children }) => (
  <kbd className="rounded-md border border-line bg-background px-2 py-0.5 font-mono text-[11px] font-semibold text-ink/70 shadow-sm dark:border-dark-border dark:bg-dark-bg dark:text-white/70">
    {children}
  </kbd>
);

export default function ShortcutsModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener('qd:open-shortcuts', show);
    return () => window.removeEventListener('qd:open-shortcuts', show);
  }, []);

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Keyboard shortcuts" size="md">
      <div className="grid gap-6 sm:grid-cols-2">
        {GROUPS.map((group) => (
          <div key={group.title}>
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink/45 dark:text-white/45">{group.title}</p>
            <ul className="space-y-2">
              {group.items.map(([keys, label]) => (
                <li key={label} className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-ink/75 dark:text-white/75">{label}</span>
                  <Key>{keys}</Key>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Modal>
  );
}
