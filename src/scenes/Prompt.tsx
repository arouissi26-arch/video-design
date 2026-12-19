import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {alpha, C, F} from '../theme';
import {Camera, camApply, camFocus, nscale, Phone, PhoneLayout, Slice, toScene} from '../components/Phone';
import {camSeq, ID} from '../components/camSeq';
import {Cursor, cursorPath, magnet} from '../components/Cursor';
import {Kinetic, Label} from '../components/type';
import {CircleWipe} from '../components/transitions';
import {Patch} from '../components/ui';
import {clamp, E, lerp, pulse, sp, tw} from '../util';

const L: PhoneLayout = {x: 640, y: 560, h: 980};
const CAP4 = 'capturas/04-pensando.jpg';
const CAP5 = 'capturas/05-prompt-bloque-codigo.jpg';

export const PROMPT_CLICK = 166;
const REVEAL = [26, 58] as const;
const SCAN = [72, 140] as const;
const SCAN_Y = [1000, 2000] as const;

// Frases reales del prompt (captura 05), con la línea donde aparecen
const CALLOUTS = [
  {y: 1056, k: '12 DIAPOSITIVAS', v: 'sobre el sistema solar'},
  {y: 1191, k: '4.º DE ESO', v: 'exposición de unos 10 minutos'},
  {y: 1416, k: '#05060A', v: 'fondo casi negro con estrellas'},
  {y: 1573, k: 'ACENTOS', v: 'azul, naranja solar y violeta'},
  {y: 1731, k: 'TIPOGRAFÍA', v: 'sans-serif geométrica'},
];
const scanAt = (y: number) => SCAN[0] + ((y - SCAN_Y[0]) / (SCAN_Y[1] - SCAN_Y[0])) * (SCAN[1] - SCAN[0]);

