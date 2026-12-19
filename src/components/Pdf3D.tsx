import React from 'react';
import {C, F} from '../theme';

/** Icono de documento PDF con grosor real (capas en Z) para girarlo en 3D. */
export const Pdf3D: React.FC<{w?: number; rotX?: number; rotY?: number; rotZ?: number; squash?: number}> = ({
  w = 230,
  rotX = 0,
  rotY = 0,
  rotZ = 0,
  squash = 0,
}) => {
  const h = w * 1.3;
  const fold = w * 0.28;
  const clip = `polygon(0 0, ${w - fold}px 0, ${w}px ${fold}px, ${w}px ${h}px, 0 ${h}px)`;
  const face = (z: number, bg: string, back = false): React.CSSProperties => ({
    position: 'absolute',
    inset: 0,
    clipPath: clip,
    background: bg,
    transform: `translateZ(${z}px)${back ? ' rotateY(180deg)' : ''}`,
    borderRadius: 18,
    backfaceVisibility: 'hidden',
  });
  return (
    <div
      style={{
        position: 'relative',
        width: w,
        height: h,
        transformStyle: 'preserve-3d',
        transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${1 + squash * 0.12}, ${1 - squash * 0.16})`,
        transformOrigin: '50% 100%',
      }}
    >
      {Array.from({length: 8}).map((_, k) => (
        <div key={k} style={{...face(-k * 2.2, '#B83A1F'), backfaceVisibility: 'visible'}} />
      ))}
      <div style={face(-18, `linear-gradient(160deg, #E0482A, #A8341C)`, true)} />
      <div style={{...face(1, `linear-gradient(160deg, #FF7A5C, ${C.coral} 45%, #E04424)`)}}>
        {/* esquina doblada */}
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            width: fold,
            height: fold,
            background: 'linear-gradient(225deg, transparent 50%, #FFC2B3 50%)',
          }}
        />
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: w * 0.14,
              top: h * (0.28 + i * 0.1),
              width: w * (i === 2 ? 0.42 : 0.62),
              height: w * 0.045,
              borderRadius: 6,
              background: 'rgba(255,255,255,0.55)',
            }}
          />
        ))}
        <div
          style={{
            position: 'absolute',
            left: w * 0.12,
            bottom: h * 0.08,
            fontFamily: F.display,
            fontWeight: 900,
            fontSize: w * 0.3,
            letterSpacing: '-0.04em',
            color: '#FFFFFF',
          }}
        >
          PDF
        </div>
      </div>
    </div>
  );
};
