import type { Buffer } from '@/lib/portrait';

/**
 * Particle portrait renderer (plain WebGL 1, no dependencies).
 *
 * Every opaque pixel of the locally generated portrait buffer becomes one particle. Each particle flies from a random
 * scattered position to its pixel (staggered, eased), then idles with a very small drift. The pointer repels nearby
 * particles; when it leaves, the repulsion strength eases to zero and everything glides back. All motion is computed in
 * the vertex shader from uniforms, so the CPU does almost nothing per frame and no per-particle state can drift away.
 *
 * Throws from the constructor when WebGL is unavailable; the caller then falls back to the plain 2D portrait.
 */
export interface ParticleOptions {
  reduced: boolean;
  /** Fraction of pixels that become particles (1 = all). */
  density: number;
  /** Highest frame rate while idle / interacting. */
  maxFps: number;
  /** Eye centres in portrait pixels, where repulsion is switched off so the eye layer stays intact. */
  keepClear: [number, number][];
}

const VERT = `
precision highp float;
attribute vec2 aTarget;   // 0..1 in portrait space
attribute vec2 aScatter;  // start position, 0..1 (may exceed)
attribute vec4 aColor;    // rgb 0..1, a = per-particle size jitter
attribute vec2 aRand;     // x = delay 0..1, y = phase
uniform float uTime;      // seconds since start
uniform float uDur;       // flight duration
uniform float uSpread;    // how much of the stagger window is used
uniform vec2 uAspect;     // canvas px per portrait unit (x, y)
uniform float uPx;        // base point size in device px
uniform vec2 uMouse;      // portrait space
uniform float uForce;     // 0..1 pointer influence
uniform float uRadius;    // in portrait-width units
uniform vec4 uClear;      // two eye centres (portrait space) where repulsion is off
uniform float uClearR;
uniform float uIdle;      // idle amplitude (portrait-width units), 0 when reduced motion
varying vec3 vColor;
varying float vAlpha;

float ease(float t) { return t * t * (3.0 - 2.0 * t); }

void main() {
  float t = clamp((uTime - aRand.x * uSpread) / uDur, 0.0, 1.0);
  float p = ease(ease(t));
  vec2 pos = mix(aScatter, aTarget, p);
  // curved flight: a perpendicular offset that fades out on arrival
  vec2 d = aTarget - aScatter;
  pos += vec2(-d.y, d.x) * 0.22 * sin(3.14159 * p) * (aRand.y - 0.5);
  // idle drift once settled
  float s = p * p;
  // neighbours move together (a slow wave plus a tiny personal offset), so the picture shimmers instead of tearing into holes
  pos += uIdle * s * vec2(sin(uTime * 0.9 + aTarget.y * 14.0 + aRand.y * 0.7), cos(uTime * 0.8 + aTarget.x * 12.0 + aRand.y * 0.7));
  // pointer repulsion (distances measured in portrait-width units so the field is round)
  vec2 off = (pos - uMouse) * vec2(1.0, uAspect.y / uAspect.x);
  float dist = length(off);
  float k = (1.0 - smoothstep(0.0, uRadius, dist)) * uForce * s;
  vec2 dir = off / max(dist, 1e-4);
  // a soft dimple that fades into the untouched picture; each particle yields a little differently, so the rim dissolves like dust
  float away = k * k * 0.32 * uRadius * (0.55 + 0.9 * aRand.x);
  vec2 ce0 = (aTarget - uClear.xy) * vec2(1.0, uAspect.y / uAspect.x);
  vec2 ce1 = (aTarget - uClear.zw) * vec2(1.0, uAspect.y / uAspect.x);
  float keep = smoothstep(uClearR * 0.8, uClearR * 1.25, min(length(ce0), length(ce1)));
  pos += dir * away * keep * vec2(1.0, uAspect.x / uAspect.y);
  vec2 clip = vec2(pos.x * 2.0 - 1.0, 1.0 - pos.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  gl_PointSize = uPx * (0.9 + 0.35 * aColor.a);
  vColor = aColor.rgb;
  vAlpha = smoothstep(0.0, 0.25, t) * (0.85 + 0.15 * p);
}`;

