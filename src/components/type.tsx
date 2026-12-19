import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {clamp, E, lerp, sp, tw} from '../util';

/** Etiqueta en JetBrains Mono. */
export const Label: React.FC<{
  children: React.ReactNode;
  color?: string;
  size?: number;
  style?: React.CSSProperties;
  delay?: number;
}> = ({children, color = C.blanco, size = 20, style, delay = 0}) => {
  const f = useCurrentFrame();
  const p = tw(f, [delay, delay + 14], [0, 1], E.out);
  const text = typeof children === 'string' ? children : null;
  // efecto «decodificar»: los caracteres aparecen de izquierda a derecha
  const shown = text ? text.slice(0, Math.ceil(text.length * p)) : children;
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontWeight: 500,
        fontSize: size,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color,
        opacity: p > 0 ? 1 : 0,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {shown}
      {text && p < 1 && p > 0 ? <span style={{color: C.lima}}>▌</span> : null}
    </div>
  );
};

type KMode = 'rise' | 'flip' | 'slam' | 'mask';

/**
 * Tipografía cinética: cada letra entra con spring y stagger, rotación 3D y
 * desenfoque de movimiento vertical mientras se mueve.
 */
export const Kinetic: React.FC<{
  text: string;
  size: number;
  delay?: number;
  stagger?: number;
  mode?: KMode;
  color?: string;
  weight?: number;
  tracking?: number;
  style?: React.CSSProperties;
  out?: number; // frame en el que sale
  outMode?: 'up' | 'blur';
  stroke?: boolean;
  id?: string;
}> = ({
  text,
  size,
  delay = 0,
  stagger = 2,
  mode = 'rise',
  color = C.blanco,
  weight = 900,
  tracking = -0.055,
  style,
  out,
  outMode = 'up',
  stroke = false,
  id = 'k',
}) => {
  const f = useCurrentFrame();
  const chars = Array.from(text);
  return (
    <div
      style={{
        fontFamily: F.display,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 0.92,
        letterSpacing: `${tracking}em`,
        color: stroke ? 'transparent' : color,
        WebkitTextStroke: stroke ? `${Math.max(2, size / 90)}px ${color}` : undefined,
        whiteSpace: 'pre',
        display: 'flex',
        perspective: 1200,
        ...style,
      }}
    >
      {chars.map((ch, i) => {
        const d = delay + i * stagger;
        const cfg =
          mode === 'slam'
            ? {damping: 11, stiffness: 260, mass: 0.7}
            : mode === 'flip'
              ? {damping: 13, stiffness: 150, mass: 0.8}
              : {damping: 15, stiffness: 170, mass: 0.8};
        const s = sp(f, d, cfg);
        const sPrev = sp(f - 1, d, cfg);
        const v = Math.abs(s - sPrev);
        let tf = '';
        let op = clamp(s * 1.6);
        if (mode === 'rise') tf = `translateY(${(1 - s) * size * 0.9}px) rotateX(${(1 - s) * -85}deg)`;
        if (mode === 'flip') tf = `translateZ(${(1 - s) * 300}px) rotateY(${(1 - s) * 95}deg) rotateX(${(1 - s) * 40}deg)`;
        if (mode === 'slam') {
          tf = `scale(${lerp(2.6, 1, s)}) translateY(${(1 - s) * -40}px)`;
          op = clamp(s * 3);
        }
        if (mode === 'mask') tf = `translateY(${(1 - s) * 105}%)`;
        let blur = v * size * 0.12;
        if (out !== undefined && f >= out) {
          const o = tw(f, [out + i * stagger * 0.6, out + i * stagger * 0.6 + 12], [0, 1], E.in);
          if (outMode === 'up') tf += ` translateY(${-o * size * 1.1}px) rotateX(${o * 70}deg)`;
          op *= 1 - o;
          blur += o * 18;
        }
        const inner = (
          <span
            style={{
              display: 'inline-block',
              transform: tf,
              transformOrigin: '50% 100%',
              opacity: op,
              filter: blur > 0.3 ? `blur(${Math.min(blur, 24)}px)` : undefined,
              willChange: 'transform',
            }}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        );
        return mode === 'mask' ? (
          <span key={`${id}${i}`} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.08}}>
            {inner}
          </span>
        ) : (
          <React.Fragment key={`${id}${i}`}>{inner}</React.Fragment>
        );
      })}
    </div>
  );
};

/** Contador que sube con easing; tabular para que no baile. */
export const Counter: React.FC<{
  from: number;
  to: number;
  start: number;
  end: number;
  size: number;
  color?: string;
  pad?: number;
  style?: React.CSSProperties;
}> = ({from, to, start, end, size, color = C.blanco, pad = 2, style}) => {
  const f = useCurrentFrame();
  const v = Math.round(tw(f, [start, end], [from, to], E.out));
  const bump = f >= start && f <= end + 6 ? 1 + 0.04 * Math.sin((f - start) * 1.3) * (1 - (f - start) / (end - start + 6)) : 1;
  return (
    <div
      style={{
        fontFamily: F.display,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: '-0.06em',
        lineHeight: 0.85,
        color,
        fontVariantNumeric: 'tabular-nums',
        transform: `scale(${bump})`,
        transformOrigin: 'left bottom',
        ...style,
      }}
    >
      {String(v).padStart(pad, '0')}
    </div>
  );
};

/** Caret parpadeante (sólido mientras se escribe). */
export const Caret: React.FC<{typing: boolean; color?: string; h: number; w?: number}> = ({typing, color = C.app.texto, h, w = 4}) => {
  const f = useCurrentFrame();
  const on = typing || Math.floor(f / 15) % 2 === 0;
  return (
    <span
      style={{
        display: 'inline-block',
        width: w,
        height: h,
        background: color,
        verticalAlign: 'text-bottom',
        marginLeft: 1,
        opacity: on ? 1 : 0,
      }}
    />
  );
};
