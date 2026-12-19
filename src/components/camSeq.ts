import {Cam, camLerp} from './Phone';
import {clamp, E} from '../util';

/** Secuencia de cámara: mantiene cada encuadre y viaja al siguiente con easing. */
export const camSeq = (f: number, keys: [number, Cam][], ease = E.inOut): Cam => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, c0] = keys[i];
    const [f1, c1] = keys[i + 1];
    if (f <= f1) return camLerp(c0, c1, ease(clamp((f - f0) / Math.max(1, f1 - f0))));
  }
  return keys[keys.length - 1][1];
};

export const ID: Cam = {z: 1, tx: 0, ty: 0};
