import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {alpha, C, F} from '../theme';
import {Camera, camApply, camFocus, nscale, Phone, PhoneLayout, toScene} from '../components/Phone';
import {camSeq, ID} from '../components/camSeq';
import {Cursor, cursorPath, magnet} from '../components/Cursor';
import {Caret, Kinetic, Label} from '../components/type';
import {CircleWipe} from '../components/transitions';
import {Patch, UIText} from '../components/ui';
import {clamp, E, lerp, pulse, sp, tw} from '../util';

const L: PhoneLayout = {x: 700, y: 560, h: 980};
const CAP1 = 'capturas/01-inicio-claude.jpg';
const CAP3 = 'capturas/03-escribiendo-mensaje.jpg';

// El mensaje real de la captura 03, con los mismos saltos de línea
export const MENSAJE = [
  'Escríbeme un prompt para Claude Design',
  'para una presentación sobre el sistema',
  'solar, ponlo en un bloque de código',
];
const TOTAL_CHARS = MENSAJE.join('').length;
export const IDEA_TYPE_START = 58;
const TYPE_END = 150;
export const IDEA_SEND = 172;
const SWAP = 50; // 01 → 03

// geometría medida en la captura 03
const BOX = {x: 44, w: 992, bottom: 1430, top3: 1011, r: 58};
const LINE_H = 66;
const BASE1 = 1104.5;

const callouts = [
  {at: 4, k: 'IDEA', v: 'PROMPT PARA CLAUDE DESIGN'},
  {at: 52, k: 'TEMA', v: 'EL SISTEMA SOLAR'},
  {at: 90, k: 'FORMATO', v: 'EN UN BLOQUE DE CÓDIGO'},
];

