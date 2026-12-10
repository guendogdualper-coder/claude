# Wolf (seit 16.23): eigener Körper für alle Hundeartigen aus beast3 (Wölfe, Warge, Hunde, Füchse, Schakale, Hyänen,
# Knochenhund). Gebaut wie ein Tierbildhauer: erst ein Gerüst aus Knochenpunkten (Wirbelsäule, Schulterblatt, Oberarm,
# Ellbogen, Handgelenk, Becken, Knie, Sprunggelenk), darum Fleisch als Abstandsfeld (gemeinsam.Feld): Rumpf aus
# Spanten mit tiefer, schmaler Brust und hochgezogener Taille, Muskeln an Schulter, Oberarm, Keule und Wade, dazu
# Fellbüschel an Backen, Ellbogen, Hosen und Bauch. Alles weich verschmolzen, dann auf das Dreiecksbudget gesenkt.
# Gelenke und Maße passen zu beast3 (lean): Pfoten, Ohren, Augen, Schnauze, Kiefer, Schwanz, Mähne und Schmuck bleiben
# eigene Teile im Spiel und sitzen weiter an ihrer Stelle. Die Katzen behalten den Körper aus vierbeiner.py ('katze').
# Aufruf: python tools/blender/wolf.py (Python mit bpy und scikit-image), danach python3 tools/blender/nach-js.py.
# Mit GERUEST=datei.json schreibt das Skript zusätzlich die Gerüstpunkte (für Skizzen).
import os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import Feld, ao, sstep, gewichte, speichern  # lädt bpy

B, L = 0.62, 0.44          # bodyY und len wie beast3 (lean: Beinlänge 0,42)
HP = (0, B + 0.2, L + 0.2)  # Kopfmitte im Spiel (Ohren, Augen, Schnauze hängen daran)

# Gerüst (rechte Seite, x > 0; die linke ist gespiegelt). Namen für Skizze und Gewichte.
G = {
    'schwanz': (0, 0.74, -0.44), 'kreuz': (0, 0.80, -0.34), 'lende': (0, 0.81, -0.12), 'ruecken': (0, 0.82, 0.08),
    'widerrist': (0, 0.835, 0.25), 'hals0': (0, 0.79, 0.34), 'hals1': (0, 0.835, 0.46), 'genick': (0, 0.87, 0.54),
    'schaedel': (0, 0.845, 0.615), 'schnauze': (0, 0.80, 0.76),
    'brustbein0': (0, 0.56, 0.38), 'brustbein1': (0, 0.47, 0.2), 'brustbein2': (0, 0.52, -0.01),
    'schulterblatt': (0.085, 0.84, 0.21), 'schulter': (0.12, 0.60, 0.315), 'ellbogen': (0.118, 0.455, 0.232),
    'handgelenk': (0.126, 0.14, 0.272), 'vorderpfote': (0.131, 0.05, 0.31),
    'darmbein': (0.085, 0.80, -0.22), 'sitzbein': (0.09, 0.70, -0.43), 'huefte': (0.11, 0.68, -0.32),
    'knie': (0.128, 0.465, -0.21), 'sprunggelenk': (0.13, 0.20, -0.338), 'hinterpfote': (0.131, 0.05, -0.27),
}
KNOCHEN = [  # Linien der Skizze
    ('schwanz', 'kreuz'), ('kreuz', 'lende'), ('lende', 'ruecken'), ('ruecken', 'widerrist'), ('widerrist', 'hals0'),
    ('hals0', 'hals1'), ('hals1', 'genick'), ('genick', 'schaedel'), ('schaedel', 'schnauze'),
    ('widerrist', 'brustbein0'), ('ruecken', 'brustbein1'), ('lende', 'brustbein2'), ('brustbein0', 'brustbein1'),
    ('brustbein1', 'brustbein2'),
    ('schulterblatt', 'schulter'), ('schulter', 'ellbogen'), ('ellbogen', 'handgelenk'), ('handgelenk', 'vorderpfote'),
    ('darmbein', 'sitzbein'), ('darmbein', 'huefte'), ('huefte', 'knie'), ('knie', 'sprunggelenk'),
    ('sprunggelenk', 'hinterpfote'),
]

