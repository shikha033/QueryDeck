import { Component } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

// Catches rendering errors so one broken component never blanks the whole app
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Render error:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6 dark:bg-dark-bg">
        <div className="animate-fade-up w-full max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-xl dark:border-dark-border dark:bg-dark-card">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
            <AlertTriangle size={26} />
          </span>
          <h1 className="text-xl font-bold text-ink dark:text-white">Something went wrong</h1>
          <p className="mt-2 text-sm text-ink/60 dark:text-white/60">
            The page hit an unexpected error. Your data is safe. Try reloading, or head back to the dashboard.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button type="button" onClick={() => window.location.reload()} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-primary to-secondary px-5 text-sm font-semibold text-white shadow-md shadow-primary/25">
              <RotateCcw size={15} /> Reload
            </button>
            <a href="/dashboard" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line px-5 text-sm font-semibold text-ink/75 hover:border-primary/50 dark:border-dark-border dark:text-white/75">
              <Home size={15} /> Dashboard
            </a>
          </div>
          {import.meta.env.DEV && (
            <pre className="scroll-thin mt-6 max-h-40 overflow-auto rounded-xl bg-dark-bg p-3 text-left text-[11px] text-red-300">{String(this.state.error?.stack || this.state.error)}</pre>
          )}
        </div>
      </div>
    );
  }
}
