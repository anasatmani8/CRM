import { useState } from 'react';

export type Theme = 'light' | 'dark';

// index.html has already set the class, from the saved choice or the system
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  );

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    savePreference('theme', next);
    setTheme(next);
  }

  return { theme, toggleTheme };
}

// Storage can be blocked by the browser. The app works without it.
export function savePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The choice then lasts until the page is reloaded
  }
}

export function readPreference(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
