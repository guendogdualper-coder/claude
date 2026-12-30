"""Sound for gedanke.html (16 s, no voice, everything synthesized).

A calm pad with a few soft piano-like notes, plus cues that match the picture:
  1.20  drop falls into water       4.20  notification chime
  5.60  tap on the notification     6.30  soft bell as the thought appears
  8.90  tap "Continue"              10.0  tap +250 ml, 10.15–11.0 glass fills
  12.25 camera shutter              12.6–13.2 marks set
  13.4  result                      14.35 logo chord

Usage: python3 gedanke_sounds.py out.wav
"""

import sys
import wave

import numpy as np

SR = 48_000
DUR = 16.0
rng = np.random.default_rng(11)
mix = np.zeros(int(SR * DUR))


def t_axis(dur):
    return np.arange(int(SR * dur)) / SR


def place(sig, at, gain=1.0):
    sig = sig.copy()
    fi, fo = min(len(sig) // 4, int(0.003 * SR)), min(len(sig) // 4, int(0.02 * SR))
    sig[:fi] *= np.linspace(0, 1, fi)
    sig[len(sig) - fo:] *= np.linspace(1, 0, fo)
    i = int(at * SR)
    end = min(len(mix), i + len(sig))
    mix[i:end] += sig[: end - i] * gain


def lowpass(x, cutoff):
    cutoff = np.broadcast_to(cutoff, x.shape)
    alpha = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += alpha[i] * (x[i] - acc)
        y[i] = acc
    return y


def bell(freq, dur=1.0, decay=0.35, partials=((1, 1.0), (2.0, 0.25), (3.0, 0.08))):
    t = t_axis(dur)
    sig = sum(a * np.sin(2 * np.pi * freq * r * t) * np.exp(-t * r / (decay * 3)) for r, a in partials)
    return sig * np.exp(-t / decay) * np.minimum(1, t / 0.004)


def piano(freq, dur=2.5):
    """Soft felt-piano-like note."""
    t = t_axis(dur)
    sig = sum(a * np.sin(2 * np.pi * freq * k * t * (1 + 0.0004 * k)) * np.exp(-t * k / 1.6)
              for k, a in ((1, 1.0), (2, 0.4), (3, 0.15), (4, 0.06)))
    return sig * np.minimum(1, t / 0.008) * np.exp(-t / 1.4) * 0.22


def pad(freqs, dur, attack=1.2, release=1.5):
    t = t_axis(dur)
    sig = sum(np.sin(2 * np.pi * f * t + rng.random() * 6) + 0.3 * np.sin(2 * np.pi * f * 1.003 * t)
              + 0.15 * np.sin(4 * np.pi * f * t) for f in freqs)
    e = np.minimum(1, t / attack) * np.minimum(1, (dur - t) / release)
    return sig * e * 0.035


def plink():
    """A drop falling into water."""
    dur = 0.35
    t = t_axis(dur)
    f = 700 + 1300 * (1 - np.exp(-t / 0.025))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.07)
    splash = lowpass(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.05) * 0.6
    return (tone + splash) * 0.5


def tap():
    t = t_axis(0.06)
    return (np.sin(2 * np.pi * 1700 * t) * np.exp(-t / 0.008) + rng.standard_normal(len(t)) * np.exp(-t / 0.002) * 0.3) * 0.3


def bubble(f0):
    dur = 0.09
    t = t_axis(dur)
    f = f0 * (1 + 3.0 * t / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.03) * 0.22


def shutter():
    t = t_axis(0.16)
    n = rng.standard_normal(len(t))
    a = n * np.exp(-t / 0.012) * (t < 0.05)
    b = n * np.exp(-(t - 0.07) / 0.014) * (t >= 0.07)
    return lowpass(a + b, 4000) * 0.5


def whoosh(dur=0.5, top=3000, gain=0.12):
    t = t_axis(dur)
    shape = np.sin(np.pi * t / dur) ** 2
    return lowpass(rng.standard_normal(len(t)), 300 + top * shape) * shape * gain * 3


# --- music: Fmaj7 · Am7 · Fmaj7 · G6 · Cmaj9 ---------------------------------
F3, G3, A3, B3, C4, D4, E4, F4, G4, A4, B4 = 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88
C5, D5, E5, G5, A5 = 523.25, 587.33, 659.25, 783.99, 880.0
for at, chord, dur in ((0.0, (F3, A3, C4, E4), 4.6), (4.0, (A3, C4, E4, G4), 4.6),
                       (8.0, (F3, A3, C4, E4), 4.6), (12.0, (G3, B3, D4, E4), 2.8),
                       (14.2, (C4, E4, G4, B4, D5), 1.8)):
    place(pad(chord, dur), at)
    place(piano(chord[0] / 2, 3.0), at + 0.02, 0.8)   # soft bass note
for at, f in ((1.6, E5), (2.35, C5), (6.6, A4), (7.2, C5), (7.8, E5), (11.2, D5),
              (13.4, G5), (14.4, E5), (14.6, G5), (14.8, D5)):
    place(piano(f), at)

# --- cues ------------------------------------------------------------------------
mix += lowpass(rng.standard_normal(len(mix)), 300) * 0.006       # quiet air
place(plink(), 1.2, 0.8)
for i in range(6):
    place(bell(rng.uniform(1800, 3200), 0.5, 0.12), 1.3 + i * 0.09, 0.03)
place(whoosh(0.6, 2500, 0.08), 3.2)
place(bell(1318.5, 1.2, 0.30), 4.2, 0.22)
place(bell(1975.5, 1.4, 0.35), 4.31, 0.18)
place(tap(), 5.6)
place(whoosh(0.4, 2000, 0.06), 5.75)
place(bell(1567.98, 1.6, 0.5), 6.3, 0.10)
place(tap(), 8.9)
place(tap(), 10.0)
at = 10.15
while at < 11.0:
    k = (at - 10.15) / 0.85
    place(bubble(420 + 900 * k + rng.uniform(-60, 60)), at, 0.7 + 0.4 * k)
    at += rng.uniform(0.03, 0.065) * (1.2 - 0.6 * k)
for i, f in enumerate((1046.5, 1318.5, 1568.0)):
    place(bell(f, 1.2, 0.4), 11.0 + 0.08 * i, 0.12)
place(shutter(), 12.25, 0.9)
for i, at in enumerate((12.6, 12.7, 12.95, 13.0, 13.1, 13.15)):
    place(bell(2093 + 120 * i, 0.15, 0.03), at, 0.06)
place(bell(1318.5, 1.0, 0.35), 13.45, 0.12)
place(whoosh(0.4, 2000, 0.07), 14.05)
for i in range(7):
    place(bell(rng.uniform(2600, 4200), 0.4, 0.08), 14.5 + i * 0.09, 0.04)

# --- master ----------------------------------------------------------------------
fade = int(0.8 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)
mix = np.tanh(mix * 1.4) / np.tanh(1.4)
mix *= 0.8 / np.max(np.abs(mix))
pcm = (mix * 32767).astype('<i2')
stereo = np.repeat(pcm[:, None], 2, axis=1)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(stereo.tobytes())
print('wrote', sys.argv[1])
