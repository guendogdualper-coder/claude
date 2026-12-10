# Vierbeiner (beast3, js/drei-figuren.js): Rumpf, Hals, Kopf, Backen und Läufe als EIN glattes Stück (seit 16.22).
# Vier Körper decken alle Vierbeiner ab, die beast3 baut:
#   katze     schlank (cat): Katzen, Luchse, Panther, Sturmgreif (bis 16.22 hieß er wolf und galt auch für die
#             Hundeartigen; die haben seit 16.23 einen eigenen Körper aus tools/blender/wolf.py)
#   drache    normal: Drachen, Wyrme, Raidkristall
#   baer      wuchtig, Leib 0,5 lang: Eisbär, Nachtbär, Frostbär
#   braunbaer wuchtig, Leib 0,44 lang, mit Schulterbuckel: Braunbär, Kohlenbär
# Maße wie im alten Modell (Rumpf-Stationen von loft3, Läufe von tubeProfile3, Hals, Kopfkugel, Backen), damit alle
# alten Teile weiter passen: Schnauze, Kiefer, Ohren, Augen, Pfoten mit Krallen, Mähnen, Schwänze, Flügel, Schmuck.
# Neu sind die weichen Übergänge (Schulter, Keule, Hals, Kopf) und die Umgebungsverdeckung in den Falten.
# Aufruf: python tools/blender/vierbeiner.py  (Python mit bpy), danach python3 tools/blender/nach-js.py
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import Formen, ao, sstep, gewichte, speichern, catmull_rom  # lädt bpy

# Beinlänge, Breite, Taille, Dicke der Läufe wie in beast3
ARTEN = {
    'lean': dict(legLen=0.42, bw=0.84, tuck=0.62, thick=0.84),
    'normal': dict(legLen=0.36, bw=1.0, tuck=0.82, thick=1.0),
    'bulky': dict(legLen=0.3, bw=1.3, tuck=0.95, thick=1.35 * 1.3),
}
LEGS = (('legFL', 1, 1), ('legFR', -1, 1), ('legBL', 1, -1), ('legBR', -1, -1))


