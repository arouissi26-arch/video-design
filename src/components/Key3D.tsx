import React from 'react';
import {C, F} from '../theme';

/** Tecla 3D (cubo CSS): cara superior con la leyenda y cuatro laterales. */
export const Key3D: React.FC<{
  label: string;
  w: number;
  d?: number;
  press: number; // 0..1
  glow?: number;
  fontSize: number;
}> = ({label, w, d = 70, press, glow = 0, fontSize}) => {
  const h = w;
  const z = d * (1 - press * 0.55);
  const side = (tf: string, ww: number, hh: number, bg: string): React.CSSProperties => ({
    position: 'absolute',
    left: (w - ww) / 2,
    top: (h - hh) / 2,
    width: ww,
    height: hh,
    background: bg,
    transform: tf,
    borderRadius: 10,
  });
  return (
    <div style={{position: 'relative', width: w, height: h, transformStyle: 'preserve-3d'}}>
      {/* base / sombra */}
      <div style={{...side('translateZ(0px)', w * 1.04, h * 1.04, 'rgba(0,0,0,0.5)'), filter: 'blur(14px)'}} />
      <div style={side(`rotateX(-90deg) translateZ(${h / 2}px) translateY(${-z / 2}px)`, w, z, '#BDB7A6')} />
      <div style={side(`rotateY(90deg) translateZ(${w / 2}px) translateX(${z / 2}px)`, z, h, '#A9A391')} />
      <div style={side(`rotateY(-90deg) translateZ(${w / 2}px) translateX(${-z / 2}px)`, z, h, '#CFCAB9')} />
      <div style={side(`rotateX(90deg) translateZ(${h / 2}px) translateY(${z / 2}px)`, w, z, '#D9D4C3')} />
      {/* cara superior */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateZ(${z}px)`,
          borderRadius: 22,
          background: `linear-gradient(150deg, #FFFDF6, ${C.blanco} 55%, #DCD7C6)`,
          boxShadow: `inset 0 -10px 0 rgba(0,0,0,0.08), 0 0 ${90 * glow}px ${C.lima}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: F.display,
          fontWeight: 800,
          fontSize,
          letterSpacing: '-0.04em',
          color: C.negro,
          outline: glow > 0.05 ? `${6 * glow}px solid ${C.lima}` : undefined,
        }}
      >
        {label}
      </div>
    </div>
  );
};
