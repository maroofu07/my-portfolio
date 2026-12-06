'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { PORTRAIT_MODES, type PortraitMode } from '@/lib/portrait';

const KEY = 'maroofdev:portrait-mode';
const EVENT = 'maroofdev:portrait-mode-change';
const DEFAULT: PortraitMode = 'halfblock';

function read(): PortraitMode {
  try {
    const v = window.localStorage.getItem(KEY);
    if (PORTRAIT_MODES.some((m) => m.id === v)) return v as PortraitMode;
  } catch {
    /* storage unavailable */
  }
  return window.__portraitMode ?? DEFAULT;
}

declare global {
  interface Window {
    __portraitMode?: PortraitMode;
  }
}

/** Shared across every portrait on the page (terminal tab, bottom panel, profile.txt); remembered per browser. */
export function usePortraitMode(): [PortraitMode, (m: PortraitMode) => void] {
  const mode = useSyncExternalStore(
    (cb) => {
      window.addEventListener(EVENT, cb);
      return () => window.removeEventListener(EVENT, cb);
    },
    read,
    () => DEFAULT,
  );
  const set = useCallback((m: PortraitMode) => {
    window.__portraitMode = m;
    try {
      window.localStorage.setItem(KEY, m);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [mode, set];
}
