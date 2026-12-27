import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { ThemeMode } from '../types';

const STORAGE_KEY = 'student_hub_theme_mode';

interface ThemeContextValue {
  themeMode: ThemeMode;
  resolvedTheme: 'day' | 'night';
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function resolveTheme(mode: ThemeMode): 'day' | 'night' {
  if (mode === 'day') return 'day';
  if (mode === 'night') return 'night';
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day';
  }
  return 'day';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'default' || saved === 'day' || saved === 'night') return saved;
    } catch {
      // ignore storage errors
    }
    return 'default';
  });

  const [resolvedTheme, setResolvedTheme] = useState<'day' | 'night'>(() => resolveTheme(themeMode));

  const applyTheme = useCallback((mode: ThemeMode) => {
    const resolved = resolveTheme(mode);
    setResolvedTheme(resolved);
    const root = document.documentElement;
    root.dataset.themeMode = mode;
    root.dataset.theme = resolved;
    root.classList.toggle('dark', resolved === 'night');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', resolved === 'night' ? '#09090b' : '#f2f2f7');
    }
  }, []);

  const setThemeMode = useCallback(
    (mode: ThemeMode) => {
      setThemeModeState(mode);
      try {
        localStorage.setItem(STORAGE_KEY, mode);
      } catch {
        // ignore storage errors
      }
      applyTheme(mode);
    },
    [applyTheme]
  );

  useEffect(() => {
    applyTheme(themeMode);
    if (themeMode !== 'default' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => applyTheme('default');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [themeMode, applyTheme]);

  return (
    <ThemeContext.Provider value={{ themeMode, resolvedTheme, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