const FRAG = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c) * 2.0;
  float a = 1.0 - smoothstep(0.92, 1.0, r);
  if (a <= 0.0) discard;
  float al = a * vAlpha;
  gl_FragColor = vec4(vColor * al, al);   // premultiplied alpha, normal blending: works on light and dark backgrounds
}`;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export class ParticlePortrait {
  /** 0..1 progress of the reconstruction, exposed for data attributes / tests. */
  progress = 0;
  settled = false;
  forceNow = 0;
  count = 0;
  onProgress?: (p: number, settled: boolean) => void;

  private gl: WebGLRenderingContext;
  private prog: WebGLProgram;
  private buf: WebGLBuffer;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private raf = 0;
  private startT = 0;
  private last = 0;
  private lastDraw = 0;
  private visible = true;
  private tabHidden = false;
  private reduced: boolean;
  private dead = false;
  private lost = false;
  private mx = 0.5;
  private my = 0.5;
  private tmx = 0.5;
  private tmy = 0.5;
  private target = 0;
  private cssW = 1;
  private cssH = 1;
  private dpr = 1;
  private skipAt = -1;
  private readonly dur = 2.1;
  private readonly spread = 1.0;
  private readonly total = 3.1;

  constructor(private canvas: HTMLCanvasElement, private face: Buffer, private opts: ParticleOptions) {
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) throw new Error('webgl unavailable');
    this.gl = gl;
    this.reduced = opts.reduced;
    const vs = this.shader(gl.VERTEX_SHADER, VERT);
    const fs = this.shader(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!prog) throw new Error('webgl program');
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('webgl link: ' + gl.getProgramInfoLog(prog));
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    this.prog = prog;
    for (const n of ['uTime', 'uDur', 'uSpread', 'uAspect', 'uPx', 'uMouse', 'uForce', 'uRadius', 'uClear', 'uClearR', 'uIdle']) this.u[n] = gl.getUniformLocation(prog, n);
    const buf = gl.createBuffer();
    if (!buf) throw new Error('webgl buffer');
    this.buf = buf;
    this.upload();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    canvas.addEventListener('webglcontextlost', this.onLost);
    canvas.addEventListener('webglcontextrestored', this.onRestored);
    this.startT = performance.now() / 1000;
    if (this.reduced) this.finishNow();
  }

  private shader(type: number, src: string) {
    const gl = this.gl;
    const s = gl.createShader(type);
    if (!s) throw new Error('webgl shader');
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('webgl shader: ' + gl.getShaderInfoLog(s));
    return s;
  }

  /** Per-particle data: target(2) scatter(2) colour(3)+jitter(1) rand(2) = 10 floats. Deterministic (seeded) so renders are repeatable. */
  private upload() {
    const { gl, face, opts } = this;
    const { w, h, rgba } = face;
    let seed = 0x2f6e2b1;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const rows: number[] = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (rgba[i + 3] < 128) continue;
        // Ordered (Bayer 4x4) thinning keeps coverage even; random thinning would leave visible holes.
        if (opts.density < 1 && (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 > opts.density) continue;
        const a = rnd() * Math.PI * 2;
        const rad = 0.25 + Math.sqrt(rnd()) * 0.85;
        rows.push(
          (x + 0.5) / w, (y + 0.5) / h,
          0.5 + Math.cos(a) * rad * 0.9, 0.5 + Math.sin(a) * rad * 1.0,
          rgba[i] / 255, rgba[i + 1] / 255, rgba[i + 2] / 255, rnd(),
          rnd(), rnd(),
        );
      }
    }
    this.count = rows.length / 10;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rows), gl.STATIC_DRAW);
    gl.useProgram(this.prog);
    const stride = 40;
    const attr = (name: string, size: number, off: number) => {
      const loc = gl.getAttribLocation(this.prog, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off);
    };
    attr('aTarget', 2, 0);
    attr('aScatter', 2, 8);
    attr('aColor', 4, 16);
    attr('aRand', 2, 32);
  }

  resize(cssWidth: number, dpr: number) {
    this.dpr = dpr;
    this.cssW = Math.max(1, cssWidth);
    this.cssH = (this.cssW * this.face.h) / this.face.w;
    const w = Math.max(1, Math.round(this.cssW * dpr));
    const h = Math.max(1, Math.round(this.cssH * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.gl.viewport(0, 0, w, h);
    this.draw();
    this.kick();
  }

  /** Pointer in canvas-relative 0..1 coordinates; null releases it. */
  push(x: number | null, y: number | null) {
    if (this.reduced) return;
    if (x === null || y === null) { this.target = 0; this.kick(); return; }
    this.tmx = x;
    this.tmy = y;
    if (this.target === 0) { this.mx = x; this.my = y; }
    this.target = 1;
    this.kick();
  }

  /** Jump to the settled picture (skip button, reduced motion). */
  skip() {
    this.finishNow();
    this.draw();
    this.kick();
  }

  setVisible(v: boolean) { this.visible = v; this.sync(); }
  setTabHidden(h: boolean) { this.tabHidden = h; this.sync(); }
  setReduced(r: boolean) {
    this.reduced = r;
    if (r) { this.target = 0; this.forceNow = 0; this.finishNow(); this.draw(); }
    this.sync();
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    const { gl, canvas } = this;
    canvas.removeEventListener('webglcontextlost', this.onLost);
    canvas.removeEventListener('webglcontextrestored', this.onRestored);
    if (!this.lost) {
      gl.deleteBuffer(this.buf);
      gl.deleteProgram(this.prog);
    }
    // Release the GPU context right away instead of waiting for garbage collection.
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.width = canvas.height = 1;
  }

  // -- scheduling -----------------------------------------------------------------------------

  private get running() { return !this.dead && !this.lost && this.visible && !this.tabHidden; }

  private sync() {
    if (!this.running) { cancelAnimationFrame(this.raf); this.raf = 0; this.last = 0; return; }
    this.kick();
  }

  private kick() {
    if (this.raf || !this.running) return;
    this.raf = requestAnimationFrame(this.frame);
  }

  private onLost = (e: Event) => { e.preventDefault(); this.lost = true; cancelAnimationFrame(this.raf); this.raf = 0; };
  private onRestored = () => {
    this.lost = false;
    try {
      this.gl.useProgram(this.prog);
      this.upload();
      this.gl.enable(this.gl.BLEND);
      this.gl.blendFunc(this.gl.ONE, this.gl.ONE_MINUS_SRC_ALPHA);
      this.resize(this.cssW, this.dpr);
    } catch { this.lost = true; }
  };

  private time() { return this.skipAt >= 0 ? this.total + (performance.now() / 1000 - this.skipAt) : performance.now() / 1000 - this.startT; }

  private finishNow() {
    this.skipAt = performance.now() / 1000;
    this.progress = 1;
    if (!this.settled) { this.settled = true; this.onProgress?.(1, true); }
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (!this.running) return;
    const minDt = 1000 / this.opts.maxFps;
    if (this.lastDraw && now - this.lastDraw < minDt - 1) { this.raf = requestAnimationFrame(this.frame); return; }
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    this.lastDraw = now;
    // Pointer follows with a soft spring; the influence strength eases in and out.
    const f = 1 - Math.exp(-dt * 14);
    this.mx += (this.tmx - this.mx) * f;
    this.my += (this.tmy - this.my) * f;
    const g = 1 - Math.exp(-dt * (this.target > this.forceNow ? 9 : 3.2));
    this.forceNow += (this.target - this.forceNow) * g;
    if (this.target === 0 && this.forceNow < 0.002) this.forceNow = 0;
    const t = this.time();
    this.progress = Math.min(1, t / this.total);
    if (!this.settled && this.progress >= 1) { this.settled = true; this.onProgress?.(1, true); }
    else if (!this.settled) this.onProgress?.(this.progress, false);
    this.draw();
    // Idle drift needs a steady (throttled) loop; with reduced motion nothing runs once the picture is still.
    const animating = !this.reduced || !this.settled || this.forceNow > 0;
    if (animating) this.raf = requestAnimationFrame(this.frame);
  };

  private draw() {
    const { gl, u, canvas } = this;
    if (this.lost) return;
    gl.useProgram(this.prog);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const pitch = canvas.width / this.face.w; // device px per portrait pixel
    gl.uniform1f(u.uTime, this.time());
    gl.uniform1f(u.uDur, this.dur);
    gl.uniform1f(u.uSpread, this.spread);
    gl.uniform2f(u.uAspect, canvas.width, canvas.height);
    // slightly larger than the pixel pitch so the settled face reads as a continuous photograph; sparser sets get bigger dots
    gl.uniform1f(u.uPx, pitch * (this.opts.density < 1 ? 2.1 : 1.45) * Math.sqrt(1 / Math.max(0.35, this.opts.density)));
    gl.uniform2f(u.uMouse, this.mx, this.my);
    gl.uniform1f(u.uForce, this.reduced ? 0 : this.forceNow);
    gl.uniform1f(u.uRadius, 0.14);
    const [a, b] = this.opts.keepClear;
    gl.uniform4f(u.uClear, a[0] / this.face.w, a[1] / this.face.h, b[0] / this.face.w, b[1] / this.face.h);
    gl.uniform1f(u.uClearR, 0.085);
    gl.uniform1f(u.uIdle, this.reduced ? 0 : 0.0016);
    gl.drawArrays(gl.POINTS, 0, this.count);
  }
}
