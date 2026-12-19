import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, C, F} from '../theme';
import {useCharX} from '../hooks';
import {Slide} from '../components/Slide';
import {Label} from '../components/type';
import {ClaudeLogo} from './Intro';
import {clamp, E, lerp, sp, tw} from '../util';

// «IDEA + PROMPT + ITERAR =»: cada palabra golpea en grande sobre un beat y
// luego vuela a su sitio en la fórmula de arriba.
const WORDS = [
  {t: 'IDEA', at: 15, color: C.tinta},
  {t: '+', at: 30, color: C.acento},
  {t: 'PROMPT', at: 30, color: C.tinta},
  {t: '+', at: 45, color: C.acento},
  {t: 'ITERAR', at: 45, color: C.tinta},
  {t: '=', at: 60, color: C.ocre},
];
export const FINAL_LOGO = 120;

export const Final: React.FC = () => {
  const f = useCurrentFrame();
  const line = 'IDEA + PROMPT + ITERAR =';
  const small = 92;
  const m = useCharX(line, small, 900, -0.04);
  const x0 = 960 - m.total / 2;
  // posición de cada palabra dentro de la línea
  let cursor = 0;
  const slots = WORDS.map((w) => {
    const i = line.indexOf(w.t, cursor);
    cursor = i + w.t.length;
    const end = i + w.t.length - 1;
    return {x: x0 + m.xs[i], w: m.xs[end] + m.ws[end] - m.xs[i]};
  });

  const coverS = sp(f, 70, {damping: 16, stiffness: 90});
  const outAll = tw(f, [108, 122], [0, 1], E.in);

  return (
    <AbsoluteFill>
      {/* fórmula */}
      <AbsoluteFill style={{opacity: 1 - outAll, transform: `scale(${1 + outAll * 0.3})`}}>
        {WORDS.map((w, i) => {
          const s = sp(f, w.at, {damping: 11, stiffness: 260, mass: 0.7});
          const sym = w.t.length === 1;
          // los símbolos aparecen directamente en su hueco; las palabras golpean en grande primero
          const settle = sym ? 1 : sp(f, w.at + 9, {damping: 15, stiffness: 140});
          if (f < w.at) return null;
          const bigSize = w.t.length > 1 ? 280 : 300;
          const slot = slots[i];
          const big = {x: 960, y: 540, size: bigSize};
          const fin = {x: slot.x + slot.w / 2, y: 170, size: small};
          const x = lerp(big.x, fin.x, settle);
          const y = lerp(big.y, fin.y, settle);
          const size = lerp(big.size, fin.size, settle) * lerp(sym ? 3 : 2.2, 1, s);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                transform: 'translate(-50%, -50%)',
                fontFamily: F.display,
                fontWeight: 900,
                fontSize: size,
                letterSpacing: '-0.04em',
                lineHeight: 1,
                color: w.color,
                opacity: clamp(s * 3),
                whiteSpace: 'nowrap',
                filter: settle < 0.95 && settle > 0.05 ? `blur(${(1 - Math.abs(settle - 0.5) * 2) * 6}px)` : undefined,
              }}
            >
              {w.t}
            </div>
          );
        })}

        {/* la portada aparece como resultado */}
        {f >= 68 ? (
          <div style={{position: 'absolute', left: 960, top: 640, perspective: 2000}}>
            <div
              style={{
                position: 'absolute',
                left: -520,
                top: -292,
                transform: `rotateX(${(1 - coverS) * 60}deg) translateY(${(1 - coverS) * 300}px) scale(${lerp(0.7, 1, coverS)})`,
                opacity: clamp(coverS * 2),
              }}
            >
              <Slide n={1} w={1040} glare={tw(f, [74, 112], [0, 1])} />
            </div>
          </div>
        ) : null}
      </AbsoluteFill>

      <Label delay={2} size={22} color={C.acento} style={{position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', opacity: tw(f, [12, 16], [1, 0])}}>
        LA FÓRMULA
      </Label>

      {/* cierre con el logo */}
      {f >= FINAL_LOGO - 2 ? (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <AbsoluteFill style={{background: `radial-gradient(ellipse 30% 22% at 50% 50%, ${alpha(C.fondo, 0.9)}, ${alpha(C.fondo, 0)} 100%)`}} />
          <div style={{transform: `scale(${tw(f, [FINAL_LOGO, 180], [1.06, 1])})`}}>
            <ClaudeLogo f={f} start={FINAL_LOGO} width={720} />
          </div>
          <Label delay={FINAL_LOGO + 16} size={22} color={C.tinta} style={{position: 'absolute', top: 540 + 110}}>
            HECHO CON CLAUDE + CLAUDE DESIGN
          </Label>
          <AbsoluteFill style={{background: C.fondo, opacity: tw(f, [168, 180], [0, 1])}} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
