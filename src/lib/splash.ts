/**
 * Tiny shared state for the entry splash, so the terminal and the particle portrait can wait for it
 * instead of animating underneath the overlay. Module-level on purpose: it survives re-renders and
 * client-side navigation, which is what keeps the sequence from replaying.
 */
export type SplashState = 'pending' | 'running' | 'done';
export type SplashMode = 'full' | 'short' | 'none';

export const SPLASH_SEEN_KEY = 'maroofdev:splash-seen';

let state: SplashState = 'pending';
let mode: SplashMode = 'none';
const waiters = new Set<() => void>();

export const splash = {
  get state() {
    return state;
  },
  /** How the splash actually played ('none' until decided, or when skipped by preference). */
  get mode() {
    return mode;
  },
  start(m: SplashMode) {
    if (state === 'done') return;
    mode = m;
    state = m === 'none' ? 'done' : 'running';
    if (state === 'done') waiters.forEach((w) => w());
    if (state === 'done') waiters.clear();
  },
  finish() {
    if (state === 'done') return;
    state = 'done';
    waiters.forEach((w) => w());
    waiters.clear();
  },
  /** Resolves when the splash is over. Never waits longer than `timeoutMs` (a failed splash must not block the page). */
  whenDone(timeoutMs = 7000): Promise<void> {
    if (state === 'done') return Promise.resolve();
    return new Promise((resolve) => {
      const w = () => {
        clearTimeout(t);
        resolve();
      };
      const t = setTimeout(() => {
        waiters.delete(w);
        resolve();
      }, timeoutMs);
      waiters.add(w);
    });
  },
};
