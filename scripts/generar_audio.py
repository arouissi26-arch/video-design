#!/usr/bin/env python3
"""Sintetiza la música (120 BPM) y los efectos de sonido del tutorial.

Uso:  python3 scripts/generar_audio.py
Genera WAV estéreo 48 kHz en public/sfx/. No usa samples externos: todo es síntesis.
La música dura 75 s (2250 frames a 30 fps) y cada beat cae cada 15 frames,
así que los cortes del vídeo (todos múltiplos de 15 frames) caen en beat.
"""
import os
import wave

import numpy as np
from scipy.signal import butter, lfilter, sosfilt

SR = 48000
BPM = 120
BEAT = 60 / BPM  # 0.5 s
DUR = 75.0
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
rng = np.random.default_rng(7)


def write(name, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    peak = np.max(np.abs(x)) or 1.0
    x = x / peak * 0.89
    data = (x * 32767).astype("<i2")
    path = os.path.join(OUT, name)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print("ok", name, f"{len(x) / SR:.2f}s")


def t_axis(d):
    return np.arange(int(d * SR)) / SR


def env_ad(n, a, d, curve=4.0):
    t = np.arange(n) / SR
    e = np.minimum(1.0, t / max(a, 1e-4))
    rel = np.exp(-np.maximum(0, t - a) * curve / max(d, 1e-4))
    return e * rel


def lp(x, fc, order=2):
    sos = butter(order, min(fc, SR / 2 - 100) / (SR / 2), btype="low", output="sos")
    return sosfilt(sos, x)


def hp(x, fc, order=2):
    sos = butter(order, fc / (SR / 2), btype="high", output="sos")
    return sosfilt(sos, x)


def bp(x, lo, hi, order=2):
    sos = butter(order, [lo / (SR / 2), hi / (SR / 2)], btype="band", output="sos")
    return sosfilt(sos, x)


def sweep_lp(x, f0, f1, steps=64):
    """Filtro paso bajo que barre de f0 a f1 (por bloques, suficiente para whoosh)."""
    out = np.zeros_like(x)
    n = len(x)
    edges = np.linspace(0, n, steps + 1).astype(int)
    zi = None
    for i in range(steps):
        f = f0 * (f1 / f0) ** (i / (steps - 1))
        b, a = butter(2, min(f, SR / 2 - 200) / (SR / 2), btype="low")
        if zi is None:
            zi = np.zeros(max(len(a), len(b)) - 1)
        seg, zi = lfilter(b, a, x[edges[i]:edges[i + 1]], zi=zi)
        out[edges[i]:edges[i + 1]] = seg
    return out


def saw(freq, t):
    return 2 * ((freq * t) % 1.0) - 1


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


# ---------------------------------------------------------------- EFECTOS
def whoosh():
    d = 0.75
    n = int(d * SR)
    x = rng.standard_normal(n)
    up = sweep_lp(x, 300, 7000, 48)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    l = up * e
    r = np.roll(up, 240) * e
    pan = np.linspace(-0.6, 0.6, n)
    return np.stack([l * (1 - pan) , r * (1 + pan)], axis=1)


def impacto():
    d = 1.6
    t = t_axis(d)
    f = 38 + 90 * np.exp(-t * 18)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-t * 2.6)
    click = lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 40) * 0.6
    body = lp(rng.standard_normal(len(t)), 400) * np.exp(-t * 6) * 0.5
    x = np.tanh((sub * 1.4 + click + body) * 1.6)
    return x


def clic():
    d = 0.09
    t = t_axis(d)
    x = np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 160) * 0.7
    x += hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 300) * 0.5
    x += np.sin(2 * np.pi * 180 * t) * np.exp(-t * 90) * 0.5
    return x


def tecla(seed):
    r = np.random.default_rng(seed)
    d = 0.07
    t = t_axis(d)
    f = r.uniform(1800, 3200)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * r.uniform(180, 260)) * 0.5
    x += bp(r.standard_normal(len(t)), 1500, 7000) * np.exp(-t * 350) * 0.8
    x += np.sin(2 * np.pi * r.uniform(120, 200) * t) * np.exp(-t * 120) * 0.25
    return x * r.uniform(0.6, 1.0)