def bau(name, art, L, buckel=False, ziel=2400):
    a = ARTEN[art]
    legLen, bw, tuck, thick = a['legLen'], a['bw'], a['tuck'], a['thick']
    B = legLen + 0.2           # bodyY
    hp = (0, B + 0.2, L + 0.2)  # Kopfmitte
    F = Formen(name, res=0.005)
    torso = [
        [-L * 0.98, B + 0.04, 0.05 * bw, 0.05 * bw, 0.05 * bw],
        [-L * 0.86, B + 0.05, 0.16 * bw, 0.17 * bw, 0.16 * bw],
        [-L * 0.58, B + 0.05, 0.21 * bw, 0.21 * bw, 0.2 * bw],
        [-L * 0.18, B + 0.04, 0.19 * bw, 0.2 * bw, 0.2 * bw * tuck],
        [L * 0.22, B + 0.04, 0.22 * bw, 0.21 * bw, 0.25 * bw],
        [L * 0.55, B + 0.07, 0.21 * bw, 0.21 * bw, 0.25 * bw],
        [L * 0.8, B + 0.11, 0.14 * bw, 0.15 * bw, 0.16 * bw],
        [L * 0.9, B + 0.13, 0.05 * bw, 0.05 * bw, 0.05 * bw],
    ]
    # der helle Bauch ragte im alten Modell gut einen Zentimeter unter dem Rumpf hervor: hier gleich so tief
    F.rumpf([[z, y, rx, ru, rd + 0.012] for z, y, rx, ru, rd in torso])
    if buckel:
        F.E((0, B + 0.2 * bw, L * 0.36), (0.2 * bw, 0.14, 0.24), 3)
    # Läufe: oben Schulter bzw. Keule, schlanker Lauf, hinten mit Sprunggelenk; die Pfote bleibt ein eigenes Teil
    beine = {}
    for nm, sx, sz in LEGS:
        x = sx * 0.15 * bw
        z = sz * L * 0.62
        front = sz > 0
        top = (x, B - 0.05, z)
        mid = (x * 1.04, legLen * 0.3, z + 0.015) if front else (x * 1.04, legLen * 0.42, z - 0.085)
        paw = (x * 1.04, 0.035, z + (0.04 if front else 0.005))
        thigh = 0.075 if front else 0.095
        pts = [(x, top[1] + 0.06, z + (0.02 if front else -0.03)), top, mid, paw]
        rad = [thigh * thick, 0.065 * thick, 0.04 * thick, 0.031 * thick]
        F.roehre(pts, rad, s=5)
        beine[nm] = (pts, rad, mid)
    # Hals, Kopf und Backen
    n0, n1 = (0, B + 0.05, L * 0.55), (0, hp[1] - 0.04, hp[2] - 0.08)
    F.roehre([n0, n1], [0.15 * bw, 0.12 * bw], s=4)
    F.E(hp, (0.18 * bw, 0.17 * bw, 0.18), 3)
    backen = [(sx * 0.13 * bw, hp[1] - 0.045, hp[2] + 0.02) for sx in (-1, 1)]
    for c in backen:
        F.E(c, (0.07 * bw, 0.075, 0.09), 4)
    P, T, N = F.netz(ziel)
    A = ao(P, T, N)
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    # Knochen wie rigOf in beast3: Rumpf 1, Kopf 2, Läufe 3–6, Hals 10
    W = {}
    legsum = np.zeros(len(P), np.float32)
    dunkel = np.zeros(len(P), np.float32)
    xl = 0.15 * bw
    for nm, sx, sz in LEGS:
        pts, rad, mid = beine[nm]
        fein, bogen = catmull_rom(pts, 30)
        D = np.linalg.norm(P[:, None, :] - fein[None, :, :], axis=2)
        j = D.argmin(1)
        d = D[np.arange(len(P)), j]
        rr = np.interp(bogen[j] / bogen[-1], np.linspace(0, 1, len(rad)), rad)
        # die innere Hälfte zwischen den Läufen (Brust, Bauch) bleibt beim Rumpf
        w = sstep(B + 0.02, B - 0.12, y) * sstep(rr * 1.35 + 0.01, rr * 1.05, d) * sstep(0.25 * xl, 0.6 * xl, x * sx)
        W[nm] = w.astype(np.float32)
        legsum += w
        # Socken: der untere Lauf ab dem Gelenk in der Pfotenfarbe
        dunkel += w * sstep(mid[1] + 0.025, mid[1] - 0.005, y)
    rest = np.clip(1 - legsum, 0, 1)
    n0a, n1a = np.array(n0), np.array(n1)
    ax = n1a - n0a
    t = ((P - n0a) @ ax) / (ax @ ax)
    dk = np.sqrt((x / (0.18 * bw)) ** 2 + ((y - hp[1]) / (0.17 * bw)) ** 2 + ((z - hp[2]) / 0.18) ** 2)
    wh = np.maximum(sstep(1.3, 0.95, dk), sstep(0.85, 1.05, t)) * (z > L * 0.6)
    wn = sstep(0.05, 0.4, t) * (1 - wh) * (z > L * 0.45)
    W['head'] = (rest * wh).astype(np.float32)
    W['neck'] = (rest * wn).astype(np.float32)
    W['body'] = np.clip(rest - W['head'] - W['neck'], 0, 1).astype(np.float32)
    bi, bw8 = gewichte(W, {'body': 1, 'head': 2, 'legFL': 3, 'legFR': 4, 'legBL': 5, 'legBR': 6, 'neck': 10})
    # Farbmasken: heller Bauch (nur die Unterseite des Rumpfs), Socken, helle Backen, AO
    bauch = (sstep(0.62, 0.9, -N[:, 1]) * (1 - np.clip(legsum * 1.5, 0, 1)) * sstep(-L * 0.98, -L * 0.8, z)
             * sstep(L * 0.9, L * 0.72, z))
    hell = np.zeros(len(P), np.float32)
    for c in backen:
        dc = np.sqrt(((x - c[0]) / (0.07 * bw)) ** 2 + ((y - c[1]) / 0.075) ** 2 + ((z - c[2]) / 0.09) ** 2)
        hell = np.maximum(hell, sstep(1.25, 0.9, dc))
    speichern(name, P, T, bi, bw8, {'bauch': bauch, 'dunkel': np.clip(dunkel, 0, 1), 'hell': hell, 'ao': A})


bau('katze', 'lean', 0.44, ziel=2400)
bau('drache', 'normal', 0.44, ziel=2600)
bau('baer', 'bulky', 0.5, ziel=2600)
bau('braunbaer', 'bulky', 0.44, buckel=True, ziel=2600)
