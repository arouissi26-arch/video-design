import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {fontsReady} from '../theme';
import {sampleIntro} from '../introLayout';
import {planetState} from './planetState';
import {rnd} from '../util';

const N = 20000;
const UNIT = 1080 / (2 * 20 * Math.tan((35 / 2) * (Math.PI / 180))); // px por unidad en z = 0

const hex = (h: string) => new THREE.Color(h);
// Colores pensados para fondo crema: tonos tierra (planeta) y azul noche (anillo)
const PAL = {
  tinta: hex('#1E1A16'),
  arena: hex('#B8946A'),
  terracota: hex('#C9532D'),
  ocre: hex('#C88A2A'),
  marron: hex('#6E4630'),
  azul: hex('#2C3E72'),
  pizarra: hex('#8A93B8'),
};

type Data = {
  planet: Float32Array; // posiciones del planeta (sin rotar)
  isRing: Uint8Array;
  scatter: Float32Array;
  text: Float32Array; // en px
  delay: Float32Array;
  colPlanet: Float32Array;
};

const build = (textPx: Float32Array): Data => {
  const planet = new Float32Array(N * 3);
  const scatter = new Float32Array(N * 3);
  const isRing = new Uint8Array(N);
  const delay = new Float32Array(N);
  const colPlanet = new Float32Array(N * 4);
  const R = 2.6;
  const c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const ring = i % 5 >= 3; // 40 % anillo
    isRing[i] = ring ? 1 : 0;
    let x: number;
    let y: number;
    let z: number;
    if (!ring) {
      // esfera con reparto de Fibonacci
      const k = i - Math.floor(i / 5) * 2 - (i % 5 >= 3 ? 0 : 0);
      const u = (k + 0.5) / (N * 0.6);
      const phi = Math.acos(1 - 2 * ((i * 0.6180339887) % 1));
      const th = 2 * Math.PI * ((i * 0.7548776662) % 1) + u;
      x = R * Math.sin(phi) * Math.cos(th);
      y = R * Math.cos(phi);
      z = R * Math.sin(phi) * Math.sin(th);
      const lat = y / R;
      const band = Math.sin(lat * 9 + Math.sin(th * 2) * 0.35);
      if (band > 0.55) c.copy(PAL.arena);
      else if (band > 0.1) c.copy(PAL.ocre);
      else if (band > -0.45) c.copy(PAL.terracota);
      else c.copy(PAL.marron);
      if (rnd(i * 3.1) > 0.985) c.copy(PAL.azul);
      c.multiplyScalar(0.85 + rnd(i) * 0.25);
    } else {
      const a = rnd(i * 1.7) * Math.PI * 2;
      const rr = 3.5 + Math.pow(rnd(i * 2.3), 0.8) * 2.4;
      x = Math.cos(a) * rr;
      z = Math.sin(a) * rr;
      y = (rnd(i * 5.1) - 0.5) * 0.06;
      const t = (rr - 3.5) / 2.4;
      c.copy(PAL.azul).lerp(PAL.pizarra, t);
      if (rnd(i * 4.7) > 0.96) c.copy(PAL.terracota);
    }
    planet[i * 3] = x;
    planet[i * 3 + 1] = y;
    planet[i * 3 + 2] = z;
    colPlanet[i * 4] = c.r;
    colPlanet[i * 4 + 1] = c.g;
    colPlanet[i * 4 + 2] = c.b;
    // alfa: la división de Cassini del anillo queda casi transparente
    const tt = ring ? (Math.hypot(x, z) - 3.5) / 2.4 : 0;
    colPlanet[i * 4 + 3] = ring && tt > 0.42 && tt < 0.5 ? 0.15 : 1;
    // dispersión radial: forma un campo de estrellas que cubre la pantalla
    const len = Math.hypot(x, y, z) || 1;
    const d = 5 + Math.pow(rnd(i * 9.3), 0.7) * 16;
    scatter[i * 3] = (x / len) * d * 1.3 + (rnd(i * 6.1) - 0.5) * 8;
    scatter[i * 3 + 1] = (y / len) * d * 0.8 + (rnd(i * 7.7) - 0.5) * 9;
    scatter[i * 3 + 2] = (z / len) * d * 0.6 - rnd(i * 8.9) * 14;
    delay[i] = rnd(i * 11.3);
  }
  return {planet, isRing, scatter, text: textPx, delay, colPlanet};
};

const discTexture = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.55, 'rgba(255,255,255,1)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  return t;
};

