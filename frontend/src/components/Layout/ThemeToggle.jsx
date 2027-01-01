import { Moon, Sun } from 'lucide-react';
import useTheme from '../../hooks/useTheme';

export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className="relative flex h-9 w-9 items-center justify-center rounded-xl text-ink/70 transition-all duration-300 hover:bg-background hover:text-primary dark:text-white/70 dark:hover:bg-dark-border dark:hover:text-secondary"
    >
      <span className="absolute transition-all duration-500" style={{ transform: isDark ? 'rotate(0)' : 'rotate(-90deg)', opacity: isDark ? 1 : 0 }}>
        <Sun size={18} />
      </span>
      <span className="absolute transition-all duration-500" style={{ transform: isDark ? 'rotate(90deg)' : 'rotate(0)', opacity: isDark ? 0 : 1 }}>
        <Moon size={18} />
      </span>
    </button>
  );
}
