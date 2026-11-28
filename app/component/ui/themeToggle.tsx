'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const themeStorageKey = 'bromo-trip-theme';

type Theme = 'light' | 'dark';

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
}

export default function ThemeToggle({ transparent = false }: { transparent?: boolean }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(themeStorageKey) as Theme | null;
    const nextTheme: Theme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : 'light';

    setTheme(nextTheme);
    applyTheme(nextTheme);
    setMounted(true);

    const handleThemeEvent = (e: CustomEvent<Theme>) => {
      setTheme(e.detail);
    };

    window.addEventListener('bromo-theme-change' as any, handleThemeEvent);
    return () => window.removeEventListener('bromo-theme-change' as any, handleThemeEvent);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    window.localStorage.setItem(themeStorageKey, nextTheme);
    applyTheme(nextTheme);
    window.dispatchEvent(new CustomEvent('bromo-theme-change', { detail: nextTheme }));
  };

  if (!mounted) {
    return (
      <div
        aria-hidden="true"
        className="h-9 w-9 shrink-0 rounded-full border border-secondary-200/40 bg-secondary-200/20"
      />
    );
  }

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      suppressHydrationWarning
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-200 cursor-pointer ${
        transparent
          ? 'border-white/25 bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm'
          : isDark
          ? 'border-[#32363E] bg-[#22252A] text-primary-400 hover:border-primary-500/50'
          : 'border-secondary-200 bg-white text-secondary-800 hover:border-primary-500 hover:text-primary-600'
      }`}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
