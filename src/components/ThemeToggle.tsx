import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      data-testid="theme-toggle"
      className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-slate-100/80 p-1 pr-2.5 text-xs font-semibold text-slate-700 shadow-xs transition-all hover:border-slate-300 hover:bg-slate-200/70 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
    >
      <span className="relative flex h-6 w-11 items-center rounded-full bg-slate-200 p-0.5 transition-colors dark:bg-blue-600">
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200 ${
            isDark ? 'translate-x-5 bg-slate-900' : 'translate-x-0'
          }`}
        >
          {isDark ? (
            <Moon className="h-3 w-3 text-blue-400" aria-hidden="true" />
          ) : (
            <Sun className="h-3 w-3 text-amber-500" aria-hidden="true" />
          )}
        </span>
      </span>
      {!compact && (
        <span className="hidden sm:inline">
          {isDark ? 'Dark' : 'Light'}
        </span>
      )}
    </button>
  );
}
