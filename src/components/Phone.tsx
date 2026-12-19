import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C} from '../theme';
import {P} from '../util';

// Las capturas son de un móvil Android: 1080 × 2392 px.
export const NW = 1080;
export const NH = 2392;

export type PhoneLayout = {x: number; y: number; h: number}; // centro de la pantalla y alto en px

export const nscale = (l: PhoneLayout) => l.h / NH;

/** Pasa coordenadas nativas de la captura a coordenadas de escena (sin la cámara). */
export const toScene = (l: PhoneLayout, n: P): P => {
  const s = nscale(l);
  return {x: l.x + (n.x - NW / 2) * s, y: l.y + (n.y - NH / 2) * s};
};

export type Cam = {z: number; tx: number; ty: number};
/** Cámara 2D: zoom z y traslación. `focus` coloca un punto de escena en `to`. */
export const camFocus = (z: number, target: P, to: P = {x: 960, y: 540}): Cam => ({
  z,
  tx: to.x - z * target.x,
  ty: to.y - z * target.y,
});
export const camApply = (c: Cam, p: P): P => ({x: c.z * p.x + c.tx, y: c.z * p.y + c.ty});
export const camLerp = (a: Cam, b: Cam, t: number): Cam => ({
  z: a.z + (b.z - a.z) * t,
  tx: a.tx + (b.tx - a.tx) * t,
  ty: a.ty + (b.ty - a.ty) * t,
});

export const Camera: React.FC<{cam: Cam; children: React.ReactNode}> = ({cam, children}) => (
  <AbsoluteFill style={{transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.z})`, transformOrigin: '0 0'}}>
    {children}
  </AbsoluteFill>
);

/** Recorte de una captura en coordenadas nativas (para «sprites» sacados de la foto real). */
export const Slice: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  imgH?: number;
  style?: React.CSSProperties;
}> = ({src, x, y, w, h, imgH = NH, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', ...style}}>
    <Img src={staticFile(src)} style={{position: 'absolute', left: -x, top: -y, width: NW, height: imgH}} />
  </div>
);

/**
 * Móvil flotando en 3D: marco con grosor, sombra, reflejo de luz que barre el cristal.
 * Los hijos se dibujan en coordenadas nativas (1080 × 2392) sobre la captura.
 */
export const Phone: React.FC<{
  layout: PhoneLayout;
  src?: string;
  srcH?: number;
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  glare?: number; // 0..1 posición del reflejo
  opacity?: number;
  children?: React.ReactNode;
  scale?: number;
}> = ({layout, src, srcH = NH, rotX = 0, rotY = 0, rotZ = 0, glare = -1, opacity = 1, children, scale = 1}) => {
  const s = nscale(layout);
  const bez = 26 * s;
  const w = NW * s + bez * 2;
  const h = NH * s + bez * 2;
  const r = 118 * s;
  const depth = 14;
  return (
    <div style={{position: 'absolute', left: layout.x, top: layout.y, width: 0, height: 0, perspective: 2600, opacity}}>
      <div
        style={{
          position: 'absolute',
          left: -w / 2,
          top: -h / 2,
          width: w,
          height: h,
          transformStyle: 'preserve-3d',
          transform: `scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
        }}
      >
        {/* sombra proyectada */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: r + bez,
            transform: `translateZ(${-depth - 40}px) translate(${-rotY * 2}px, ${30 + rotX * 2}px)`,
            boxShadow: '0 60px 140px rgba(70,44,22,0.42), 0 20px 50px rgba(70,44,22,0.30)',
            background: 'rgba(70,44,22,0.18)',
            filter: 'blur(8px)',
          }}
        />
        {/* grosor del marco */}
        {Array.from({length: 7}).map((_, k) => (
          <div
            key={k}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: r + bez,
              background: k === 6 ? '#2a2a2c' : '#141416',
              transform: `translateZ(${-(k + 1) * (depth / 7)}px)`,
              border: '1px solid #2c2c30',
            }}
          />
        ))}
        {/* frontal */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: r + bez,
            background: 'linear-gradient(145deg,#3a3a3e,#111113 40%,#1d1d20)',
            padding: bez,
            boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.12)',
          }}
        >
          <div style={{position: 'relative', width: NW * s, height: NH * s, borderRadius: r, overflow: 'hidden', background: C.app.fondo}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: NW, height: NH, transform: `scale(${s})`, transformOrigin: '0 0'}}>
              {src ? <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: NW, height: srcH}} /> : null}
              {children}
            </div>
            {/* reflejo de luz */}
            {glare >= 0 ? (
              <div
                style={{
                  position: 'absolute',
                  inset: -200,
                  background: `linear-gradient(115deg, transparent ${glare * 140 - 30}%, rgba(255,255,255,0.10) ${glare * 140 - 12}%, rgba(255,255,255,0.22) ${glare * 140 - 8}%, rgba(255,255,255,0.06) ${glare * 140}%, transparent ${glare * 140 + 6}%)`,
                  mixBlendMode: 'screen',
                }}
              />
            ) : null}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: r,
                background: 'linear-gradient(160deg, rgba(255,255,255,0.07), transparent 30%)',
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
