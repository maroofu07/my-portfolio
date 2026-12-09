'use client';

import { useEffect, useRef } from 'react';

export interface DitherVeilProps {
  /** Full-colour layer (revealed under the cursor). */
  colorSource: HTMLCanvasElement;
  /** Builds the dithered layer for a given display width in CSS px (so dither cells stay ~pixelSize px). */
  makeDither: (displayWidth: number) => HTMLCanvasElement;
  /** Radius of the colour reveal around the pointer, in CSS px. */
  revealRadius?: number;
  /** 0 = hard edge, 1 = fully feathered. */
  softness?: number;
  /** Seconds the colour lingers after the pointer leaves. */
  linger?: number;
  rimColor?: string;
  /** Rim thickness in CSS px. */
  rimThickness?: number;
  clickBurst?: boolean;
  /** Persistent full-colour reveal (toggle button, or a tap on touch screens). */
  revealed: boolean;
  onRevealedChange: (next: boolean) => void;
  /** Called if WebGL cannot start or the context is lost, so the caller can show a 2D fallback. */
  onFail: () => void;
  className?: string;
}

const VERT = /* glsl */ `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }
`;

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tColor;
uniform sampler2D tDither;
uniform vec2 uSize;
uniform vec2 uMouse;
uniform float uRadius;
uniform float uSoft;
uniform float uStrength;
uniform vec2 uBurstPos;
uniform float uBurst;
uniform float uBurstMax;
uniform vec2 uHoldPos;
uniform float uHoldR;
uniform vec3 uRim;
uniform float uRimW;
varying vec2 vUv;
void main() {
  vec2 p = vUv * uSize;
  vec3 c = texture2D(tColor, vUv).rgb;
  vec3 d = texture2D(tDither, vUv).rgb;

  float dist = distance(p, uMouse);
  float inner = uRadius * (1.0 - uSoft);
  float m = (1.0 - smoothstep(inner, uRadius, dist)) * uStrength;
  float rim = smoothstep(uRadius - uRimW * 2.0, uRadius - uRimW, dist) * (1.0 - smoothstep(uRadius - uRimW, uRadius, dist)) * uStrength * 0.6;

  if (uBurst >= 0.0) {
    float R = uBurst * uBurstMax;
    float bd = distance(p, uBurstPos);
    float fade = 1.0 - uBurst;
    m = max(m, (1.0 - smoothstep(R - 50.0, R, bd)) * 0.85 * fade);
    rim += smoothstep(R - uRimW * 2.0, R - uRimW, bd) * (1.0 - smoothstep(R - uRimW, R, bd)) * fade * 0.9;
  }

  float h = 1.0 - smoothstep(uHoldR - 48.0, uHoldR, distance(p, uHoldPos));
  m = max(m, h);

  vec3 col = mix(d, c, clamp(m, 0.0, 1.0)) + uRim * rim;
  gl_FragColor = vec4(col, 1.0);
}
`;

const hexToVec = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255];

interface Handle {
  setRevealed: (v: boolean) => void;
  destroy: () => void;
}

/**
 * Pointer-following dither → colour reveal, rendered with ogl (WebGL).
 * One renderer per instance. Frames are drawn only while something is animating, never in an idle loop;
 * rendering also pauses while offscreen or when the tab is hidden.
 */
export function DitherVeil({
  colorSource, makeDither, revealRadius = 160, softness = 0.6, linger = 0.9, rimColor = '#4EC9B0', rimThickness = 3,
  clickBurst = true, revealed, onRevealedChange, onFail, className,
}: DitherVeilProps) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<Handle | null>(null);
  // Latest props for the long-lived GL closure (avoids re-initialising WebGL on every render).
  const live = useRef({ revealed, onRevealedChange, onFail });
  useEffect(() => {
    live.current = { revealed, onRevealedChange, onFail };
  });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup: (() => void) | null = null;

    (async () => {
      try {
        // Probe first so unsupported browsers fall back quietly (ogl would log an error).
        const probe = document.createElement('canvas');
        if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('WebGL unavailable');
        const { Renderer, Program, Mesh, Triangle, Texture } = await import('ogl');
        if (disposed) return;
        const renderer = new Renderer({ alpha: false, antialias: false, depth: false, dpr: Math.min(window.devicePixelRatio || 1, 2), powerPreference: 'low-power' });
        const gl = renderer.gl;
        if (!gl) throw new Error('WebGL unavailable');
        el.appendChild(gl.canvas);
        gl.canvas.style.cssText = 'display:block;width:100%;height:100%';

        const mkTex = (img: HTMLCanvasElement, nearest: boolean) =>
          new Texture(gl, { image: img, generateMipmaps: false, minFilter: nearest ? gl.NEAREST : gl.LINEAR, magFilter: nearest ? gl.NEAREST : gl.LINEAR });
        const tColor = mkTex(colorSource, false);
        let ditherW = 0;
        const tDither = mkTex(makeDither(el.clientWidth || 320), true);

        const uniforms = {
          tColor: { value: tColor }, tDither: { value: tDither },
          uSize: { value: [1, 1] }, uMouse: { value: [-9999, -9999] }, uRadius: { value: revealRadius }, uSoft: { value: softness },
          uStrength: { value: 0 }, uBurstPos: { value: [0, 0] }, uBurst: { value: -1 }, uBurstMax: { value: 300 },
          uHoldPos: { value: [0, 0] }, uHoldR: { value: 0 }, uRim: { value: hexToVec(rimColor) }, uRimW: { value: rimThickness },
        };
        const program = new Program(gl, { vertex: VERT, fragment: FRAG, uniforms, depthTest: false, depthWrite: false });
        const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
        const st = { w: 1, h: 1, mx: -9999, my: -9999, tx: -9999, ty: -9999, strength: 0, inside: false, burst: -1, holdR: 0, holdTarget: 0, running: false, visible: true, raf: 0, last: 0, holdX: 0, holdY: 0 };
        const diag = () => Math.hypot(st.w, st.h) * 1.15;

        const draw = () => renderer.render({ scene: mesh });
        const apply = () => {
          uniforms.uMouse.value = [st.mx, st.my];
          uniforms.uStrength.value = st.strength;
          uniforms.uBurst.value = st.burst;
          uniforms.uHoldR.value = st.holdR;
          uniforms.uHoldPos.value = [st.holdX, st.holdY];
        };

        const frame = (now: number) => {
          st.raf = 0;
          if (disposed || !st.visible) { st.running = false; return; }
          const dt = Math.min(0.05, (now - st.last) / 1000 || 0.016);
          st.last = now;
          const k = 1 - Math.exp(-dt * 16);
          st.mx += (st.tx - st.mx) * k;
          st.my += (st.ty - st.my) * k;
          st.strength = st.inside ? Math.min(1, st.strength + dt / 0.18) : Math.max(0, st.strength - dt / Math.max(0.05, linger));
          if (st.burst >= 0) { st.burst += dt / 0.85; if (st.burst > 1) st.burst = -1; }
          const speed = diag() / 0.7;
          if (st.holdR < st.holdTarget) st.holdR = Math.min(st.holdTarget, st.holdR + speed * dt);
          else if (st.holdR > st.holdTarget) st.holdR = Math.max(st.holdTarget, st.holdR - speed * dt);
          apply();
          draw();
          const busy = st.inside || st.strength > 0.003 || st.burst >= 0 || st.holdR !== st.holdTarget || Math.hypot(st.tx - st.mx, st.ty - st.my) > 0.5;
          if (busy) st.raf = requestAnimationFrame(frame);
          else st.running = false;
        };
        const kick = () => {
          if (disposed || !st.visible) return;
          if (reduce.matches) { st.strength = 0; st.burst = -1; st.holdR = st.holdTarget; apply(); draw(); return; }
          if (st.running) return;
          st.running = true;
          st.last = performance.now();
          st.raf = requestAnimationFrame(frame);
        };

        const resize = () => {
          const w = el.clientWidth, h = el.clientHeight;
          if (!w || !h) return;
          st.w = w; st.h = h;
          renderer.setSize(w, h);
          uniforms.uSize.value = [w, h];
          uniforms.uBurstMax.value = diag();
          if (st.holdTarget > 0) st.holdTarget = diag();
          if (Math.abs(w - ditherW) / Math.max(1, ditherW) > 0.25) {
            ditherW = w;
            tDither.image = makeDither(w);
            tDither.needsUpdate = true;
          }
          // Radius scales down on small portraits so the reveal never swallows the whole picture.
          uniforms.uRadius.value = Math.min(revealRadius, w * 0.42);
          apply();
          draw();
        };

        const local = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          return [e.clientX - r.left, r.height - (e.clientY - r.top)] as const;
        };
        const onEnter = (e: PointerEvent) => {
          if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
          const [x, y] = local(e);
          if (!st.inside && st.strength < 0.01) { st.mx = x; st.my = y; }
          st.inside = true; st.tx = x; st.ty = y; kick();
        };
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
          const [x, y] = local(e);
          st.tx = x; st.ty = y; if (!st.inside) st.inside = true; kick();
        };
        const onLeave = (e: PointerEvent) => {
          if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
          st.inside = false; kick();
        };
        const onDown = (e: PointerEvent) => {
          const [x, y] = local(e);
          if (e.pointerType === 'touch') {
            // Touch: one tap reveals the colour portrait and it stays; tap again to go back.
            st.holdX = x; st.holdY = y;
            live.current.onRevealedChange(!live.current.revealed);
            return;
          }
          if (clickBurst && !reduce.matches) { st.burst = 0; uniforms.uBurstPos.value = [x, y]; kick(); }
        };

        el.addEventListener('pointerenter', onEnter);
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerleave', onLeave);
        el.addEventListener('pointerdown', onDown);

        const ro = new ResizeObserver(resize);
        ro.observe(el);
        const io = new IntersectionObserver(([entry]) => {
          st.visible = entry.isIntersecting;
          if (st.visible) { draw(); kick(); }
          else if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; st.running = false; }
        });
        io.observe(el);
        const onVis = () => {
          if (document.hidden) { if (st.raf) cancelAnimationFrame(st.raf); st.raf = 0; st.running = false; }
          else kick();
        };
        document.addEventListener('visibilitychange', onVis);
        const onLost = (e: Event) => { e.preventDefault(); live.current.onFail(); };
        gl.canvas.addEventListener('webglcontextlost', onLost);
        const onReduce = () => kick();
        reduce.addEventListener('change', onReduce);

        resize();

        handle.current = {
          setRevealed: (v) => {
            if (v) {
              if (st.holdTarget === 0 && st.holdR === 0 && st.holdX === 0 && st.holdY === 0) { st.holdX = st.w / 2; st.holdY = st.h / 2; }
              st.holdTarget = diag();
            } else st.holdTarget = 0;
            kick();
          },
          destroy: () => undefined,
        };
        handle.current.setRevealed(live.current.revealed);

        cleanup = () => {
          disposed = true;
          if (st.raf) cancelAnimationFrame(st.raf);
          el.removeEventListener('pointerenter', onEnter);
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerleave', onLeave);
          el.removeEventListener('pointerdown', onDown);
          document.removeEventListener('visibilitychange', onVis);
          gl.canvas.removeEventListener('webglcontextlost', onLost);
          reduce.removeEventListener('change', onReduce);
          ro.disconnect();
          io.disconnect();
          gl.deleteTexture(tColor.texture);
          gl.deleteTexture(tDither.texture);
          gl.deleteProgram(program.program);
          gl.getExtension('WEBGL_lose_context')?.loseContext();
          gl.canvas.remove();
          handle.current = null;
        };
        if (disposed) cleanup();
      } catch {
        if (!disposed) live.current.onFail();
      }
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
    // The GL scene is created once per source; tuning props are read at creation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colorSource, makeDither]);

  useEffect(() => {
    handle.current?.setRevealed(revealed);
  }, [revealed]);

  return <div ref={host} className={className} style={{ touchAction: 'pan-y' }} />;
}
