import {START} from '../timeline';
import {clamp} from '../util';

// Estado global del planeta de partículas a lo largo del vídeo.
// form = 1 planeta formado · 0 partículas dispersas (campo de estrellas)
// text = 1 partículas sobre las letras de la intro
type K = [number, number];

const smooth = (t: number) => t * t * (3 - 2 * t);
const kf = (g: number, keys: K[], ease = smooth) => {
  if (g <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, v0] = keys[i];
    const [f1, v1] = keys[i + 1];
    if (g <= f1) return v0 + (v1 - v0) * ease(clamp((g - f0) / Math.max(1e-6, f1 - f0)));
  }
  return keys[keys.length - 1][1];
};

const cards = [START.card1, START.card2, START.card3, START.card4, START.card5, START.card6];

// posición (unidades del mundo; 1 u ≈ 85.6 px) y escala del planeta en cada tramo
const SPOTS: {from: number; x: number; y: number; s: number; o: number}[] = [
  {from: 0, x: 0, y: 0.05, s: 1.12, o: 0.8},
  {from: START.resultado + 20, x: 6.2, y: 3.0, s: 0.55, o: 0.55},
  {from: START.modelo, x: -6.0, y: -2.4, s: 0.78, o: 0.6},
  {from: START.idea, x: 6.0, y: 2.6, s: 0.62, o: 0.6},
  {from: START.prompt, x: -6.4, y: 2.7, s: 0.6, o: 0.55},
  {from: START.pegar, x: 6.4, y: -2.7, s: 0.7, o: 0.6},
  {from: START.itera, x: -6.6, y: -2.8, s: 0.62, o: 0.55},
  {from: START.canva, x: 6.6, y: 3.0, s: 0.5, o: 0.45},
  {from: START.final + 60, x: 0, y: 0.05, s: 1.12, o: 0.8},
];

export const planetState = (g: number) => {
  // ---- forma (planeta ↔ dispersión)
  const formKeys: K[] = [
    [0, 0],
    [100, 0],
    [142, 1],
  ];
  for (const c of cards) {
    formKeys.push([c, 1], [c + 14, 0], [c + 45, 0], [c + 78, 1]);
  }
  formKeys.push([START.final, 1], [START.final + 14, 0], [START.final + 90, 0], [START.final + 140, 1]);
  const form = kf(g, formKeys);

  // ---- texto de la intro
  const text = kf(g, [
    [0, 1],
    [67, 1],
    [104, 0],
  ], (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2));

  // ---- opacidad general
  const opacity = kf(g, [
    [0, 0],
    [59.5, 0],
    [60, 1],
  ], (t) => t);

  // ---- posición: se desplaza durante las cortinillas (cuando está disperso)
  let spot = SPOTS[0];
  let prev = SPOTS[0];
  for (const s of SPOTS) {
    if (g >= s.from) {
      prev = spot;
      spot = s;
    }
  }
  const moveT = smooth(clamp((g - spot.from) / 30));
  const x = prev.x + (spot.x - prev.x) * moveT;
  const y = prev.y + (spot.y - prev.y) * moveT;
  const s = prev.s + (spot.s - prev.s) * moveT;
  const o = prev.o + (spot.o - prev.o) * moveT;

  // explosión (para empujar partículas hacia cámara justo al romperse)
  let burst = 0;
  for (const c of [...cards, START.final]) {
    const t = (g - c) / 30;
    if (t > 0 && t < 1) burst = Math.max(burst, Math.sin(Math.PI * t));
  }
  const introBurst = g > 66 && g < 116 ? Math.sin(Math.PI * ((g - 66) / 50)) : 0;

  return {form, text, opacity: opacity * o, x, y, s, burst: Math.max(burst, introBurst)};
};
