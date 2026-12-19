import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, C} from '../theme';
import {Camera, camApply, camFocus, Phone, PhoneLayout, Slice, toScene} from '../components/Phone';
import {camSeq, ID} from '../components/camSeq';
import {Cursor, cursorPath, magnet} from '../components/Cursor';
import {Patch, UIText} from '../components/ui';
import {Kinetic, Label} from '../components/type';
import {clamp, E, lerp, pulse, sp, tw} from '../util';

export const MODELO_CLICK = 100;

const L: PhoneLayout = {x: 1210, y: 560, h: 980};
const CAP1 = 'capturas/01-inicio-claude.jpg';
const CAP2 = 'capturas/02-selector-modelo.jpg';

// Filas del selector medidas en la captura (coordenadas nativas)
const ROW_OPUS = {y: 1281, h: 167};
const ROW_SONNET = {y: 1454, h: 167};

const Check: React.FC<{y: number; p: number; color: string}> = ({y, p, color}) => (
  <svg style={{position: 'absolute', left: 930, top: y - 40, overflow: 'visible'}} width={80} height={80}>
    <polyline
      points="16,44 33,62 64,18"
      fill="none"
      stroke={color}
      strokeWidth={5.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={90}
      strokeDashoffset={90 * (1 - p)}
    />
  </svg>
);

export const Modelo: React.FC = () => {
  const f = useCurrentFrame();

  // entrada del móvil
  const enter = sp(f, 0, {damping: 16, stiffness: 90});
  const rotY = lerp(-28, -10, enter) * tw(f, [40, 70], [1, 0], E.inOut) + tw(f, [150, 180], [0, 8]);
  const rotX = lerp(22, 6, enter) * tw(f, [40, 70], [1, 0], E.inOut);
  const lift = (1 - enter) * 500;

  // la hoja del selector sube sobre la pantalla de inicio (01 → 02)
  const sheet = sp(f, 16, {damping: 18, stiffness: 120});

  // cámara
  const rows = toScene(L, {x: 520, y: 1450});
  const effort = toScene(L, {x: 700, y: 2080});
  const cam = camSeq(f, [
    [40, ID],
    [66, camFocus(1.85, rows, {x: 1250, y: 560})],
    [118, camFocus(1.85, rows, {x: 1250, y: 560})],
    [140, camFocus(1.75, effort, {x: 1250, y: 600})],
    [160, camFocus(1.75, effort, {x: 1250, y: 600})],
    [180, camFocus(1.2, toScene(L, {x: 540, y: 1700}), {x: 1250, y: 560})],
  ]);

  // cursor (pantalla): sigue a los objetivos aunque la cámara se mueva
  const sc = (n: {x: number; y: number}) => camApply(cam, toScene(L, n));
  const opusBtn = sc({x: 540, y: ROW_OPUS.y + ROW_OPUS.h / 2});
  const {p: cur, v} = cursorPath(f, [
    {f: 50, p: {x: 1980, y: 1150}},
    {f: 72, p: sc({x: 460, y: 1200})},
    {f: 82, p: sc({x: 430, y: 1215})},
    {f: MODELO_CLICK - 2, p: sc({x: 300, y: 1352})},
    {f: 124, p: sc({x: 300, y: 1352})},
    {f: 146, p: sc({x: 905, y: 2092})},
    {f: 180, p: {x: 2100, y: 1250}},
  ]);
  const mag = magnet(cur, opusBtn, 260, 0.06);

  const picked = f >= MODELO_CLICK + 1;
  const pickT = tw(f, [MODELO_CLICK, MODELO_CLICK + 10], [0, 1], E.out);
  const flash = pulse(f, MODELO_CLICK + 2, 6);

  return (
    <AbsoluteFill>
      {/* texto lateral */}
      <div style={{position: 'absolute', left: 110, top: 300}}>
        <Label delay={28} size={22} color={C.acento}>
          PASO 01 · SELECTOR DE MODELO
        </Label>
        <div style={{height: 26}} />
        {f >= MODELO_CLICK ? (
          <>
            <Kinetic text="OPUS" size={180} mode="slam" delay={MODELO_CLICK + 2} stagger={2} color={C.acento} id="op" />
            <Kinetic text="5.5" size={180} mode="slam" delay={MODELO_CLICK + 8} stagger={2} color={C.tinta} id="o55" />
            <div style={{height: 30}} />
            <Label delay={MODELO_CLICK + 14} size={22} color={C.tinta}>
              TRABAJO COMPLEJO
            </Label>
            <Label delay={MODELO_CLICK + 34} size={22} color={C.gris} style={{marginTop: 12}}>
              ESFUERZO · ALTO
            </Label>
          </>
        ) : (
          <Kinetic text="ELIGE" size={170} mode="rise" delay={30} stagger={2} out={MODELO_CLICK - 12} id="el" />
        )}
      </div>

      <Camera cam={cam}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${lift}px)`}}>
          <Phone layout={L} src={CAP1} rotX={rotX} rotY={rotY} glare={tw(f, [4, 60], [0, 1])}>
            {/* 02: fondo oscurecido + hoja que sube (recortes de la captura real) */}
            <Slice src={CAP2} x={0} y={0} w={1080} h={900} style={{opacity: clamp(sheet * 1.2)}} />
            <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 2392, transform: `translateY(${(1 - sheet) * 1500}px)`}}>
              <Slice src={CAP2} x={0} y={898} w={1080} h={1494} />

              {/* estado previo recreado: Sonnet marcado, Opus sin marcar */}
              <div style={{position: 'absolute', inset: 0, opacity: 1 - pickT}}>
                <Patch x={34} y={ROW_OPUS.y} w={1012} h={ROW_OPUS.h} color={C.app.fila} />
                <UIText x={67} baseline={1353} size={48} weight={400} color={C.app.texto}>
                  Opus 5.5
                </UIText>
                <UIText x={68} baseline={1411} size={34.5} color="#A0A0A0">
                  Para trabajo complejo y tareas cotidianas
                </UIText>
              </div>
              <div style={{position: 'absolute', inset: 0, opacity: 1 - pickT}}>
                <Patch x={34} y={ROW_SONNET.y} w={1012} h={ROW_SONNET.h} color={C.app.fila} />
                <UIText x={67} baseline={1526} size={48} weight={400} color="#6FABEE">
                  Sonnet 5.5
                </UIText>
                <UIText x={68} baseline={1584} size={34.5} color="#75A9E2">
                  El más eficiente para tareas más sencillas
                </UIText>
                <Check y={ROW_SONNET.y + ROW_SONNET.h / 2} p={1} color="#75A9E2" />
              </div>
              {/* al hacer clic: el check se dibuja en Opus y la foto real queda al descubierto */}
              {picked && pickT < 1 ? <Check y={ROW_OPUS.y + ROW_OPUS.h / 2} p={pickT} color="#75A9E2" /> : null}

              {/* pulsación + destello lima en la fila elegida */}
              <div
                style={{
                  position: 'absolute',
                  left: 34 + mag.dx * 0.3,
                  top: ROW_OPUS.y + mag.dy * 0.3,
                  width: 1012,
                  height: ROW_OPUS.h,
                  borderRadius: 6,
                  boxShadow: `0 0 0 ${4 * pickT}px ${C.acento}, 0 0 ${80 * flash}px ${C.acento}`,
                  opacity: picked ? tw(f, [MODELO_CLICK + 40, MODELO_CLICK + 60], [1, 0.0]) : 0,
                  background: alpha(C.acento, 0.2 * flash),
                }}
              />
              {/* anillo en «Esfuerzo · Alto» */}
              <div
                style={{
                  position: 'absolute',
                  left: 845,
                  top: 2040,
                  width: 170,
                  height: 80,
                  borderRadius: 40,
                  border: `4px solid ${C.acento}`,
                  opacity: tw(f, [138, 146], [0, 1]) * tw(f, [170, 178], [1, 0]),
                  transform: `scale(${lerp(1.4, 1, sp(f, 138, {damping: 12, stiffness: 200}))})`,
                }}
              />
            </div>
          </Phone>
        </div>
      </Camera>

      {/* destello lima a pantalla completa al elegir */}
      {flash > 0 ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${cur.x}px ${cur.y}px, ${alpha(C.acento, 0.45)}, ${alpha(C.acento, 0)} 45%)`,
            opacity: flash,
            mixBlendMode: 'screen',
          }}
        />
      ) : null}

      <Cursor frame={f} p={cur} v={v} clicks={[MODELO_CLICK]} opacity={tw(f, [48, 54], [0, 1])} />
    </AbsoluteFill>
  );
};