export const Prompt: React.FC = () => {
  const f = useCurrentFrame();
  const enter = sp(f, 0, {damping: 16, stiffness: 90});

  const code = toScene(L, {x: 540, y: 1380});
  const copy = toScene(L, {x: 821, y: 935});
  const cam = camSeq(f, [
    [50, ID],
    [72, camFocus(1.45, code, {x: 660, y: 560})],
    [140, camFocus(1.45, toScene(L, {x: 540, y: 1460}), {x: 660, y: 560})],
    [158, camFocus(2.2, copy, {x: 760, y: 480})],
    [190, camFocus(2.4, copy, {x: 760, y: 480})],
  ]);

  const sc = (n: {x: number; y: number}) => camApply(cam, toScene(L, n));
  const copyBtn = sc({x: 821, y: 935});
  const {p: cur, v} = cursorPath(f, [
    {f: 128, p: {x: 1500, y: 1200}},
    {f: PROMPT_CLICK - 2, p: copyBtn},
    {f: 210, p: copyBtn},
  ]);
  const mag = magnet(cur, copyBtn, 200, 0.3);
  const k = cam.z * nscale(L);

  const reveal = tw(f, [REVEAL[0], REVEAL[1]], [700, 2392], E.inOut);
  const scanY = tw(f, [SCAN[0], SCAN[1]], [SCAN_Y[0], SCAN_Y[1]], (t) => t);
  const scanOn = tw(f, [SCAN[0] - 4, SCAN[0]], [0, 1]) * tw(f, [SCAN[1], SCAN[1] + 6], [1, 0]);

  // sello «COPIADO»
  const stampS = sp(f, PROMPT_CLICK + 3, {damping: 9, stiffness: 320, mass: 0.7});
  const stampOn = f >= PROMPT_CLICK + 3;
  const shake = stampOn && f < PROMPT_CLICK + 12 ? Math.sin(f * 11) * (PROMPT_CLICK + 12 - f) * 2.2 : 0;
  const wipe = tw(f, [190, 209], [0, 1], (t) => t);

  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
      <Camera cam={cam}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - enter) * 520}px)`}}>
          <Phone layout={L} src={CAP4} rotX={lerp(18, 0, enter) * tw(f, [30, 60], [1, 0])} rotY={lerp(-24, 0, enter) * tw(f, [30, 60], [1, 0])} glare={tw(f, [0, 60], [0, 1])}>
            {/* «Pensando…»: los tres puntos animados encima de la captura */}
            {f < REVEAL[0] + 6 ? (
              <>
                <Patch x={56} y={762} w={66} h={40} color={C.app.fondo} />
                {[0, 1, 2].map((i) => {
                  const ph = Math.sin((f - i * 4) / 3.2);
                  return (
                    <div
                      key={i}
                      style={{
                        position: 'absolute',
                        left: 70 + i * 16,
                        top: 776 + (i === 2 ? 0 : 0),
                        width: 11,
                        height: 11,
                        borderRadius: '50%',
                        background: '#DB7757',
                        opacity: 0.45 + 0.55 * (0.5 + 0.5 * ph),
                        transform: `scale(${0.8 + 0.25 * (0.5 + 0.5 * ph)})`,
                      }}
                    />
                  );
                })}
              </>
            ) : null}
            {/* la respuesta (captura 05) aparece en streaming de arriba abajo */}
            <div style={{position: 'absolute', inset: 0, clipPath: `inset(700px 0 ${2392 - reveal}px 0)`}}>
              <Img src={staticFile(CAP5)} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 2392}} />
            </div>
            {/* escáner de luz */}
            {scanOn > 0 ? (
              <div style={{position: 'absolute', left: 56, top: 990, width: 968, height: 1020, overflow: 'hidden', opacity: scanOn}}>
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: scanY - 990 - 160,
                    height: 160,
                    background: `linear-gradient(180deg, ${alpha(C.acento, 0)} 0%, ${alpha(C.acento, 0.12)} 70%, ${alpha(C.acento, 0.42)} 100%)`,
                    mixBlendMode: 'screen',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: scanY - 990 - 2,
                    height: 4,
                    background: C.acento,
                    boxShadow: `0 0 24px 6px ${C.acento}`,
                  }}
                />
              </div>
            ) : null}
            {/* subrayado de las frases que se van leyendo */}
            {CALLOUTS.map((c) => {
              const t = tw(f, [scanAt(c.y), scanAt(c.y) + 10], [0, 1], E.out);
              return t > 0 ? (
                <div
                  key={c.k}
                  style={{
                    position: 'absolute',
                    left: 98,
                    top: c.y + 26,
                    height: 4,
                    width: 860 * t,
                    background: C.acento,
                    opacity: 0.85 * tw(f, [146, 156], [1, 0]),
                  }}
                />
              ) : null;
            })}
            {/* botón copiar: sprite de la propia captura con imán y pulsación */}
            {f > 130 ? (
              <>
                <Patch x={792} y={906} w={60} h={60} color={C.app.caja} />
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: 1080,
                    height: 2392,
                    transform: `translate(${mag.dx / k}px, ${mag.dy / k}px)`,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: 770,
                      top: 884,
                      width: 102,
                      height: 102,
                      borderRadius: 24,
                      background: `rgba(255,255,255,${0.08 * mag.k})`,
                      transform: `scale(${1 - 0.15 * pulse(f, PROMPT_CLICK + 2, 4)})`,
                    }}
                  >
                    <Slice src={CAP5} x={792} y={906} w={60} h={60} style={{left: 21, top: 21}} />
                  </div>
                </div>
              </>
            ) : null}
          </Phone>
        </div>
      </Camera>

      {/* columna derecha */}
      <div style={{position: 'absolute', left: 1210, top: 170, width: 660, opacity: tw(f, [146, 158], [1, 0])}}>
        <Label delay={8} size={22} color={C.acento}>
          PASO 03 · EL PROMPT
        </Label>
        <div style={{height: 20}} />
        <Kinetic text="CLAUDE TE" size={92} delay={12} stagger={1.5} id="ct" />
        <Kinetic text="LO ESCRIBE" size={92} delay={17} stagger={1.5} color={C.acento} id="le" />
        <div style={{height: 40}} />
        {CALLOUTS.map((c) => {
          const s = sp(f, scanAt(c.y), {damping: 14, stiffness: 200});
          return (
            <div key={c.k} style={{display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 16, opacity: clamp(s * 2), transform: `translateX(${(1 - s) * 70}px)`}}>
              <div style={{fontFamily: F.display, fontWeight: 800, fontSize: 30, color: C.tinta, letterSpacing: '-0.02em', minWidth: 250}}>{c.k}</div>
              <div style={{fontFamily: F.mono, fontSize: 19, color: C.gris}}>{c.v}</div>
            </div>
          );
        })}
      </div>

      <Label delay={150} size={22} color={C.tinta} style={{position: 'absolute', left: 1240, top: 300, opacity: tw(f, [150, 158], [0, 1]) * tw(f, [PROMPT_CLICK, PROMPT_CLICK + 4], [1, 0])}}>
        PULSA COPIAR ↓
      </Label>

      {/* sello COPIADO */}
      {stampOn ? (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'}}>
          <div
            style={{
              transform: `rotate(-8deg) scale(${lerp(3.2, 1, stampS)})`,
              opacity: clamp(stampS * 3),
              padding: '18px 54px 26px',
              border: `12px solid ${C.acento}`,
              outline: `4px solid ${C.acento}`,
              outlineOffset: 10,
              borderRadius: 18,
              fontFamily: F.display,
              fontWeight: 900,
              fontSize: 230,
              letterSpacing: '-0.05em',
              lineHeight: 1,
              color: C.acento,
              background: alpha(C.papel, 0.94),
              boxShadow: `0 0 120px ${alpha(C.acento, 0.5 * pulse(f, PROMPT_CLICK + 5, 10))}`,
            }}
          >
            COPIADO
          </div>
        </AbsoluteFill>
      ) : null}

      <Cursor frame={f} p={cur} v={v} clicks={[PROMPT_CLICK]} opacity={tw(f, [128, 134], [0, 1])} />
      <CircleWipe origin={cur} p={wipe} />
    </AbsoluteFill>
  );
};
