'use client';

import { useSyncExternalStore } from 'react';
import { FiMoon, FiSun } from 'react-icons/fi';
import { getServerTheme, getTheme, setTheme, subscribeTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';

/** Sun/moon switch. `variant="mobile"` has a 44px touch target. */
export function ThemeToggle({ className, large }: { className?: string; large?: boolean }) {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, getServerTheme);
  const toLight = theme === 'dark';
  const label = toLight ? 'Switch to light theme' : 'Switch to dark theme';
  const Icon = toLight ? FiSun : FiMoon;
  return (
    <button
      type="button"
      onClick={() => setTheme(toLight ? 'light' : 'dark')}
      aria-label={label}
      title={label}
      data-testid="theme-toggle"
      data-theme-current={theme}
      className={cn('flex items-center justify-center rounded transition-colors hover:bg-wash/10 hover:text-strong', large ? 'h-11 w-11 rounded-lg text-[18px]' : 'h-7 w-7 text-[15px]', className)}
    >
      <Icon aria-hidden />
    </button>
  );
}