def tecleo():
    d = 3.8
    n = int(d * SR)
    out = np.zeros(n)
    pos = 0.0
    k = 0
    while pos < d - 0.1:
        s = tecla(100 + k)
        i = int(pos * SR)
        out[i:i + len(s)] += s[: max(0, n - i)]
        pos += rng.uniform(0.028, 0.055)
        k += 1
    return out


def glitch():
    d = 0.2
    n = int(d * SR)
    t = t_axis(d)
    x = np.sign(np.sin(2 * np.pi * (900 + 3000 * rng.random()) * t)) * 0.3
    noise = rng.standard_normal(n)
    # bitcrush + sample & hold
    hold = 12
    crushed = np.repeat(noise[::hold], hold)[:n]
    crushed = np.round(crushed * 3) / 3
    gate = (np.floor(t * 70) % 2).astype(float)
    x = (x + crushed * 0.6) * (0.4 + 0.6 * gate) * np.exp(-t * 6)
    l = x
    r = np.roll(x, 90)
    return np.stack([l, r], axis=1)


def pop():
    d = 0.16
    t = t_axis(d)
    f = 380 + 700 * (1 - np.exp(-t * 60))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 32)
    x += np.sin(2 * ph) * np.exp(-t * 50) * 0.2
    return x


def ding():
    d = 1.8
    t = t_axis(d)
    base = 1318.5  # Mi6
    x = np.zeros_like(t)
    for ratio, amp, dec in [(1, 1, 2.2), (2.0, 0.35, 3.5), (2.76, 0.4, 4.5), (5.4, 0.15, 7), (8.9, 0.05, 10)]:
        x += amp * np.sin(2 * np.pi * base * ratio * t) * np.exp(-t * dec)
    x *= np.minimum(1, t / 0.002)
    l = x
    r = np.roll(x, 120)
    return np.stack([l, r], axis=1)


def sello():
    """Golpe de sello: impacto corto + chasquido de papel."""
    d = 0.9
    t = t_axis(d)
    f = 60 + 140 * np.exp(-t * 30)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    paper = bp(rng.standard_normal(len(t)), 800, 6000) * np.exp(-t * 28)
    return np.tanh((sub + paper * 0.8) * 1.8)


def subida():
    """Riser de ruido + tono para preparar golpes."""
    d = 1.5
    n = int(d * SR)
    t = t_axis(d)
    x = sweep_lp(rng.standard_normal(n), 200, 9000, 48) * (t / d) ** 2
    f = 200 * (8 ** (t / d))
    x += np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 3 * 0.25
    return x


