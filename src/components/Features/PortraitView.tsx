'use client';

import { useEffect, useRef, useState } from 'react';
import { PORTRAIT_H, PORTRAIT_W } from '@/data/portrait.generated';
import { decodePixels, type Buffer } from '@/lib/portrait';
import { splash } from '@/lib/splash';
import { EyeEngine } from '@/lib/eyeEngine';
import { ParticlePortrait } from '@/lib/particlePortrait';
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

/** Picks particle count, frame rate and pixel ratio from what the device can do (desktop first, lighter on phones). */
function tier() {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = navigator.hardwareConcurrency || 8;
  const mem = nav.deviceMemory ?? 8;
  if (mem <= 2 || cores <= 2) return { density: 0.75, maxFps: 24, dprCap: 1.25, label: 'minimal' }; // fewer particles on very weak devices
  if (coarse || window.innerWidth < 640 || mem <= 4 || cores <= 4) return { density: 1, maxFps: 30, dprCap: 1.5, label: 'light' }; // phones and modest laptops: capped frame rate and pixel ratio
  return { density: 1, maxFps: 60, dprCap: 2, label: 'full' };
}

/**
 * The portrait: every pixel of a locally generated picture is a particle that flies in from a scattered position and
 * forms the face; the pointer gently pushes nearby particles away and they glide back. A separate canvas on top carries
 * the eye layer (irises that follow the cursor, blinking), which fades in once the face has formed. If WebGL is
 * unavailable the same picture is drawn by the plain 2D renderer, eyes included.
 * The data (face without irises + eye sprites) is generated from the photograph by scripts/make-portrait.py;
 * the photograph itself is never shipped. Nothing is decoded or started until the entry splash has finished.
 */
export function PortraitView({ size = 'default', className }: Props) {
  const [data, setData] = useState<{ buf: Buffer; eyes: EyeRig[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gl = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<'webgl' | '2d'>('webgl');
  const [forming, setForming] = useState(false);
  const skipRef = useRef<() => void>(() => {});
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
    const el = root.current, cv = canvas.current, glc = gl.current;
    if (!data || !el || !cv || !glc) return;
    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const t = tier();
    const dprCap = Math.min(t.dprCap, 2);
    const dpr = () => Math.min(window.devicePixelRatio || 1, dprCap);
    let particles: ParticlePortrait | null = null;
    let engine: EyeEngine;
    try {
      particles = new ParticlePortrait(glc, data.buf, { reduced: reduceMq.matches, density: t.density, maxFps: t.maxFps, keepClear: data.eyes.map((e) => e.c as [number, number]) });
    } catch {
      particles = null;
    }
    try {
      engine = new EyeEngine(cv, data.buf, data.eyes, { reduced: reduceMq.matches, overlay: !!particles });
    } catch {
      particles?.destroy();
      setFailed(true);
      return;
    }
    setMode(particles ? 'webgl' : '2d');
    el.dataset.mode = particles ? 'webgl' : '2d';
    el.dataset.tier = t.label;
    el.dataset.maxFps = String(t.maxFps);
    el.dataset.particles = String(particles?.count ?? 0);
    el.dataset.phase = particles && !particles.settled ? 'forming' : 'settled';
    setForming(!!particles && !particles.settled);
    skipRef.current = () => particles?.skip();
    if (particles) {
      particles.onProgress = (p, done) => {
        el.dataset.progress = p.toFixed(2);
        if (done) { el.dataset.phase = 'settled'; setForming(false); }
      };
    }
    const size = () => {
      const w = el.clientWidth;
      engine.resize(w, dpr());
      particles?.resize(w, dpr());
    };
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
    const io = new IntersectionObserver(([e]) => { engine.setVisible(e.isIntersecting); particles?.setVisible(e.isIntersecting); }, { threshold: 0.01 });
    io.observe(el);
    const onVis = () => { engine.setTabHidden(document.hidden); particles?.setTabHidden(document.hidden); };
    document.addEventListener('visibilitychange', onVis);
    const onReduce = () => { engine.setReduced(reduceMq.matches); particles?.setReduced(reduceMq.matches); };
    reduceMq.addEventListener('change', onReduce);

    // Pointer: the eyes follow it anywhere on the page; particles are pushed only when it is over or near the portrait.
    let releaseTimer: ReturnType<typeof setTimeout> | undefined;
    const aim = (x: number, y: number) => {
      const r = cv.getBoundingClientRect();
      if (!r.width) return;
      const [fx, fy] = engine.eyeCentre;
      const dx = (x - (r.left + fx * r.width)) / Math.max(260, window.innerWidth * 0.32);
      const dy = (y - (r.top + fy * r.height)) / Math.max(220, window.innerHeight * 0.4);
      engine.look(Math.tanh(1.7 * dx), Math.tanh(1.7 * dy));
      if (particles) {
        const u = (x - r.left) / r.width, v = (y - r.top) / r.height;
        const near = u > -0.12 && u < 1.12 && v > -0.12 && v < 1.12;
        particles.push(near ? u : null, near ? v : null);
      }
    };
    const rest = () => { engine.look(null, null); particles?.push(null, null); };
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
      skipRef.current = () => {};
      engine.destroy();
      particles?.destroy();
    };
  }, [data]);

  if (failed) {
    return (
      <figure role="img" aria-label="Placeholder terminal sketch" className="m-0">
        <pre aria-hidden="true" className="m-0 font-mono text-[12px] leading-[14px] text-syn-green">{FALLBACK.join('\n')}</pre>
        <figcaption className="mt-1 text-xs text-muted">portrait unavailable</figcaption>
      </figure>
    );
  }

  return (
    <figure className={cn('m-0 w-full', size === 'default' && 'max-w-[480px] 2xl:max-w-[540px]', size === 'compact' && 'max-w-[190px]', className)}>
      <div
        ref={root}
        role="img"
        aria-label="Portrait of Maroof Uddin, formed from particles. Moving the pointer over it nudges them, his eyes follow your cursor and he blinks now and then."
        data-testid="live-portrait"
        data-ready={ready ? 'true' : 'false'}
        className="relative w-full select-none overflow-hidden rounded-md"
        style={{ aspectRatio: `${PORTRAIT_W} / ${PORTRAIT_H}` }}
      >
        <canvas ref={gl} data-testid="portrait-particles" aria-hidden="true" className={cn('absolute inset-0 h-full w-full transition-opacity duration-500', ready && mode === 'webgl' ? 'opacity-100' : 'opacity-0')} />
        <canvas
          ref={canvas}
          data-testid="portrait-eyes"
          aria-hidden="true"
          className={cn('absolute inset-0 h-full w-full transition-opacity duration-700', ready && (mode === '2d' || !forming) ? 'opacity-100' : 'opacity-0')}
        />
        {forming && (
          <button
            type="button"
            data-testid="portrait-skip"
            onClick={() => skipRef.current()}
            className="absolute bottom-1.5 right-1.5 inline-flex min-h-11 items-center rounded-md bg-term/70 px-2.5 text-xs text-muted backdrop-blur-sm hover:text-strong focus-visible:outline-offset-2 lg:min-h-0 lg:py-1"
          >
            Skip animation
          </button>
        )}
      </div>
    </figure>
  );
}
