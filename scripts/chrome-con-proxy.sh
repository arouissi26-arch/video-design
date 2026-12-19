#!/usr/bin/env bash
# Lanza chrome-headless-shell pasando el proxy HTTPS del entorno (solo se usa
# si existe HTTPS_PROXY; ver remotion.config.ts). Así @remotion/google-fonts
# puede descargar las fuentes en contenedores con proxy.
BIN="${REMOTION_CHROME_BIN:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}"
if [ -n "$HTTPS_PROXY" ]; then
  exec "$BIN" --proxy-server="$HTTPS_PROXY" --proxy-bypass-list="<-loopback>" "$@"
fi
exec "$BIN" "$@"
