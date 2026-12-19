import React from 'react';
import {alpha, C} from '../theme';
import {bezier, clamp, E, P, pulse, tw} from '../util';

export type CKey = {f: number; p: P};

/**
 * Posición del cursor siguiendo curvas de Bézier entre puntos clave.
 * Cada tramo hace un arco suave (como un movimiento de muñeca) y frena al llegar.
 */
export const cursorPath = (frame: number, keys: CKey[]): {p: P; v: number} => {
  const pos = (fr: number): P => {
    if (fr <= keys[0].f) return keys[0].p;
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i];
      const b = keys[i + 1];
      if (fr <= b.f) {
        const t = E.inOut((fr - a.f) / Math.max(1, b.f - a.f));
        const dx = b.p.x - a.p.x;
        const dy = b.p.y - a.p.y;
        const bend = i % 2 === 0 ? 0.22 : -0.18;
        const c1 = {x: a.p.x + dx * 0.25 - dy * bend, y: a.p.y + dy * 0.25 + dx * bend};
        const c2 = {x: a.p.x + dx * 0.85 - dy * bend * 0.3, y: a.p.y + dy * 0.85 + dx * bend * 0.3};
        return bezier(a.p, c1, c2, b.p, t);
      }
    }
    return keys[keys.length - 1].p;
  };
  const p = pos(frame);
  const q = pos(frame - 1);
  return {p, v: Math.hypot(p.x - q.x, p.y - q.y)};
};

/** Efecto magnético: el botón se desplaza un poco hacia el cursor cuando está cerca. */
export const magnet = (cursor: P, btn: P, radius = 160, strength = 0.22) => {
  const dx = cursor.x - btn.x;
  const dy = cursor.y - btn.y;
  const d = Math.hypot(dx, dy);
  const k = clamp(1 - d / radius);
  const e = k * k * (3 - 2 * k);
  return {dx: dx * strength * e, dy: dy * strength * e, k: e};
};

/** Cursor de macOS (flecha negra con borde blanco), anillo coral al hacer clic. */
export const Cursor: React.FC<{
  frame: number;
  p: P;
  v?: number;
  clicks?: number[];
  opacity?: number;
  size?: number;
}> = ({frame, p, v = 0, clicks = [], opacity = 1, size = 1.6}) => {
  let press = 0;
  for (const c of clicks) press = Math.max(press, pulse(frame, c + 2, 4));
  const sc = size * (1 - press * 0.18);
  const tilt = clamp(v / 40, 0, 1) * 8;
  return (
    <>
      {clicks.map((c) => {
        const t = frame - c;
        if (t < 0 || t > 22) return null;
        const pr = tw(t, [0, 22], [0, 1], E.expoOut);
        return (
          <React.Fragment key={c}>
            <div
              style={{
                position: 'absolute',
                left: p.x,
                top: p.y,
                width: 0,
                height: 0,
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  width: 30 + pr * 150,
                  height: 30 + pr * 150,
                  left: -(15 + pr * 75),
                  top: -(15 + pr * 75),
                  borderRadius: '50%',
                  border: `${6 * (1 - pr) + 1.5}px solid ${C.acento}`,
                  opacity: 1 - pr,
                  boxShadow: `0 0 24px ${alpha(C.acento, 0.5)}`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  width: 18,
                  height: 18,
                  left: -9,
                  top: -9,
                  borderRadius: '50%',
                  background: C.acento,
                  opacity: (1 - pr) * 0.9,
                  transform: `scale(${1 + pr * 1.5})`,
                }}
              />
            </div>
          </React.Fragment>
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: p.x,
          top: p.y,
          width: 0,
          height: 0,
          opacity,
          pointerEvents: 'none',
          zIndex: 50,
        }}
      >
        <svg
          width={26 * sc}
          height={38 * sc}
          viewBox="0 0 26 38"
          style={{
            position: 'absolute',
            left: -3 * sc,
            top: -2 * sc,
            transform: `rotate(${-tilt}deg)`,
            transformOrigin: '3px 2px',
            filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.45))',
          }}
        >
          {/* flecha estilo macOS */}
          <path
            d="M3 2 L3 29.5 L9.4 23.6 L13.6 33.6 L18.1 31.7 L13.9 21.9 L22.6 21.9 Z"
            fill="#000"
            stroke="#fff"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  );
};
