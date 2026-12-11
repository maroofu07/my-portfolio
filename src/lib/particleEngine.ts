/**
 * Living particle portrait (Canvas 2D, no dependencies).
 *
 * Every visible dot is an independent particle with its own position, velocity and spring. Home positions
 * and colours come from the small generated portrait buffer (see scripts/make-portrait.py); no photograph
 * is ever loaded. Particles start scattered, spring into place, then stay subtly alive. Near the pointer
 * they are pushed away and a soft light follows it; they spring back when it leaves.
 */
import type { Buffer } from './portrait';

export type Phase = 'scattered' | 'assembling' | 'assembled' | 'static';
export type AnimateMode = 'full' | 'quick' | 'none';

export interface EngineOptions {
  animate: AnimateMode;
  reduced: boolean;
  /** Lower particle count and no bloom on small / touch devices. */
  light: boolean;
  onPhase?: (p: Phase) => void;
}

const rand = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export class ParticleEngine {
  readonly count: number;
  phase: Phase = 'scattered';

  private ctx: CanvasRenderingContext2D;
  private hx: Float32Array; private hy: Float32Array;
  private col: Uint16Array; private rad: Uint8Array;
  private dly: Float32Array; private ph1: Float32Array; private ph2: Float32Array;
  private px: Float32Array; private py: Float32Array; private vx: Float32Array; private vy: Float32Array;
  private sprites = new Map<number, HTMLCanvasElement>();
  private bloom: HTMLCanvasElement | null = null;

  private W = 0; private H = 0; private s = 1; private dpr = 1;
  private sized = false;
  private raf = 0; private running = false; private visible = false; private tabHidden = false; private destroyed = false;
  private t = 0; private last = 0; private lastDraw = 0;
  private reduced: boolean;
  private animate: AnimateMode;
  private timeScale: number;
  private maxDelay = 0;
  private ptr = { x: -1e5, y: -1e5, tx: -1e5, ty: -1e5, strength: 0, active: false };
  private ripples: { x: number; y: number; t: number }[] = [];

  constructor(private canvas: HTMLCanvasElement, private buf: Buffer, private opts: EngineOptions) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2d canvas unavailable');
    this.ctx = ctx;
    this.reduced = opts.reduced;
    this.animate = opts.animate;
    this.timeScale = opts.animate === 'quick' ? 0.45 : 1;

    // --- build particles from opaque portrait pixels
    const density = opts.light ? 0.8 : 1;
    const r = rand(1337);
    const hx: number[] = [], hy: number[] = [], col: number[] = [], rad: number[] = [], dly: number[] = [];
    const cx = buf.w / 2, cy = buf.h * 0.45;
    for (let y = 0; y < buf.h; y++) {
      for (let x = 0; x < buf.w; x++) {
        const i = (y * buf.w + x) * 4;
        if (buf.rgba[i + 3] === 0) continue;
        if (density < 1 && r() > density) continue;
        hx.push(x + 0.5 + (r() - 0.5) * 0.7);
        hy.push(y + 0.5 + (r() - 0.5) * 0.7);
        col.push(((buf.rgba[i] >> 3) << 10) | ((buf.rgba[i + 1] >> 3) << 5) | (buf.rgba[i + 2] >> 3));
        rad.push(r() < 0.25 ? 0 : r() < 0.7 ? 1 : 2);
        const d = Math.hypot((x - cx) / buf.w, (y - cy) / buf.h) / 0.7;
        dly.push((d * 0.55 + r() * 0.45) * this.timeScale);
      }
    }
    this.count = hx.length;
    this.hx = Float32Array.from(hx); this.hy = Float32Array.from(hy);
    this.col = Uint16Array.from(col); this.rad = Uint8Array.from(rad); this.dly = Float32Array.from(dly);
    this.ph1 = Float32Array.from(hx, () => r() * 6.283); this.ph2 = Float32Array.from(hx, () => r() * 6.283);
    this.px = new Float32Array(this.count); this.py = new Float32Array(this.count);
    this.vx = new Float32Array(this.count); this.vy = new Float32Array(this.count);
    for (let i = 0; i < this.count; i++) this.maxDelay = Math.max(this.maxDelay, this.dly[i]);
    this.rng = r;
  }
  private rng: () => number;

  // ------------------------------------------------------------------ public API

  /** Call when the canvas CSS size changes. */
  resize(cssWidth: number, dpr: number) {
    if (this.destroyed || cssWidth < 8) return;
    this.dpr = dpr;
    const W = Math.round(cssWidth * dpr);
    const H = Math.round((W * this.buf.h) / this.buf.w);
    if (W === this.W) return;
    const ratio = this.sized ? W / this.W : 1;
    this.canvas.width = W; this.canvas.height = H;
    this.W = W; this.H = H; this.s = W / this.buf.w;
    this.sprites.clear();
    if (!this.opts.light) {
      this.bloom = this.bloom ?? document.createElement('canvas');
      this.bloom.width = Math.max(8, Math.round(W / 4)); this.bloom.height = Math.max(8, Math.round(H / 4));
    }
    if (!this.sized) {
      const settled = this.animate === 'none' || this.reduced;
      for (let i = 0; i < this.count; i++) {
        if (settled) { this.px[i] = this.hx[i] * this.s; this.py[i] = this.hy[i] * this.s; }
        else { this.px[i] = this.rng() * W; this.py[i] = this.rng() * H; this.vx[i] = (this.rng() - 0.5) * 0.04 * W; this.vy[i] = (this.rng() - 0.5) * 0.04 * W; }
      }
      this.sized = true;
      this.setPhase(settled ? (this.reduced ? 'static' : 'assembled') : 'scattered');
    } else {
      for (let i = 0; i < this.count; i++) { this.px[i] *= ratio; this.py[i] *= ratio; this.vx[i] *= ratio; this.vy[i] *= ratio; }
    }
    this.drawNow();
    this.kick();
  }

  setVisible(v: boolean) { this.visible = v; if (v) this.kick(); else this.halt(); }
  setTabHidden(h: boolean) { this.tabHidden = h; if (h) this.halt(); else this.kick(); }
  setReduced(r: boolean) {
    this.reduced = r;
    if (r) { this.halt(); this.snapToHome(); this.setPhase('static'); this.drawNow(); }
    else { if (this.phase === 'static') this.setPhase('assembled'); this.kick(); }
  }

  /** x, y in CSS pixels relative to the canvas. */
  pointer(x: number, y: number, active: boolean) {
    if (this.reduced || this.destroyed) return;
    const d = this.dpr;
    this.ptr.tx = x * d; this.ptr.ty = y * d;
    if (active && !this.ptr.active && this.ptr.strength < 0.05) { this.ptr.x = this.ptr.tx; this.ptr.y = this.ptr.ty; }
    this.ptr.active = active;
    this.kick();
  }

  ripple(x: number, y: number) {
    if (this.reduced || this.destroyed) return;
    this.ripples.push({ x: x * this.dpr, y: y * this.dpr, t: 0 });
    if (this.ripples.length > 3) this.ripples.shift();
    this.kick();
  }

  destroy() {
    this.destroyed = true;
    this.halt();
    this.sprites.clear();
    this.bloom = null;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  // ------------------------------------------------------------------ loop control

  private canRun() { return !this.destroyed && this.visible && !this.tabHidden && !this.reduced && this.sized; }
  private halt() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; this.running = false; }
  private kick() {
    if (!this.canRun() || this.running) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }
  private setPhase(p: Phase) { if (this.phase !== p) { this.phase = p; this.opts.onPhase?.(p); } }
  private snapToHome() { for (let i = 0; i < this.count; i++) { this.px[i] = this.hx[i] * this.s; this.py[i] = this.hy[i] * this.s; this.vx[i] = 0; this.vy[i] = 0; } }

  private frame = (now: number) => {
    this.raf = 0;
    if (!this.canRun()) { this.running = false; return; }
    const interacting = this.ptr.active || this.ptr.strength > 0.01 || this.ripples.length > 0;
    const idle = this.phase === 'assembled' && !interacting;
    // Idle shimmer runs at ~30fps; interaction and assembly use full frame rate.
    if (idle && now - this.lastDraw < 30) { this.raf = requestAnimationFrame(this.frame); return; }
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now; this.lastDraw = now;
    this.step(dt);
    this.draw();
    this.raf = requestAnimationFrame(this.frame);
  };

  // ------------------------------------------------------------------ simulation

  private step(dt: number) {
    if (dt <= 0) return;
    this.t += dt;
    const { W, s, t } = this;
    const n = this.count;
    const px = this.px, py = this.py, vx = this.vx, vy = this.vy;
    const idleAmp = 0.28 * s;                       // gentle drift, a fraction of one dot
    const k = 40, c = 8.5;                          // spring stiffness / damping (slightly under-damped: organic settle)
    const settle = smooth(0, 0.5, t);               // dots fade in and ramp their spring gently

    // pointer follows smoothly; strength eases in/out (this is the "recovery" time)
    const p = this.ptr;
    const kp = 1 - Math.exp(-dt * 18);
    p.x += (p.tx - p.x) * kp; p.y += (p.ty - p.y) * kp;
    p.strength = p.active ? Math.min(1, p.strength + dt / 0.2) : Math.max(0, p.strength - dt / 0.5);
    const R = 0.2 * W, R2 = R * R, F = 2.1 * W * p.strength;
    const useP = p.strength > 0.005;

    for (const rp of this.ripples) rp.t += dt;
    this.ripples = this.ripples.filter((rp) => rp.t < 0.9);
    const rippleSpeed = 0.9 * W;

    let pending = 0;
    for (let i = 0; i < n; i++) {
      if (t < this.dly[i]) {
        // still scattered: drift
        pending++;
        px[i] += vx[i] * dt; py[i] += vy[i] * dt;
        if (px[i] < 0 || px[i] > W) vx[i] = -vx[i];
        if (py[i] < 0 || py[i] > this.H) vy[i] = -vy[i];
        continue;
      }
      const sinceStart = t - this.dly[i];
      const ramp = smooth(0, 0.35 * this.timeScale + 0.01, sinceStart);
      if (sinceStart < 1.4 * this.timeScale) pending++;
      const tx = this.hx[i] * s + Math.sin(t * 0.9 + this.ph1[i]) * idleAmp;
      const ty = this.hy[i] * s + Math.cos(t * 0.8 + this.ph2[i]) * idleAmp;
      let ax = k * ramp * (tx - px[i]) - c * vx[i];
      let ay = k * ramp * (ty - py[i]) - c * vy[i];
      if (useP) {
        const dx = px[i] - p.x, dy = py[i] - p.y, d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0.01) {
          const d = Math.sqrt(d2), f = (1 - d / R); const g = (f * f * F) / d;
          ax += dx * g; ay += dy * g;
        }
      }
      for (const rp of this.ripples) {
        const dx = px[i] - rp.x, dy = py[i] - rp.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        const w = Math.abs(d - rp.t * rippleSpeed);
        if (w < 0.07 * W) { const g = (1 - w / (0.07 * W)) * (1 - rp.t / 0.9) * 2.6 * W; ax += (dx / d) * g; ay += (dy / d) * g; }
      }
      vx[i] += ax * dt; vy[i] += ay * dt;
      px[i] += vx[i] * dt; py[i] += vy[i] * dt;
    }
    if (this.phase === 'scattered' && t > 0.05) this.setPhase('assembling');
    if (this.phase === 'assembling' && pending === 0 && t > this.maxDelay + 1.2 * this.timeScale) this.setPhase('assembled');
    void settle;
  }

  // ------------------------------------------------------------------ drawing

  private sprite(key: number, rc: number): HTMLCanvasElement {
    const id = key * 4 + rc;
    let sp = this.sprites.get(id);
    if (sp) return sp;
    const diam = this.s * [0.78, 0.98, 1.2][rc];
    const D = Math.max(3, Math.ceil(diam * 1.5));
    sp = document.createElement('canvas');
    sp.width = D; sp.height = D;
    const g = sp.getContext('2d')!;
    // slightly lifted, cooled colour keeps the portrait readable on the dark card
    const r = Math.min(255, ((key >> 10) & 31) * 8 + 4), gg = Math.min(255, ((key >> 5) & 31) * 8 + 4), b = Math.min(255, (key & 31) * 8 + 5);
    const grad = g.createRadialGradient(D / 2, D / 2, 0, D / 2, D / 2, D / 2);
    grad.addColorStop(0, `rgba(${r},${gg},${b},1)`);
    grad.addColorStop(0.62, `rgba(${r},${gg},${b},0.96)`);
    grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, D, D);
    this.sprites.set(id, sp);
    return sp;
  }

  private drawNow() { if (this.sized) this.draw(); }

  private draw() {
    const { ctx, W, H } = this;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = this.reduced || this.animate === 'none' ? 1 : smooth(0, 0.4, this.t);
    const n = this.count, px = this.px, py = this.py, col = this.col, rad = this.rad;
    for (let i = 0; i < n; i++) {
      const sp = this.sprite(col[i], rad[i]);
      const h = sp.width / 2;
      ctx.drawImage(sp, px[i] - h, py[i] - h);
    }
    ctx.globalAlpha = 1;

    // soft light following the pointer, applied only where particles exist
    if (this.ptr.strength > 0.01) {
      const r = 0.26 * W;
      const g = ctx.createRadialGradient(this.ptr.x, this.ptr.y, 0, this.ptr.x, this.ptr.y, r);
      g.addColorStop(0, `rgba(200,240,255,${0.34 * this.ptr.strength})`);
      g.addColorStop(1, 'rgba(200,240,255,0)');
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = g;
      ctx.fillRect(this.ptr.x - r, this.ptr.y - r, r * 2, r * 2);
      ctx.globalCompositeOperation = 'source-over';
    }

    // restrained bloom: a blurred, quarter-resolution copy added at low opacity
    if (this.bloom && this.phase !== 'scattered') {
      const b = this.bloom.getContext('2d')!;
      b.clearRect(0, 0, this.bloom.width, this.bloom.height);
      b.drawImage(this.canvas, 0, 0, this.bloom.width, this.bloom.height);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.28;
      ctx.drawImage(this.bloom, 0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  }
}
