import {F} from './theme';

// Maquetación compartida entre el titular DOM de la intro y las partículas que
// se generan a partir de él, para que el relevo sea exacto.
export type LineSpec = {text: string; size: number; weight: number; baseline: number; color: string};

export const INTRO_LINES: LineSpec[] = [
  {text: 'HOW TO MAKE A', size: 118, weight: 800, baseline: 330, color: '#F4F1EA'},
  {text: 'KILLER', size: 300, weight: 900, baseline: 640, color: '#D4FF3A'},
  {text: 'PRESENTATION', size: 176, weight: 900, baseline: 850, color: '#F4F1EA'},
];
export const TRACK = -0.05;

export type CharBox = {ch: string; x: number; line: number};
export type Layout = {chars: CharBox[]; baselineOffset: number[]; widths: number[]};

const font = (l: LineSpec) => `${l.weight} ${l.size}px "${F.display}"`;

export const measureIntro = (): Layout => {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d')!;
  const chars: CharBox[] = [];
  const baselineOffset: number[] = [];
  const widths: number[] = [];
  INTRO_LINES.forEach((l, li) => {
    ctx.font = font(l);
    (ctx as unknown as {letterSpacing: string}).letterSpacing = `${TRACK * l.size}px`;
    const total = ctx.measureText(l.text).width;
    widths.push(total);
    const x0 = 960 - total / 2;
    for (let i = 0; i < l.text.length; i++) {
      const pre = ctx.measureText(l.text.slice(0, i)).width;
      chars.push({ch: l.text[i], x: x0 + pre, line: li});
    }
    const m = ctx.measureText('H');
    const fa = m.fontBoundingBoxAscent;
    const fd = m.fontBoundingBoxDescent;
    baselineOffset.push((l.size - (fa + fd)) / 2 + fa);
  });
  return {chars, baselineOffset, widths};
};

/** Muestrea los píxeles del titular para colocar partículas sobre las letras. */
export const sampleIntro = (n: number): Float32Array => {
  const c = document.createElement('canvas');
  c.width = 1920;
  c.height = 1080;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  const lay = measureIntro();
  INTRO_LINES.forEach((l, li) => {
    ctx.font = font(l);
    (ctx as unknown as {letterSpacing: string}).letterSpacing = `${TRACK * l.size}px`;
    ctx.fillText(l.text, 960 - lay.widths[li] / 2, l.baseline);
  });
  const img = ctx.getImageData(0, 0, 1920, 1080).data;
  const pts: number[] = [];
  const step = 3;
  for (let y = 0; y < 1080; y += step) {
    for (let x = 0; x < 1920; x += step) {
      if (img[(y * 1920 + x) * 4 + 3] > 140) pts.push(x, y);
    }
  }
  const out = new Float32Array(n * 2);
  const count = pts.length / 2;
  for (let i = 0; i < n; i++) {
    // reparto uniforme y determinista
    const k = Math.floor(((i * 7919) % n) * (count / n));
    out[i * 2] = pts[k * 2] + ((i * 13) % 3) - 1;
    out[i * 2 + 1] = pts[k * 2 + 1] + ((i * 29) % 3) - 1;
  }
  return out;
};