export const Idea: React.FC = () => {
  const f = useCurrentFrame();
  const enter = sp(f, 0, {damping: 16, stiffness: 90});
  const swapped = f >= SWAP;

  // cámara
  const box01 = toScene(L, {x: 540, y: 2083});
  const box03 = toScene(L, {x: 540, y: 1220});
  const send = toScene(L, {x: 958, y: 1353});
  const cam = camSeq(f, [
    [10, ID],
    [36, camFocus(1.6, box01, {x: 700, y: 640})],
    [SWAP - 1, camFocus(2.4, box01, {x: 700, y: 640})],
    [SWAP, camFocus(2.4, box03, {x: 700, y: 540})],
    [SWAP + 14, camFocus(1.62, box03, {x: 760, y: 560})],
    [TYPE_END, camFocus(1.62, box03, {x: 760, y: 560})],
    [IDEA_SEND - 6, camFocus(1.9, send, {x: 980, y: 600})],
  ]);
  const focusBlur = pulse(f, SWAP, 6) * 14;

  // escritura en tiempo real
  const typed = Math.floor(tw(f, [IDEA_TYPE_START, TYPE_END], [0, TOTAL_CHARS], (t) => t));
  const typing = f >= IDEA_TYPE_START && f < TYPE_END;
  let left = typed;
  const lines = MENSAJE.map((l) => {
    const s = l.slice(0, Math.max(0, left));
    left -= l.length;
    return s;
  });
  const nLines = Math.max(1, lines.filter((l) => l.length > 0).length);
  // frames en que empieza cada línea nueva → la caja crece con un spring
  const lineStart = (k: number) =>
    IDEA_TYPE_START + (MENSAJE.slice(0, k).join('').length / TOTAL_CHARS) * (TYPE_END - IDEA_TYPE_START);
  const grow = sp(f, lineStart(1), {damping: 18, stiffness: 220}) + sp(f, lineStart(2), {damping: 18, stiffness: 220});
  const boxTop = BOX.top3 + (2 - grow) * LINE_H;
  // la recreación se funde con la foto real al terminar de escribir
  const recreation = f < TYPE_END + 6 ? 1 : 1 - tw(f, [TYPE_END + 6, TYPE_END + 14], [0, 1]);

  const sc = (n: {x: number; y: number}) => camApply(cam, toScene(L, n));
  const sendBtn = sc({x: 958, y: 1353});
  const {p: cur, v} = cursorPath(f, [
    {f: 16, p: {x: 1500, y: 1180}},
    {f: 38, p: sc({x: 420, y: 2083})},
    {f: 44, p: sc({x: 420, y: 2083})},
    {f: SWAP + 10, p: {x: 1300, y: 900}},
    {f: TYPE_END + 2, p: {x: 1350, y: 860}},
    {f: IDEA_SEND - 2, p: sendBtn},
    {f: 210, p: sendBtn},
  ]);
  const mag = magnet(cur, sendBtn, 170, 0.25);
  const wipe = tw(f, [IDEA_SEND + 14, 209], [0, 1], (t) => t);

  return (
    <AbsoluteFill>
      <Camera cam={cam}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - enter) * 500}px)`, filter: focusBlur > 0.3 ? `blur(${focusBlur}px)` : undefined}}>
          <Phone
            layout={L}
            src={swapped ? CAP3 : CAP1}
            srcH={swapped ? 1486 : 2392}
            rotX={lerp(20, 0, enter) * tw(f, [20, 40], [1, 0])}
            rotY={lerp(26, 0, enter) * tw(f, [20, 40], [1, 0])}
            glare={tw(f, [0, 50], [0, 1])}
          >
            {swapped ? (
              <>
                {/* la captura 03 está recortada (no hay teclado): debajo, fondo de la app */}
                <div style={{position: 'absolute', left: 0, top: 1446, width: 1080, height: 946, background: C.app.fondo}} />
                {/* caja de texto recreada: crece con cada línea, igual que en la app */}
                <div style={{position: 'absolute', inset: 0, opacity: recreation}}>
                  <div style={{position: 'absolute', left: 30, top: 990, width: 1020, height: 300, background: C.app.fondo}} />
                  <div
                    style={{
                      position: 'absolute',
                      left: BOX.x,
                      top: boxTop,
                      width: BOX.w,
                      height: 1298 - boxTop,
                      borderTop: `2px solid ${C.app.borde}`,
                      borderLeft: `2px solid ${C.app.borde}`,
                      borderRight: `2px solid ${C.app.borde}`,
                      borderRadius: `${BOX.r}px ${BOX.r}px 0 0`,
                      background: C.app.caja,
                    }}
                  />
                  <div style={{position: 'absolute', left: 0, top: 990, width: 1080, height: 300, overflow: 'hidden'}}>
                  {lines.map((l, i) =>
                    l.length > 0 || i === 0 ? (
                      <UIText key={i} x={81} baseline={BASE1 - 990 + (2 - grow + i) * LINE_H} size={47} color={C.app.texto}>
                        {l.length === 0 && i === 0 && typed === 0 ? (
                          <span style={{color: C.app.textoSec}}>Pregunta a Claude</span>
                        ) : (
                          l
                        )}
                        {(i === nLines - 1 || (typed === 0 && i === 0)) && f >= IDEA_TYPE_START - 10 ? (
                          <Caret typing={typing} h={58} w={3.5} />
                        ) : null}
                      </UIText>
                    ) : null,
                  )}
                  </div>
                </div>
                {/* botón enviar con efecto magnético y pulsación */}
                <Patch x={905} y={1300} w={107} h={107} r={54} color={C.app.caja} />
                <div
                  style={{
                    position: 'absolute',
                    left: 909,
                    top: 1304,
                    width: 99,
                    height: 99,
                    borderRadius: '50%',
                    transform: `translate(${mag.dx / (cam.z * nscale(L))}px, ${mag.dy / (cam.z * nscale(L))}px) scale(${1 - 0.12 * pulse(f, IDEA_SEND + 2, 4)})`,
                    boxShadow: `0 0 0 ${6 * mag.k}px ${alpha(C.acento, 0.6)}`,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: -909,
                      top: -1304,
                      width: 1080,
                      height: 1486,
                      backgroundImage: `url(${staticFile(CAP3)})`,
                      backgroundSize: '1080px 1486px',
                    }}
                  />
                </div>
              </>
            ) : null}
          </Phone>
        </div>
      </Camera>

      {/* anotaciones en tiempo real */}
      <div style={{position: 'absolute', left: 1220, top: 210, width: 620}}>
        <Label delay={6} size={22} color={C.ocre}>
          PASO 02 · EXPLICA TU IDEA
        </Label>
        <div style={{height: 20}} />
        <Kinetic text="CUÉNTALE" size={100} delay={10} stagger={1.5} mode="rise" id="cu" />
        <Kinetic text="TU IDEA" size={100} delay={16} stagger={1.5} mode="rise" color={C.ocre} id="qq" />
        <div style={{height: 44}} />
        {callouts.map((c, i) => {
          const at = IDEA_TYPE_START + c.at;
          const s = sp(f, at, {damping: 14, stiffness: 180});
          return (
            <div
              key={c.k}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                marginBottom: 18,
                opacity: clamp(s * 2),
                transform: `translateX(${(1 - s) * 80}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: F.mono,
                  fontSize: 18,
                  letterSpacing: '0.12em',
                  color: C.fondo,
                  background: i === 1 ? C.acento : C.tinta,
                  padding: '8px 12px',
                  borderRadius: 4,
                }}
              >
                {c.k}
              </div>
              <div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: '0.06em', color: C.tinta}}>{c.v}</div>
            </div>
          );
        })}
        <div style={{height: 26}} />
        <div
          style={{
            opacity: tw(f, [TYPE_END - 10, TYPE_END + 4], [0, 1]),
            transform: `translateY(${tw(f, [TYPE_END - 10, TYPE_END + 4], [20, 0], E.out)}px)`,
            fontFamily: F.mono,
            fontSize: 19,
            lineHeight: 1.6,
            color: C.gris,
            letterSpacing: '0.04em',
            maxWidth: 560,
          }}
        >
          <span style={{color: C.acento}}>+ TRUCO</span> · Si añades colores, formas y los datos que quieres, el prompt saldrá aún mejor.
        </div>
      </div>

      <Cursor frame={f} p={cur} v={v} clicks={[42, IDEA_SEND]} opacity={tw(f, [16, 22], [0, 1])} />
      <CircleWipe origin={cur} p={wipe} />
    </AbsoluteFill>
  );
};
