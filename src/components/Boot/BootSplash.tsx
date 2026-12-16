'use client';

import { useEffect, useRef, useState } from 'react';
import { SPLASH_SEEN_KEY, splash, type SplashMode } from '@/lib/splash';

import { site } from '@/data/site';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function decideMode(): SplashMode {
  if (reduced()) return 'none';
  try {
    return window.localStorage.getItem(SPLASH_SEEN_KEY) === '1' ? 'short' : 'full';
  } catch {
    return 'full';
  }
}

/**
 * Entry splash: the MAROOF.DEV wordmark, a one-line prompt and a hairline rail, then a fade into the IDE.
 * Nothing here pretends to be a system check: the rail is a timed entrance, not a progress readout, and the
 * only status text says what is really happening (the workspace is opening).
 * First visit ~2s, returning visits ~0.8s, reduced motion none. Skippable (click, Esc, Enter, Space or the button).
 * The server renders the opaque overlay so there is no flash of the page; CSS hides it without JS and, as a
 * last resort, fades it out on its own if scripts never start.
 */
export function BootSplash() {
  const [text, setText] = useState('');
  const [shown, setShown] = useState(false);
  const [full, setFull] = useState(false);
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
    const type = async (line: string, ms: number) => {
      for (let i = 1; i <= line.length && !skipped && !dead; i++) {
        setText(line.slice(0, i));
        await sleep(ms + ((i * 7) % 5) * 3);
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
      setShown(true);
      if (mode === 'short') {
        await sleep(150);
        await type('welcome back', 22);
        await sleep(300);
        await leave(320);
        return;
      }
      setFull(true);
      await sleep(380);
      await type('opening workspace', 24);
      await sleep(1100); // lets the rail finish its sweep
      await leave(skipped ? 220 : 420);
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

  return (
    <div
      className={`boot-splash fixed inset-0 z-[100] flex items-center justify-center bg-[#08090b] px-6 transition-opacity duration-500 ease-out ${out ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
      onClick={() => skip.current()}
      data-theme="dark"
      data-testid="boot-splash"
      data-state={out ? 'leaving' : shown ? 'running' : 'starting'}
    >
      <div className="boot-bg pointer-events-none absolute inset-0" aria-hidden />
      <p className="sr-only">Loading Maroof Uddin&apos;s portfolio</p>
      <div className="relative w-full max-w-[19rem] font-mono" aria-hidden>
        <div className={`flex items-center gap-3 ${shown ? 'boot-rise' : 'opacity-0'}`}>
          <svg width="26" height="26" viewBox="0 0 18 18" className="shrink-0">
            <rect width="18" height="18" rx="4" fill="#007ACC" />
            <path d="M5 13V5l4 5 4-5v8" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          <span className="text-[22px] font-semibold leading-none tracking-[0.12em] text-snow sm:text-[26px]">{site.brand}</span>
        </div>
        <p className={`mt-3 text-[12px] leading-5 tracking-wide text-dim sm:text-[13px] ${shown ? 'boot-rise' : 'opacity-0'}`} style={{ animationDelay: '90ms' }}>
          {site.name} · {site.role}
        </p>
        <div className="mt-7 h-px w-full overflow-hidden bg-ink-line" role="presentation">
          {full && <div className="boot-rail h-full bg-syn-blue" />}
        </div>
        <p className="mt-3 h-6 text-[12px] leading-6 text-mist sm:text-[13px]">
          {text && <span className="text-dim">$ </span>}
          {text}
          {shown && !out && <span className="boot-caret ml-0.5 inline-block h-[1.05em] w-[0.5em] translate-y-[0.18em] bg-mist" />}
        </p>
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
