# Seit 17.06: Windstoß ohne Pfeifton (Windfessel), selbst erzeugt. Die frühere Aufnahme war fast ein reiner Ton um
# 1,2 kHz und klang wie Pfeifen. Hier ist der Wind nur Rauschen: ein breites Band (gut zwei Oktaven), dessen Mitte erst
# steigt und dann fällt, dazu ein tiefer Körper und etwas Luft oben. Die Stärke schwankt langsam wie bei einer Böe.
# Einbauen: python3 tools/klang-synth/wind.py (schreibt snd/sfx/wind.mp3 und gibt die Clips für js/daten/klang-dateien.js aus).
# klang-erzeugen.py würde beim Neubau die alte Aufnahme zurückholen – danach dieses Skript erneut laufen lassen.
import importlib.util, json, os, sys
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
SR = 44100


def verlauf(t, punkte):
    """weicher Verlauf durch (Zeit, Wert)-Punkte"""
    x = np.array([p[0] for p in punkte], float)
    y = np.array([p[1] for p in punkte], float)
    i = np.clip(np.searchsorted(x, t, 'right') - 1, 0, len(x) - 2)
    u = np.clip((t - x[i]) / (x[i + 1] - x[i]), 0, 1)
    return y[i] + (y[i + 1] - y[i]) * (u * u * (3 - 2 * u))


def boe(saat=1, dauer=1.5, gipfel=0.28, hoch=1.0):
    """eine Böe: Rauschen, dessen Klangfarbe je Zeitfenster geformt wird (kein Filter mit Resonanz, also kein Ton)"""
    g = np.random.default_rng(saat)
    n = int(dauer * SR)
    N, H = 2048, 512
    w = np.sqrt(np.hanning(N + 1)[:-1])
    x = g.standard_normal(n + 2 * N)
    out = np.zeros(n + 2 * N)
    fr = np.maximum(np.fft.rfftfreq(N, 1 / SR), 20.0)
    okt = np.log2(fr)
    for i in range(0, len(x) - N, H):
        t = np.clip((i + N / 2 - N) / SR, 0, dauer)
        m = verlauf(t, [(0, 330 * hoch), (gipfel, 850 * hoch), (dauer * 0.62, 520 * hoch), (dauer, 300 * hoch)])
        band = np.exp(-0.5 * ((okt - np.log2(m)) / 1.05) ** 2)
        tief = 0.75 * np.exp(-0.5 * ((okt - np.log2(170)) / 0.8) ** 2)
        luft = 0.10 * np.exp(-0.5 * ((okt - np.log2(3400)) / 0.9) ** 2)
        out[i:i + N] += np.fft.irfft(np.fft.rfft(x[i:i + N] * w) * (band + tief + luft) / np.sqrt(fr / 500), N) * w
    a = out[N:N + n]
    t = np.arange(n) / SR
    # Stärke: weich an, langsam aus, dazu unregelmäßiges Schwanken (4–9 Hz)
    e = verlauf(t, [(0, 0), (gipfel, 1), (dauer * 0.5, 0.62), (dauer, 0)]) ** 1.3
    s = np.zeros(n)
    for _ in range(5):
        s += np.sin(2 * np.pi * g.uniform(4, 9) * t + g.uniform(0, 6.28)) * g.uniform(0.5, 1)
    a = a * e * (1 + 0.075 * s)
    return a / (np.abs(a).max() + 1e-9) * 0.8


if __name__ == '__main__':
    spec = importlib.util.spec_from_file_location('ke', os.path.join(HIER, '..', 'klang-erzeugen.py'))
    ke = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ke)
    ziel = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HIER, '..', '..', 'snd', 'sfx', 'wind.mp3')
    luecke = np.zeros(int(0.12 * SR), np.float32)
    alles, clips = [luecke[:int(0.02 * SR)]], []
    pos = len(alles[0])
    for v in (dict(saat=11, dauer=1.55, gipfel=0.28),):
        s = boe(**v)
        s = ke.begrenzer(s * 10 ** ((-15.5 - ke.kurz_max(s)) / 20), 0.84).astype(np.float32)
        db, h = ke.huelle(s)
        clips.append([round(pos / SR, 3), round(len(s) / SR, 3), round(int(np.argmax(np.convolve(db, np.ones(12) / 12, 'same'))) * h / SR, 3)])
        alles += [s, luecke]
        pos += len(s) + len(luecke)
    ke.schreibe(ziel, np.concatenate(alles), 64)
    print(json.dumps(clips))
