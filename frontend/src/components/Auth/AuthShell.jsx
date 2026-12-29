import { Link } from 'react-router-dom';
import { Database, ShieldCheck, Sparkles, Zap } from 'lucide-react';

const highlights = [
  { icon: Database, text: 'Design schemas visually' },
  { icon: Sparkles, text: 'Build SQL without memorizing syntax' },
  { icon: ShieldCheck, text: 'Secure, private workspace' },
];

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="relative flex min-h-screen overflow-hidden bg-background dark:bg-dark-bg">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-accent/60 blur-3xl dark:bg-primary/15" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-secondary/30 blur-3xl dark:bg-secondary/10" />

      {/* Brand panel (desktop) */}
      <aside className="relative hidden w-[45%] flex-col justify-between bg-gradient-to-br from-primary via-primary to-secondary p-12 text-white lg:flex">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 font-bold backdrop-blur">
            Q
          </span>
          <span className="text-lg font-semibold">QueryDeck</span>
        </Link>

        <div className="animate-fade-up space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
            <Zap size={14} /> Visual Database & SQL Workspace
          </span>
          <h2 className="text-4xl font-bold leading-tight">
            Think in tables.
            <br />
            Ship better SQL.
          </h2>
          <ul className="space-y-3">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/90">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                  <Icon size={16} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-white/70">© {new Date().getFullYear()} QueryDeck</p>
      </aside>

      {/* Form panel */}
      <main className="relative flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="animate-fade-up w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary font-bold text-white">
                Q
              </span>
              <span className="text-lg font-semibold text-ink dark:text-white">QueryDeck</span>
            </Link>
          </div>

          <div className="rounded-3xl border border-white/60 bg-white/80 p-7 shadow-xl shadow-primary/10 backdrop-blur-xl sm:p-9 dark:border-dark-border dark:bg-dark-card/80">
            <div className="mb-7">
              <h1 className="text-2xl font-bold text-ink dark:text-white">{title}</h1>
              <p className="mt-1.5 text-sm text-ink/60 dark:text-white/60">{subtitle}</p>
            </div>
            {children}
          </div>

          {footer && <div className="mt-6 text-center text-sm text-ink/70 dark:text-white/70">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
