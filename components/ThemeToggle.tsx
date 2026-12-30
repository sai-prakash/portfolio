'use client';
import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';
function current(): Theme {
  const set = document.documentElement.dataset.theme as Theme | undefined;
  if (set) return set;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Flips the theme. Also used by the command menu. */
export function toggleTheme() {
  const next: Theme = current() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch {}
  window.dispatchEvent(new Event('theme-change'));
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => {
    const sync = () => setTheme(current());
    sync();
    window.addEventListener('theme-change', sync);
    return () => window.removeEventListener('theme-change', sync);
  }, []);
  return (
    <button type="button" className="head-btn theme-btn" data-theme-now={theme ?? undefined} onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title="Theme">
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18V3z" fill="currentColor"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2"/></svg>
    </button>
  );
}

// Runs before paint. The floor is dark stone unless someone has chosen the light. Without JavaScript, their system decides.
export const themeScript = `var d=document.documentElement;d.dataset.theme='dark';try{if(localStorage.getItem('theme')==='light')d.dataset.theme='light';if(localStorage.getItem('surface'))d.style.setProperty('--tile','none');}catch(e){}`;
