import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { ACCENT_THEMES, DEFAULT_ACCENT } from '../utils/themes';

export const ThemeContext = createContext(null);

const MODE_KEY = 'querydeck-theme';
const ACCENT_KEY = 'querydeck-accent';

const getInitialMode = () => {
  const saved = localStorage.getItem(MODE_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const getInitialAccent = () => {
  const saved = localStorage.getItem(ACCENT_KEY);
  return ACCENT_THEMES[saved] ? saved : DEFAULT_ACCENT;
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialMode);
  const [accent, setAccent] = useState(getInitialAccent);

  // Light or dark mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(MODE_KEY, theme);
  }, [theme]);

  // Accent palette: write the colour variables onto :root
  useEffect(() => {
    const root = document.documentElement.style;
    Object.entries(ACCENT_THEMES[accent].vars).forEach(([name, rgb]) => {
      root.setProperty(`--c-${name}`, rgb);
    });
    localStorage.setItem(ACCENT_KEY, accent);
  }, [accent]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      toggleTheme,
      accent,
      setAccent,
      accents: ACCENT_THEMES,
    }),
    [theme, accent, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
