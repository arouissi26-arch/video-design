import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, C, F} from '../theme';
import {useCharX} from '../hooks';
import {Counter, Label} from '../components/type';
import {Slide} from '../components/Slide';
import {clamp, E, lerp, rnd, sp, tw} from '../util';

// Las 7 diapositivas más visuales del deck, la portada en el centro
const FAN = [4, 3, 6, 1, 8, 5, 12];
export const RESULT_POP = (k: number) => 22 + k * 6; // frame local en que aparece cada una

/** Zoom que atraviesa la «O» de RESULTADO hacia el abanico de diapositivas. */
const ZoomWord: React.FC<{f: number}> = ({f}) => {
  const word = 'RESULTADO';
  const size = 170;
  const m = useCharX(word, size, 900, -0.05);
  if (f > 34) return null;
  const x0 = 960 - m.total / 2;
  const oi = word.length - 1;
  const ox = x0 + m.xs[oi] + m.ws[oi] / 2 + 6;
  const oy = 540;
  const z = Math.pow(46, tw(f, [9, 30], [0, 1], E.expoIn));
  return (
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${ox}px ${oy}px`}}>
      {Array.from(word).map((ch, i) => {
        const s = sp(f, i * 1.1, {damping: 12, stiffness: 260, mass: 0.6});
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x0 + m.xs[i],
              top: oy - size * 0.5,
              height: size,
              lineHeight: `${size}px`,
              fontFamily: F.display,
              fontWeight: 900,
              fontSize: size,
              color: C.acento,
              transform: `translateY(${(1 - s) * 160}px) scale(${lerp(1.8, 1, s)})`,
              opacity: clamp(s * 2),
            }}
          >
            {ch}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Resultado: React.FC = () => {
  const f = useCurrentFrame();
  const orbit = Math.sin(f / 55) * 9 - 4;
  const exit = tw(f, [158, 176], [0, 1], E.expoIn);
  const glare = tw(f, [60, 140], [0, 1], E.inOut);

  return (
    <AbsoluteFill>
      {/* abanico 3D */}
      <AbsoluteFill style={{perspective: 2200, perspectiveOrigin: '50% 45%'}}>
        <div
          style={{
            position: 'absolute',
            left: 960,
            top: 500,
            transformStyle: 'preserve-3d',
            transform: `rotateX(${8 - exit * 10}deg) rotateY(${orbit}deg) translateZ(${tw(f, [10, 60], [-900, 0], E.expoOut) + exit * 700}px)`,
          }}
        >
          {FAN.map((n, k) => {
            const c = k - 3;
            const s = sp(f, RESULT_POP(k), {damping: 15, stiffness: 120});
            const w = 700;
            const a = c * 13 * s;
            const tx = c * 285 * s;
            const tz = -Math.abs(c) * 170 + (c === 0 ? 140 : 0);
            const ty = (1 - s) * 900 + Math.abs(c) * 18;
            const fly = exit * (c === 0 ? 0 : 1) * (1200 * Math.sign(c || 1));
            return (
              <div
                key={n}
                style={{
                  position: 'absolute',
                  left: -w / 2,
                  top: -(w * 9) / 32,
                  transformStyle: 'preserve-3d',
                  transform: `translate3d(${tx + fly}px, ${ty}px, ${tz}px) rotateY(${-a}deg) rotateZ(${c * 1.5}deg) rotateX(${(1 - s) * 70}deg)`,
                  opacity: clamp(s * 2),
                  zIndex: 10 - Math.abs(c),
                }}
              >
                <Slide n={n} w={w} glare={clamp(glare * 1.3 - Math.abs(c) * 0.05 + rnd(k) * 0.05)} />
                {/* reflejo en el «suelo» */}
                <div style={{transform: 'scaleY(-1)', opacity: 0.16, marginTop: 14, WebkitMaskImage: 'linear-gradient(transparent 55%, black)'}}>
                  <Slide n={n} w={w} shadow={false} />
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* contador */}
      <div style={{position: 'absolute', left: 80, bottom: 70, opacity: 1 - exit}}>
        <Label delay={20} size={20} color={C.acento} style={{marginBottom: 14}}>
          DIAPOSITIVAS CREADAS
        </Label>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 18}}>
          <Counter from={0} to={12} start={22} end={64} size={230} color={C.tinta} />
          <div style={{fontFamily: F.mono, fontSize: 22, color: C.gris, marginBottom: 22, letterSpacing: '0.1em'}}>
            / EL SISTEMA SOLAR
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', right: 80, top: 64, textAlign: 'right', opacity: 1 - exit}}>
        <Label delay={30} size={20} color={C.tinta}>
          PRIMERO, EL RESULTADO
        </Label>
        <Label delay={36} size={20} color={C.gris} style={{marginTop: 10}}>
          HECHO CON CLAUDE DESIGN
        </Label>
      </div>

      <ZoomWord f={f} />
    </AbsoluteFill>
  );
};
