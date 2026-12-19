import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {alpha, C, F} from '../theme';
import {INTRO_LINES, measureIntro, TRACK} from '../introLayout';
import {useFontsLoaded} from '../hooks';
import {Label} from '../components/type';
import {clamp, E, lerp, pulse, sp, tw} from '../util';

/** Logo oficial de Claude: símbolo + palabra, animados por separado sin deformarlos. */
export const ClaudeLogo: React.FC<{f: number; start: number; width: number; out?: number}> = ({f, start, width, out}) => {
  const h = width * (39.6037 / 184.817);
  const sparkW = width * (39.6037 / 184.817);
  const s = sp(f, start, {damping: 12, stiffness: 140});
  const rot = lerp(-140, 0, sp(f, start, {damping: 16, stiffness: 90}));
  const wordP = tw(f, [start + 8, start + 26], [0, 1], E.expoOut);
  const o = out !== undefined ? tw(f, [out, out + 12], [1, 0], E.in) : 1;
  return (
    <div style={{position: 'relative', width, height: h, opacity: o}}>
      {/* palabra «Claude» (de la versión para fondo claro), revelada con máscara */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: `inset(0 ${(1 - wordP) * 79}% 0 21.5%)`,
          transform: `translateX(${(1 - wordP) * -60}px)`,
        }}
      >
        <Img src={staticFile('marca/claude-logo-fondo-claro.svg')} style={{width, height: h, display: 'block'}} />
      </div>
      {/* símbolo */}
      <Img
        src={staticFile('marca/claude-simbolo.svg')}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: sparkW,
          height: sparkW,
          transform: `scale(${s}) rotate(${rot}deg)`,
          filter: `drop-shadow(0 0 ${30 * pulse(f, start + 6, 14)}px rgba(217,119,87,0.6))`,
        }}
      />
    </div>
  );
};

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const ok = useFontsLoaded();
  const lay = useMemo(() => (ok ? measureIntro() : null), [ok]);

  const domVisible = f < 60;
  const shake = f >= 15 && f < 24 ? Math.sin(f * 9) * (24 - f) * 1.4 : f >= 30 && f < 36 ? Math.sin(f * 7) * (36 - f) : 0;
  const flash = pulse(f, 60, 4);

  return (
    <AbsoluteFill>
      {/* titular DOM */}
      {domVisible && lay ? (
        <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.4}px)`}}>
          {lay.chars.map((c, i) => {
            const l = INTRO_LINES[c.line];
            const idx = lay.chars.filter((d, j) => d.line === c.line && j < i).length;
            const top = l.baseline - lay.baselineOffset[c.line];
            let tf = '';
            let op = 1;
            let blur = 0;
            if (c.line === 0) {
              const s = sp(f, 2 + idx * 1.5, {damping: 14, stiffness: 170});
              const v = Math.abs(s - sp(f - 1, 2 + idx * 1.5, {damping: 14, stiffness: 170}));
              tf = `translateY(${(1 - s) * 120}px) rotateX(${(1 - s) * -90}deg)`;
              op = clamp(s * 1.5);
              blur = v * 30;
            } else if (c.line === 1) {
              const s = sp(f, 13 + idx * 1.2, {damping: 11, stiffness: 280, mass: 0.7});
              const v = Math.abs(s - sp(f - 1, 13 + idx * 1.2, {damping: 11, stiffness: 280, mass: 0.7}));
              tf = `scale(${lerp(3.2, 1, s)}) rotateY(${(1 - s) * 50}deg)`;
              op = clamp(s * 3);
              blur = v * 40;
            } else {
              const s = sp(f, 28 + idx * 1.2, {damping: 15, stiffness: 180});
              tf = `translateY(${(1 - s) * 110}%)`;
              op = 1;
            }
            const inner = (
              <span
                style={{
                  display: 'inline-block',
                  fontFamily: F.display,
                  fontWeight: l.weight,
                  fontSize: l.size,
                  lineHeight: `${l.size}px`,
                  color: l.color,
                  transform: tf,
                  opacity: op,
                  filter: blur > 0.4 ? `blur(${Math.min(blur, 20)}px)` : undefined,
                  transformOrigin: '50% 100%',
                }}
              >
                {c.ch === ' ' ? '\u00A0' : c.ch}
              </span>
            );
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: c.x,
                  top,
                  height: l.size,
                  overflow: c.line === 2 ? 'hidden' : 'visible',
                  perspective: 900,
                  letterSpacing: `${TRACK}em`,
                }}
              >
                {inner}
              </div>
            );
          })}
        </AbsoluteFill>
      ) : null}

      {/* etiquetas de esquina */}
      <AbsoluteFill style={{opacity: tw(f, [130, 148], [1, 0])}}>
        <Label delay={6} size={18} style={{position: 'absolute', left: 64, top: 56}} color={C.tinta}>
          TUTORIAL · 06 PASOS
        </Label>
        <Label delay={9} size={18} style={{position: 'absolute', right: 64, top: 56}} color={C.acento}>
          CLAUDE + CLAUDE DESIGN
        </Label>
        <Label delay={12} size={18} style={{position: 'absolute', left: 64, bottom: 56}} color={C.gris}>
          EL SISTEMA SOLAR · 12 DIAPOSITIVAS
        </Label>
        <Label delay={15} size={18} style={{position: 'absolute', right: 64, bottom: 56}} color={C.gris}>
          1920×1080 · 30 FPS
        </Label>
      </AbsoluteFill>

      {/* logo de Claude */}
      {f >= 84 ? (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <AbsoluteFill style={{background: `radial-gradient(ellipse 30% 22% at 50% 50%, ${alpha(C.fondo, 0.9)}, ${alpha(C.fondo, 0)} 100%)`, opacity: tw(f, [84, 100], [0, 1]) * tw(f, [136, 148], [1, 0])}} />
          <div style={{transform: `translateY(${-10}px) scale(${tw(f, [84, 150], [1.04, 0.96])})`}}>
            <ClaudeLogo f={f} start={88} width={760} out={138} />
          </div>
          <Label
            delay={106}
            size={22}
            color={C.tinta}
            style={{position: 'absolute', top: 540 + 120, opacity: tw(f, [136, 146], [1, 0])}}
          >
            CÓMO CREAR UNA PRESENTACIÓN BRUTAL CON IA
          </Label>
        </AbsoluteFill>
      ) : null}

      {flash > 0 ? <AbsoluteFill style={{background: C.papel, opacity: flash * 0.8}} /> : null}
    </AbsoluteFill>
  );
};
