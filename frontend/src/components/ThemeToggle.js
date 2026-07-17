// ThemeToggle.js
// Whiteboard (light) <-> chalkboard (dark) switch. The theme is a `dark`
// class on <html>; every color in the app resolves through CSS-variable
// tokens (index.css), so flipping the class re-themes everything at once.

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const getInitialTheme = () => {
  const stored = localStorage.getItem('theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export const ThemeToggle = () => {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Switch to whiteboard (light) theme' : 'Switch to chalkboard (dark) theme'}
      title={isDark ? 'Whiteboard mode' : 'Chalkboard mode'}
      className="sketch-border-2 ml-auto flex items-center gap-1.5 border-2 border-ink bg-card px-2.5 py-1.5 shadow-cutout-sm transition-transform hover:-translate-y-0.5 hover:bg-marker-yellow/40 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-marker-blue focus-visible:ring-offset-2"
    >
      {isDark ? (
        <Sun size={15} strokeWidth={2.2} className="text-ink" aria-hidden="true" />
      ) : (
        <Moon size={15} strokeWidth={2.2} className="text-ink" aria-hidden="true" />
      )}
      <span className="font-sketch text-xs font-medium text-ink">{isDark ? 'Board' : 'Chalk'}</span>
    </button>
  );
};
