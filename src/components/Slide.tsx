import React from 'react';
import {Img, staticFile} from 'remotion';

export const slideSrc = (n: number, q: '1080' | 'mini' = '1080') =>
  staticFile(`presentacion/${q}/diapositiva-${String(n).padStart(2, '0')}.jpg`);

/** Diapositiva real con borde, sombra y reflejo de luz opcional. */
export const Slide: React.FC<{
  n: number;
  w: number;
  q?: '1080' | 'mini';
  glare?: number;
  radius?: number;
  style?: React.CSSProperties;
  shadow?: boolean;
}> = ({n, w, q = '1080', glare = -1, radius = 14, style, shadow = true}) => {
  const h = (w * 9) / 16;
  return (
    <div
      style={{
        position: 'relative',
        width: w,
        height: h,
        borderRadius: radius,
        overflow: 'hidden',
        boxShadow: shadow ? '0 40px 90px rgba(70,44,22,0.38), 0 10px 24px rgba(70,44,22,0.22)' : undefined,
        background: '#05060A',
        ...style,
      }}
    >
      <Img src={slideSrc(n, q)} style={{width: w, height: h, display: 'block'}} />
      {glare >= 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(110deg, transparent ${glare * 160 - 40}%, rgba(255,255,255,0.16) ${glare * 160 - 22}%, rgba(255,255,255,0.03) ${glare * 160 - 12}%, transparent ${glare * 160 - 6}%)`,
            mixBlendMode: 'screen',
          }}
        />
      ) : null}
    </div>
  );
};
