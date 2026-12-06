/**
 * Draws the generated portrait buffer (see scripts/make-portrait.py) in three terminal styles.
 * All drawing is local canvas work on a 112x130 thumbnail; no photograph is ever loaded.
 */
export type PortraitMode = 'halfblock' | 'pixel' | 'ascii';
export const PORTRAIT_MODES: { id: PortraitMode; label: string; hint: string }[] = [
  { id: 'halfblock', label: 'Half-block', hint: 'Colour half-block characters, two pixels per cell' },
  { id: 'pixel', label: 'Pixel', hint: 'Pixel terminal with a limited colour palette' },
  { id: 'ascii', label: 'ASCII', hint: 'Colour ASCII characters' },
];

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

/** Internal canvas width. CSS scales it down; keeps blocks crisp on high-density screens. */
export const CANVAS_W = 672;

const hex = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const css = (r: number, g: number, b: number) => `rgb(${r | 0},${g | 0},${b | 0})`;

/** Average a rectangle of the source (alpha-weighted). Returns null if mostly transparent. */
function sample(buf: Buffer, x0: number, y0: number, x1: number, y1: number): [number, number, number] | null {
  let r = 0, g = 0, b = 0, n = 0, tot = 0;
  for (let y = Math.floor(y0); y < Math.max(Math.ceil(y1), Math.floor(y0) + 1) && y < buf.h; y++) {
    for (let x = Math.floor(x0); x < Math.max(Math.ceil(x1), Math.floor(x0) + 1) && x < buf.w; x++) {
      const i = (y * buf.w + x) * 4;
      tot++;
      if (buf.rgba[i + 3] === 0) continue;
      r += buf.rgba[i]; g += buf.rgba[i + 1]; b += buf.rgba[i + 2]; n++;
    }
  }
  if (n === 0 || n / tot < 0.5) return null;
  return [r / n, g / n, b / n];
}

function setup(canvas: HTMLCanvasElement, buf: Buffer) {
  canvas.width = CANVAS_W;
  canvas.height = Math.round((CANVAS_W * buf.h) / buf.w);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas 2d context unavailable');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  return ctx;
}

/** Colour half-block: every character cell shows two vertically stacked pixels (foreground + background). */
export function drawHalfBlock(canvas: HTMLCanvasElement, buf: Buffer) {
  const ctx = setup(canvas, buf);
  const s = CANVAS_W / buf.w;
  for (let y = 0; y < buf.h; y++) {
    for (let x = 0; x < buf.w; x++) {
      const i = (y * buf.w + x) * 4;
      if (buf.rgba[i + 3] === 0) continue;
      ctx.fillStyle = css(buf.rgba[i], buf.rgba[i + 1], buf.rgba[i + 2]);
      // Overdraw by a hair so scaled-down blocks never show seams.
      ctx.fillRect(Math.floor(x * s), Math.floor(y * s), Math.ceil(s) + 0.5, Math.ceil(s) + 0.5);
    }
  }
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Pixel terminal: coarse grid, fixed colour palette, light ordered dithering, thin cell gaps. */
export function drawPixel(canvas: HTMLCanvasElement, buf: Buffer, palette: string[], cols: number) {
  const ctx = setup(canvas, buf);
  const pal = palette.map(hex);
  const cell = CANVAS_W / cols;
  const rows = Math.round(canvas.height / cell);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const c = sample(buf, (x * buf.w) / cols, (y * buf.h) / rows, ((x + 1) * buf.w) / cols, ((y + 1) * buf.h) / rows);
      if (!c) continue;
      const d = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 10;
      let best = 0, bd = Infinity;
      for (let p = 0; p < pal.length; p++) {
        const dr = c[0] + d - pal[p][0], dg = c[1] + d - pal[p][1], db = c[2] + d - pal[p][2];
        const dist = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
        if (dist < bd) { bd = dist; best = p; }
      }
      ctx.fillStyle = css(...pal[best]);
      ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
    }
  }
}

const RAMP = ' .:-=+*#%@';

/**
 * Colour ASCII: one character per cell, density follows brightness (boosted by local contrast so eyes,
 * brows, nose and beard edges stay readable); true colour per character over a dim tint of the same colour.
 */
export function drawAscii(canvas: HTMLCanvasElement, buf: Buffer, cols: number) {
  const ctx = setup(canvas, buf);
  const cw = CANVAS_W / cols;
  const ch = cw * 2;
  const rows = Math.round(canvas.height / ch);
  const cells: ([number, number, number] | null)[] = [];
  const lum: number[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const c = sample(buf, (x * buf.w) / cols, (y * buf.h) / rows, ((x + 1) * buf.w) / cols, ((y + 1) * buf.h) / rows);
      cells.push(c);
      lum.push(c ? (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255 : 0);
    }
  }
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= cols || y >= rows ? -1 : y * cols + x);
  ctx.font = `${Math.round(cw * 1.75)}px "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace`;
  ctx.textBaseline = 'top';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      const c = cells[i];
      if (!c) continue;
      let sum = 0, n = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const j = at(x + dx, y + dy);
        if (j >= 0 && cells[j]) { sum += lum[j]; n++; }
      }
      const detail = lum[i] + 1.6 * (lum[i] - sum / n);              // local contrast boost
      const t = Math.min(1, Math.max(0, (detail - 0.04) / 0.8));
      const idx = Math.round(Math.pow(t, 1.1) * (RAMP.length - 1));
      ctx.fillStyle = css(c[0] * 0.46, c[1] * 0.46, c[2] * 0.46);
      ctx.fillRect(x * cw, y * ch, cw + 0.5, ch + 0.5);
      if (idx > 0) {
        ctx.fillStyle = css(Math.min(255, c[0] * 1.35 + 34), Math.min(255, c[1] * 1.35 + 34), Math.min(255, c[2] * 1.35 + 34));
        ctx.fillText(RAMP[idx], x * cw, y * ch + ch * 0.04);
      }
    }
  }
}
