'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PORTRAIT_H, PORTRAIT_W } from '@/data/portrait.generated';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { decodePixels, type Buffer } from '@/lib/portrait';
import { buildColorCanvas, buildDitherCanvas } from '@/lib/ditherTexture';
import { cn } from '@/lib/utils';
import { DitherVeil } from './DitherVeil';
import { PortraitView } from './PortraitView';

const BG = '#0C0C0C';
const INK = '#0E1114';
const PAPER = '#D6D0C4';
const PIXEL_SIZE = 4;

const ALT = 'Portrait of Maroof Uddin, shown as a dithered pixel illustration. Move the pointer or tap to reveal the colour version.';

/** 2D (no WebGL) version of the same two layers: used if WebGL is unavailable or fails. */
function Static2D({ color, dither, revealed }: { color: HTMLCanvasElement; dither: HTMLCanvasElement; revealed: boolean }) {
  const a = useRef<HTMLCanvasElement>(null);
  const b = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    for (const [ref, src] of [[a, dither], [b, color]] as const) {
      const c = ref.current;
      if (!c) continue;
      c.width = src.width;
      c.height = src.height;
      const ctx = c.getContext('2d');
      if (!ctx) continue;
      ctx.imageSmoothingEnabled = src === color;
      ctx.drawImage(src, 0, 0);
    }
  }, [color, dither]);
  return (
    <div className="relative h-full w-full" data-testid="dither-fallback">
      <canvas ref={a} aria-hidden className="absolute inset-0 h-full w-full [image-rendering:pixelated]" />
      <canvas ref={b} aria-hidden className={cn('absolute inset-0 h-full w-full transition-opacity duration-500 motion-reduce:transition-none', revealed ? 'opacity-100' : 'opacity-0')} />
    </div>
  );
}

interface Props {
  className?: string;
  /** Force the non-WebGL path (used by tests and as a safety valve). */
  forceFallback?: boolean;
}

/**
 * Interactive profile portrait: a Floyd–Steinberg dithered pixel portrait that reveals colour under the
 * pointer (DitherVeil). Built only from the generated portrait buffer: no photograph is loaded.
 */
export function DitherPortrait({ className, forceFallback = false }: Props) {
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const [buf, setBuf] = useState<Buffer | null>(null);
  const [dataFailed, setDataFailed] = useState(false);
  const [glFailed, setGlFailed] = useState(forceFallback);
  const [revealed, setRevealed] = useState(false);
  const root = useRef<HTMLElement>(null);
  // Nothing is decoded or sent to the GPU until the portrait is actually on screen. This also keeps the
  // hidden mobile hero (display:none on desktop) from ever starting a second WebGL renderer.
  const [active, setActive] = useState(false);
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
    import('@/data/portrait.pixels.generated')
      .then((m) => alive && setBuf(decodePixels(m.default, PORTRAIT_W, PORTRAIT_H)))
      .catch(() => alive && setDataFailed(true));
    return () => {
      alive = false;
    };
  }, [active]);

  const color = useMemo(() => {
    if (!buf) return null;
    try {
      return buildColorCanvas(buf, BG, 4);
    } catch {
      return null;
    }
  }, [buf]);

  const makeDither = useCallback(
    (displayWidth: number) => buildDitherCanvas(color!, { columns: Math.min(PORTRAIT_W * 2, displayWidth / PIXEL_SIZE), ink: INK, paper: PAPER, levels: 2 }),
    [color],
  );
  const fallbackDither = useMemo(() => (color && glFailed ? makeDither(400) : null), [color, glFailed, makeDither]);
  const onFail = useCallback(() => setGlFailed(true), []);

  if (dataFailed || (buf && !color)) return <PortraitView animate={false} size="fill" />;

  return (
    <figure ref={root} className={cn('m-0 w-full', className)}>
      <div
        role="img"
        aria-label={ALT}
        data-testid="dither-portrait"
        data-engine={color ? (glFailed ? '2d' : 'webgl') : 'loading'}
        className="relative w-full overflow-hidden rounded-2xl border border-ink-line2 bg-term shadow-[0_0_0_1px_rgba(78,201,176,0.06),0_16px_40px_-18px_rgba(0,0,0,0.9)]"
        style={{ aspectRatio: `${PORTRAIT_W} / ${PORTRAIT_H}` }}
      >
        {color && !glFailed && (
          <DitherVeil
            key="gl"
            className="h-full w-full"
            colorSource={color}
            makeDither={makeDither}
            revealRadius={160}
            softness={0.6}
            linger={0.9}
            rimColor="#4EC9B0"
            rimThickness={3}
            clickBurst
            revealed={revealed}
            onRevealedChange={setRevealed}
            onFail={onFail}
          />
        )}
        {color && glFailed && fallbackDither && <Static2D color={color} dither={fallbackDither} revealed={revealed} />}
        {!color && <div className="h-full w-full animate-pulse bg-ink-800/40" aria-hidden />}
      </div>
      <figcaption className="mt-2.5 flex items-center justify-between gap-3 font-mono text-[11px] text-dim">
        <span>{finePointer ? 'hover the portrait to reveal colour' : 'tap the portrait to reveal colour'}</span>
        <button
          type="button"
          aria-pressed={revealed}
          onClick={() => setRevealed((v) => !v)}
          className="min-h-10 rounded-md border border-ink-line2 px-3 text-mist transition-colors hover:border-mist/50 hover:text-snow lg:min-h-0 lg:rounded-sm lg:px-2 lg:py-1"
        >
          {revealed ? 'Show dithered' : 'Show colour'}
        </button>
      </figcaption>
    </figure>
  );
}
