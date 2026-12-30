"""Sound for gedanke.html (16 s, no voice, everything synthesized – but modelled
on real sounds so it doesn't sound like a synthesizer):

  - music: a soft felt piano (inharmonic partials, two slightly detuned strings,
    hammer noise, played by "hand" with small timing and velocity changes)
  - foley: a water drop (rising bubble resonance), water lapping, a pour into a
    glass (resonance rising as it fills, plus bubbles), a phone shutter, taps
  - everything goes through a small stereo room reverb

Cues match the picture:
  1.20  drop falls into water        4.15  reminder: phone vibrates, chime (twice)
  5.60  tap on the notification      8.90  tap "Continue"
  10.0  tap +250 ml, 10.15–11.0 pour 12.25 camera shutter
  12.6–13.2 marks set                14.35 logo

Usage: python3 gedanke_sounds.py out.wav     (needs numpy and scipy)
"""

import sys
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48_000
DUR = 14.6
HOLD = 1.8      # the opening text stays this much longer; later cues move with it
N = int(SR * DUR)
rng = np.random.default_rng(23)
dry = np.zeros((2, N))   # direct sound
send = np.zeros((2, N))  # goes to the reverb


def t_axis(dur):
    return np.arange(int(SR * dur)) / SR


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, 'lowpass', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'highpass', fs=SR, output='sos'), x)


def place(sig, at, gain=1.0, pan=0.0, wet=0.25, shift=True):
    """Mono signal at time `at`, pan -1 (left) … 1 (right), `wet` = reverb share."""
    if shift:
        if 6.0 <= at < 9.2:            # the thought-of-the-day part is cut from the video
            return
        if at >= 9.2:
            at -= 3.2
        if at >= 2.95:
            at += HOLD
    sig = np.asarray(sig, float) * gain
    fade = min(len(sig) // 4, int(0.004 * SR))
    if fade:
        sig[:fade] *= np.linspace(0, 1, fade)
        sig[-fade:] *= np.linspace(1, 0, fade)
    i = int(at * SR)
    end = min(N, i + len(sig))
    if end <= i:
        return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    part = sig[: end - i]
    dry[0, i:end] += part * l * (1 - wet * 0.5)
    dry[1, i:end] += part * r * (1 - wet * 0.5)
    send[0, i:end] += part * l * wet
    send[1, i:end] += part * r * wet


# --- instruments -----------------------------------------------------------------

def piano(freq, vel=0.6, dur=4.0):
    """Felt piano: inharmonic partials, two detuned strings, soft hammer."""
    t = t_axis(dur)
    B = 0.00035                       # string stiffness → slightly sharp overtones
    out = np.zeros_like(t)
    bright = 0.35 + 0.5 * vel         # harder touch → more overtones
    for n in range(1, 11):
        fn = n * freq * np.sqrt(1 + B * n * n)
        if fn > 9000:
            break
        amp = (1 / n ** 1.6) * (bright ** (n - 1))
        decay = 2.8 / (1 + 0.35 * (n - 1)) * (440 / max(freq, 110)) ** 0.35
        for cents in (-0.9, 0.9):     # two strings, slight beating
            f = fn * 2 ** (cents / 1200)
            out += amp * 0.5 * np.sin(2 * np.pi * f * t + rng.random() * 6.28) * np.exp(-t / decay)
    # two-stage decay like a real piano (fast drop, then long sustain)
    out *= 0.55 + 0.45 * np.exp(-t / 0.25)
    attack = np.minimum(1, t / 0.006)
    hammer = lp(rng.standard_normal(len(t)), 1800) * np.exp(-t / 0.012) * 0.25
    return (out * attack + hammer) * vel * 0.32


def note(name):
    names = {'C': -9, 'D': -7, 'E': -5, 'F': -4, 'G': -2, 'A': 0, 'B': 2}
    return 440 * 2 ** ((names[name[0]] + 12 * (int(name[1:]) - 4)) / 12)


def play(name, at, vel=0.5, pan=None, dur=4.0, shift=True):
    f = note(name)
    if pan is None:                    # low notes left, high notes right, like at the keyboard
        pan = float(np.clip((np.log2(f / 260)) * 0.35, -0.6, 0.6))
    at += rng.normal(0, 0.012)         # human timing
    vel *= rng.uniform(0.9, 1.08)
    place(piano(f, vel, dur), max(at, 0), 1.0, pan, wet=0.38, shift=shift)


def mallet(freq, dur=1.4, gain=0.3):
    """Struck glass/bar (a gentle notification sound): inharmonic modes."""
    t = t_axis(dur)
    sig = sum(a * np.sin(2 * np.pi * freq * r * t) * np.exp(-t / d)
              for r, a, d in ((1, 1.0, 0.55), (2.76, 0.25, 0.18), (5.40, 0.08, 0.07)))
    click = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.002) * 0.08
    return (sig * np.minimum(1, t / 0.002) + click) * gain


