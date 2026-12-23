import type { EyeRig } from '@/data/portrait.eyes.generated';
import type { Buffer } from '@/lib/portrait';

/**
 * Living portrait renderer (Canvas 2D, no dependencies).
 *
 * The face is a static stylised bitmap WITHOUT irises. Each eye is composited from layers:
 *   iris sprite (moves with the gaze, clipped to the eyelid opening) -> catch-light (moves less)
 *   -> lid / corner shading (fixed) -> eyelid skin + lash line (blink).
 * Everything except the irises and lids stays pixel-stable, so the head never "slides".
 * The loop only runs while something is moving (gaze spring, blink); otherwise it is fully idle.
 */
export interface EyeOptions {
  reduced: boolean;
  /** Draw only the eye layer (iris, lids) on a transparent canvas, to sit on top of another renderer's face (the particle portrait). */
  overlay?: boolean;
}

interface Eye {
  rig: EyeRig;
  sprite: HTMLCanvasElement;
  glint: HTMLCanvasElement;
  opening: Path2D;
  upper: [number[], number[], number[], number[]];
  lower: [number[], number[], number[], number[]];
  hOpen: number;
}

const GAZE_X = 1.6; // max iris travel, in portrait pixels (224 px wide space)
const GAZE_UP = 0.5;
const GAZE_DOWN = 0.6;
const BLINK_CLOSE = 0.075;
const BLINK_HOLD = 0.04;
const BLINK_OPEN = 0.13;