F = Feld((0, -0.01, -0.56), (0.30, 1.07, 0.92), h=0.004)
g = {k: np.array(v, float) for k, v in G.items()}

# Rumpf: [z, Rücken, Bauch, halbe Breite, Kiel]. Hinten rundes Gesäß, die Taille hochgezogen und schmal, vorn die tiefe
# Brust bis auf Ellbogenhöhe, unten schmal wie ein Kiel, oben der Widerrist als höchster Punkt.
F.spanten([
    [-0.465, 0.752, 0.690, 0.030, 1.0],
    [-0.43, 0.792, 0.615, 0.105, 1.0],
    [-0.36, 0.822, 0.570, 0.145, 1.0],
    [-0.25, 0.834, 0.585, 0.148, 1.0],
    [-0.13, 0.838, 0.605, 0.132, 1.0],
    [-0.02, 0.842, 0.545, 0.150, 0.85],
    [0.09, 0.846, 0.470, 0.166, 0.70],
    [0.19, 0.856, 0.440, 0.170, 0.60],
    [0.27, 0.866, 0.448, 0.158, 0.55],
    [0.34, 0.852, 0.495, 0.125, 0.60],
    [0.39, 0.815, 0.555, 0.080, 0.70],
    [0.425, 0.760, 0.625, 0.030, 1.0],
])

# Hals: kräftig, seitlich etwas schmaler; oben der Nackenkamm vom Widerrist zum Genick, unten die Kehle
F.kegel((0, 0.70, 0.30), (0, 0.81, 0.53), 0.14, 0.10, k=0.07, fx=0.85)
F.kegel((0, 0.80, 0.27), (0, 0.87, 0.48), 0.05, 0.045, k=0.06)
F.kegel((0, 0.60, 0.38), (0, 0.70, 0.56), 0.06, 0.05, k=0.06, fx=1.2)

# Kopf: Schädel, Jochbögen und Backen, Brauen über den Augen, Ansatz der Schnauze, Kinn
F.ellipsoid(g['schaedel'], (0.142, 0.118, 0.148), k=0.06)
F.ellipsoid((0.098, 0.80, 0.655), (0.062, 0.068, 0.088), k=0.035)
F.ellipsoid((0.072, 0.872, 0.712), (0.052, 0.046, 0.06), k=0.03)
F.kegel((0, 0.80, 0.70), (0, 0.795, 0.775), 0.082, 0.074, k=0.03, fx=0.95)
F.ellipsoid((0, 0.745, 0.66), (0.075, 0.05, 0.085), k=0.04)

# Vorderlauf: Schulterblatt (flach auf der Brustwand), Bug, Oberarm mit Trizeps, Ellbogenhöcker, Unterarm mit
# Muskeln oben, Handgelenk, schräger Mittelfuß zur Pfote
F.muskel(g['schulterblatt'], g['schulter'], 0.036, 0.075, k=0.05)
F.ellipsoid((0.118, 0.60, 0.322), (0.058, 0.062, 0.06), k=0.04)
F.kegel(g['schulter'], g['ellbogen'], 0.056, 0.046, k=0.035, fx=0.85)
F.muskel((0.115, 0.60, 0.245), (0.118, 0.47, 0.215), 0.048, 0.052, k=0.04)
F.ellipsoid((0.117, 0.455, 0.21), (0.032, 0.032, 0.03), k=0.025)
F.kegel((0.118, 0.45, 0.236), (0.126, 0.145, 0.272), 0.044, 0.027, k=0.03, fx=0.9)
F.muskel((0.12, 0.44, 0.247), (0.124, 0.28, 0.262), 0.04, 0.036, k=0.03)
F.ellipsoid((0.127, 0.135, 0.274), (0.03, 0.032, 0.03), k=0.02)
F.kegel((0.127, 0.135, 0.275), (0.131, 0.058, 0.303), 0.028, 0.03, k=0.02)