# ---------------------------------------------------------------- MÚSICA
def musica():
    n = int(DUR * SR)
    L = np.zeros(n)
    R = np.zeros(n)

    def add(sig, start, gain=1.0, pan=0.0):
        i = int(start * SR)
        if i >= n:
            return
        s = sig[: n - i] * gain
        L[i:i + len(s)] += s * (1 - pan) * 0.9
        R[i:i + len(s)] += s * (1 + pan) * 0.9

    beats = int(DUR / BEAT)
    # Progresión (La menor): Am – F – C – G, 2 compases cada acorde (4 beats/compás)
    prog = [(57, [57, 60, 64, 67]), (53, [53, 57, 60, 64]), (48, [55, 60, 64, 67]), (55, [55, 59, 62, 67])]

    def chord_at(beat):
        return prog[(beat // 8) % 4]

    kick_t = t_axis(0.35)
    kf = 45 + 110 * np.exp(-kick_t * 35)
    kick = np.sin(2 * np.pi * np.cumsum(kf) / SR) * np.exp(-kick_t * 9)
    kick = np.tanh(kick * 1.5)

    hat_t = t_axis(0.06)
    hat = hp(rng.standard_normal(len(hat_t)), 7000) * np.exp(-hat_t * 70)

    clap_t = t_axis(0.25)
    clap = bp(rng.standard_normal(len(clap_t)), 900, 5000) * np.exp(-clap_t * 22)

    intro_end = 5.0  # 150 frames
    final_hit = 2070 / 30
    logo_hit = 2190 / 30
    for b in range(beats):
        tb = b * BEAT
        root, chord = chord_at(b)
        in_main = tb >= 3.0 and tb < logo_hit
        # bombo a negras (entra con la explosión de la intro)
        if in_main:
            add(kick, tb, 0.85)
        # hi-hat a corcheas a contratiempo
        if tb >= 1.0 and tb < logo_hit + 1:
            add(hat, tb + BEAT / 2, 0.22, 0.3)
            if tb >= intro_end:
                add(hat, tb, 0.09, -0.3)
        # palmada en 2 y 4
        if in_main and tb >= intro_end and b % 2 == 1:
            add(clap, tb, 0.28, 0.1)
        # bajo a contratiempo (corcheas)
        if tb >= 3.0 and tb < logo_hit:
            for k in (0.5, 1.0) if b % 2 else (0.5,):
                st = tb + BEAT * (k - 0.5) + BEAT / 2 if k == 0.5 else tb + BEAT * 0.75
                dur = 0.2
                tt = t_axis(dur)
                f = midi(root - 12)
                s = saw(f, tt) * 0.6 + np.sin(2 * np.pi * f * tt)
                s = lp(s, 700) * env_ad(len(tt), 0.005, dur, 3)
                add(s, st, 0.32)
        # arpegio en semicorcheas en la parte central
        if tb >= 37.0 and tb < final_hit:
            for k in range(4):
                note = chord[(b * 4 + k) % 4] + 12
                tt = t_axis(0.12)
                f = midi(note)
                s = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 30)
                add(s, tb + k * BEAT / 4, 0.07, 0.5 if k % 2 else -0.5)

    # pad: un acorde cada 4 s (8 beats), ataque lento
    for c in range(int(DUR / (8 * BEAT)) + 1):
        st = c * 8 * BEAT
        if st >= logo_hit + 2:
            break
        _, chord = prog[c % 4]
        dur = 8 * BEAT + 0.6
        tt = t_axis(dur)
        s = np.zeros_like(tt)
        for note in chord:
            for det in (-0.08, 0.0, 0.08):
                f = midi(note) * 2 ** (det / 12)
                s += saw(f, tt + rng.random())
        s = lp(s, 1500, 2)
        e = np.minimum(1, tt / 1.2) * np.minimum(1, (dur - tt) / 0.6)
        add(s * e, st, 0.035, -0.2 if c % 2 else 0.2)

    # golpes estructurales
    crash_t = t_axis(2.5)
    crash = hp(rng.standard_normal(len(crash_t)), 4000) * np.exp(-crash_t * 2.2)
    for tt, g in [(2.0, 0.5), (final_hit, 0.55), (logo_hit, 0.6)]:
        add(crash, tt, g * 0.5)
        add(kick, tt, 1.0)
    # cola final: acorde largo
    tt = t_axis(DUR - logo_hit)
    s = np.zeros_like(tt)
    for note in (45, 57, 60, 64, 69):
        s += np.sin(2 * np.pi * midi(note) * tt) + 0.2 * saw(midi(note), tt)
    s = lp(s, 1800) * np.exp(-tt * 0.9) * np.minimum(1, tt / 0.01)
    add(s, logo_hit, 0.08)

    # fade-in y fade-out
    t = np.arange(n) / SR
    fade = np.minimum(1, t / 0.4) * np.clip((DUR - t) / 1.5, 0, 1)
    L *= fade
    R *= fade
    return np.stack([np.tanh(L * 1.2), np.tanh(R * 1.2)], axis=1)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    write("whoosh.wav", whoosh())
    write("impacto.wav", impacto())
    write("clic.wav", clic())
    write("tecleo.wav", tecleo())
    write("glitch.wav", glitch())
    write("pop.wav", pop())
    write("ding.wav", ding())
    write("sello.wav", sello())
    write("subida.wav", subida())
    write("musica-120bpm.wav", musica())
