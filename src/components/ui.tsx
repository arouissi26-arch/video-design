import React from 'react';
import {C, F} from '../theme';

// Inter: ascendente 0.96875 em, descendente 0.2421875 em → con line-height 1
// la línea base queda a 0.8633 em del borde superior.
const BASE = 0.8633;

/** Texto de interfaz posicionado por su línea base, en coordenadas nativas de la captura. */
export const UIText: React.FC<{
  x: number;
  baseline: number;
  size: number;
  color?: string;
  weight?: number;
  children: React.ReactNode;
  tracking?: number;
  style?: React.CSSProperties;
}> = ({x, baseline, size, color = C.app.texto, weight = 400, children, tracking = 0, style}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: baseline - BASE * size,
      fontFamily: F.ui,
      fontSize: size,
      lineHeight: `${size}px`,
      fontWeight: weight,
      color,
      whiteSpace: 'pre',
      letterSpacing: `${tracking}em`,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Parche de color sólido (para tapar una zona de la captura antes de recrearla). */
export const Patch: React.FC<{x: number; y: number; w: number; h: number; color: string; r?: number; opacity?: number}> = ({
  x,
  y,
  w,
  h,
  color,
  r = 0,
  opacity = 1,
}) => <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: color, borderRadius: r, opacity}} />;
