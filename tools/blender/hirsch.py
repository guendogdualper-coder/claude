# Hirsch und Steinbock (deer3, js/drei-tiere.js): Rumpf, Hals, Kopf und Läufe als EIN glattes Stück (seit 16.20).
# Zwei Fassungen wie im alten Modell: Hirsch (lange Läufe) und Steinbock (Donnerbock: kürzer, 12 % breiter).
# Geweih, Hörner, Ohren, Augen, Mähne, Bart, Hufe und Schwanz bleiben alte Teile; der weiße Spiegel am Hinterteil
# ist jetzt eine Farbmaske („hell“) statt einer aufgesetzten Kugel.
# Aufruf: python tools/blender/hirsch.py  (Python mit bpy), danach python3 tools/blender/nach-js.py
import math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import Formen, ao, sstep, gewichte, speichern  # lädt bpy (erst danach gibt es mathutils)


def bau(name, ibex):
    F = Formen(name, res=0.005)
    E = F.E
    legLen = 0.4 if ibex else 0.5
    B = legLen + 0.2           # bodyY
    bw = 1.12 if ibex else 1.0
    yk = legLen * 0.48         # Knie / Sprunggelenk
    xl = 0.11 * bw
    # Rumpf: tiefe Brust, schlanke Flanke mit hochgezogenem Bauch, runde Keule
    E((0, B + 0.04, -0.3), (0.15 * bw, 0.19, 0.16), 3)        # Hinterhand
    E((0, B + 0.02, -0.06), (0.14 * bw, 0.16, 0.2), 3)        # Flanke
    E((0, B + 0.02, 0.19), (0.165 * bw, 0.2, 0.15), 3)        # Brust
    E((0, B + 0.14, 0.17), (0.1 * bw, 0.1, 0.14), 3)          # Widerrist
    E((0, B + 0.12, -0.12), (0.1 * bw, 0.08, 0.2), 3)         # Rücken
    E((0, B - 0.02, 0.3), (0.1 * bw, 0.13, 0.08), 4)          # Brustbein, Übergang zum Hals
    for sx in (-1, 1):
        E((sx * 0.09 * bw, B + 0.02, 0.2), (0.075, 0.15, 0.09), 4)    # Schulter
        E((sx * 0.085 * bw, B, -0.3), (0.08, 0.17, 0.12), 4)          # Keule
    # Hals schräg nach oben (seitlich etwas schmaler als tief)
    F.glied((0, B + 0.06, 0.27), (0, B + 0.41, 0.45), 0.1, 0.07, s=4, n=5, flach=1.15)
    # Kopf: Schädel und lange Schnauze schräg nach unten (Achse wie die alte Schnauze)
    hc = (0, B + 0.46, 0.5)
    E(hc, (0.09, 0.095, 0.11), 3)
    d = (0, -math.sin(0.55), math.cos(0.55))
    a = (0, B + 0.45, 0.55)
    F.glied(a, (0, a[1] + d[1] * 0.19, 0.54 + d[2] * 0.19), 0.068, 0.045, s=5, n=4, flach=0.85)
    for sx in (-1, 1):
        E((sx * 0.05, B + 0.41, 0.55), (0.05, 0.06, 0.08), 4)        # Backen
    # Läufe: oben kräftig, unten dünn bis zur Fessel über dem Huf
    for sx in (-1, 1):
        x = sx * xl
        # vorn
        F.glied((x, B - 0.02, 0.215), (x, yk + 0.04, 0.235), 0.06, 0.036, s=5, n=4)
        F.glied((x, yk + 0.02, 0.24), (x, 0.075, 0.22), 0.03, 0.026, s=8, n=5)
        # hinten mit Sprunggelenk
        F.glied((x, B - 0.02, -0.27), (x, yk + 0.05, -0.345), 0.085, 0.04, s=5, n=4)
        E((x, yk, -0.37), (0.03, 0.035, 0.035), 6)
        F.glied((x, yk + 0.02, -0.355), (x, 0.075, -0.30), 0.03, 0.026, s=8, n=5)
    P, T, N = F.netz(2600)
    A = ao(P, T, N)
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    # Knochen wie rigOf in deer3: Rumpf 1, Kopf 2, Läufe 3–6, Hals 10
    W = {}
    legsum = np.zeros(len(P), np.float32)
    for nm, lx, zs in (('legFL', xl, (0.22, 0.24, 0.22)), ('legFR', -xl, (0.22, 0.24, 0.22)),
                       ('legBL', xl, (-0.28, -0.36, -0.30)), ('legBR', -xl, (-0.28, -0.36, -0.30))):
        za = np.interp(y, [0.07, yk, B - 0.05], [zs[2], zs[1], zs[0]])
        dh = np.sqrt((x - lx) ** 2 + (z - za) ** 2)
        w = sstep(B + 0.0, B - 0.12, y) * sstep(0.15, 0.09, dh) * (np.sign(x) == np.sign(lx))
        W[nm] = w.astype(np.float32)
        legsum += w
    rest = np.clip(1 - legsum, 0, 1)
    n0 = np.array([0, B + 0.06, 0.27])
    n1 = np.array([0, B + 0.41, 0.45])
    ax = n1 - n0
    t = ((P - n0) @ ax) / (ax @ ax)
    wh = sstep(0.86, 1.0, t) * (z > 0.3)
    wn = sstep(-0.02, 0.3, t) * (1 - wh) * (z > 0.15)
    W['head'] = (rest * wh).astype(np.float32)
    W['neck'] = (rest * wn).astype(np.float32)
    W['body'] = np.clip(rest - W['head'] - W['neck'], 0, 1).astype(np.float32)
    bi, bw8 = gewichte(W, {'body': 1, 'head': 2, 'legFL': 3, 'legFR': 4, 'legBL': 5, 'legBR': 6, 'neck': 10})
    # Farbmasken: helle Unterseite, dunkle Hinterläufe unten (wie bisher), heller Spiegel, AO
    bauch = np.clip((-N[:, 1] - 0.1) / 0.55, 0, 1) * (1 - np.clip(legsum * 1.5, 0, 1)) * (y > B - 0.25)
    dunkel = sstep(yk + 0.08, yk - 0.02, y) * (z < -0.1)
    dsp = np.sqrt((x / 0.11) ** 2 + ((y - (B + 0.04)) / 0.13) ** 2 + ((z + 0.44) / 0.12) ** 2)
    hell = sstep(1.0, 0.7, dsp) * sstep(0.1, 0.5, -N[:, 2])
    speichern(name, P, T, bi, bw8, {'bauch': bauch, 'dunkel': dunkel, 'hell': hell, 'ao': A})


bau('hirsch', False)
bau('steinbock', True)
