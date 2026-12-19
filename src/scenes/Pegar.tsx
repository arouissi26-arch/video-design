import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {Camera, camFocus, Phone, PhoneLayout, toScene} from '../components/Phone';
import {camSeq, ID} from '../components/camSeq';
import {Key3D} from '../components/Key3D';
import {Kinetic, Label} from '../components/type';
import {slideSrc} from '../components/Slide';
import {Patch} from '../components/ui';
import {clamp, E, lerp, pulse, sp, tw} from '../util';

const L: PhoneLayout = {x: 1240, y: 560, h: 980};
const CAP6 = 'capturas/06-prompt-pegado-claude-design.jpg';
const CAP7 = 'capturas/07-lienzo-trabajando.jpg';

export const KEY_CTRL = 24;
export const KEY_V = 31;
export const CANVAS_SWAP = 128;
export const SLIDE_AT = (k: number) => 150 + k * 6; // k = 0..11

// lienzo de la captura 07
const FRAME = {x: 66, y: 914, w: 948, h: 533};
const THUMB = {x: 55, y: 2118, w: 338, h: 190, gap: 22};

export const Pegar: React.FC = () => {
  const f = useCurrentFrame();

  // ---------- teclas Ctrl + V
  const land = sp(f, 0, {damping: 11, stiffness: 140});
  const press = (at: number) => pulse(f, at + 3, 5);
  const fall = tw(f, [44, 72], [0, 1], E.in);
  const keysOn = f < 74;

  // ---------- móvil
  const enter = sp(f, 50, {damping: 16, stiffness: 90});
  const bubble = toScene(L, {x: 590, y: 620});
  const nav = toScene(L, {x: 863, y: 2270});
  const frame = toScene(L, {x: 540, y: 1300});
  const cam = camSeq(f, [
    [68, ID],
    [86, camFocus(1.4, bubble, {x: 1180, y: 520})],
    [100, camFocus(1.4, bubble, {x: 1180, y: 520})],
    [116, camFocus(1.6, nav, {x: 1180, y: 720})],
    [126, camFocus(1.6, nav, {x: 1180, y: 720})],
    [146, camFocus(1.25, frame, {x: 1240, y: 560})],
  ]);
  const swap = tw(f, [CANVAS_SWAP, CANVAS_SWAP + 10], [0, 1]);
  const shown = Array.from({length: 12}).filter((_, k) => f >= SLIDE_AT(k)).length;
  const last = shown - 1;
  const pop = last >= 0 ? sp(f, SLIDE_AT(last), {damping: 12, stiffness: 260}) : 0;
  const scroll = Math.max(0, lerp((last - 1) * (THUMB.w + THUMB.gap) + THUMB.w + THUMB.x - 1000, last * (THUMB.w + THUMB.gap) + THUMB.w + THUMB.x - 1000, pop));

  return (
    <AbsoluteFill>
      {/* ---------- teclas */}
      {keysOn ? (
        <AbsoluteFill style={{perspective: 1800}}>
          <div
            style={{
              position: 'absolute',
              left: 960,
              top: 470,
              transformStyle: 'preserve-3d',
              transform: `rotateX(52deg) rotateZ(-24deg) translateZ(${(1 - land) * 900}px)`,
            }}
          >
            {[
              {label: 'Ctrl', x: -330, at: KEY_CTRL, size: 78, spin: -1},
              {label: 'V', x: 80, at: KEY_V, size: 150, spin: 1},
            ].map((k) => (
              <div
                key={k.label}
                style={{
                  position: 'absolute',
                  left: k.x,
                  top: -125,
                  transformStyle: 'preserve-3d',
                  transform: `translate3d(${fall * k.spin * 180}px, ${fall * 900}px, ${-fall * 500}px) rotateX(${fall * 140}deg) rotateY(${fall * k.spin * 90}deg)`,
                }}
              >
                <Key3D label={k.label} w={250} press={press(k.at)} glow={pulse(f, k.at + 3, 8)} fontSize={k.size} />
              </div>
            ))}
            <div
              style={{
                position: 'absolute',
                left: -42,
                top: -60,
                fontFamily: F.display,
                fontWeight: 900,
                fontSize: 110,
                color: C.lima,
                transform: `translateZ(40px) translateY(${fall * 600}px)`,
                opacity: 1 - fall,
              }}
            >
              +
            </div>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 830, display: 'flex', justifyContent: 'center', opacity: 1 - fall}}>
            <Label delay={8} size={26} color={C.blanco}>
              PEGA EL PROMPT EN CLAUDE DESIGN
            </Label>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* ---------- móvil: prompt pegado (06) → lienzo (07) */}
      {f >= 48 ? (
        <Camera cam={cam}>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - enter) * 900}px)`}}>
            <Phone layout={L} src={CAP6} rotY={lerp(-30, 0, enter)} rotX={lerp(10, 0, enter)} glare={tw(f, [55, 110], [0, 1])}>
              {/* resalte del icono de diapositivas en la barra inferior */}
              <div
                style={{
                  position: 'absolute',
                  left: 770,
                  top: 2208,
                  width: 186,
                  height: 124,
                  borderRadius: 62,
                  border: `6px solid ${C.lima}`,
                  opacity: tw(f, [104, 110], [0, 1]) * tw(f, [126, 132], [1, 0]),
                  transform: `scale(${lerp(1.5, 1, sp(f, 104, {damping: 10, stiffness: 200}))})`,
                }}
              />
              <div style={{position: 'absolute', inset: 0, opacity: swap}}>
                <Img src={staticFile(CAP7)} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 2392}} />
                {/* diapositivas apareciendo en el lienzo */}
                {last >= 0 ? (
                  <>
                    <div
                      style={{
                        position: 'absolute',
                        left: FRAME.x,
                        top: FRAME.y,
                        width: FRAME.w,
                        height: FRAME.h,
                        borderRadius: 14,
                        overflow: 'hidden',
                        transform: `scale(${lerp(0.94, 1, pop)})`,
                        boxShadow: `0 0 0 ${4 * (1 - pop)}px ${C.lima}`,
                      }}
                    >
                      <Img src={slideSrc(last + 1, '1080')} style={{width: FRAME.w, height: FRAME.h}} />
                    </div>
                    <Patch x={0} y={2090} w={1080} h={240} color={C.app.caja} />
                    <div style={{position: 'absolute', left: 0, top: 0, transform: `translateX(${-scroll}px)`}}>
                      {Array.from({length: shown}).map((_, k) => {
                        const s = sp(f, SLIDE_AT(k), {damping: 13, stiffness: 220});
                        return (
                          <div
                            key={k}
                            style={{
                              position: 'absolute',
                              left: THUMB.x + k * (THUMB.w + THUMB.gap),
                              top: THUMB.y,
                              width: THUMB.w,
                              height: THUMB.h,
                              borderRadius: 12,
                              overflow: 'hidden',
                              transform: `translateY(${(1 - s) * 60}px) scale(${lerp(0.7, 1, s)})`,
                              opacity: clamp(s * 2),
                              outline: k === last ? `4px solid ${C.blanco}` : undefined,
                            }}
                          >
                            <Img src={slideSrc(k + 1, 'mini')} style={{width: THUMB.w, height: THUMB.h}} />
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : null}
                {/* «Claude está trabajando…» (de la captura) se mantiene encima mientras genera */}
                {last >= 0 ? (
                  <div style={{position: 'absolute', left: 255, top: 1100, width: 545, height: 150, overflow: 'hidden', opacity: tw(f, [214, 226], [1, 0])}}>
                    <Img src={staticFile(CAP7)} style={{position: 'absolute', left: -255, top: -1100, width: 1080, height: 2392}} />
                  </div>
                ) : null}
              </div>
            </Phone>
          </div>
        </Camera>
      ) : null}

      {/* ---------- columna izquierda */}
      {f >= 56 ? (
        <div style={{position: 'absolute', left: 100, top: 190, width: 700}}>
          <Label delay={58} size={22} color={C.violeta}>
            PASO 04 · CLAUDE DESIGN
          </Label>
          <div style={{height: 22}} />
          {f < CANVAS_SWAP + 6 ? (
            <>
              <Kinetic text="PEGA Y" size={100} delay={62} stagger={1.5} id="py" out={CANVAS_SWAP - 6} />
              <Kinetic text="ENVÍA" size={100} delay={67} stagger={1.5} color={C.violeta} id="en" out={CANVAS_SWAP - 4} />
              <div style={{height: 28}} />
              <Label delay={106} size={20} color={C.gris}>
                PESTAÑA DE DIAPOSITIVAS ↓
              </Label>
            </>
          ) : (
            <>
              <div style={{display: 'flex', alignItems: 'flex-end', gap: 14}}>
                <div
                  style={{
                    fontFamily: F.display,
                    fontWeight: 900,
                    fontSize: 250,
                    letterSpacing: '-0.06em',
                    lineHeight: 0.85,
                    color: C.blanco,
                    fontVariantNumeric: 'tabular-nums',
                    transform: `scale(${1 + 0.06 * pop * (1 - pop) * 4})`,
                    transformOrigin: 'left bottom',
                  }}
                >
                  {String(shown).padStart(2, '0')}
                </div>
                <div style={{fontFamily: F.display, fontWeight: 800, fontSize: 60, color: C.violeta, marginBottom: 18}}>/12</div>
              </div>
              <Label delay={CANVAS_SWAP + 8} size={22} color={C.blanco} style={{marginTop: 18}}>
                DIAPOSITIVAS EN EL LIENZO
              </Label>
              {/* muro de diapositivas que se llena una a una */}
              <div style={{position: 'relative', marginTop: 40, width: 680, height: 290, perspective: 1400}}>
                <div style={{position: 'absolute', inset: 0, transform: 'rotateY(16deg) rotateX(6deg)', transformStyle: 'preserve-3d'}}>
                  {Array.from({length: 12}).map((_, k) => {
                    const s = sp(f, SLIDE_AT(k), {damping: 12, stiffness: 200});
                    const col = k % 4;
                    const row = Math.floor(k / 4);
                    return (
                      <div
                        key={k}
                        style={{
                          position: 'absolute',
                          left: col * 168,
                          top: row * 96,
                          width: 156,
                          height: 88,
                          borderRadius: 6,
                          overflow: 'hidden',
                          background: 'rgba(244,241,234,0.05)',
                          border: '1px solid rgba(244,241,234,0.12)',
                        }}
                      >
                        {f >= SLIDE_AT(k) ? (
                          <Img
                            src={slideSrc(k + 1, 'mini')}
                            style={{width: 156, height: 88, transform: `scale(${lerp(1.6, 1, s)}) rotateX(${(1 - s) * 80}deg)`, opacity: clamp(s * 2)}}
                          />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
