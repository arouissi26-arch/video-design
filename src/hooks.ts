import {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {F, fontsReady} from './theme';

/** true cuando las fuentes están cargadas (retiene el render hasta entonces). */
export const useFontsLoaded = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    fontsReady()
      .then(() => document.fonts.ready)
      .then(() => {
        setOk(true);
        continueRender(h);
      });
  }, [h]);
  return ok;
};

/** Mide la posición x de cada carácter de un texto en Unbounded. */
export const useCharX = (text: string, size: number, weight = 900, tracking = -0.05) => {
  const ok = useFontsLoaded();
  return useMemo(() => {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d')!;
    ctx.font = `${weight} ${size}px "${F.display}"`;
    (ctx as unknown as {letterSpacing: string}).letterSpacing = `${tracking * size}px`;
    const total = ctx.measureText(text).width;
    const xs: number[] = [];
    const ws: number[] = [];
    for (let i = 0; i < text.length; i++) {
      xs.push(ctx.measureText(text.slice(0, i)).width);
      ws.push(ctx.measureText(text[i]).width);
    }
    const m = ctx.measureText('H');
    return {total, xs, ws, cap: m.actualBoundingBoxAscent, ok};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok, text, size, weight, tracking]);
};