# Hinterlauf: Kruppe, breite Keule vom Becken zum Knie, Kniescheibe, Unterschenkel mit Wade und Achillessehne,
# Sprunggelenk, schräger Mittelfuß; die Kniefalte verbindet Knie und Bauch
F.ellipsoid((0.07, 0.765, -0.31), (0.06, 0.055, 0.11), k=0.06)
F.muskel((0.10, 0.735, -0.35), (0.122, 0.50, -0.24), 0.066, 0.10, k=0.05)
F.kegel((0.115, 0.58, -0.295), g['knie'], 0.07, 0.04, k=0.04, fx=0.85)
F.ellipsoid((0.128, 0.47, -0.205), (0.04, 0.038, 0.035), k=0.03)
F.kegel((0.128, 0.465, -0.212), (0.13, 0.205, -0.336), 0.042, 0.025, k=0.03, fx=0.85)
F.muskel((0.128, 0.45, -0.26), (0.13, 0.30, -0.315), 0.038, 0.045, k=0.03)
F.kegel((0.13, 0.33, -0.325), (0.13, 0.215, -0.362), 0.02, 0.02, k=0.02)
F.ellipsoid((0.13, 0.205, -0.343), (0.03, 0.032, 0.032), k=0.02)
F.kegel((0.13, 0.20, -0.338), (0.131, 0.058, -0.272), 0.027, 0.029, k=0.02)

# Fellbüschel (weich, flach anliegend): Backenbart, Ellbogen, Hosen hinten an der Keule
BACKEN = [((0.125, 0.79, 0.625), (0.45, -0.2, -1), 0.075, 0.032, (1, 0.1, -0.3)),
          ((0.12, 0.755, 0.64), (0.4, -0.55, -0.8), 0.07, 0.03, (1, -0.3, -0.2)),
          ((0.10, 0.73, 0.655), (0.3, -0.85, -0.5), 0.06, 0.026, (0.8, -0.6, 0))]
for p, d, l, r, nrm in BACKEN:
    F.bueschel(p, d, l, r, nrm)
F.bueschel((0.118, 0.44, 0.205), (0.05, -0.7, -0.7), 0.05, 0.026, (0.2, 0, -1))
for p in ((0.10, 0.60, -0.40), (0.112, 0.545, -0.385), (0.12, 0.49, -0.355)):
    F.bueschel(p, (0.1, -0.7, -0.7), 0.055, 0.03, (0.3, 0.3, -1))

P, T, N = F.netz(ziel=3200, glatt=2)
A = ao(P, T, N)
x, y, z = P[:, 0], P[:, 1], P[:, 2]

# Knochen wie rigOf in beast3: Rumpf 1, Kopf 2, Läufe 3–6, Hals 10. Ein Lauf hängt am Abstand zur Linie seines Gerüsts;
# Schulterblatt und obere Keule bleiben großteils beim Rumpf (der Lauf dreht sich im Spiel um einen Punkt darunter).
LAEUFE = {
    'legFL': (1, [(0.12, 0.62, 0.30), g['schulter'], g['ellbogen'], g['handgelenk'], g['vorderpfote']], [0.07, 0.066, 0.056, 0.036, 0.036], 0.14),
    'legBL': (-1, [(0.11, 0.66, -0.31), (0.12, 0.55, -0.26), g['knie'], g['sprunggelenk'], g['hinterpfote']], [0.095, 0.085, 0.05, 0.036, 0.036], 0.2),
}


def linie(pts, n=24):
    out = []
    for a, b in zip(pts[:-1], pts[1:]):
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(np.array(a) + (np.array(b) - np.array(a)) * t)
    out.append(np.array(pts[-1]))
    return np.array(out)


