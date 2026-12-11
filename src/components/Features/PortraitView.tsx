'use client';

import { useEffect, useRef, useState } from 'react';
import { PORTRAIT_H, PORTRAIT_W } from '@/data/portrait.generated';
import { decodePixels, type Buffer } from '@/lib/portrait';
import { splash } from '@/lib/splash';
import { ParticleEngine, type AnimateMode, type Phase } from '@/lib/particleEngine';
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
  /** full: scatter then assemble (~2.5s); quick: short assembly for returning visits; none/false: already assembled. */
  animate?: AnimateMode | boolean;
  /** default: up to 480px; compact: small thumbnail; fill: the width of its container. */
  size?: 'default' | 'compact' | 'fill';
  className?: string;
}

const norm = (a: Props['animate']): AnimateMode => (a === false ? 'none' : a === true || a === undefined ? 'full' : a);

/**
 * The portrait: ~thousands of independent particles that assemble into a face, stay subtly alive,
 * and react to the pointer or a touch. Particle data comes only from the small generated portrait
 * buffer; the original photograph is never shipped.
 */
export function PortraitView({ animate = 'full', size = 'default', className }: Props) {
  const mode = norm(animate);
  const [buf, setBuf] = useState<Buffer | null>(null);
  const [failed, setFailed] = useState(false);
  const [phase, setPhase] = useState<Phase | 'loading'>('loading');
  const [count, setCount] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);

  // Nothing is decoded until the portrait is actually near the viewport (keeps the hidden mobile hero idle on desktop).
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
    // Do not start assembling underneath the entry splash.
    splash.whenDone()
      .then(() => import('@/data/portrait.pixels.generated'))
      .then((m) => alive && setBuf(decodePixels(m.default, PORTRAIT_W, PORTRAIT_H)))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [active]);

  useEffect(() => {
    const el = root.current, cv = canvas.current;
    if (!buf || !el || !cv) return;
    let engine: ParticleEngine;
    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const light = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 640;
    try {
      engine = new ParticleEngine(cv, buf, { animate: mode, reduced: reduceMq.matches, light, onPhase: setPhase });
    } catch {
      setFailed(true);
      return;
    }
    setCount(engine.count);
    const dprCap = light ? 1.5 : 2;
    const size = () => engine.resize(el.clientWidth, Math.min(window.devicePixelRatio || 1, dprCap));
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => engine.setVisible(e.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    const onVis = () => engine.setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    const onReduce = () => engine.setReduced(reduceMq.matches);
    reduceMq.addEventListener('change', onReduce);

    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && !(e.buttons & 1) && e.pressure === 0) return;
      const [x, y] = local(e);
      engine.pointer(x, y, true);
    };
    const onDown = (e: PointerEvent) => { const [x, y] = local(e); engine.pointer(x, y, true); engine.ripple(x, y); };
    const onUp = (e: PointerEvent) => { if (e.pointerType !== 'mouse') engine.pointer(-1e4, -1e4, false); };
    const onLeave = () => engine.pointer(-1e4, -1e4, false);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onLeave);
    el.addEventListener('pointerleave', onLeave);

    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      reduceMq.removeEventListener('change', onReduce);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onLeave);
      el.removeEventListener('pointerleave', onLeave);
      engine.destroy();
    };
    // The engine is created once per portrait; `mode` is the initial animation request only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buf]);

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
        aria-label="Particle portrait of Maroof Uddin. Move the pointer over it, or touch it, and the particles react."
        data-testid="particle-portrait"
        data-phase={phase}
        data-particles={count}
        className="relative w-full select-none overflow-hidden rounded-md"
        style={{ aspectRatio: `${PORTRAIT_W} / ${PORTRAIT_H}`, touchAction: 'pan-y' }}
      >
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      </div>
    </figure>
  );
}
