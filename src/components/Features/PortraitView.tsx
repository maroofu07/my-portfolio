'use client';

import { useEffect, useRef, useState } from 'react';
import { PORTRAIT_H, PORTRAIT_W } from '@/data/portrait.generated';
import { decodePixels, type Buffer } from '@/lib/portrait';
import { splash } from '@/lib/splash';
import { EyeEngine } from '@/lib/eyeEngine';
import type { EyeRig } from '@/data/portrait.eyes.generated';
import { cn } from '@/lib/utils';

/** Shown if the portrait data or canvas fails. */
const FALLBACK = [
  '      .-""""-.',
  '     /  .--.  \\',
  '    |  |    |  |',
  '    |  |____|  |',
  '     \\        /',
  "      '------'",
];

interface Props {
  /** default: up to 480px; compact: small thumbnail; fill: the width of its container. */
  size?: 'default' | 'compact' | 'fill';
  className?: string;
}

/**
 * The portrait: a stylised, locally generated picture whose eyes follow the cursor and blink now and then.
 * Only the irises and eyelids move; the face is a fixed bitmap. The data (face without irises + eye sprites)
 * is generated from the photograph by scripts/make-portrait.py; the photograph itself is never shipped.
 * Nothing is decoded or started until the entry splash has finished.
 */
export function PortraitView({ size = 'default', className }: Props) {
  const [data, setData] = useState<{ buf: Buffer; eyes: EyeRig[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);

  // Nothing is fetched until the portrait is near the viewport (keeps the hidden mobile hero idle on desktop).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setActive(true); io.disconnect(); } }, { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!active) return;
    let alive = true;
    // Gate: no fetching, decoding or initialisation while the entry splash is on screen.
    splash.whenDone()
      .then(() => Promise.all([import('@/data/portrait.pixels.generated'), import('@/data/portrait.eyes.generated')]))
      .then(([px, ey]) => alive && setData({ buf: decodePixels(px.default, PORTRAIT_W, PORTRAIT_H), eyes: ey.EYES }))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [active]);

  useEffect(() => {
    const el = root.current, cv = canvas.current;
    if (!data || !el || !cv) return;
    let engine: EyeEngine;
    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    try {
      engine = new EyeEngine(cv, data.buf, data.eyes, { reduced: reduceMq.matches });
    } catch {
      setFailed(true);
      return;
    }
    const dprCap = window.matchMedia('(pointer: coarse)').matches ? 1.5 : 2;
    const size = () => engine.resize(el.clientWidth, Math.min(window.devicePixelRatio || 1, dprCap));
    size();
    engine.onFrame = () => {
      el.dataset.gazeX = engine.gx.toFixed(3);
      el.dataset.gazeY = engine.gy.toFixed(3);
      el.dataset.blink = engine.blink.toFixed(2);
    };
    el.dataset.gazeX = '0.000';
    el.dataset.gazeY = '0.000';
    el.dataset.blink = '0.00';
    setReady(true);
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => engine.setVisible(e.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    const onVis = () => engine.setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    const onReduce = () => engine.setReduced(reduceMq.matches);
    reduceMq.addEventListener('change', onReduce);

    // Gaze: follows the pointer anywhere on the page, relative to where the eyes are.
    let releaseTimer: ReturnType<typeof setTimeout> | undefined;
    const aim = (x: number, y: number) => {
      const r = cv.getBoundingClientRect();
      if (!r.width) return;
      const [fx, fy] = engine.eyeCentre;
      const dx = (x - (r.left + fx * r.width)) / Math.max(260, window.innerWidth * 0.32);
      const dy = (y - (r.top + fy * r.height)) / Math.max(220, window.innerHeight * 0.4);
      engine.look(Math.tanh(1.7 * dx), Math.tanh(1.7 * dy));
    };
    const rest = () => engine.look(null, null);
    const onMove = (e: PointerEvent) => {
      clearTimeout(releaseTimer);
      aim(e.clientX, e.clientY);
      if (e.pointerType === 'touch') releaseTimer = setTimeout(rest, 1400);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') releaseTimer = setTimeout(rest, 1400);
    };
    const onLeaveDoc = (e: MouseEvent) => { if (!e.relatedTarget) rest(); };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', rest);
    window.addEventListener('blur', rest);
    document.documentElement.addEventListener('mouseleave', onLeaveDoc);

    return () => {
      clearTimeout(releaseTimer);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      reduceMq.removeEventListener('change', onReduce);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', rest);
      window.removeEventListener('blur', rest);
      document.documentElement.removeEventListener('mouseleave', onLeaveDoc);
      engine.destroy();
    };
  }, [data]);

  if (failed) {
    return (
      <figure role="img" aria-label="Placeholder terminal sketch" className="m-0">
        <pre aria-hidden="true" className="m-0 font-mono text-[12px] leading-[14px] text-[#7CC68A]">{FALLBACK.join('\n')}</pre>
        <figcaption className="mt-1 text-xs text-muted">portrait unavailable</figcaption>
      </figure>
    );
  }

  return (
    <figure className={cn('m-0 w-full', size === 'default' && 'max-w-[480px] 2xl:max-w-[540px]', size === 'compact' && 'max-w-[190px]', className)}>
      <div
        ref={root}
        role="img"
        aria-label="Portrait of Maroof Uddin. His eyes follow your cursor and he blinks now and then."
        data-testid="live-portrait"
        data-ready={ready ? 'true' : 'false'}
        className="relative w-full select-none overflow-hidden rounded-md"
        style={{ aspectRatio: `${PORTRAIT_W} / ${PORTRAIT_H}` }}
      >
        <canvas ref={canvas} aria-hidden="true" className={cn('absolute inset-0 h-full w-full transition-opacity duration-500', ready ? 'opacity-100' : 'opacity-0')} />
      </div>
    </figure>
  );
}
