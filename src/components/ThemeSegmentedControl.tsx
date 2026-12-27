import { Monitor, Sun, Moon } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';
import type { ThemeMode } from '../types';

const ORDER: ThemeMode[] = ['default', 'day', 'night'];

const META: Record<ThemeMode, { label: string; Icon: typeof Monitor }> = {
  default: { label: 'Default', Icon: Monitor },
  day: { label: 'Day', Icon: Sun },
  night: { label: 'Night', Icon: Moon },
};

export function ThemeSegmentedControl({ compact = false }: { fullWidth?: boolean; compact?: boolean }) {
  const { themeMode, setThemeMode } = useTheme();
  const { updatePreferences, isAuthenticated } = useApp();

  const currentIdx = Math.max(0, ORDER.indexOf(themeMode));
  const nextMode = ORDER[(currentIdx + 1) % ORDER.length];
  const { label, Icon } = META[themeMode];

  const handleCycle = () => {
    setThemeMode(nextMode);
    if (isAuthenticated) {
      void updatePreferences({ theme_mode: nextMode });
    }
  };

  return (
    <button
      type="button"
      onClick={handleCycle}
      data-testid="theme-selector"
      data-theme-mode={themeMode}
      data-theme-choice={themeMode}
      aria-label={`Appearance: ${label}. Click to switch to ${META[nextMode].label}.`}
      title={`Theme: ${label} (click for ${META[nextMode].label})`}
      className={cn(
        'inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-full border px-3 text-xs font-semibold transition active:scale-95',
        compact && 'px-2.5 sm:px-3'
      )}
      style={{
        backgroundColor: 'var(--surface-solid)',
        borderColor: 'var(--border-strong)',
        color: 'var(--text)',
        boxShadow: 'var(--shadow-xs)',
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={themeMode}
          initial={{ opacity: 0, y: 4, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.92 }}
          transition={{ duration: 0.14 }}
          className="inline-flex items-center gap-1.5"
        >
          <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-text)' }} />
          <span className={cn(compact ? 'hidden sm:inline' : 'inline')}>{label}</span>
        </motion.span>
      </AnimatePresence>

      {/* Subtle 3-mode indicator dots showing Default / Day / Night */}
      <span className="flex items-center gap-1" aria-hidden="true">
        {ORDER.map((mode) => (
          <span
            key={mode}
            className="h-1.5 w-1.5 rounded-full transition-all duration-200"
            style={{
              backgroundColor: themeMode === mode ? 'var(--accent)' : 'var(--border-strong)',
              transform: themeMode === mode ? 'scale(1.15)' : 'scale(1)',
            }}
          />
        ))}
      </span>
    </button>
  );
}
