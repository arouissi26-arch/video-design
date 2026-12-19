import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {alpha, C, F} from '../theme';
import {Camera, camApply, camFocus, nscale, Phone, PhoneLayout, Slice, toScene} from '../components/Phone';
import {camSeq, ID} from '../components/camSeq';
import {Cursor, cursorPath, magnet} from '../components/Cursor';
import {Pdf3D} from '../components/Pdf3D';
import {CANVA_H, CANVA_RAIL, CANVA_TOP, CANVA_W, CanvaWindow} from '../components/CanvaWindow';
import {Slide, slideSrc} from '../components/Slide';
import {Label} from '../components/type';
import {Patch} from '../components/ui';
import {bezier, clamp, E, lerp, pulse, sp, tw} from '../util';

const L: PhoneLayout = {x: 640, y: 560, h: 980};
const CAP7 = 'capturas/07-lienzo-trabajando.jpg';

export const DL_CLICK = 46;
export const PDF_LAND = 92;
export const PDF_DROP = 166;
export const PAGE_AT = (k: number) => 190 + k * 6;
const FLIP = [262, 300] as const;

const WIN = {x: 1160 - CANVA_W / 2, y: 520 - CANVA_H / 2};
const pageRect = (k: number) => {
  const col = k % 4;
  const row = Math.floor(k / 4);
  return {x: WIN.x + CANVA_RAIL + 45 + col * 212, y: WIN.y + CANVA_TOP + 92 + row * 133, w: 190, h: 107};
};

/** Lienzo de Claude Design con el deck terminado (misma recreación que en el paso 04). */
const FilledCanvas: React.FC = () => (
  <>
    <div style={{position: 'absolute', left: 66, top: 914, width: 948, height: 533, borderRadius: 14, overflow: 'hidden'}}>
      <Img src={slideSrc(1)} style={{width: 948, height: 533}} />
    </div>
    <Patch x={0} y={2090} w={1080} h={240} color={C.app.caja} />
    {[0, 1, 2].map((k) => (
      <div key={k} style={{position: 'absolute', left: 55 + k * 360, top: 2118, width: 338, height: 190, borderRadius: 12, overflow: 'hidden', outline: k === 0 ? `4px solid ${C.tinta}` : undefined}}>
        <Img src={slideSrc(k + 1, 'mini')} style={{width: 338, height: 190}} />
      </div>
    ))}
  </>
);

