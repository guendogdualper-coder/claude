# Mammut (mammoth3, js/drei-tiere.js): Rumpf mit Buckel, Nacken, Kopf mit Stirnkuppel, Rüssel und Säulenbeine als EIN
# glattes Stück (seit 16.21), dazu der Zottelrock um den Unterleib und die Fellbüschel an den Beinen als weich
# verschmolzene Strähnen (vorher 34 einzelne Kegel). Stoßzähne, Ohren, Augen, Rüsselspitze, Fußsohlen, Zehennägel und
# Schwanz bleiben alte Teile. Buckel, Stirnkuppel, Rock und Unterbeine bekommen die Zottelfarbe über eine Maske („zottel“).
# Der Rüssel hängt wie bisher am Kiefer-Glied, geht aber weich in den Kopf über.
# Aufruf: python tools/blender/mammut.py  (Python mit bpy), danach python3 tools/blender/nach-js.py
import math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import Formen, ao, sstep, gewichte, speichern  # lädt bpy (erst danach gibt es mathutils)
from mathutils import Vector

F = Formen('mammut', res=0.006)
E = F.E
legLen = 0.4
B = legLen + 0.28          # bodyY
# Rumpf: hohe Schulter, abfallender Rücken, runde Hinterhand (Lage wie die zwei alten Kugeln)
E((0, B + 0.1, 0.12), (0.3, 0.34, 0.3), 3)               # Vorderleib
E((0, B, -0.18), (0.28, 0.28, 0.3), 3)                   # Hinterleib
E((0, B + 0.34, 0.1), (0.16, 0.13, 0.19), 3)             # Buckel
for sx in (-1, 1):
    E((sx * 0.17, B - 0.12, 0.22), (0.11, 0.2, 0.13), 4)  # Schulter über dem Vorderbein
    E((sx * 0.16, B - 0.12, -0.26), (0.11, 0.2, 0.14), 4)  # Keule
# Nacken kurz und dick, Kopf mit hoher Stirnkuppel
E((0, B + 0.18, 0.38), (0.19, 0.21, 0.13), 3)
hc = (0, B + 0.24, 0.54)
E(hc, (0.19, 0.25, 0.19), 3)
E((0, hc[1] + 0.21, hc[2] - 0.03), (0.14, 0.13, 0.14), 3)
for sx in (-1, 1):
    E((sx * 0.1, hc[1] - 0.12, hc[2] + 0.1), (0.06, 0.07, 0.07), 4)            # Ansatz der Stoßzähne
    E((sx * 0.134, hc[1] + 0.05, hc[2] + 0.175), (0.04, 0.034, 0.03), 4, neg=True)  # Augenhöhle
# Rüssel: eine glatte Röhre, unten leicht nach vorn eingerollt (Punkte wie der alte Schlauch)
tr = [(0, hc[1] - 0.02, hc[2] + 0.13), (0, hc[1] - 0.16, hc[2] + 0.22), (0, hc[1] - 0.32, hc[2] + 0.26),
      (0, hc[1] - 0.46, hc[2] + 0.24), (0, hc[1] - 0.55, hc[2] + 0.28), (0, hc[1] - 0.56, hc[2] + 0.35)]
F.kette(tr, (0.085, 0.032), s=6)
# Säulenbeine bis auf die Fußsohle (die alte Sohle mit den Zehennägeln bleibt)
LEG = (('legFL', 0.17, 0.22), ('legFR', -0.17, 0.22), ('legBL', 0.17, -0.26), ('legBR', -0.17, -0.26))
for _, x, z0 in LEG:
    F.glied((x, B - 0.12, z0), (x, 0.08, z0), 0.112, 0.1, s=5)
    # Fellbüschel über dem Fuß (vorher vier Kegel je Bein)
    for k in range(5):
        a = k * 2 * math.pi / 5 + 0.3
        E((x + math.cos(a) * 0.085, 0.2, z0 + math.sin(a) * 0.085), (0.04, 0.075, 0.04), 4)
