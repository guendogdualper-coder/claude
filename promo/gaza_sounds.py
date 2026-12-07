"""Sound design for the 12-second donation spot (gaza.html). No voice.

Cues: soft pad throughout · 0.3–2.6 your glass fills · 3.4 second glass
appears (low, quiet bell) · 7.0 / 7.45 / 7.9 drops land · 7.0–8.8 their glass
fills · 8.7 sparkles · 9.1 soft whoosh · 9.2 warm end chord.

Usage: python3 gaza_sounds.py out.wav
"""

import sys
import wave

import numpy as np

SR = 48_000
DUR = 12.0
rng = np.random.default_rng(11)
mix = np.zeros(int(SR * DUR))


def t_axis(dur):
    return np.arange(int(SR * dur)) / SR


def place(sig, at, gain=1.0):
    sig = sig.copy()
    fi, fo = min(len(sig) // 4, int(0.003 * SR)), min(len(sig) // 4, int(0.012 * SR))
    sig[:fi] *= np.linspace(0, 1, fi)
    sig[len(sig) - fo:] *= np.linspace(1, 0, fo)
    i = int(at * SR)
    end = min(len(mix), i + len(sig))
    mix[i:end] += sig[: end - i] * gain


def env(attack, dur, decay):
    t = t_axis(dur)
    e = np.exp(-t / decay)
    a = int(attack * SR)
    if a > 0:
        e[:a] *= np.linspace(0, 1, a)
    return e


def bell(freq, dur=1.2, decay=0.4):
    t = t_axis(dur)
    sig = sum(a * np.sin(2 * np.pi * freq * r * t) * np.exp(-t * r / (decay * 3))
              for r, a in ((1, 1.0), (2.76, 0.3), (5.4, 0.1)))
    return sig * env(0.004, dur, decay)


def lowpass(x, cutoff):
    cutoff = np.broadcast_to(cutoff, x.shape)
    alpha = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += alpha[i] * (x[i] - acc)
        y[i] = acc
    return y


def bubble(f0, gain=0.25):
    dur = 0.09
    t = t_axis(dur)
    f = f0 * (1 + 3.0 * t / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(0.003, dur, 0.03) * gain


def plink(f0):
    """A single drop landing in water."""
    dur = 0.25
    t = t_axis(dur)
    f = f0 * (1 + 1.5 * np.exp(-t / 0.02))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(0.002, dur, 0.06) * 0.35


def fill(start, length, f_from, f_to):
    """Bubbles that get denser and higher while a glass fills."""
    t_bed = t_axis(length)
    bed = lowpass(lowpass(rng.standard_normal(len(t_bed)), 600), 600)
    bed *= np.sin(np.pi * t_bed / length) ** 0.5 * 0.12
    place(bed, start)
    at = start
    while at < start + length - 0.05:
        k = (at - start) / length
        place(bubble(f_from + (f_to - f_from) * k + rng.uniform(-50, 50)), at, 0.7 + 0.4 * k)
        at += rng.uniform(0.04, 0.09) * (1.2 - 0.5 * k)


def pad(freqs, start, length, gain):
    t = t_axis(length)
    sig = sum(np.sin(2 * np.pi * f * t + rng.random() * 6) for f in freqs)
    shape = np.minimum(1, t / 1.5) * np.minimum(1, (length - t) / 1.5)
    place(sig * shape * gain, start)


def whoosh(at, dur=0.4, gain=0.12):
    t = t_axis(dur)
    shape = np.sin(np.pi * t / dur) ** 2
    place(lowpass(rng.standard_normal(len(t)), 300 + 2500 * shape) * shape * gain * 3, at)


# warm, quiet bed: A minor feel in the story, C major at the end
pad((110.0, 164.81, 220.0), 0.0, 9.4, 0.035)
pad((130.81, 196.0, 261.63), 8.9, 3.1, 0.04)

fill(0.3, 2.3, 380, 900)
place(bell(440.0, 1.6, 0.6), 3.4, 0.10)
place(bell(523.25, 1.6, 0.6), 3.55, 0.07)
for at, f in ((7.0, 1300), (7.45, 1200), (7.9, 1100)):
    place(plink(f), at)
fill(7.0, 1.8, 420, 1000)
for i, f in enumerate((2093.0, 2637.0, 3136.0)):
    place(bell(f, 0.6, 0.15), 8.7 + 0.07 * i, 0.07)
whoosh(9.05, 0.4, 0.05)
for i, f in enumerate((523.25, 659.25, 783.99, 1046.5)):  # C major, gently arpeggiated
    place(bell(f, 2.4, 0.9), 9.2 + 0.09 * i, 0.12)

fade = int(0.6 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)
mix = np.tanh(mix * 1.2) / np.tanh(1.2)
mix *= 0.8 / np.max(np.abs(mix))
pcm = (mix * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(np.repeat(pcm[:, None], 2, axis=1).tobytes())
print('wrote', sys.argv[1])