# --- foley -------------------------------------------------------------------------

def bubble(f0, gain=1.0):
    """One air bubble in water (Minnaert resonance, pitch rises as it surfaces)."""
    dur = 0.12
    t = t_axis(dur)
    tau = 0.9 / (0.043 * f0 + 0.0014 * f0 ** 1.5)
    f = f0 * (1 + 0.1 * f0 / 1000 * t / tau * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau) * gain


def drop(size=1.0):
    """A drop falling into still water: small impact + one bigger bubble."""
    t = t_axis(0.5)
    impact = hp(rng.standard_normal(len(t)), 1500) * np.exp(-t / 0.004) * 0.35
    sig = impact
    b = bubble(900 / size, 1.0)
    sig[int(0.004 * SR): int(0.004 * SR) + len(b)] += b
    return sig * 0.6


def lapping(dur):
    """Water gently moving: filtered noise in slow, irregular swells."""
    t = t_axis(dur)
    noise = bp(rng.standard_normal(len(t)), 140, 800, order=4)
    swell = np.zeros_like(t)
    at = 0.0
    while at < dur:
        length = rng.uniform(1.2, 2.2)
        k = (t - at) / length
        swell += np.where((k > 0) & (k < 1), np.sin(np.pi * np.clip(k, 0, 1)) ** 2, 0) * rng.uniform(0.5, 1.0)
        at += length * rng.uniform(0.5, 0.8)
    out = noise * (0.2 + swell) * 0.03
    at = 0.1
    while at < dur - 0.2:              # small gurgles where the water moves
        i = int(at * SR)
        b = bubble(rng.uniform(350, 1100), rng.uniform(0.004, 0.012) * (0.3 + swell[i]))
        out[i:i + len(b)] += b[: len(out) - i]
        at += rng.uniform(0.05, 0.25)
    return out


def pour(dur=0.9):
    """Water poured into a glass: resonance rises as the air column gets shorter."""
    t = t_axis(dur)
    noise = rng.standard_normal(len(t))
    centre = 520 + 1500 * (t / dur) ** 1.2          # time-varying resonator
    r = np.exp(-np.pi * 260 / SR)
    a1 = 2 * r * np.cos(2 * np.pi * centre / SR)
    out = np.zeros_like(t)
    y1 = y2 = 0.0
    for i in range(len(t)):
        y = a1[i] * y1 - r * r * y2 + noise[i]
        out[i] = y
        y2, y1 = y1, y
    out *= (1 - r) * 0.6
    out += bp(noise, 2500, 6000, order=4) * 0.08
    env = np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.12)
    out *= env * 0.18
    at = 0.03
    while at < dur - 0.08:              # bubbles, smaller (higher) as it fills
        k = at / dur
        b = bubble(rng.uniform(700, 1300) + 1400 * k, rng.uniform(0.04, 0.1))
        i = int(at * SR)
        out[i:i + len(b)] += b[: len(out) - i]
        at += rng.uniform(0.015, 0.045)
    return out


def vibrate(dur=0.3):
    """Phone vibrating on a table: a low motor hum that rattles."""
    t = t_axis(dur)
    hum = np.sin(2 * np.pi * 165 * t) + 0.5 * np.sin(2 * np.pi * 330 * t + 1)
    rattle = bp(rng.standard_normal(len(t)), 120, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * t))
    env = np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.03)
    return (hum * 0.5 + rattle * 0.35) * env * 0.35


def tick(gain=1.0):
    """Finger on glass: a tiny, soft click."""
    t = t_axis(0.03)
    return bp(rng.standard_normal(len(t)), 1800, 5000) * np.exp(-t / 0.0025) * 0.22 * gain


def shutter():
    """Phone camera shutter: two short mechanical clicks."""
    t = t_axis(0.16)
    out = np.zeros_like(t)
    for at, g in ((0.0, 1.0), (0.065, 0.75)):
        i = int(at * SR)
        n = len(t) - i
        tt = t[:n]
        click = bp(rng.standard_normal(n), 2500, 9000) * np.exp(-tt / 0.006)
        body = np.sin(2 * np.pi * 380 * tt) * np.exp(-tt / 0.012) * 0.5
        out[i:] += (click + body) * g
    return out * 0.35


def air(dur, gain=0.05):
    """A soft breath of air for scene changes (not a synth whoosh)."""
    t = t_axis(dur)
    shape = np.sin(np.pi * t / dur) ** 3
    return lp(rng.standard_normal(len(t)), 1800) * shape * gain


