import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, C, F} from '../theme';
import {Kinetic, Label} from '../components/type';
import {MotionBlur} from '../components/fx';
import {clamp, E, tw} from '../util';

/** Pantalla de 1,5 s: «PASO 0X» y un número gigante que cruza la pantalla. */
export const StepCard: React.FC<{n: number; lines: string[]; entry?: 'diagonal' | 'circle'; accent?: string}> = ({
  n,
  lines,
  entry = 'diagonal',
  accent = C.acento,
}) => {
  const f = useCurrentFrame();
  const D = 45;
  const num = String(n).padStart(2, '0');
  const xAt = (fr: number) => {
    const p = clamp(fr / D);
    const q = 1 - 2 * p;
    return 960 + 1550 * q * q * q + 620 * q;
  };
  const x = xAt(f);
  const vx = x - xAt(f - 1);

  // salida del título
  const outT = tw(f, [35, 45], [0, 1], E.in);
  // relleno de color de entrada (si viene de un wipe circular)
  const fill = entry === 'circle' ? tw(f, [0, 14], [1, 0], E.expoOut) : 0;
  const size = lines.length > 1 ? 104 : 128;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* número gigante: contorno + relleno translúcido */}
      <MotionBlur id={`mb-card-${n}`} vx={vx} style={{position: 'absolute', inset: 0}}>
        <div
          style={{
            position: 'absolute',
            left: x,
            top: 540,
            transform: 'translate(-50%,-52%)',
            fontFamily: F.display,
            fontWeight: 900,
            fontSize: 980,
            letterSpacing: '-0.08em',
            lineHeight: 1,
            color: 'transparent',
            WebkitTextStroke: `7px ${accent}`,
            background: 'transparent',
            whiteSpace: 'nowrap',
          }}
        >
          {num}
        </div>
        <div
          style={{
            position: 'absolute',
            left: x + 90,
            top: 560,
            transform: 'translate(-50%,-52%)',
            fontFamily: F.display,
            fontWeight: 900,
            fontSize: 980,
            letterSpacing: '-0.08em',
            lineHeight: 1,
            color: alpha(accent, 0.1),
            whiteSpace: 'nowrap',
          }}
        >
          {num}
        </div>
      </MotionBlur>

      {/* bloque de texto central */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 540,
          transform: `translateY(-50%) translateY(${-outT * 60}px)`,
          opacity: 1 - outT,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <div style={{width: tw(f, [2, 14], [0, 90], E.out), height: 3, background: accent}} />
          <Label size={30} color={accent} delay={2}>{`PASO ${num}`}</Label>
          <div style={{width: tw(f, [2, 14], [0, 90], E.out), height: 3, background: accent}} />
        </div>
        {lines.map((l, i) => (
          <Kinetic key={l} id={`c${n}-${i}`} text={l} size={size} mode="mask" delay={4 + i * 4} stagger={1} weight={900} />
        ))}
      </div>

      {fill > 0 ? (
        <AbsoluteFill
          style={{
            background: C.acento,
            clipPath: `circle(${fill * 120}% at 50% 50%)`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