function spriteCanvas(b64: string, s: number): HTMLCanvasElement {
  const bin = atob(b64);
  const px = new Uint8ClampedArray(s * s * 4);
  for (let i = 0; i < px.length; i++) px[i] = bin.charCodeAt(i);
  const c = document.createElement('canvas');
  c.width = c.height = s;
  c.getContext('2d')!.putImageData(new ImageData(px, s, s), 0, 0);
  return c;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const rgb = (c: number[], a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

export class EyeEngine {
  /** Gaze in -1..1 (x right, y down), the blink amount in 0..1. Exposed for data attributes / tests. */
  gx = 0;
  gy = 0;
  blink = 0;
  onFrame?: () => void;

  private ctx: CanvasRenderingContext2D;
  private base: HTMLCanvasElement;
  private eyes: Eye[];
  private scale = 1;
  private tx = 0;
  private ty = 0;
  private vx = 0;
  private vy = 0;
  private fast = true;
  private raf = 0;
  private last = 0;
  private visible = true;
  private tabHidden = false;
  private reduced: boolean;
  private overlay: boolean;
  private blinkT = -1;
  private blinkTimer: ReturnType<typeof setTimeout> | undefined;
  private doubleNext = false;
  private dead = false;

  constructor(private canvas: HTMLCanvasElement, private face: Buffer, rigs: EyeRig[], opts: EyeOptions) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas 2d unavailable');
    this.ctx = ctx;
    this.reduced = opts.reduced;
    this.overlay = !!opts.overlay;
    this.base = document.createElement('canvas');
    this.base.width = face.w;
    this.base.height = face.h;
    this.base.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(face.rgba), face.w, face.h), 0, 0);
    this.eyes = rigs.map((rig) => {
      const upper: Eye['upper'] = [rig.p0, rig.cu[0], rig.cu[1], rig.p1];
      const lower: Eye['lower'] = [rig.p1, rig.cl[1], rig.cl[0], rig.p0];
      const opening = new Path2D();
      opening.moveTo(rig.p0[0], rig.p0[1]);
      opening.bezierCurveTo(rig.cu[0][0], rig.cu[0][1], rig.cu[1][0], rig.cu[1][1], rig.p1[0], rig.p1[1]);
      opening.bezierCurveTo(rig.cl[1][0], rig.cl[1][1], rig.cl[0][0], rig.cl[0][1], rig.p0[0], rig.p0[1]);
      opening.closePath();
      return {
        rig,
        sprite: spriteCanvas(rig.sprite, rig.s),
        glint: spriteCanvas(rig.glint, rig.s),
        opening,
        upper,
        lower,
        hOpen: rig.cl[0][1] - rig.cu[0][1],
      };
    });
    this.draw();
    this.scheduleBlink();
  }

  /** Backing-store size follows the CSS size; drawing is scaled so the portrait pixel grid maps to it. */
  resize(cssWidth: number, dpr: number) {
    const w = Math.max(1, Math.round(cssWidth * dpr));
    const h = Math.max(1, Math.round((w * this.face.h) / this.face.w));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.scale = w / this.face.w;
    this.draw();
  }

  /** Where the eyes are, in canvas-relative fractions (for aiming at the cursor). */
  get eyeCentre(): [number, number] {
    const [a, b] = this.eyes.map((e) => e.rig.c);
    return [((a[0] + b[0]) / 2) / this.face.w, ((a[1] + b[1]) / 2) / this.face.h];
  }

  /** Aim at a normalised target (-1..1). Pass null to return to rest. */
  look(x: number | null, y: number | null, fast = true) {
    if (this.reduced) return;
    this.tx = x ?? 0;
    this.ty = y ?? 0;
    this.fast = x !== null && fast;
    this.kick();
  }

  setVisible(v: boolean) {
    this.visible = v;
    this.sync();
  }
  setTabHidden(h: boolean) {
    this.tabHidden = h;
    this.sync();
  }
  setReduced(r: boolean) {
    this.reduced = r;
    if (r) {
      this.tx = this.ty = this.gx = this.gy = this.vx = this.vy = 0;
      this.blink = 0;
      this.blinkT = -1;
    }
    this.sync();
    this.draw();
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    clearTimeout(this.blinkTimer);
  }

  // -- scheduling ---------------------------------------------------------------------------------

  private get running() {
    return !this.dead && this.visible && !this.tabHidden && !this.reduced;
  }

  private sync() {
    if (!this.running) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      clearTimeout(this.blinkTimer);
      this.blinkTimer = undefined;
      return;
    }
    this.scheduleBlink();
    this.kick();
  }

  private kick() {
    if (this.raf || !this.running) return;
    this.last = 0;
    this.raf = requestAnimationFrame(this.frame);
  }

  private scheduleBlink() {
    if (this.blinkTimer || !this.running) return;
    // Natural rhythm: every 2.8-6.5 s, now and then a quick double blink.
    const wait = this.doubleNext ? 180 : 2800 + Math.random() * 3700;
    this.blinkTimer = setTimeout(() => {
      this.blinkTimer = undefined;
      if (!this.running) return;
      this.blinkT = 0;
      this.doubleNext = !this.doubleNext && Math.random() < 0.18;
      this.kick();
      this.scheduleBlink();
    }, wait);
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (!this.running) return;
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    this.last = now;

    // Critically damped spring, deliberately slow and soft in both directions so the gaze drifts rather than snaps.
    // Sub-stepped so the spring stays stable on slow frames (an explicit step with w*dt > 1 diverges, which a
    // software-rendered or throttled page can hit).
    const w = this.fast ? 7 : 5;
    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      for (const k of ['x', 'y'] as const) {
        const g = k === 'x' ? this.gx : this.gy;
        const v = k === 'x' ? this.vx : this.vy;
        const t = k === 'x' ? this.tx : this.ty;
        const a = -2 * w * v - w * w * (g - t);
        const nv = v + a * h;
        const ng = g + nv * h;
        if (k === 'x') { this.vx = nv; this.gx = ng; } else { this.vy = nv; this.gy = ng; }
      }
    }
    let moving = Math.abs(this.gx - this.tx) > 0.002 || Math.abs(this.gy - this.ty) > 0.002 || Math.abs(this.vx) > 0.01 || Math.abs(this.vy) > 0.01;
    if (!moving) { this.gx = this.tx; this.gy = this.ty; this.vx = this.vy = 0; }

    if (this.blinkT >= 0) {
      this.blinkT += dt;
      const t = this.blinkT;
      this.blink = t < BLINK_CLOSE ? ease(t / BLINK_CLOSE) : t < BLINK_CLOSE + BLINK_HOLD ? 1 : 1 - ease((t - BLINK_CLOSE - BLINK_HOLD) / BLINK_OPEN);
      if (t >= BLINK_CLOSE + BLINK_HOLD + BLINK_OPEN) { this.blinkT = -1; this.blink = 0; }
      moving = moving || this.blinkT >= 0;
    }
    this.draw();
    this.onFrame?.();
    if (moving) this.raf = requestAnimationFrame(this.frame);
  };

  // -- drawing ------------------------------------------------------------------------------------

  draw() {
    const { ctx, canvas } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (!this.overlay) ctx.drawImage(this.base, 0, 0);
    for (const e of this.eyes) this.drawEye(e);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  private drawEye(e: Eye) {
    const { ctx } = this;
    const { rig } = e;
    const [c0, c1] = [rig.p0, rig.p1];
    const topY = rig.cu[0][1] * 0.25 + rig.p0[1] * 0.75; // rough top of the opening (for gradients)
    const gx = this.gx, gy = this.gy;
    const ox = gx * GAZE_X;
    const oy = gy < 0 ? gy * GAZE_UP : gy * GAZE_DOWN;
    const sx = 1 - 0.1 * gx * gx; // the iris foreshortens as the eyeball turns
    // looking down lowers the upper lid slightly, as real eyes do
    const lidBias = Math.max(0, gy) * 0.1;
    const close = Math.min(1, Math.max(this.blink, lidBias));

    ctx.save();
    ctx.clip(e.opening);
    // iris + catch-light
    const s = rig.s;
    ctx.drawImage(e.sprite, rig.c[0] - (s * sx) / 2 + ox, rig.c[1] - s / 2 + oy, s * sx, s);
    ctx.drawImage(e.glint, rig.c[0] - s / 2 + ox * 0.45, rig.c[1] - s / 2 + oy * 0.45, s, s);
    // shading that gives the eyeball its curvature: darker towards the corners and under the upper lid
    const gh = ctx.createLinearGradient(c0[0], 0, c1[0], 0);
    gh.addColorStop(0, 'rgba(60,30,28,0.28)');
    gh.addColorStop(0.22, 'rgba(60,30,28,0)');
    gh.addColorStop(0.78, 'rgba(60,30,28,0)');
    gh.addColorStop(1, 'rgba(60,30,28,0.28)');
    ctx.fillStyle = gh;
    ctx.fillRect(c0[0] - 1, topY - 6, c1[0] - c0[0] + 2, e.hOpen + 14);
    const gv = ctx.createLinearGradient(0, topY, 0, topY + e.hOpen * 0.5);
    gv.addColorStop(0, 'rgba(30,15,10,0.38)');
    gv.addColorStop(1, 'rgba(30,15,10,0)');
    ctx.fillStyle = gv;
    ctx.fillRect(c0[0] - 1, topY - 6, c1[0] - c0[0] + 2, e.hOpen + 14);

    if (close > 0.001) {
      // Moving lid edge: blend the upper-margin controls towards the lower margin.
      const t = ease(close);
      const lowMid = (rig.cl[0][1] + rig.cl[1][1]) / 2;
      const ty = (y: number) => lerp(y, lowMid + 0.6, t);
      const a1 = [rig.cu[0][0], ty(rig.cu[0][1])];
      const a2 = [rig.cu[1][0], ty(rig.cu[1][1])];
      const lid = new Path2D();
      lid.moveTo(rig.p0[0], rig.p0[1] - 8);
      lid.lineTo(rig.p0[0], rig.p0[1]);
      lid.bezierCurveTo(a1[0], a1[1], a2[0], a2[1], rig.p1[0], rig.p1[1]);
      lid.lineTo(rig.p1[0], rig.p1[1] - 8);
      lid.closePath();
      const lg = ctx.createLinearGradient(0, topY - 6, 0, lowMid);
      lg.addColorStop(0, rgb(rig.lid.map((v) => v * 0.86)));
      lg.addColorStop(1, rgb(rig.lidLow.map((v) => v * 0.9)));
      ctx.fillStyle = lg;
      ctx.fill(lid);
      // soften the old upper margin (the open eye's lash line) so the lid blends into the skin above it
      ctx.beginPath();
      ctx.moveTo(rig.p0[0], rig.p0[1]);
      ctx.bezierCurveTo(rig.cu[0][0], rig.cu[0][1], rig.cu[1][0], rig.cu[1][1], rig.p1[0], rig.p1[1]);
      ctx.strokeStyle = rgb(rig.lid.map((v) => v * 0.86), 0.75 * t);
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = gh;
      ctx.globalAlpha = 0.7 * t;
      ctx.fillRect(c0[0] - 1, topY - 6, c1[0] - c0[0] + 2, e.hOpen + 14);
      ctx.globalAlpha = 1;
      // lash line along the closing edge
      ctx.beginPath();
      ctx.moveTo(rig.p0[0], rig.p0[1]);
      ctx.bezierCurveTo(a1[0], a1[1], a2[0], a2[1], rig.p1[0], rig.p1[1]);
      ctx.strokeStyle = rgb(rig.lash, Math.min(0.65, t * 1.0));
      ctx.lineWidth = 0.8;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }
}