const Points: React.FC<{data: Data; frame: number}> = ({data, frame}) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 4), 4));
    return g;
  }, []);
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.075,
        map: discTexture(),
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        sizeAttenuation: true,
      }),
    [],
  );

  const st = planetState(frame);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const col = geo.getAttribute('color') as THREE.BufferAttribute;
  const pa = pos.array as Float32Array;
  const ca = col.array as Float32Array;

  // rotación del planeta (eje inclinado) y del anillo
  const spin = frame * 0.012;
  const tiltX = 0.42;
  const tiltZ = -0.32;
  const cs = Math.cos(spin);
  const ss = Math.sin(spin);
  const cx = Math.cos(tiltX);
  const sx = Math.sin(tiltX);
  const cz = Math.cos(tiltZ);
  const sz = Math.sin(tiltZ);
  const drift = frame * 0.004;
  const ink = PAL.tinta;
  const accent = PAL.terracota;

  for (let i = 0; i < N; i++) {
    const j = i * 3;
    // planeta rotado
    let x = data.planet[j];
    let y = data.planet[j + 1];
    let z = data.planet[j + 2];
    const sp = data.isRing[i] ? spin * 0.6 : spin;
    const c1 = data.isRing[i] ? Math.cos(sp) : cs;
    const s1 = data.isRing[i] ? Math.sin(sp) : ss;
    let rx = x * c1 + z * s1;
    let rz = -x * s1 + z * c1;
    x = rx;
    z = rz;
    let ry = y * cx - z * sx;
    rz = y * sx + z * cx;
    y = ry;
    z = rz;
    rx = x * cz - y * sz;
    ry = x * sz + y * cz;
    const px = rx * st.s + st.x;
    const py = ry * st.s + st.y;
    const pz = z * st.s;

    // campo disperso (con deriva lenta)
    const d = data.delay[i];
    const sxp = data.scatter[j] * (0.6 + st.s * 0.4) + st.x * 0.4 + Math.sin(drift + d * 6.28) * 0.3;
    const syp = data.scatter[j + 1] * (0.6 + st.s * 0.4) + st.y * 0.4 + Math.cos(drift * 1.3 + d * 6.28) * 0.3;
    const szp = data.scatter[j + 2];

    // escalonado por partícula para que la formación sea orgánica
    const fe = Math.min(1, Math.max(0, st.form * 1.6 - d * 0.6));
    const f = fe * fe * (3 - 2 * fe);
    let X = sxp + (px - sxp) * f;
    let Y = syp + (py - syp) * f;
    let Z = szp + (pz - szp) * f;
    // empuje hacia cámara durante la explosión
    Z += st.burst * (2 + d * 9) * (1 - f);

    // texto de la intro
    const te = Math.min(1, Math.max(0, st.text * 1.5 - d * 0.5));
    if (te > 0) {
      const tx = (data.text[i * 2] - 960) / UNIT;
      const ty = -(data.text[i * 2 + 1] - 540) / UNIT;
      X = X + (tx - X) * te;
      Y = Y + (ty - Y) * te;
      Z = Z + (0 - Z) * te;
    }
    pa[j] = X;
    pa[j + 1] = Y;
    pa[j + 2] = Z;

    // color: tinta sobre el texto, paleta en el planeta, más transparente disperso
    const q = i * 4;
    const r = data.colPlanet[q];
    const g = data.colPlanet[q + 1];
    const b = data.colPlanet[q + 2];
    const a = data.colPlanet[q + 3] * (0.3 + 0.7 * f);
    // «KILLER» en terracota, el resto del titular en tinta (como las letras DOM)
    const ty0 = data.text[i * 2 + 1];
    const tc = ty0 > 400 && ty0 < 680 ? accent : ink;
    ca[q] = r + (tc.r - r) * te;
    ca[q + 1] = g + (tc.g - g) * te;
    ca[q + 2] = b + (tc.b - b) * te;
    ca[q + 3] = a + (1 - a) * te;
  }
  pos.needsUpdate = true;
  col.needsUpdate = true;
  mat.opacity = st.opacity;
  mat.size = 0.07 + 0.03 * (1 - st.form) + 0.09 * st.text;

  return <points geometry={geo} material={mat} frustumCulled={false} />;
};

export const ParticlePlanet: React.FC = () => {
  const frame = useCurrentFrame();
  const [data, setData] = useState<Data | null>(null);
  const [handle] = useState(() => delayRender('Muestreando titular para partículas'));
  const done = useRef(false);
  useEffect(() => {
    fontsReady().then(async () => {
      await document.fonts.ready;
      const txt = sampleIntro(N);
      setData(build(txt));
      if (!done.current) {
        done.current = true;
        continueRender(handle);
      }
    });
  }, [handle]);
  const st = planetState(frame);
  if (st.opacity <= 0.001) {
    // nada que dibujar, pero mantenemos el lienzo para no recrearlo
  }
  return (
    <ThreeCanvas
      width={1920}
      height={1080}
      camera={{fov: 35, position: [0, 0, 20], near: 0.1, far: 200}}
      gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}}
      style={{position: 'absolute', inset: 0}}
    >
      {data ? <Points data={data} frame={frame} /> : null}
    </ThreeCanvas>
  );
};
