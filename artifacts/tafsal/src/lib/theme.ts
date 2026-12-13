import { useEffect, useState } from 'react';

export type ColorTheme = 'light' | 'dark';
const STORAGE_KEY = 'tafsal.theme';

function readStoredTheme(): ColorTheme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function deviceTheme(): ColorTheme {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function applyTheme(theme: ColorTheme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
}

export function useTheme() {
  const [theme, setTheme] = useState<ColorTheme>(() => readStoredTheme() ?? deviceTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!preference) return;
    const syncWithDevice = (event: MediaQueryListEvent) => {
      if (readStoredTheme() === null) setTheme(event.matches ? 'dark' : 'light');
    };
    preference.addEventListener?.('change', syncWithDevice);
    return () => preference.removeEventListener?.('change', syncWithDevice);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The current page still changes theme if storage is unavailable.
    }
    applyTheme(next);
    setTheme(next);
  };

  return { theme, toggleTheme };
}