const Arrow: React.FC<{w: number; color: string; p: number}> = ({w, color, p}) => (
  <svg width={w} height={40} viewBox={`0 0 ${w} 40`} style={{overflow: 'visible'}}>
    <line x1={0} y1={20} x2={(w - 14) * p} y2={20} stroke={color} strokeWidth={7} strokeLinecap="round" />
    {p > 0.9 ? <polyline points={`${w - 26},4 ${w - 6},20 ${w - 26},36`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /> : null}
  </svg>
);

export const Canva: React.FC = () => {
  const f = useCurrentFrame();
  const enter = sp(f, 0, {damping: 16, stiffness: 90});

  // ---------- cámara sobre el móvil y clic en «descargar»
  const dl = toScene(L, {x: 717, y: 378});
  const cam = camSeq(f, [
    [14, ID],
    [36, camFocus(2.3, dl, {x: 760, y: 420})],
    [DL_CLICK + 4, camFocus(2.3, dl, {x: 760, y: 420})],
    [80, camFocus(1, toScene(L, {x: 540, y: 1196}), {x: 520, y: 560})],
  ]);
  const sc = (n: {x: number; y: number}) => camApply(cam, toScene(L, n));
  const btn = sc({x: 717, y: 378});
  const {p: cur, v} = cursorPath(f, [
    {f: 18, p: {x: 1450, y: 1150}},
    {f: DL_CLICK - 2, p: btn},
    {f: DL_CLICK + 6, p: btn},
    {f: 80, p: {x: 1100, y: 1250}},
  ]);
  const mag = magnet(cur, btn, 200, 0.3);
  const k = cam.z * nscale(L);
  const phoneOut = tw(f, [100, 128], [0, 1], E.in);

  // ---------- PDF que cae girando, luego vuela a la ventana
  const btnAtClick = camApply(camFocus(2.3, dl, {x: 760, y: 420}), dl);
  const fallT = tw(f, [DL_CLICK + 4, PDF_LAND], [0, 1], E.in);
  const landPos = {x: 960, y: 640};
  const parkPos = {x: 360, y: 640};
  const dropPos = {x: WIN.x + CANVA_RAIL + (CANVA_W - CANVA_RAIL) / 2, y: WIN.y + CANVA_TOP + (CANVA_H - CANVA_TOP) / 2 + 60};
  let pdf = bezier(btnAtClick, {x: btnAtClick.x + 120, y: btnAtClick.y - 220}, {x: landPos.x, y: landPos.y - 420}, landPos, fallT);
  let pdfScale = lerp(0.25, 1, E.out(fallT));
  let spinY = fallT * 720;
  let spinX = (1 - fallT) * 40;
  const squash = pulse(f, PDF_LAND + 2, 5);
  if (f > PDF_LAND) {
    const park = tw(f, [108, 132], [0, 1], E.inOut);
    pdf = {x: lerp(landPos.x, parkPos.x, park), y: landPos.y};
    spinY = 720 + park * -25;
    spinX = 0;
  }
  if (f > 136) {
    const t = tw(f, [136, PDF_DROP], [0, 1], E.inOut);
    pdf = bezier(parkPos, {x: parkPos.x + 200, y: parkPos.y - 380}, {x: dropPos.x - 120, y: dropPos.y - 380}, dropPos, t);
    pdfScale = lerp(1, 0.5, t);
    spinY = 695 + t * 25;
    spinX = Math.sin(t * Math.PI) * -18;
  }
  const pdfOn = f > DL_CLICK + 3 && f < PDF_DROP + 6;
  const pdfFade = tw(f, [PDF_DROP, PDF_DROP + 6], [1, 0]);

  // ---------- ventana Canva
  const winIn = sp(f, 104, {damping: 16, stiffness: 110});
  const flip = tw(f, [FLIP[0], FLIP[1]], [0, 1], E.inOut);
  const winOut = tw(f, [FLIP[0], FLIP[0] + 16], [0, 1]);
  const dropGlow = pulse(f, PDF_DROP + 4, 10) + tw(f, [140, PDF_DROP], [0, 0.6]) * (f < PDF_DROP + 10 ? 1 : 0);
  const progress = tw(f, [PDF_DROP + 4, PDF_AT0()], [0, 1], E.inOut);
  const uploaded = f >= PAGE_AT(0) - 2;

  // ---------- portada a pantalla completa
  const r0 = pageRect(0);
  const cover = {
    x: lerp(r0.x, 0, flip),
    y: lerp(r0.y, 0, flip),
    w: lerp(r0.w, 1920, flip),
  };
  const hold = tw(f, [FLIP[1], 360], [1, 1.05], (t) => t);
  // el rótulo entra cuando el móvil ya se ha ido, para no pisarlo
  const caption = tw(f, [128, 140], [0, 1], E.out) * tw(f, [FLIP[0] - 6, FLIP[0] + 6], [1, 0]);

  return (
    <AbsoluteFill>
      {/* móvil con el lienzo terminado */}
      {f < 130 ? (
        <AbsoluteFill style={{opacity: 1 - phoneOut, transform: `translateX(${-phoneOut * 500}px)`}}>
          <Camera cam={cam}>
            <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - enter) * 520}px)`}}>
              <Phone layout={L} src={CAP7} rotY={lerp(24, 0, enter) + tw(f, [70, 100], [0, 12])} rotX={lerp(14, 0, enter)} glare={tw(f, [0, 40], [0, 1])}>
                <FilledCanvas />
                {/* botón «descargar»: sprite de la captura con imán y pulsación */}
                <Patch x={688} y={346} w={60} h={64} color="#181818" />
                <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${mag.dx / k}px, ${mag.dy / k}px)`}}>
                  <div
                    style={{
                      position: 'absolute',
                      left: 666,
                      top: 326,
                      width: 102,
                      height: 102,
                      borderRadius: 26,
                      background: `rgba(255,255,255,${0.1 * mag.k})`,
                      boxShadow: `0 0 0 ${5 * pulse(f, DL_CLICK + 3, 8)}px ${C.acento}`,
                      transform: `scale(${1 - 0.15 * pulse(f, DL_CLICK + 2, 4)})`,
                    }}
                  >
                    <Slice src={CAP7} x={688} y={346} w={60} h={64} style={{left: 22, top: 20}} />
                  </div>
                </div>
              </Phone>
            </div>
          </Camera>
        </AbsoluteFill>
      ) : null}

      {/* ventana Canva */}
      {f >= 100 && winOut < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: WIN.x,
            top: WIN.y,
            transform: `translateX(${(1 - winIn) * 1300}px) rotateY(${(1 - winIn) * -20}deg)`,
            opacity: 1 - winOut,
          }}
        >
          <CanvaWindow drop={clamp(dropGlow)} uploaded={uploaded} progress={progress}>
            {uploaded ? (
              <div style={{position: 'absolute', left: 45, top: 30, fontWeight: 600, fontSize: 22, color: '#2B2D42'}}>
                El Sistema Solar <span style={{color: '#8A8EA2', fontWeight: 400}}>· 12 páginas</span>
              </div>
            ) : null}
          </CanvaWindow>
        </div>
      ) : null}

      {/* páginas que se despliegan una a una */}
      {uploaded
        ? Array.from({length: 12}).map((_, kk) => {
            if (f < PAGE_AT(kk)) return null;
            if (kk === 0 && f >= FLIP[0]) return null;
            const r = pageRect(kk);
            const s = sp(f, PAGE_AT(kk), {damping: 13, stiffness: 190});
            return (
              <div
                key={kk}
                style={{
                  position: 'absolute',
                  left: r.x,
                  top: r.y,
                  perspective: 900,
                  opacity: (1 - winOut) * clamp(s * 2),
                }}
              >
                <div style={{transform: `rotateX(${(1 - s) * -100}deg) translateY(${(1 - s) * -40}px)`, transformOrigin: '50% 0%'}}>
                  <Slide n={kk + 1} w={r.w} q="mini" radius={6} />
                </div>
              </div>
            );
          })
        : null}

      {/* portada: de miniatura a pantalla completa */}
      {f >= FLIP[0] ? (
        <div style={{position: 'absolute', left: cover.x, top: cover.y, transform: `scale(${hold})`, transformOrigin: '50% 50%'}}>
          <Slide n={1} w={cover.w} radius={lerp(6, 0, flip)} glare={tw(f, [FLIP[1], 350], [0, 1])} />
        </div>
      ) : null}

      {/* PDF */}
      {pdfOn ? (
        <div style={{position: 'absolute', left: pdf.x, top: pdf.y, perspective: 1400, opacity: pdfFade}}>
          <div style={{position: 'absolute', left: -115, top: -300, transform: `scale(${pdfScale})`, transformOrigin: '50% 100%'}}>
            <Pdf3D rotY={spinY} rotX={spinX} rotZ={f <= PDF_LAND ? (1 - fallT) * -30 : 0} squash={squash} />
          </div>
          {f > PDF_LAND && f < 136 ? (
            <div style={{position: 'absolute', left: -230, top: 40, width: 460, textAlign: 'center', opacity: tw(f, [PDF_LAND + 4, PDF_LAND + 12], [0, 1]) * tw(f, [128, 136], [1, 0])}}>
              <div style={{fontFamily: F.mono, fontSize: 22, color: C.tinta, letterSpacing: '0.04em'}}>El_Sistema_Solar.pdf</div>
              <div style={{fontFamily: F.mono, fontSize: 18, color: C.gris, marginTop: 8, letterSpacing: '0.12em'}}>12 PÁGINAS</div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* destello al pulsar descargar */}
      {pulse(f, DL_CLICK + 2, 6) > 0 ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${btn.x}px ${btn.y}px, ${alpha(C.acento, 0.45)}, ${alpha(C.acento, 0)} 40%)`,
            opacity: pulse(f, DL_CLICK + 2, 6),
          }}
        />
      ) : null}

      {/* rótulo: «Descarga el PDF → súbelo a Canva» */}
      {caption > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 930,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 28,
            opacity: caption,
            transform: `translateY(${(1 - caption) * 30}px)`,
            fontFamily: F.display,
            fontWeight: 800,
            fontSize: 58,
            letterSpacing: '-0.03em',
            color: C.tinta,
          }}
        >
          <span>Descarga el PDF</span>
          <Arrow w={110} color={C.acento} p={tw(f, [134, 152], [0, 1], E.out)} />
          <span style={{color: f >= PDF_DROP ? C.tinta : alpha(C.tinta, 0.3)}}>súbelo a Canva</span>
        </div>
      ) : null}

      <Label delay={8} size={22} color={C.acento} style={{position: 'absolute', left: 1180, top: 300, opacity: tw(f, [8, 14], [0, 1]) * tw(f, [50, 58], [1, 0])}}>
        PASO 06 · DESCARGA
      </Label>

      <Cursor frame={f} p={cur} v={v} clicks={[DL_CLICK]} opacity={tw(f, [18, 24], [0, 1]) * tw(f, [70, 80], [1, 0])} />
    </AbsoluteFill>
  );
};

function PDF_AT0() {
  return PAGE_AT(0) - 4;
}
