import {Easing, interpolate, spring} from 'remotion';
import {FPS} from './timeline';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Interpolación con easing y sin extrapolar. */
export const tw = (
  f: number,
  [f0, f1]: [number, number],
  [v0, v1]: [number, number],
  ease: (t: number) => number = Easing.bezier(0.65, 0, 0.35, 1),
) => interpolate(f, [f0, f1], [v0, v1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

export const E = {
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  outBack: Easing.bezier(0.34, 1.56, 0.64, 1),
  expoOut: Easing.bezier(0.19, 1, 0.22, 1),
  expoIn: Easing.bezier(0.95, 0.05, 0.795, 0.035),
};

export const sp = (frame: number, delay = 0, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
  spring({frame: frame - delay, fps: FPS, config: {damping: 14, stiffness: 160, mass: 0.9, ...cfg}});

/** Ruido determinista 0..1 */
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export type P = {x: number; y: number};

export const bezier = (p0: P, p1: P, p2: P, p3: P, t: number): P => {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
};

/** Ventana 0→1→0 alrededor de un frame (para destellos y glitches). */
export const pulse = (f: number, center: number, half: number) => clamp(1 - Math.abs(f - center) / half);
