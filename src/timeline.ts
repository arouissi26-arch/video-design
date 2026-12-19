// Línea de tiempo global. 30 fps, 120 BPM → 1 beat = 15 frames, 1 compás = 60 frames.
// Todas las duraciones son múltiplos de 15 para que los cortes caigan en beat.
export const FPS = 30;
export const BEAT = 15;
export const W = 1920;
export const H = 1080;

export type SceneId =
  | 'intro'
  | 'resultado'
  | 'card1'
  | 'modelo'
  | 'card2'
  | 'idea'
  | 'card3'
  | 'prompt'
  | 'card4'
  | 'pegar'
  | 'card5'
  | 'itera'
  | 'card6'
  | 'canva'
  | 'final';

export const SCENES: {id: SceneId; dur: number}[] = [
  {id: 'intro', dur: 150},
  {id: 'resultado', dur: 180},
  {id: 'card1', dur: 45},
  {id: 'modelo', dur: 180},
  {id: 'card2', dur: 45},
  {id: 'idea', dur: 210},
  {id: 'card3', dur: 45},
  {id: 'prompt', dur: 210},
  {id: 'card4', dur: 45},
  {id: 'pegar', dur: 240},
  {id: 'card5', dur: 45},
  {id: 'itera', dur: 270},
  {id: 'card6', dur: 45},
  {id: 'canva', dur: 360},
  {id: 'final', dur: 180},
];

export const START: Record<SceneId, number> = (() => {
  const out = {} as Record<SceneId, number>;
  let acc = 0;
  for (const s of SCENES) {
    out[s.id] = acc;
    acc += s.dur;
  }
  return out;
})();

export const DUR: Record<SceneId, number> = Object.fromEntries(SCENES.map((s) => [s.id, s.dur])) as Record<
  SceneId,
  number
>;

export const TOTAL = SCENES.reduce((a, s) => a + s.dur, 0); // 2250 = 75 s

export const at = (id: SceneId, local: number) => START[id] + local;