W = {}
legsum = np.zeros(len(P), np.float32)
dunkel = np.zeros(len(P), np.float32)
for nm, (sz, pts, rad, gelenk) in LAEUFE.items():
    for sx in (1, -1):
        name = nm if sx > 0 else nm.replace('L', 'R')
        fein = linie([(px * sx, py, pz) for px, py, pz in pts])
        rr = np.interp(np.linspace(0, len(rad) - 1, len(fein)), np.arange(len(rad)), rad)
        D = np.linalg.norm(P[:, None, :] - fein[None, :, :], axis=2)
        j = D.argmin(1)
        d = D[np.arange(len(P)), j]
        w = sstep(B + 0.02, B - 0.12, y) * sstep(rr[j] * 1.45 + 0.012, rr[j] * 1.1, d) * sstep(0.03, 0.075, x * sx)
        W[name] = w.astype(np.float32)
        legsum += w
        # Socken: der Lauf unterhalb von Handgelenk bzw. Sprunggelenk in der Pfotenfarbe
        dunkel += w * sstep(gelenk + 0.02, gelenk - 0.02, y)
rest = np.clip(1 - legsum, 0, 1)
n0, n1 = np.array((0, 0.705, 0.30)), np.array((0, 0.815, 0.535))
ax = n1 - n0
t = ((P - n0) @ ax) / (ax @ ax)
sc = g['schaedel']
dk = np.sqrt((x / 0.142) ** 2 + ((y - sc[1]) / 0.118) ** 2 + ((z - sc[2]) / 0.148) ** 2)
wh = np.maximum(sstep(1.45, 1.1, dk), sstep(0.85, 1.05, t)) * (z > 0.5)
wh = np.maximum(wh, (z > 0.6) * (y > 0.68))
wn = sstep(0.0, 0.35, t) * (1 - wh) * (z > 0.24)
W['head'] = (rest * wh).astype(np.float32)
W['neck'] = (rest * wn).astype(np.float32)
W['body'] = np.clip(rest - W['head'] - W['neck'], 0, 1).astype(np.float32)
bi, bw8 = gewichte(W, {'body': 1, 'head': 2, 'legFL': 3, 'legFR': 4, 'legBL': 5, 'legBR': 6, 'neck': 10})

# Farbmasken: heller Bauch mit Brust und Kehle, Socken, helle Backen mit Backenbart, AO
unten = sstep(0.3, 0.75, -N[:, 1]) * (1 - np.clip(legsum * 1.5, 0, 1)) * sstep(-0.42, -0.3, z) * sstep(0.45, 0.36, z)
kehle = sstep(0.0, 0.5, -N[:, 1] * 0.7 + N[:, 2] * 0.5) * sstep(0.3, 0.38, z) * sstep(0.72, 0.62, y) * (1 - np.clip(legsum * 2, 0, 1))
bauch = np.maximum(unten, kehle)
hell = np.zeros(len(P), np.float32)
for sx in (1, -1):
    dc = np.sqrt(((x - sx * 0.098) / 0.062) ** 2 + ((y - 0.80) / 0.068) ** 2 + ((z - 0.655) / 0.088) ** 2)
    hell = np.maximum(hell, sstep(1.3, 0.95, dc))
    for p, d, l, r, nrm in BACKEN:
        q = np.array((p[0] * sx, p[1], p[2])) + np.array((d[0] * sx, d[1], d[2])) / np.linalg.norm(d) * l * 0.5
        hell = np.maximum(hell, sstep(l * 0.75, l * 0.45, np.linalg.norm(P - q, axis=1)))
speichern('wolf', P, T, bi, bw8, {'bauch': bauch, 'dunkel': np.clip(dunkel, 0, 1), 'hell': hell, 'ao': A})

if os.environ.get('GERUEST'):
    with open(os.environ['GERUEST'], 'w') as f:
        json.dump({'punkte': G, 'knochen': KNOCHEN}, f)
