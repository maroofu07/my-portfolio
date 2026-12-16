/**
 * Theme state lives on <html data-theme="dark|light"> and in localStorage.
 * A tiny inline script (see THEME_INIT_SCRIPT, rendered in layout.tsx) sets the attribute before first paint, so there is
 * no flash and no hydration mismatch (the toggle reads the attribute through useSyncExternalStore).
 */
export type Theme = 'dark' | 'light';
export const THEME_KEY = 'maroofdev:theme';
export const THEME_COLORS: Record<Theme, string> = { dark: '#1E1E1E', light: '#FFFFFF' };

/** Runs in <head> before paint. Defaults to dark; only an explicit visitor choice switches to light. */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');if(t!=='light'&&t!=='dark')t='dark';document.documentElement.setAttribute('data-theme',t);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?'${THEME_COLORS.light}':'${THEME_COLORS.dark}');}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

const listeners = new Set<() => void>();

export function getTheme(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}
export const getServerTheme = (): Theme => 'dark';
export function subscribeTheme(cb: () => void) {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

export function setTheme(next: Theme) {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) {
    root.classList.add('theme-anim');
    window.setTimeout(() => root.classList.remove('theme-anim'), 380);
  }
  root.setAttribute('data-theme', next);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[next]);
  try {
    window.localStorage.setItem(THEME_KEY, next);
  } catch {
    /* private mode: the choice just lasts for this visit */
  }
  listeners.forEach((l) => l());
}
