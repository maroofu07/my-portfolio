'use client';

import { useEffect, useRef, useState } from 'react';
import { PORTRAIT_H, PORTRAIT_PALETTE, PORTRAIT_W } from '@/data/portrait.generated';
import { usePortraitMode } from '@/hooks/usePortraitMode';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { decodePixels, drawAscii, drawHalfBlock, drawPixel, PORTRAIT_MODES, type Buffer, type PortraitMode } from '@/lib/portrait';
import { cn } from '@/lib/utils';

/** Shown if the portrait data or the canvas renderer fails. */
const FALLBACK = [
  '      .-""""-.',
  '     /  .--.  \\',
  '    |  |    |  |',
  '    |  |____|  |',
  '     \\        /',
  "      '------'",
];

interface Props {
  /** Play the top-to-bottom "rendering" reveal. */
  animate?: boolean;
  /** Hide the style selector (e.g. in tight spaces). */
  showControls?: boolean;
}

/**
 * Terminal portrait generated locally from the owner's photograph (scripts/make-portrait.py).
 * Three styles share one small pixel buffer: colour half-block (default), pixel terminal, colour ASCII.
 */
export function PortraitView({ animate = true, showControls = true }: Props) {
  const compact = useMediaQuery('(max-width: 639px)');
  const [mode, setMode] = usePortraitMode();
  const [buf, setBuf] = useState<Buffer | null>(null);
  const [failed, setFailed] = useState(false);
  const canvases = useRef<Partial<Record<PortraitMode, HTMLCanvasElement | null>>>({});
  const drawn = useRef<Partial<Record<PortraitMode, string>>>({});

  // The pixel data is a separate chunk, loaded on demand so it never blocks first paint.
  useEffect(() => {
    let alive = true;
    import('@/data/portrait.pixels.generated')
      .then((m) => {
        if (alive) setBuf(decodePixels(m.default, PORTRAIT_W, PORTRAIT_H));
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  // Draw the active style the first time it is shown (and again if the density changes).
  useEffect(() => {
    if (!buf) return;
    const canvas = canvases.current[mode];
    if (!canvas) return;
    const key = compact ? 'compact' : 'full';
    if (drawn.current[mode] === key) return;
    try {
      if (mode === 'halfblock') drawHalfBlock(canvas, buf);
      else if (mode === 'pixel') drawPixel(canvas, buf, PORTRAIT_PALETTE, compact ? 48 : 64);
      else drawAscii(canvas, buf, compact ? 104 : 120);
      drawn.current[mode] = key;
    } catch {
      setFailed(true);
    }
  }, [buf, mode, compact]);

  if (failed) {
    return (
      <figure role="img" aria-label="Placeholder terminal sketch" className="m-0">
        <pre aria-hidden="true" className="m-0 font-mono text-[12px] leading-[14px] text-[#7CC68A]">{FALLBACK.join('\n')}</pre>
        <figcaption className="mt-1 text-xs text-muted">portrait unavailable</figcaption>
      </figure>
    );
  }

  return (
    <figure className="m-0 w-full max-w-[480px]">
      <div
        role="img"
        aria-label={`Terminal-style colour portrait of Maroof Uddin (${PORTRAIT_MODES.find((m) => m.id === mode)?.label.toLowerCase()} style)`}
        className={cn('relative w-full overflow-hidden', animate && buf && 'portrait-reveal')}
        style={{ aspectRatio: `${PORTRAIT_W} / ${PORTRAIT_H}` }}
      >
        {PORTRAIT_MODES.map((m) => (
          <canvas
            key={m.id}
            ref={(el) => {
              canvases.current[m.id] = el;
            }}
            aria-hidden="true"
            className={cn('portrait-canvas absolute inset-0 h-full w-full', mode === m.id ? 'opacity-100' : 'pointer-events-none opacity-0')}
          />
        ))}
      </div>
      {showControls && (
        <div role="radiogroup" aria-label="Portrait style" className="mt-3 flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
          <span className="mr-1 text-muted">style</span>
          {PORTRAIT_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              title={m.hint}
              onClick={() => setMode(m.id)}
              className={cn(
                'rounded-sm border px-2 py-1 transition-colors',
                mode === m.id ? 'border-status bg-status/20 text-fg' : 'border-line text-muted hover:text-fg',
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}