# Zottelrock: 24 spitz zulaufende Strähnen rund um den Unterleib, abwechselnd lang und kurz, leicht nach außen
ROCK = []
for k in range(24):
    a = k / 24 * 2 * math.pi
    base = Vector((math.cos(a) * 0.26, B - 0.04, -0.04 + math.sin(a) * 0.33))
    d = (Vector((0, -1, 0)) + Vector((math.cos(a), 0, math.sin(a))) * 0.22).normalized()
    ln = 0.3 if k % 2 else 0.24
    F.glied(tuple(base), tuple(base + d * ln), 0.06, 0.018, s=5)
    ROCK.append((np.array(base), np.array(base + d * ln), k % 2))
P, T, N = F.netz(3000)
A = ao(P, T, N)
x, y, z = P[:, 0], P[:, 1], P[:, 2]
# Knochen wie rigOf in mammoth3: Rumpf 1, Kopf 2, Läufe 3–6, Kiefer 11 (Rüssel)
W = {}
legsum = np.zeros(len(P), np.float32)
for nm, lx, lz in LEG:
    dh = np.sqrt((x - lx) ** 2 + (z - lz) ** 2)
    w = sstep(B - 0.08, B - 0.24, y) * sstep(0.2, 0.13, dh) * (np.sign(x) == np.sign(lx))
    W[nm] = w.astype(np.float32)
    legsum += w
rest = np.clip(1 - legsum, 0, 1)
# Kopf: entlang der Achse von der Brust zum Kopf; Rüssel unterhalb des Kopfes am Kiefer
a0, ax = np.array([0, 0.85, 0.2]), np.array([0, 0.07, 0.34])
t = ((P - a0) @ ax) / (ax @ ax)
wh = sstep(0.55, 0.85, t)
TR = np.array(tr)
dtr = np.full(len(P), 9.0)
rtr = np.zeros(len(P))
for i in range(len(TR) - 1):
    p0, d = TR[i], TR[i + 1] - TR[i]
    u = np.clip(((P - p0) @ d) / (d @ d), 0, 1)
    dd = np.linalg.norm(P - (p0 + u[:, None] * d), axis=1)
    better = dd < dtr
    dtr[better] = dd[better]
    rtr[better] = 0.085 + (0.032 - 0.085) * ((i + u[better]) / (len(TR) - 1))
wj = sstep(hc[1] - 0.04, hc[1] - 0.16, y) * sstep(rtr + 0.06, rtr + 0.02, dtr)
W['jaw'] = (rest * wh * wj).astype(np.float32)
W['head'] = (rest * wh * (1 - wj)).astype(np.float32)
W['body'] = np.clip(rest - W['head'] - W['jaw'], 0, 1).astype(np.float32)
bi, bw8 = gewichte(W, {'body': 1, 'head': 2, 'legFL': 3, 'legFR': 4, 'legBL': 5, 'legBR': 6, 'jaw': 11})
# Zottelfarbe: Buckel, Stirnkuppel, Rock (Strähnen abwechselnd dunkel und halb) und Unterbeine
dbu = np.sqrt((x / 0.22) ** 2 + ((y - (B + 0.34)) / 0.18) ** 2 + ((z - 0.1) / 0.26) ** 2)
dku = np.sqrt((x / 0.18) ** 2 + ((y - (hc[1] + 0.21)) / 0.17) ** 2 + ((z - (hc[2] - 0.03)) / 0.18) ** 2)
rock = np.zeros(len(P))
for p0, p1, lang in ROCK:
    d = p1 - p0
    u = np.clip(((P - p0) @ d) / (d @ d), 0, 1)
    dd = np.linalg.norm(P - (p0 + u[:, None] * d), axis=1)
    rock = np.maximum(rock, sstep(0.1, 0.06, dd) * sstep(B - 0.02, B - 0.12, y) * (1.0 if lang else 0.55))
zottel = np.maximum.reduce([sstep(1.1, 0.75, dbu), sstep(1.1, 0.75, dku), rock, sstep(0.3, 0.22, y) * np.clip(legsum, 0, 1)])
speichern('mammut', P, T, bi, bw8, {'zottel': zottel, 'ao': A})
