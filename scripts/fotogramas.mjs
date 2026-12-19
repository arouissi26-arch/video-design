// Saca fotogramas sueltos con un solo bundle (más rápido que `remotion still` en bucle).
// Uso: node scripts/fotogramas.mjs <carpeta> <escala> <frame> [frame...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';

const [dir, scale, ...frames] = process.argv.slice(2);
fs.mkdirSync(dir, {recursive: true});
const pw = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(pw) ? path.resolve('scripts/chrome-con-proxy.sh') : null;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const chromiumOptions = {gl: 'swangle'};
const composition = await selectComposition({serveUrl, id: 'Tutorial', browserExecutable, chromiumOptions});
for (const fr of frames) {
  const out = path.join(dir, `f${String(fr).padStart(4, '0')}.jpg`);
  await renderStill({composition, serveUrl, frame: Number(fr), output: out, imageFormat: 'jpeg', jpegQuality: 88, scale: Number(scale), browserExecutable, chromiumOptions, timeoutInMilliseconds: 120000});
  console.log('ok', out);
}
