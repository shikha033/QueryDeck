import { useEffect, useState } from 'react';
import { Bell, Menu, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import ThemeToggle from './ThemeToggle';
import AccentPicker from './AccentPicker';
import ProfileDropdown from './ProfileDropdown';

const openSearch = () => window.dispatchEvent(new Event('qd:open-search'));

export default function Navbar({ onOpenMenu }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const iconButton =
    'relative flex h-9 w-9 items-center justify-center rounded-xl text-ink/70 transition-colors hover:bg-primary/10 hover:text-primary dark:text-white/70 dark:hover:bg-secondary/10 dark:hover:text-secondary';

  return (
    <header
      className={`sticky top-0 z-30 flex h-16 items-center gap-3 border-b px-4 transition-all duration-300 sm:px-6 ${
        scrolled
          ? 'border-line bg-white/80 backdrop-blur-xl dark:border-dark-border dark:bg-dark-card/80'
          : 'border-transparent bg-background/70 backdrop-blur dark:bg-dark-bg/70'
      }`}
    >
      <button type="button" onClick={onOpenMenu} aria-label="Open menu" className={`${iconButton} lg:hidden`}>
        <Menu size={20} />
      </button>

      {/* Global search trigger: opens the command palette */}
      <button
        type="button"
        onClick={openSearch}
        className="group hidden h-10 flex-1 items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 text-left text-sm text-ink/50 shadow-sm transition-all hover:border-primary/40 hover:shadow-md focus-visible:ring-4 focus-visible:ring-primary/15 md:flex md:max-w-md dark:border-dark-border dark:bg-dark-card dark:text-white/50"
      >
        <Search size={16} className="shrink-0 transition-colors group-hover:text-primary" />
        <span className="min-w-0 flex-1 truncate">Search databases, tables, queries…</span>
        <kbd className="rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] text-ink/50 dark:border-dark-border dark:text-white/50">Ctrl K</kbd>
      </button>

      <div className="ml-auto flex items-center gap-1.5">
        <button type="button" aria-label="Search" onClick={openSearch} className={`${iconButton} md:hidden`}>
          <Search size={18} />
        </button>

        <button type="button" aria-label="Notifications" onClick={() => toast('No new notifications')} className={iconButton}>
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary ring-2 ring-white dark:ring-dark-card" />
        </button>

        <AccentPicker />
        <ThemeToggle />

        <div className="ml-1 border-l border-line pl-2 dark:border-dark-border">
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
}
