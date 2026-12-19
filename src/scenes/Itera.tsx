import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {Camera, camFocus, Phone, PhoneLayout, toScene} from '../components/Phone';
import {camSeq, ID} from '../components/camSeq';
import {Kinetic, Label} from '../components/type';
import {Slide} from '../components/Slide';
import {Patch} from '../components/ui';
import {clamp, E, lerp, pulse, sp, tw} from '../util';

const L: PhoneLayout = {x: 560, y: 560, h: 980};
const CAP10 = 'capturas/10-iteracion-mejoramela.jpg';

// Bucle pedir cambio → resultado, cada vez más rápido.
// La 1.ª petición es la real (captura 10). La 2.ª y la 3.ª son ejemplos ilustrativos.
export const LOOPS = [
  {start: 0, ask: 18, res: 62, slide: 6, len: 112},
  {start: 112, ask: 120, res: 146, slide: 8, len: 72, text: ['Pon los planetas a escala real']},
  {start: 184, ask: 190, res: 206, slide: 3, len: 52, text: ['Añade los datos clave en grande']},
];

const Bubble: React.FC<{lines: string[]; f: number; at: number; out?: number}> = ({lines, f, at, out}) => {
  const s = sp(f, at, {damping: 15, stiffness: 220});
  const o = out !== undefined ? tw(f, [out, out + 8], [0, 1], E.in) : 0;
  return (
    <div
      style={{
        position: 'absolute',
        right: 1080 - 1025,
        top: 1720,
        padding: '34px 46px 36px',
        borderRadius: 64,
        background: '#1B2D41',
        fontFamily: F.ui,
        fontSize: 47,
        lineHeight: '66px',
        color: '#F0F0F0',
        whiteSpace: 'pre',
        transform: `translateY(${(1 - s) * 140 - o * 260}px) scale(${lerp(0.9, 1, s)})`,
        transformOrigin: '100% 100%',
        opacity: clamp(s * 2) * (1 - o),
      }}
    >
      {lines.join('\n')}
    </div>
  );
};