# --- music: Fmaj7 · Am7 · Fmaj7 · G6 · Cmaj9, played softly by hand ------------------
bars = [
    (0.15, ['F2', 'C3'], ['A3', 'E4', 'C4', 'G4']),
    (4.05, ['A2', 'E3'], ['C4', 'G4', 'E4', 'B4']),
    (8.05, ['F2', 'C3'], ['A3', 'E4', 'C4', 'A4']),
    (12.05, ['G2', 'D3'], ['B3', 'E4', 'D4', 'G4']),
]
for at, bass, upper in bars:
    play(bass[0], at, 0.42, dur=5.0)
    play(bass[1], at + 0.32, 0.28, dur=4.5)
    for i, n in enumerate(upper):
        play(n, at + 0.75 + i * 0.62, 0.32 + 0.06 * (i % 2), dur=4.0)
# a few melody notes over the text and the thought
for n, at, v in (('E5', 1.65, 0.38), ('C5', 2.4, 0.34), ('A4', 6.6, 0.32), ('C5', 7.25, 0.34),
                 ('E5', 7.9, 0.36), ('D5', 11.15, 0.34), ('G5', 13.5, 0.3)):
    play(n, at, v)
# while the opening text is held: the first chord once more, softly
for i, n in enumerate(['C4', 'A3', 'E4', 'G4']):
    play(n, 3.2 + i * 0.6, 0.27, dur=4.0, shift=False)
# end: rolled Cmaj9 and a low C
play('C2', 14.3, 0.6, dur=5.0)
for i, n in enumerate(['G3', 'E4', 'B4', 'D5', 'G5']):
    play(n, 14.35 + i * 0.07, 0.4, dur=4.0)

# --- foley -----------------------------------------------------------------------------
place(lapping(4.2 + HOLD), 0.0, 1.0, 0.0, wet=0.2)               # water in the opening
place(drop(1.0), 1.2, 0.9, 0.0, wet=0.35)                  # the drop
for at, s, pan in ((1.52, 0.45, -0.3), (1.61, 0.4, 0.35), (1.74, 0.5, 0.1), (1.83, 0.42, -0.15)):
    place(drop(s), at, 0.22, pan, wet=0.35)                # little splash drops falling back
place(air(0.8, 0.035), 3.0, 1.0, 0.0, wet=0.2)             # into the phone
# reminder: the phone vibrates twice and a clear three-note chime rings twice
for at in (4.15, 4.7):
    place(vibrate(0.3), at, 1.0, 0.0, wet=0.12)
for rep, at0 in enumerate((4.2, 4.75)):
    for i, f in enumerate((1046.5, 1318.5, 1568.0)):
        place(mallet(f, 1.4, 0.24 - 0.04 * rep), at0 + i * 0.11, 1.0, 0.1, wet=0.3)
place(tick(), 5.6, 1.0, 0.0, wet=0.1)
place(air(0.5, 0.025), 5.75, 1.0, 0.0)
place(tick(), 8.9, 1.0, 0.0, wet=0.1)
place(tick(), 10.0, 1.0, 0.0, wet=0.1)
place(pour(0.9), 10.12, 1.0, 0.0, wet=0.22)
place(shutter(), 12.25, 1.0, 0.0, wet=0.15)
for at in (12.6, 12.7, 12.95, 13.0, 13.1, 13.15):
    place(tick(0.6), at, 1.0, rng.uniform(-0.3, 0.3), wet=0.1)
place(air(0.5, 0.03), 14.0, 1.0, 0.0)

# quiet room so it never sounds like digital silence
room = lp(rng.standard_normal((2, N)), 500) * 0.004
dry += room

# --- room reverb (stereo, ~1.6 s, darker as it decays) -------------------------------
ir_t = t_axis(1.8)
ir = np.zeros((2, len(ir_t)))
for ch in range(2):
    tail = rng.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.38)
    dark = lp(rng.standard_normal(len(ir_t)), 1500) * np.exp(-ir_t / 0.6) * 0.6
    ir[ch] = lp(tail, 5500) + dark
    for d, g in ((0.011, 0.5), (0.019, 0.35), (0.027, 0.3), (0.041, 0.22)):   # early reflections
        ir[ch, int((d + 0.003 * ch) * SR)] += g * (1 if rng.random() > 0.5 else -1)
    ir[ch, : int(0.008 * SR)] = 0                                                 # pre-delay
ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
wet = np.stack([fftconvolve(send[ch], ir[ch])[:N] for ch in range(2)]) * 0.9
mix = dry + wet

# --- master: gentle low cut, soft limiting, fade out -------------------------------------
mix = np.stack([hp(mix[ch], 35) for ch in range(2)])
fade = int(1.2 * SR)
mix[:, -fade:] *= np.linspace(1, 0, fade) ** 1.5
mix[:, : int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))
mix /= np.max(np.abs(mix)) / 0.95
mix = np.tanh(mix * 1.15) / np.tanh(1.15)
mix *= 0.89 / np.max(np.abs(mix))          # about -1 dBFS peak
pcm = (mix.T * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print('wrote', sys.argv[1])
