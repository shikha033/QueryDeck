import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Settings, User } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth';
import { getInitials } from '../../utils/format';

export default function ProfileDropdown() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    toast.success('You have been signed out');
    navigate('/login', { replace: true });
  };

  const itemClass =
    'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink/80 transition-colors hover:bg-background hover:text-ink dark:text-white/80 dark:hover:bg-dark-border dark:hover:text-white';

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-xl p-1 pr-2 transition-colors hover:bg-background dark:hover:bg-dark-border"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-xs font-semibold text-white ring-2 ring-white dark:ring-dark-card">
          {getInitials(user?.name)}
        </span>
        <ChevronDown
          size={16}
          className={`text-ink/60 transition-transform duration-300 dark:text-white/60 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-fade-up absolute right-0 z-50 mt-2 w-64 origin-top-right rounded-2xl border border-line bg-white p-2 shadow-xl shadow-primary/10 dark:border-dark-border dark:bg-dark-card"
        >
          <div className="mb-2 rounded-xl bg-background/70 px-3 py-2.5 dark:bg-dark-bg/60">
            <p className="truncate text-sm font-semibold text-ink dark:text-white">{user?.name}</p>
            <p className="truncate text-xs text-ink/60 dark:text-white/60">{user?.email}</p>
          </div>

          <Link to="/profile" role="menuitem" onClick={() => setOpen(false)} className={itemClass}>
            <User size={16} /> View profile
          </Link>
          <Link to="/settings" role="menuitem" onClick={() => setOpen(false)} className={itemClass}>
            <Settings size={16} /> Settings
          </Link>

          <div className="my-2 h-px bg-line dark:bg-dark-border" />

          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