export const Itera: React.FC = () => {
  const f = useCurrentFrame();
  const enter = sp(f, 0, {damping: 16, stiffness: 90});
  const loopIdx = f < LOOPS[1].start ? 0 : f < LOOPS[2].start ? 1 : 2;
  const lp = LOOPS[loopIdx];

  const real = toScene(L, {x: 590, y: 910});
  const newb = toScene(L, {x: 590, y: 1790});
  const cam = camSeq(f, [
    [20, ID],
    [34, camFocus(1.25, real, {x: 560, y: 500})],
    [100, camFocus(1.25, real, {x: 560, y: 500})],
    [116, camFocus(1.25, newb, {x: 560, y: 560})],
    [250, camFocus(1.25, newb, {x: 560, y: 560})],
    [270, camFocus(1.0, toScene(L, {x: 540, y: 1196}), {x: 560, y: 560})],
  ]);

  // icono de bucle que gira cada vez más rápido
  const spin = f < 112 ? f * 3 : f < 184 ? 336 + (f - 112) * 6 : 768 + (f - 184) * 11;
  const finale = tw(f, [238, 262], [0, 1], E.inOut);

  return (
    <AbsoluteFill>
      <Camera cam={cam}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - enter) * 520}px)`}}>
          <Phone layout={L} src={CAP10} rotY={lerp(24, 6, enter)} rotX={lerp(16, 3, enter)} glare={tw(f, [0, 60], [0, 1])}>
            {/* resalte de la petición real */}
            <div
              style={{
                position: 'absolute',
                left: 148,
                top: 772,
                width: 884,
                height: 278,
                borderRadius: 70,
                border: `6px solid ${C.coral}`,
                opacity: tw(f, [LOOPS[0].ask, LOOPS[0].ask + 6], [0, 1]) * tw(f, [100, 110], [1, 0]),
                transform: `scale(${lerp(1.12, 1, sp(f, LOOPS[0].ask, {damping: 11, stiffness: 200}))})`,
              }}
            />
            {/* peticiones 2 y 3 (recreadas con el estilo de la burbuja real) */}
            {f >= LOOPS[1].start ? <Patch x={0} y={1650} w={1080} h={350} color={C.app.fondo} /> : null}
            {f >= LOOPS[1].start ? <Bubble lines={LOOPS[1].text!} f={f} at={LOOPS[1].ask} out={LOOPS[2].start} /> : null}
            {f >= LOOPS[2].start ? <Bubble lines={LOOPS[2].text!} f={f} at={LOOPS[2].ask} /> : null}
          </Phone>
        </div>
      </Camera>

      {/* centro: bucle */}
      <div style={{position: 'absolute', left: 960 + 40, top: 430, width: 160, height: 160, opacity: 1 - finale}}>
        <svg width={160} height={160} viewBox="0 0 160 160" style={{transform: `rotate(${spin}deg)`}}>
          <circle cx={80} cy={80} r={60} fill="none" stroke={C.lima} strokeWidth={8} strokeDasharray="300 80" strokeLinecap="round" />
          <polygon points="128,48 146,84 112,80" fill={C.lima} />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontWeight: 900, fontSize: 46, color: C.blanco}}>
          {loopIdx + 1}
        </div>
      </div>

      {/* derecha: resultado de cada vuelta */}
      <div style={{position: 'absolute', left: 1240, top: 140, width: 640}}>
        <Label delay={6} size={22} color={C.coral}>
          {`PASO 05 · ITERACIÓN ${String(loopIdx + 1).padStart(2, '0')}/03`}
        </Label>
        <div style={{height: 18}} />
        <div style={{display: 'flex', gap: 22, alignItems: 'baseline'}}>
          <div
            style={{
              fontFamily: F.display,
              fontWeight: 900,
              fontSize: 64,
              letterSpacing: '-0.04em',
              color: f >= lp.ask && f < lp.res ? C.coral : 'rgba(244,241,234,0.25)',
              transform: `scale(${1 + 0.08 * pulse(f, lp.ask + 2, 5)})`,
              transformOrigin: 'left',
            }}
          >
            PEDIR
          </div>
          <div style={{fontFamily: F.display, fontWeight: 900, fontSize: 64, color: 'rgba(244,241,234,0.25)'}}>›</div>
          <div
            style={{
              fontFamily: F.display,
              fontWeight: 900,
              fontSize: 64,
              letterSpacing: '-0.04em',
              color: f >= lp.res ? C.lima : 'rgba(244,241,234,0.25)',
              transform: `scale(${1 + 0.08 * pulse(f, lp.res + 2, 5)})`,
              transformOrigin: 'left',
            }}
          >
            VER
          </div>
        </div>
      </div>

      {/* tarjetas de resultado: la última en grande, las anteriores en miniatura */}
      <div style={{position: 'absolute', left: 1230, top: 330, perspective: 2000}}>
        {LOOPS.map((l, i) => {
          if (f < l.res - 2) return null;
          const s = sp(f, l.res, {damping: 14, stiffness: 150 + i * 60});
          const arrived = LOOPS.filter((o) => f >= o.res - 2).length - 1;
          const isLast = i === arrived;
          const toThumb = isLast ? 0 : sp(f, LOOPS[i + 1].res, {damping: 16, stiffness: 160});
          const big = {x: 0, y: 0, sc: 1};
          const thumb = {x: i * 214, y: 430, sc: 0.32};
          const fanPos = {x: (i - 1) * 205 + 60, y: 60, sc: 0.62};
          let x = lerp(big.x, thumb.x, toThumb);
          let y = lerp(big.y, thumb.y, toThumb);
          let sc = lerp(big.sc, thumb.sc, toThumb);
          x = lerp(x, fanPos.x, finale);
          y = lerp(y, fanPos.y, finale);
          sc = lerp(sc, fanPos.sc, finale);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                transformStyle: 'preserve-3d',
                transformOrigin: '0 0',
                transform: `translate3d(${x}px, ${y}px, 0) scale(${sc}) rotateY(${(1 - s) * -100 - 6 * (1 - toThumb) * (1 - finale)}deg) rotateZ(${(i - 1) * 4 * finale}deg)`,
                opacity: clamp(s * 3),
                zIndex: isLast ? 5 : i,
              }}
            >
              <Slide n={l.slide} w={620} glare={tw(f, [l.res, l.res + 30], [0, 1])} />
            </div>
          );
        })}
      </div>

      {/* rótulo final */}
      {f >= 236 ? (
        <div style={{position: 'absolute', left: 1230, top: 700}}>
          <Kinetic text="REPITE HASTA" size={64} delay={238} stagger={1} mode="mask" id="rh" />
          <Kinetic text="QUE TE GUSTE" size={64} delay={242} stagger={1} mode="mask" color={C.coral} id="qg" />
        </div>
      ) : (
        <div style={{position: 'absolute', left: 1240, top: 900, width: 620}}>
          <Label delay={LOOPS[0].ask} size={19} color={C.gris}>
            {loopIdx === 0 ? 'TU PETICIÓN REAL ↑' : 'EJEMPLO DE PETICIÓN'}
          </Label>
        </div>
      )}
    </AbsoluteFill>
  );
};
