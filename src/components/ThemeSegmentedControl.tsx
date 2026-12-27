import { Monitor, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';
import type { ThemeMode } from '../types';

const OPTIONS: Array<{ value: ThemeMode; label: string; Icon: typeof Monitor }> = [
  { value: 'default', label: 'Default', Icon: Monitor },
  { value: 'day', label: 'Day', Icon: Sun },
  { value: 'night', label: 'Night', Icon: Moon },
];

export function ThemeSegmentedControl({ fullWidth = false }: { fullWidth?: boolean }) {
  const { themeMode, setThemeMode } = useTheme();
  const { updatePreferences, isAuthenticated } = useApp();

  const handleSelect = (mode: ThemeMode) => {
    setThemeMode(mode);
    if (isAuthenticated) {
      void updatePreferences({ theme_mode: mode });
    }
  };

  return (
    <div
      className={cn('theme-segmented', fullWidth && 'w-full')}
      role="group"
      aria-label="Appearance theme mode"
      data-testid="theme-selector"
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = themeMode === value;
        return (
          <button
            key={value}
            type="button"
            data-theme-choice={value}
            aria-pressed={active}
            onClick={() => handleSelect(value)}
            className="theme-segmented-item"
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
