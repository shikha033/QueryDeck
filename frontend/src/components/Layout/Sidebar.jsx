import { NavLink } from 'react-router-dom';
import {
  Bookmark,
  ChevronLeft,
  Clock,
  Code2,
  Database,
  FileText,
  FolderOpen,
  Heart,
  LayoutDashboard,
  Settings,
  Terminal,
  X,
} from 'lucide-react';

export const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Databases', to: '/databases', icon: Database },
  { label: 'Query Builder', to: '/builder', icon: Code2 },
  { label: 'Playground', to: '/playground', icon: Terminal },
  { label: 'Saved Queries', to: '/queries', icon: Bookmark },
  { label: 'Templates', to: '/templates', icon: FileText },
  { label: 'Collections', to: '/collections', icon: FolderOpen },
  { label: 'History', to: '/history', icon: Clock },
  { label: 'Favorites', to: '/favorites', icon: Heart },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const linkClass = ({ isActive }) =>
    `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
      collapsed ? 'lg:justify-center' : ''
    } ${
      isActive
        ? 'bg-primary/10 text-primary dark:bg-secondary/15 dark:text-secondary'
        : 'text-ink/70 hover:bg-background hover:text-ink dark:text-white/70 dark:hover:bg-dark-border dark:hover:text-white'
    }`;

  const content = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className={`flex h-16 items-center border-b border-line px-4 dark:border-dark-border ${collapsed ? 'lg:justify-center' : 'justify-between'}`}>
        <div className="flex items-center gap-2.5 overflow-hidden">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary text-sm font-bold text-white">
            Q
          </span>
          {!collapsed && <span className="truncate font-semibold text-ink dark:text-white">QueryDeck</span>}
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close menu"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-ink/60 hover:bg-background lg:hidden dark:text-white/60 dark:hover:bg-dark-border"
        >
          <X size={18} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            onClick={onCloseMobile}
            className={linkClass}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary dark:bg-secondary" />
                )}
                <Icon size={18} className="shrink-0" />
                {!collapsed && <span className="truncate">{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle (desktop only) */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="mx-3 mb-3 hidden h-9 items-center justify-center gap-2 rounded-xl text-xs font-medium text-ink/60 transition hover:bg-background lg:flex dark:text-white/60 dark:hover:bg-dark-border"
      >
        <ChevronLeft size={16} className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
        {!collapsed && 'Collapse'}
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      <div
        onClick={onCloseMobile}
        className={`fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Drawer on mobile/tablet, static column on desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-line bg-white transition-transform duration-300 ease-out dark:border-dark-border dark:bg-dark-card lg:sticky lg:top-0 lg:z-0 lg:h-screen lg:translate-x-0 ${
          collapsed ? 'lg:w-[72px]' : 'lg:w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {content}
      </aside>
    </>
  );
}
