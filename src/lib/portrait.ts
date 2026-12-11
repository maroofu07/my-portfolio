/**
 * Decodes the generated portrait buffer (see scripts/make-portrait.py).
 * It is a 112x130 thumbnail; no photograph is ever loaded. The particle engine turns it into particles.
 */
export interface Buffer {
  w: number;
  h: number;
  /** RGBA, row-major. Alpha 0 = transparent (backdrop). */
  rgba: Uint8ClampedArray;
}

/** Decode base64 RGB565 (little-endian, 0x0000 = transparent). Throws if the size does not match. */
export function decodePixels(b64: string, w: number, h: number): Buffer {
  const bin = atob(b64);
  if (bin.length !== w * h * 2) throw new Error('portrait data has the wrong size');
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const v = bin.charCodeAt(i * 2) | (bin.charCodeAt(i * 2 + 1) << 8);
    if (v === 0) continue;
    const r = (v >> 11) & 31, g = (v >> 5) & 63, b = v & 31;
    rgba[i * 4] = (r << 3) | (r >> 2);
    rgba[i * 4 + 1] = (g << 2) | (g >> 4);
    rgba[i * 4 + 2] = (b << 3) | (b >> 2);
    rgba[i * 4 + 3] = 255;
  }
  return { w, h, rgba };
}
