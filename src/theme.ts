import {continueRender, delayRender, staticFile} from 'remotion';

// Paleta del vídeo: crema cálida + tinta, con terracota como acento principal
// (casa con el símbolo de Claude y con el sol de las diapositivas), azul noche
// (el espacio de las diapositivas) y ocre dorado para clics y detalles.
export const C = {
  fondo: '#F1E9DA', // crema
  papel: '#FBF7EF', // crema clara: paneles, teclas, destellos
  arena: '#E3D6BF', // crema oscura: bloques secundarios
  tinta: '#1E1A16', // casi negro cálido: textos
  acento: '#C9532D', // terracota
  azul: '#2C3E72', // azul noche
  ocre: '#B57A1C', // ocre dorado
  gris: '#857A6B', // gris cálido: etiquetas
  // Colores medidos en las capturas de la app de Claude
  app: {
    fondo: '#191919',
    barra: '#0B0B0B',
    caja: '#1F1F1F',
    borde: '#3B3B3B',
    fila: '#202020',
    chip: '#313131',
    texto: '#F0F0F0',
    textoSec: '#9C9C9C',
    azul: '#75A9E2',
    burbuja: '#1C2B40',
  },
};

// Fuentes de Google Fonts (Unbounded, JetBrains Mono, Inter) servidas desde
// public/fuentes: son los mismos .woff2 variables que sirve fonts.gstatic.com.
// Inter es la fuente libre más cercana a la de la app de Claude.
/** Color hex con transparencia. */
export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export const F = {
  display: 'Unbounded',
  mono: 'JetBrains Mono',
  ui: 'Inter',
};

const LATIN =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const LATIN_EXT =
  'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF';

const FILES: [string, string][] = [
  ['Unbounded', 'Unbounded'],
  ['JetBrains Mono', 'JetBrainsMono'],
  ['Inter', 'Inter'],
];

let loading: Promise<unknown> | null = null;

export const fontsReady = () => {
  if (loading) return loading;
  if (typeof document === 'undefined') return Promise.resolve();
  const h = delayRender('Cargando fuentes');
  const faces: FontFace[] = [];
  for (const [family, file] of FILES) {
    faces.push(new FontFace(family, `url(${staticFile(`fuentes/${file}-latin.woff2`)})`, {weight: '100 900', unicodeRange: LATIN}));
    faces.push(new FontFace(family, `url(${staticFile(`fuentes/${file}-latin-ext.woff2`)})`, {weight: '100 900', unicodeRange: LATIN_EXT}));
  }
  loading = Promise.all(
    faces.map((ff) =>
      ff.load().then((loaded) => {
        (document.fonts as unknown as {add: (f: FontFace) => void}).add(loaded);
      }),
    ),
  ).then(() => continueRender(h));
  return loading;
};

fontsReady();
