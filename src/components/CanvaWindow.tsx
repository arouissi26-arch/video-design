import React from 'react';
import {C, F} from '../theme';

// Ventana estilizada y genérica de un editor tipo Canva. No reproduce su logo:
// solo un punto con degradado y el nombre en texto plano.
export const CANVA_W = 1000;
export const CANVA_H = 660;
export const CANVA_TOP = 64;
export const CANVA_RAIL = 84;

export const CanvaWindow: React.FC<{
  children?: React.ReactNode;
  drop?: number; // 0..1 resalte de la zona de soltar
  uploaded?: boolean;
  progress?: number;
}> = ({children, drop = 0, uploaded = false, progress = 0}) => (
  <div
    style={{
      position: 'relative',
      width: CANVA_W,
      height: CANVA_H,
      borderRadius: 22,
      overflow: 'hidden',
      background: '#F3F4F7',
      boxShadow: '0 60px 140px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.15)',
      fontFamily: F.ui,
    }}
  >
    {/* barra superior */}
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        right: 0,
        height: CANVA_TOP,
        background: 'linear-gradient(90deg, #12B8C2, #5B4BDB 55%, #7D2AE8)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 22px',
        gap: 12,
      }}
    >
      {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
        <div key={c} style={{width: 13, height: 13, borderRadius: '50%', background: c, opacity: 0.9}} />
      ))}
      <div style={{width: 18}} />
      <div style={{width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#FFFFFF,#D9D2FF)'}} />
      <div style={{color: '#FFFFFF', fontWeight: 600, fontSize: 22, letterSpacing: '-0.01em'}}>Canva</div>
      <div style={{flex: 1}} />
      <div style={{color: 'rgba(255,255,255,0.85)', fontSize: 17, fontWeight: 500, marginRight: 14}}>
        {uploaded ? 'El_Sistema_Solar.pdf' : 'Diseño sin título'}
      </div>
      <div style={{background: '#FFFFFF', color: '#5B4BDB', fontWeight: 600, fontSize: 16, padding: '8px 18px', borderRadius: 10}}>Subir</div>
    </div>
    {/* barra lateral */}
    <div style={{position: 'absolute', left: 0, top: CANVA_TOP, bottom: 0, width: CANVA_RAIL, background: '#FFFFFF', borderRight: '1px solid #E4E5EA'}}>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{width: 40, height: 40, margin: '22px auto 0', borderRadius: 10, background: i === 1 ? '#E9E5FF' : '#EEEFF3'}} />
      ))}
    </div>
    {/* zona de trabajo */}
    <div style={{position: 'absolute', left: CANVA_RAIL, top: CANVA_TOP, right: 0, bottom: 0}}>
      {!uploaded ? (
        <div
          style={{
            position: 'absolute',
            inset: 40,
            borderRadius: 20,
            border: `3px dashed ${drop > 0.01 ? C.violeta : '#B9BCC8'}`,
            background: `rgba(123,77,255,${0.04 + 0.14 * drop})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            transform: `scale(${1 + 0.02 * drop})`,
          }}
        >
          <div style={{fontSize: 30, fontWeight: 600, color: '#2B2D42'}}>Suelta aquí tu PDF</div>
          <div style={{fontSize: 18, color: '#7A7E92'}}>o pulsa «Subir»</div>
          {progress > 0 ? (
            <div style={{marginTop: 18, width: 360, height: 10, borderRadius: 5, background: '#DADCE5', overflow: 'hidden'}}>
              <div style={{width: `${progress * 100}%`, height: '100%', background: 'linear-gradient(90deg,#12B8C2,#7D2AE8)'}} />
            </div>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  </div>
);
