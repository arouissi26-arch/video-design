import {Config} from '@remotion/cli/config';
import fs from 'fs';
import path from 'path';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
// WebGL por software (SwiftShader) para @remotion/three en máquinas sin GPU.
Config.setChromiumOpenGlRenderer('swangle');
Config.setDelayRenderTimeoutInMilliseconds(120000);

// Solo en el contenedor donde se generó el vídeo: usa el Chrome ya instalado y
// le pasa el proxy. En cualquier otra máquina Remotion usa su propio Chrome.
const pw = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (fs.existsSync(pw)) {
  Config.setBrowserExecutable(path.join(process.cwd(), 'scripts/chrome-con-proxy.sh'));
}
