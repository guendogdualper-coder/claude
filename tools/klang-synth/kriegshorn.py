#!/usr/bin/env python3
"""Kriegshorn (seit 16.65, Zuhause: eine Welle beginnt): im Rechner erzeugt, ohne Aufnahmen, ohne Netz.

Zwei Stöße: ein kurzer tiefer Ton (d), dann die Quinte darüber (a), lang und mit Druck. So klingt ein Horn nach Horn:
  – Obertonreihe, die mit dem Druck heller wird (leise dumpf, laut schmetternd),
  – der Ton rutscht am Anfang von unten hinein und bebt am Ende leicht,
  – Rohrklang (zwei breite Buckel um 480 und 1150 Hz), Atem im Ansatz,
  – ein zweites, tieferes Horn dahinter und das Echo vom Waldrand.
Aufruf wie die anderen Rechner-Klänge:
  python3 tools/klang-erzeugen.py roh kriegshorn --neu
  python3 tools/klang-erzeugen.py bauen kriegshorn
"""
import json
import os
import sys

import numpy as np
import scipy.io.wavfile as wf
from scipy.signal import butter, sosfilt

SR = 44100
rng = np.random.default_rng(1665)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos'), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f / (SR / 2), 'low', output='sos'), x)


def glatt(t, a, b):
    k = np.clip((t - a) / (b - a), 0, 1)
    return k * k * (3 - 2 * k)


def stoss(f0, dauer, druck, rutsch=0.09, beben=0.0):
    """Ein Hornstoß: Grundton f0 (Hz), Dauer (s), Druck 0–1 (Helligkeit)."""
    n = int((dauer + 0.18) * SR)
    t = np.arange(n) / SR
    # Lautstärke: Ansatz, leichter Rückgang, zum Schluss noch einmal Druck, dann schnell weg
    env = glatt(t, 0, 0.07) * (0.86 + 0.14 * np.exp(-((t - 0.1) / 0.08) ** 2) + 0.16 * glatt(t, dauer * 0.45, dauer * 0.9))
    env *= 1 - glatt(t, dauer, dauer + 0.16)
    # Tonhöhe: von einem Halbton tiefer hinein, am Ende ein Beben und ein kleiner Abfall
    halb = -1.1 * np.exp(-t / rutsch) - 0.9 * glatt(t, dauer - 0.02, dauer + 0.16)
    halb += beben * glatt(t, dauer * 0.35, dauer * 0.8) * np.sin(2 * np.pi * 5.4 * t)
    zitter = lp(rng.standard_normal(n), 14) * 0.9
    f = f0 * 2 ** ((halb + zitter * 0.08) / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    hell = np.clip(druck * env, 0, 1.2)
    y = np.zeros(n)
    for k in range(1, 26):
        fk = f0 * k
        if fk > 7000:
            break
        # je lauter, desto flacher fällt die Obertonreihe ab
        a = k ** -(2.3 - 1.35 * hell)
        rohr = 0.55 + 1.0 * np.exp(-((fk - 480) / 260) ** 2) + 0.75 * np.exp(-((fk - 1150) / 420) ** 2)
        y += a * rohr * np.sin(k * ph + 0.35 * k)
    atem = bp(rng.standard_normal(n), 500, 2600) * (0.10 * np.exp(-t / 0.05) + 0.018)
    y = y * env * 0.3 + atem * env
    return np.tanh(y * 1.5) / 1.5


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 1
    roh = os.path.expanduser('~/.cache/seelenstein-klang-roh')
    if '--roh' in sys.argv:
        roh = sys.argv[sys.argv.index('--roh') + 1]
    n = int(3.3 * SR)
    x = np.zeros(n)

    def dazu(s, ab, g):
        i = int(ab * SR)
        m = min(len(s), n - i)
        x[i:i + m] += s[:m] * g

    d, a = 146.83, 220.0
    dazu(stoss(d, 0.34, 0.75), 0.02, 0.85)
    dazu(stoss(a, 1.25, 1.0, 0.07, 0.16), 0.44, 1.0)
    # das zweite Horn, eine Oktave tiefer und etwas später
    dazu(stoss(d / 2 * 1.004, 0.36, 0.8), 0.05, 0.38)
    dazu(stoss(a / 2 * 0.997, 1.22, 0.95, 0.08, 0.1), 0.48, 0.42)
    # Echo vom Waldrand: dumpfer und immer leiser
    nass = np.zeros(n)
    for ab, g, f in ((0.021, 0.16, 5000), (0.037, 0.12, 4200), (0.19, 0.24, 1900), (0.33, 0.17, 1400), (0.52, 0.11, 1000), (0.78, 0.07, 800)):
        i = int(ab * SR)
        nass[i:] += lp(x, f)[:n - i] * g
    x = x + nass
    x *= 1 - glatt(np.arange(n) / SR, 2.7, 3.25)
    x = x / np.max(np.abs(x)) * 0.8
    ziel = os.path.join(roh, 'sfx', 'kriegshorn.wav')
    os.makedirs(os.path.dirname(ziel), exist_ok=True)
    wf.write(ziel, SR, (x * 32767).astype(np.int16))
    json.dump({'schnitte': [[0.0, 3.28]], 'spitzen': [0.5]}, open(os.path.splitext(ziel)[0] + '.json', 'w'))
    print('geschrieben', ziel)
    return 0


if __name__ == '__main__':
    sys.exit(main())
