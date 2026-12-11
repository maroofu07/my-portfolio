'use client';

import { useEffect, useRef, useState } from 'react';
import { SPLASH_SEEN_KEY, splash, type SplashMode } from '@/lib/splash';

type Kind = 'title' | 'load' | 'ok' | 'welcome' | 'short';
interface L {
  text: string;
  kind: Kind;
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function decideMode(): SplashMode {
  if (reduced()) return 'none';
  try {
    return window.localStorage.getItem(SPLASH_SEEN_KEY) === '1' ? 'short' : 'full';
  } catch {
    return 'full';
  }
}

const tone: Record<Kind, string> = {
  title: 'text-snow tracking-[0.14em]',
  load: 'text-mist',
  ok: 'text-fg2',
  welcome: 'text-syn-green',
  short: 'text-mist',
};

/**
 * Entry splash: a short developer-workstation boot, then a fade into the IDE.
 * First visit ~4s, returning visits ~1s, reduced motion none. Skippable (click, Esc, Enter, Space or the button).
 * The server renders the opaque overlay so there is no flash of the page; CSS hides it without JS and, as a
 * last resort, fades it out on its own if scripts never start.
 */
export function BootSplash() {
  const [lines, setLines] = useState<L[]>([]);
  const [progress, setProgress] = useState<number | null>(null);
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(false);
  const skip = useRef<() => void>(() => {});

  useEffect(() => {
    if (splash.state === 'done') {
      setGone(true);
      return;
    }
    // Reuse the decision if this effect re-runs (React StrictMode in dev mounts twice).
    const mode = splash.state === 'pending' ? decideMode() : splash.mode;
    if (splash.state === 'pending') splash.start(mode);
    if (mode === 'none') {
      setGone(true);
      return;
    }
    try {
      window.localStorage.setItem(SPLASH_SEEN_KEY, '1');
    } catch {
      /* private mode: fine, it just plays in full next time */
    }

    let dead = false;
    let skipped = false;
    let wake: (() => void) | null = null;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const sleep = (ms: number) =>
      new Promise<void>((res) => {
        if (skipped || dead) return res();
        const t = setTimeout(() => { timers.delete(t); wake = null; res(); }, ms);
        timers.add(t);
        wake = () => { clearTimeout(t); timers.delete(t); res(); };
      });
    const add = (l: L) => setLines((p) => [...p, l]);
    const setLast = (text: string) => setLines((p) => p.map((x, i) => (i === p.length - 1 ? { ...x, text } : x)));
    const type = async (text: string, kind: Kind, ms: number) => {
      add({ text: '', kind });
      for (let i = 1; i <= text.length && !skipped && !dead; i++) {
        setLast(text.slice(0, i));
        await sleep(ms + (text[i - 1] === ' ' ? 8 : 0) + ((i * 7) % 5) * 3);
      }
    };
    const leave = async (fadeMs: number) => {
      if (dead) return;
      setOut(true);
      splash.finish(); // page underneath may start animating while we fade
      await new Promise<void>((res) => timers.add(setTimeout(res, fadeMs)));
      if (!dead) setGone(true);
    };

    skip.current = () => {
      if (skipped) return;
      skipped = true;
      wake?.();
    };

    (async () => {
      if (mode === 'short') {
        await sleep(120);
        await type('MAROOF.DEV  workspace restored', 'short', 16);
        await sleep(260);
        await leave(320);
        return;
      }
      await sleep(250);
      await type('INITIALIZING MAROOF.DEV...', 'title', 25);
      await sleep(150);
      await type("Loading Maroof's Engineering Workspace...", 'load', 13);
      // subtle progress indicator, eased
      for (let p = 0; p <= 100 && !skipped && !dead; p += 6) {
        setProgress(p);
        await sleep(p < 60 ? 20 : p < 90 ? 28 : 18);
      }
      setProgress(100);
      await sleep(100);
      if (!skipped) add({ text: 'Profile module initialized.', kind: 'ok' });
      await sleep(200);
      if (!skipped) add({ text: 'Interactive terminal ready.', kind: 'ok' });
      await sleep(200);
      if (!skipped) await type("Welcome to Maroof Uddin's Portfolio.", 'welcome', 11);
      await sleep(300);
      await leave(skipped ? 220 : 450);
    })();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        skip.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      dead = true;
      window.removeEventListener('keydown', onKey);
      timers.forEach(clearTimeout);
      wake?.();
    };
  }, []);

  if (gone) return null;

  const last = lines.length - 1;
  return (
    <div
      className={`boot-splash fixed inset-0 z-[100] flex items-center justify-center bg-[#08090b] px-6 transition-opacity duration-500 ease-out ${out ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
      onClick={() => skip.current()}
      data-testid="boot-splash"
      data-state={out ? 'leaving' : lines.length ? 'running' : 'starting'}
    >
      <div className="boot-bg pointer-events-none absolute inset-0" aria-hidden />
      <p className="sr-only">Loading Maroof Uddin&apos;s portfolio</p>
      <div className="relative w-full max-w-xl font-mono text-[13px] leading-7 sm:text-sm" aria-hidden>
        {lines.map((l, i) => (
          <div key={i} className={`${tone[l.kind]} ${l.kind === 'ok' ? 'boot-line' : ''}`}>
            {l.kind === 'ok' && <span className="mr-2 text-syn-green">[ OK ]</span>}
            {l.text}
            {i === last && !out && <span className="boot-caret ml-0.5 inline-block h-[1.05em] w-[0.55em] translate-y-[0.18em] bg-mist" />}
          </div>
        ))}
        {lines.length === 0 && <span className="boot-caret inline-block h-[1.05em] w-[0.55em] translate-y-[0.18em] bg-mist" />}
        {progress !== null && lines.length > 0 && lines.length < 4 && (
          <div className="mt-1 flex items-center gap-3 text-dim">
            <div className="h-[3px] w-48 overflow-hidden rounded-full bg-ink-line sm:w-64" role="presentation">
              <div className="h-full rounded-full bg-syn-blue/80" style={{ width: `${progress}%`, transition: 'width 60ms linear' }} />
            </div>
            <span className="w-9 tabular-nums text-[11px]">{progress}%</span>
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); skip.current(); }}
        className="absolute bottom-5 right-5 min-h-11 rounded-md border border-ink-line px-3 font-mono text-[11px] text-dim transition-colors hover:border-ink-line2 hover:text-mist focus-visible:outline focus-visible:outline-1 focus-visible:outline-syn-blue"
      >
        Skip <span className="ml-1 opacity-60">Esc</span>
      </button>
    </div>
  );
}
