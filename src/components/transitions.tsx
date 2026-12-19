import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {START} from '../timeline';
import {clamp, E, P} from '../util';

// Cortes con cortinilla diagonal (frame global del corte)
export const DIAGONAL_CUTS = [START.card1, START.card2, START.card5, START.card6, START.final];
// Cortes con glitch RGB (3–5 frames)
export const GLITCH_CUTS = [58, START.modelo, START.idea, START.prompt, START.pegar, START.itera, START.canva, START.final + 2];

export const glitchAmount = (g: number) => {
  let a = 0;
  for (const c of GLITCH_CUTS) {
    const d = g - c;
    if (d >= -2 && d <= 2) a = Math.max(a, 1 - Math.abs(d) * 0.28);
  }
  return a;
};

const BANDS = [C.acento, C.azul, C.ocre, C.fondo];
const HALF = 13;

/** Cortinillas diagonales: cuatro franjas que cubren la pantalla y la vuelven a destapar. */
export const DiagonalWipes: React.FC = () => {
  const g = useCurrentFrame();
  const cut = DIAGONAL_CUTS.find((c) => g >= c - HALF && g <= c + HALF);
  if (cut === undefined) return null;
  const p = (g - (cut - HALF)) / (HALF * 2);
  const exit = p > 0.5;
  const order = exit ? [...BANDS.keys()].reverse() : [...BANDS.keys()];
  const Wd = 4600;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 960, top: 540, width: 0, height: 0, transform: 'rotate(-16deg)'}}>
        {order.map((k) => {
          const local = clamp((p - k * 0.045) / 0.865);
          const e = local < 0.5 ? E.expoIn(local * 2) * 0.5 : 0.5 + E.expoOut((local - 0.5) * 2) * 0.5;
          const x = -Wd * 1.0 + (Wd * 2.0) * e;
          return (
            <div
              key={k}
              style={{
                position: 'absolute',
                left: x - Wd / 2,
                top: -1800,
                width: Wd,
                height: 3600,
                background: BANDS[k],
              }}
            >
              {k === 3 ? (
                <div
                  style={{
                    position: 'absolute',
                    left: Wd / 2 - 300,
                    top: 1800 - 14,
                    fontFamily: F.mono,
                    fontSize: 22,
                    letterSpacing: '0.3em',
                    color: C.acento,
                    opacity: 0.7,
                  }}
                >
                  ▸ ▸ ▸
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Wipe circular desde un punto (normalmente el cursor). p: 0 → 1 cubre la pantalla. */
export const CircleWipe: React.FC<{origin: P; p: number; color?: string; ring?: boolean}> = ({origin, p, color = C.acento, ring = true}) => {
  if (p <= 0) return null;
  const maxR = Math.hypot(Math.max(origin.x, 1920 - origin.x), Math.max(origin.y, 1080 - origin.y)) + 40;
  const r = maxR * E.expoIn(clamp(p) * 0.92 + 0.08 * clamp(p));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {ring ? (
        <div
          style={{
            position: 'absolute',
            left: origin.x - r * 1.08,
            top: origin.y - r * 1.08,
            width: r * 2.16,
            height: r * 2.16,
            borderRadius: '50%',
            border: `6px solid ${C.tinta}`,
            opacity: 1 - p * 0.6,
          }}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: origin.x - r,
          top: origin.y - r,
          width: r * 2,
          height: r * 2,
          borderRadius: '50%',
          background: color,
        }}
      />
    </AbsoluteFill>
  );
};
