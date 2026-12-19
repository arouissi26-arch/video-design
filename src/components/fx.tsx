import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {alpha, C} from '../theme';
import {clamp, rnd} from '../util';

/** Grano de película animado: 8 texturas de ruido que rotan y se desplazan cada frame. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.14}) => {
  const f = useCurrentFrame();
  const i = f % 8;
  const ox = Math.floor(rnd(f) * 256);
  const oy = Math.floor(rnd(f + 99) * 256);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile(`textura/grano-${i}.png`)})`,
        backgroundSize: '256px 256px',
        backgroundPosition: `${ox}px ${oy}px`,
        mixBlendMode: 'overlay',
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.6}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 70% at 50% 50%, rgba(92,62,34,0) 55%, rgba(92,62,34,${strength}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);

/** Cuadrícula fina con marcas en cruz. `opacity` la controla la línea de tiempo global. */
export const Grid: React.FC<{opacity: number; offsetX?: number; offsetY?: number; reveal?: number}> = ({
  opacity,
  offsetX = 0,
  offsetY = 0,
  reveal = 1,
}) => {
  if (opacity <= 0.001) return null;
  const step = 120;
  const line = alpha(C.tinta, 0.07 * opacity);
  // la cuadrícula aparece barriendo desde el centro hacia fuera
  const r = clamp(reveal) * 140;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
        backgroundSize: `${step}px ${step}px`,
        backgroundPosition: `${(offsetX % step) - 1}px ${(offsetY % step) - 1}px`,
        WebkitMaskImage: `radial-gradient(ellipse ${r}% ${r}% at 50% 50%, black 40%, transparent 100%)`,
        maskImage: `radial-gradient(ellipse ${r}% ${r}% at 50% 50%, black 40%, transparent 100%)`,
      }}
    >
      {Array.from({length: 16 * 9}).map((_, k) => {
        const gx = k % 16;
        const gy = Math.floor(k / 16);
        if ((gx + gy) % 3 !== 0) return null;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: gx * step + (offsetX % step) - 6,
              top: gy * step + (offsetY % step) - 6,
              width: 12,
              height: 12,
              opacity: 0.35 * opacity,
            }}
          >
            <div style={{position: 'absolute', left: 5.5, top: 0, width: 1, height: 12, background: C.tinta}} />
            <div style={{position: 'absolute', top: 5.5, left: 0, height: 1, width: 12, background: C.tinta}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Filtro SVG de desenfoque direccional (motion blur) reutilizable por id. */
export const MotionBlurDefs: React.FC<{id: string; x: number; y?: number}> = ({id, x, y = 0}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={`${Math.max(0, x)} ${Math.max(0, y)}`} />
      </filter>
    </defs>
  </svg>
);

/** Envoltorio de motion blur direccional según la velocidad (px/frame). */
export const MotionBlur: React.FC<{id: string; vx: number; vy?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  id,
  vx,
  vy = 0,
  children,
  style,
}) => {
  const bx = Math.min(60, Math.abs(vx) * 0.45);
  const by = Math.min(60, Math.abs(vy) * 0.45);
  const on = bx > 0.4 || by > 0.4;
  return (
    <div style={{...style, filter: on ? `url(#${id})` : undefined}}>
      {on ? <MotionBlurDefs id={id} x={bx} y={by} /> : null}
      {children}
    </div>
  );
};

/** Glitch RGB: separa canales y desplaza franjas. Solo duplica el contenido mientras está activo. */
export const GlitchWrap: React.FC<{amount: number; seed: number; children: React.ReactNode}> = ({amount, seed, children}) => {
  if (amount <= 0.01) return <AbsoluteFill>{children}</AbsoluteFill>;
  const dx = 18 + 30 * amount;
  const slices = [0, 1, 2, 3].map((k) => {
    const y0 = rnd(seed * 7 + k) * 90;
    const h = 3 + rnd(seed * 13 + k) * 12;
    const off = (rnd(seed * 3 + k) - 0.5) * 220 * amount;
    return {y0, h, off};
  });
  const bg = <AbsoluteFill style={{background: C.fondo}} />;
  const chan = (id: string, m: string) => (
    <filter id={id} colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values={m} />
    </filter>
  );
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          {chan('gR', '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0')}
          {chan('gG', '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0')}
          {chan('gB', '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0')}
        </defs>
      </svg>
      <AbsoluteFill style={{filter: 'url(#gR)', transform: `translateX(${dx}px)`, mixBlendMode: 'screen'}}>{bg}{children}</AbsoluteFill>
      <AbsoluteFill style={{filter: 'url(#gG)', mixBlendMode: 'screen'}}>{bg}{children}</AbsoluteFill>
      <AbsoluteFill style={{filter: 'url(#gB)', transform: `translateX(${-dx}px)`, mixBlendMode: 'screen'}}>{bg}{children}</AbsoluteFill>
      {slices.map((s, k) => (
        <AbsoluteFill
          key={k}
          style={{
            clipPath: `inset(${s.y0}% 0 ${Math.max(0, 100 - s.y0 - s.h)}% 0)`,
            transform: `translateX(${s.off}px)`,
          }}
        >
          {bg}
          {children}
        </AbsoluteFill>
      ))}
      <AbsoluteFill
        style={{
          background: `repeating-linear-gradient(0deg, ${alpha(C.tinta, 0.12)} 0 2px, transparent 2px 4px)`,
          opacity: amount,
        }}
      />
    </AbsoluteFill>
  );
};
