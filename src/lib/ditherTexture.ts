/**
 * Builds the two images the DitherVeil effect blends between, entirely from the small generated
 * portrait buffer (112x130, limited palette). The original photograph is never loaded or served.
 */
import type { Buffer } from './portrait';

const hex = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];

function canvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** The colour layer: the generated portrait composited on the card background and smoothly enlarged. */
export function buildColorCanvas(buf: Buffer, background: string, scale = 4): HTMLCanvasElement {
  const small = canvas(buf.w, buf.h);
  const sctx = small.getContext('2d');
  if (!sctx) throw new Error('2d canvas unavailable');
  sctx.fillStyle = background;
  sctx.fillRect(0, 0, buf.w, buf.h);
  const layer = canvas(buf.w, buf.h);
  const lctx = layer.getContext('2d')!;
  lctx.putImageData(new ImageData(new Uint8ClampedArray(buf.rgba), buf.w, buf.h), 0, 0);
  sctx.drawImage(layer, 0, 0);
  const big = canvas(buf.w * scale, buf.h * scale);
  const bctx = big.getContext('2d')!;
  bctx.imageSmoothingEnabled = true;
  bctx.imageSmoothingQuality = 'high';
  bctx.drawImage(small, 0, 0, big.width, big.height);
  return big;
}

export interface DitherOptions {
  /** Number of dither cells across. Rendered cell size is the display width divided by this. */
  columns: number;
  ink: string;
  paper: string;
  /** Tone levels: 2 = pure duotone. */
  levels?: number;
}

/** Floyd–Steinberg error-diffusion dither of the colour layer's luminance into a duotone. */
export function buildDitherCanvas(color: HTMLCanvasElement, { columns, ink, paper, levels = 2 }: DitherOptions): HTMLCanvasElement {
  const w = Math.max(24, Math.round(columns));
  const h = Math.round((w * color.height) / color.width);
  const tmp = canvas(w, h);
  const tctx = tmp.getContext('2d', { willReadFrequently: true });
  if (!tctx) throw new Error('2d canvas unavailable');
  tctx.imageSmoothingQuality = 'high';
  tctx.drawImage(color, 0, 0, w, h);
  const src = tctx.getImageData(0, 0, w, h).data;

  const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const v = (0.299 * src[i * 4] + 0.587 * src[i * 4 + 1] + 0.114 * src[i * 4 + 2]) / 255;
    // Gentle S-curve and lift so facial detail survives two tones on a dark card.
    lum[i] = Math.min(1, Math.max(0, (v - 0.5) * 1.25 + 0.5 + 0.04));
  }
  const q = Math.max(2, levels) - 1;
  const out = new Uint8ClampedArray(w * h * 4);
  const a = hex(ink);
  const b = hex(paper);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const old = lum[i];
      const nv = Math.round(old * q) / q;
      const err = old - nv;
      if (x + 1 < w) lum[i + 1] += (err * 7) / 16;
      if (y + 1 < h) {
        if (x > 0) lum[i + w - 1] += (err * 3) / 16;
        lum[i + w] += (err * 5) / 16;
        if (x + 1 < w) lum[i + w + 1] += (err * 1) / 16;
      }
      for (let k = 0; k < 3; k++) out[i * 4 + k] = a[k] + (b[k] - a[k]) * nv;
      out[i * 4 + 3] = 255;
    }
  }
  const res = canvas(w, h);
  res.getContext('2d')!.putImageData(new ImageData(out, w, h), 0, 0);
  return res;
}
