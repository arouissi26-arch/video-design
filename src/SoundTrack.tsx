import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {START} from './timeline';
import {GLITCH_CUTS} from './components/transitions';
import {RESULT_POP} from './scenes/Resultado';
import {MODELO_CLICK} from './scenes/Modelo';
import {IDEA_SEND, IDEA_TYPE_START} from './scenes/Idea';
import {PROMPT_CLICK} from './scenes/Prompt';
import {KEY_CTRL, KEY_V, SLIDE_AT} from './scenes/Pegar';
import {LOOPS} from './scenes/Itera';
import {DL_CLICK, PAGE_AT, PDF_DROP, PDF_LAND} from './scenes/Canva';
import {FINAL_LOGO} from './scenes/Final';

type Sfx = 'whoosh' | 'impacto' | 'clic' | 'tecleo' | 'glitch' | 'pop' | 'ding' | 'sello' | 'subida';
type Ev = [number, Sfx, number?];

const range = (n: number) => Array.from({length: n}, (_, i) => i);

const S = START;
const EVENTS: Ev[] = [
  // intro
  [0, 'whoosh', 0.5],
  [15, 'impacto', 0.9],
  [30, 'impacto', 0.55],
  [60, 'impacto', 1],
  [60, 'whoosh', 0.7],
  [88, 'pop', 0.6],
  [90, 'impacto', 0.6],
  // resultado
  [S.resultado + 6, 'whoosh', 0.8],
  [S.resultado + 28, 'impacto', 0.6],
  ...range(7).map((k): Ev => [S.resultado + RESULT_POP(k), 'pop', 0.55]),
  // pantallas de paso
  ...[S.card1, S.card2, S.card3, S.card4, S.card5, S.card6].flatMap((c): Ev[] => [
    [c - 4, 'whoosh', 0.75],
    [c + 15, 'impacto', 0.75],
  ]),
  // 01 modelo
  [S.modelo + 16, 'whoosh', 0.4],
  [S.modelo + MODELO_CLICK, 'clic', 0.9],
  [S.modelo + MODELO_CLICK + 2, 'impacto', 0.55],
  // 02 idea
  [S.idea + 42, 'clic', 0.8],
  [S.idea + IDEA_TYPE_START, 'tecleo', 0.75],
  [S.idea + IDEA_SEND, 'clic', 0.9],
  [S.idea + IDEA_SEND + 12, 'whoosh', 0.7],
  // 03 prompt
  [S.prompt + 26, 'whoosh', 0.35],
  [S.prompt + 70, 'subida', 0.45],
  [S.prompt + PROMPT_CLICK, 'clic', 0.9],
  [S.prompt + PROMPT_CLICK, 'ding', 0.7],
  [S.prompt + PROMPT_CLICK + 3, 'sello', 1],
  [S.prompt + 190, 'whoosh', 0.7],
  // 04 pegar
  [S.pegar, 'whoosh', 0.6],
  [S.pegar + 10, 'impacto', 0.6],
  [S.pegar + KEY_CTRL + 2, 'clic', 1],
  [S.pegar + KEY_V + 2, 'clic', 1],
  [S.pegar + KEY_V + 3, 'impacto', 0.5],
  [S.pegar + 46, 'whoosh', 0.6],
  ...range(12).map((k): Ev => [S.pegar + SLIDE_AT(k), 'pop', 0.5]),
  // 05 itera
  ...LOOPS.flatMap((l): Ev[] => [
    [S.itera + l.ask, 'clic', 0.8],
    [S.itera + l.ask + 4, 'whoosh', 0.4],
    [S.itera + l.res, 'pop', 0.8],
  ]),
  [S.itera + 238, 'impacto', 0.6],
  // 06 descarga y Canva
  [S.canva + DL_CLICK, 'clic', 0.9],
  [S.canva + DL_CLICK, 'ding', 0.7],
  [S.canva + DL_CLICK + 4, 'whoosh', 0.6],
  [S.canva + PDF_LAND, 'pop', 1],
  [S.canva + PDF_LAND, 'impacto', 0.4],
  [S.canva + 104, 'whoosh', 0.6],
  [S.canva + 138, 'whoosh', 0.5],
  [S.canva + PDF_DROP, 'pop', 1],
  ...range(12).map((k): Ev => [S.canva + PAGE_AT(k), 'pop', 0.45]),
  [S.canva + 260, 'whoosh', 0.7],
  [S.canva + 300, 'impacto', 0.6],
  // final
  [S.final + 15, 'impacto', 0.8],
  [S.final + 30, 'impacto', 0.7],
  [S.final + 45, 'impacto', 0.7],
  [S.final + 60, 'impacto', 0.9],
  [S.final + 68, 'whoosh', 0.5],
  [S.final + FINAL_LOGO, 'impacto', 1],
  [S.final + FINAL_LOGO, 'pop', 0.6],
  // glitches
  ...GLITCH_CUTS.map((g): Ev => [g - 2, 'glitch', 0.55]),
];

export const SoundTrack: React.FC = () => (
  <>
    <Audio src={staticFile('sfx/musica-120bpm.wav')} volume={0.55} />
    {EVENTS.map(([at, name, vol], i) => (
      <Sequence key={i} from={Math.max(0, at)} durationInFrames={name === 'tecleo' ? 92 : 120} name={`sfx ${name}`}>
        <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol ?? 0.7} />
      </Sequence>
    ))}
  </>
);
