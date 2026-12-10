# Wolf (seit 16.24 komplett neu, Auftrag in docs/wolf-neu-prompt.md): der ganze Hundeartige aus einem Stück – Rumpf mit
# tiefer, schmaler Brust und hochgezogener Taille, kräftiger Hals unter einer dichten Mähne, Kopf mit Brauenwulst, flachem
# Stopp, Augenhöhlen, langer gerader Schnauze, Lefzen und Nasenspiegel, aufrechte Ohren mit Ohrmuschel, lange Läufe mit
# Ellbogen, Handgelenk, Knie und Sprunggelenk, große Pfoten mit Zehen, Fellhosen und eine hängende, buschige Rute.
# Dazu zwei kleine Stücke: der Unterkiefer (wolfkiefer, öffnet sich am Kiefergelenk) und ein grobes Schattenmodell
# (wolfschatten). Gebaut als Abstandsfeld (gemeinsam.Feld) aus einem Gerüst von Gelenkpunkten. Gespeichert werden außer
# der Hülle die Gelenke, das Skelett (27 Knochen, wie es das Spiel baut) und Ankerpunkte (Augen, Nase, Zähne, Ohren,
# Pfoten, Stirn); js/drei-wolf.js baut daraus Skelett, IK-Längen und Kleinteile – Modell und Spiel passen immer zusammen.
# Aufruf: python tools/blender/wolf.py (Python mit bpy und scikit-image), danach python3 tools/blender/nach-js.py.
# Mit GERUEST=datei.json schreibt das Skript zusätzlich die Gerüstpunkte und -linien (für Skizzen).
import os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import Feld, ao, sstep, gewichte, speichern  # lädt bpy


def einheit(a):
    a = np.array(a, float)
    return a / np.linalg.norm(a)


# Gerüst (linke Seite des Tiers bei x > 0, Kopf bei +z, Boden bei y = 0); Maße nach Abschnitt 3 des Auftrags,
# Schulterhöhe 0,86
G = {
    'rute0': (0, 0.75, -0.455), 'kreuz': (0, 0.78, -0.36), 'lende': (0, 0.795, -0.15), 'ruecken': (0, 0.805, 0.06),
    'widerrist': (0, 0.82, 0.22), 'hals0': (0, 0.78, 0.31), 'hals1': (0, 0.855, 0.42), 'genick': (0, 0.905, 0.50),
    'schaedel': (0, 0.895, 0.555), 'stopp': (0, 0.912, 0.648), 'nase': (0, 0.866, 0.838), 'kinn': (0, 0.786, 0.78),
    'kiefer': (0, 0.835, 0.575),
    'brustbein0': (0, 0.56, 0.38), 'brustbein1': (0, 0.47, 0.2), 'brustbein2': (0, 0.52, -0.01),
    'schulterblatt': (0.07, 0.80, 0.165), 'schulter': (0.112, 0.595, 0.305), 'ellbogen': (0.114, 0.445, 0.225),
    'handgelenk': (0.118, 0.14, 0.262), 'vorderpfote': (0.12, 0.033, 0.305),
    'darmbein': (0.075, 0.795, -0.245), 'huefte': (0.105, 0.685, -0.33), 'sitzbein': (0.085, 0.70, -0.435),
    'knie': (0.122, 0.47, -0.215), 'sprunggelenk': (0.125, 0.215, -0.352), 'hinterpfote': (0.122, 0.033, -0.272),
    'rute1': (0, 0.625, -0.535), 'rute2': (0, 0.47, -0.572), 'rute3': (0, 0.30, -0.58),
    'auge': (0.05, 0.905, 0.626), 'ohr0': (0.07, 0.954, 0.535), 'ohr1': (0.114, 1.038, 0.514),
}
KNOCHEN = [  # Linien der Skizze
    ('rute3', 'rute2'), ('rute2', 'rute1'), ('rute1', 'rute0'), ('rute0', 'kreuz'), ('kreuz', 'lende'), ('lende', 'ruecken'),
    ('ruecken', 'widerrist'), ('widerrist', 'hals0'), ('hals0', 'hals1'), ('hals1', 'genick'), ('genick', 'schaedel'),
    ('schaedel', 'stopp'), ('stopp', 'nase'), ('kiefer', 'kinn'),
    ('widerrist', 'brustbein0'), ('ruecken', 'brustbein1'), ('lende', 'brustbein2'), ('brustbein0', 'brustbein1'),
    ('brustbein1', 'brustbein2'),
    ('schulterblatt', 'schulter'), ('schulter', 'ellbogen'), ('ellbogen', 'handgelenk'), ('handgelenk', 'vorderpfote'),
    ('darmbein', 'sitzbein'), ('darmbein', 'huefte'), ('huefte', 'knie'), ('knie', 'sprunggelenk'),
    ('sprunggelenk', 'hinterpfote'), ('ohr0', 'ohr1'),
]
g = {k: np.array(v, float) for k, v in G.items()}

# Auge: Blickrichtung schräg nach vorn-außen (gut 30°) und etwas hoch; Längsachse zum äußeren Winkel, 15° angehoben
AN = einheit((0.5, 0.09, 0.86))
_u0 = einheit(np.cross((0, 1, 0), AN))
_v0 = np.cross(AN, _u0)
AU = einheit(np.cos(0.3) * _u0 + np.sin(0.3) * _v0)
AV = np.cross(AN, AU)
# Ohr: Vorderseite (Muschel) zeigt nach vorn und etwas nach außen
ON = einheit((0.35, 0.05, 0.94))

F = Feld((0, -0.01, -0.70), (0.25, 1.11, 0.89), h=0.004)

# --- Rumpf: [z, Rücken, Bauch, halbe Breite, Kiel] – Gesäß, hochgezogene Taille, tiefe Brust bis auf Ellbogenhöhe
F.spanten([
    [-0.465, 0.757, 0.690, 0.030, 1.0],
    [-0.43, 0.797, 0.615, 0.105, 1.0],
    [-0.36, 0.823, 0.570, 0.145, 1.0],
    [-0.25, 0.835, 0.585, 0.146, 1.0],
    [-0.13, 0.839, 0.612, 0.126, 1.0],
    [-0.02, 0.845, 0.548, 0.144, 0.85],
    [0.09, 0.851, 0.472, 0.158, 0.70],
    [0.19, 0.861, 0.442, 0.160, 0.60],
    [0.27, 0.867, 0.450, 0.150, 0.55],
    [0.34, 0.853, 0.497, 0.120, 0.60],
    [0.39, 0.817, 0.557, 0.080, 0.70],
    [0.425, 0.765, 0.627, 0.030, 1.0],
])

# --- Hals und Mähne: kräftiger Hals, darüber der Nackenkamm, ringsum ein dichter Kragen, unten das Kehlfell
F.kegel((0, 0.73, 0.31), (0, 0.865, 0.50), 0.15, 0.092, k=0.07, fx=0.82)
F.kegel((0, 0.83, 0.24), (0, 0.932, 0.47), 0.05, 0.045, k=0.06)
F.ellipsoid((0, 0.79, 0.41), (0.132, 0.145, 0.132), k=0.07)
F.ellipsoid((0, 0.67, 0.46), (0.082, 0.09, 0.072), k=0.06)
F.ellipsoid((0, 0.745, 0.53), (0.06, 0.06, 0.06), k=0.05)

# --- Kopf: breiter Schädel, Stirn mit flachem Stopp, Jochbögen, Augenpartie mit Brauenwulst, Kaumuskel; die Schnauze
# (Oberkiefer bis zur Lefzenlinie) als Spanten wie der Rumpf, unten etwas breiter (Lefzen); vorn der Nasenspiegel.
# Der Unterkiefer ist ein eigenes Stück (wolfkiefer) unter der Lefzenlinie.
F.ellipsoid(g['schaedel'], (0.092, 0.084, 0.095), k=0.05)
F.kegel((0, 0.93, 0.56), (0, 0.905, 0.648), 0.04, 0.022, k=0.03)
F.ellipsoid((0.066, 0.868, 0.595), (0.03, 0.03, 0.05), k=0.03)
F.ellipsoid((0.044, 0.898, 0.628), (0.03, 0.028, 0.035), k=0.025)
F.ellipsoid((0.044, 0.926, 0.616), (0.032, 0.015, 0.028), k=0.02)
F.ellipsoid((0.06, 0.83, 0.585), (0.034, 0.038, 0.048), k=0.03)
F.spanten([
    [0.60, 0.94, 0.790, 0.072, 1.0],
    [0.645, 0.915, 0.802, 0.058, 1.06],
    [0.69, 0.900, 0.805, 0.051, 1.06],
    [0.74, 0.891, 0.808, 0.046, 1.05],
    [0.785, 0.884, 0.811, 0.041, 1.05],
    [0.815, 0.879, 0.815, 0.035, 1.03],
    [0.833, 0.872, 0.822, 0.024, 1.0],
], k=0.025)
F.ellipsoid((0, 0.868, 0.824), (0.026, 0.02, 0.018), k=0.012)
F.ellipsoid((0.011, 0.86, 0.842), (0.0055, 0.0035, 0.004), k=0.003, weg=True)

# --- Ohren: breite, dicke Dreiecke mit runder Spitze, vorn eine Muschel
F.kegel(g['ohr0'], g['ohr1'], 0.047, 0.016, k=0.022, flach=(ON, 0.38))
F.kegel(g['ohr0'] + ON * 0.013 + np.array([0, 0.02, 0]), g['ohr1'] + ON * 0.006 - np.array([0, 0.014, 0]), 0.03, 0.006,
        k=0.006, weg=True, flach=(ON, 0.3))

# --- Backenbart: dichtes Fell hinter den Mundwinkeln, seitlich und nach hinten gelegt – macht das Gesicht breit
F.ellipsoid((0.08, 0.815, 0.56), (0.052, 0.062, 0.058), k=0.04)
BACKEN = [((0.1, 0.812, 0.55), (0.35, -0.45, -0.8), 0.066, 0.034, (1, 0, -0.25)),
          ((0.092, 0.782, 0.565), (0.3, -0.85, -0.42), 0.058, 0.032, (0.9, -0.3, -0.15))]
for p, d, l, r, nrm in BACKEN:
    F.bueschel(p, d, l, r, nrm, k=0.03, flach=0.6)

# --- Vorderlauf: Schulterblatt, Bug, Oberarm mit Trizeps, Ellbogenhöcker, Unterarm, Handgelenk, Mittelfuß, Pfote
F.muskel(g['schulterblatt'], g['schulter'], 0.036, 0.075, k=0.05)
F.kegel(g['schulter'], g['ellbogen'], 0.06, 0.05, k=0.035, fx=0.85)
F.muskel((0.111, 0.595, 0.235), (0.113, 0.46, 0.208), 0.046, 0.05, k=0.04)
F.ellipsoid((0.114, 0.445, 0.205), (0.03, 0.03, 0.028), k=0.025)
F.kegel((0.114, 0.44, 0.228), g['handgelenk'], 0.05, 0.032, k=0.03, fx=0.9)
F.muskel((0.116, 0.43, 0.239), (0.118, 0.27, 0.252), 0.046, 0.042, k=0.03)
F.ellipsoid((0.119, 0.137, 0.264), (0.031, 0.031, 0.03), k=0.02)
F.kegel((0.119, 0.135, 0.265), (0.12, 0.055, 0.29), 0.031, 0.033, k=0.02)
# Pfote: Ballen und vier Zehen (die mittleren weiter vorn)
F.ellipsoid((0.12, 0.033, 0.305), (0.039, 0.031, 0.05), k=0.02)
for dx, dz in ((0.014, 0.047), (0.035, 0.035)):
    for sx in (1, -1):
        F.ellipsoid((0.12 + sx * dx, 0.024, 0.305 + dz), (0.014, 0.016, 0.016), k=0.008)

# --- Hinterlauf: Kruppe, Keule, Kniescheibe, Unterschenkel mit Wade und Achillessehne, Sprunggelenk, Mittelfuß, Pfote
F.ellipsoid((0.07, 0.762, -0.31), (0.06, 0.055, 0.11), k=0.06)
F.muskel((0.098, 0.732, -0.35), (0.118, 0.50, -0.242), 0.066, 0.105, k=0.05)
F.kegel((0.112, 0.58, -0.296), g['knie'], 0.07, 0.042, k=0.04, fx=0.85)
F.ellipsoid((0.122, 0.475, -0.21), (0.038, 0.036, 0.034), k=0.03)
F.kegel((0.122, 0.47, -0.217), (0.125, 0.22, -0.348), 0.047, 0.028, k=0.03, fx=0.85)
F.muskel((0.123, 0.455, -0.262), (0.125, 0.31, -0.322), 0.04, 0.047, k=0.03)
F.kegel((0.125, 0.34, -0.335), (0.125, 0.225, -0.368), 0.02, 0.02, k=0.02)
F.ellipsoid((0.125, 0.215, -0.355), (0.03, 0.032, 0.032), k=0.02)
F.kegel((0.125, 0.21, -0.35), (0.122, 0.055, -0.282), 0.03, 0.032, k=0.02)
F.ellipsoid((0.122, 0.033, -0.272), (0.037, 0.03, 0.048), k=0.02)
for dx, dz in ((0.013, 0.044), (0.033, 0.032)):
    for sx in (1, -1):
        F.ellipsoid((0.122 + sx * dx, 0.024, -0.272 + dz), (0.013, 0.015, 0.015), k=0.008)

# --- Fell: weicher Büschel am Ellbogen, „Hosen“ hinten an der Keule als weiche Wölbung
F.bueschel((0.114, 0.43, 0.2), (0.05, -0.7, -0.7), 0.04, 0.022, (0.2, 0, -1), k=0.02, flach=0.6)
F.muskel((0.095, 0.64, -0.40), (0.112, 0.46, -0.33), 0.05, 0.045, k=0.05)

# --- Rute: hängend bis fast zum Sprunggelenk, buschig, Spitze rund
F.kegel(g['rute0'], g['rute1'], 0.05, 0.056, k=0.045, fx=0.85)
F.kegel(g['rute1'], g['rute2'], 0.055, 0.058, k=0.03, fx=0.85)
F.kegel(g['rute2'], g['rute3'], 0.058, 0.026, k=0.03, fx=0.85)

(P, T, N), (PS, TS, NS) = F.netz(ziel=4400, glatt=2, weitere=(460,))
A = ao(P, T, N)


# --- Knochengewichte ---------------------------------------------------------------------------------------------
KN = {'body': 1, 'head': 2, 'legFL': 3, 'legFR': 4, 'legBL': 5, 'legBR': 6, 'tail': 7, 'neck': 10, 'jaw': 11, 'hips': 12,
      'lowFL': 13, 'lowFR': 14, 'lowBL': 15, 'lowBR': 16, 'footFL': 17, 'footFR': 18, 'footBL': 19, 'footBR': 20,
      'tail2': 21, 'tail3': 22, 'earL': 23, 'earR': 24, 'eyes': 25, 'chest': 26}
# Läufe: Linie vom Ansatz über die Gelenke zur Zehenspitze, Radien längs der Linie, Gelenke für die Teilung in Oberarm
# (Oberschenkel), Unterarm (Unterschenkel) und Pfote
LAEUFE = {
    'F': ([(0.114, 0.66, 0.29), g['schulter'], g['ellbogen'], g['handgelenk'], g['vorderpfote'], (0.12, 0.02, 0.36)],
          [0.07, 0.068, 0.058, 0.037, 0.044, 0.042], 0.165),
    'B': ([(0.105, 0.70, -0.33), g['huefte'], g['knie'], g['sprunggelenk'], g['hinterpfote'], (0.122, 0.02, -0.215)],
          [0.10, 0.095, 0.056, 0.037, 0.042, 0.04], 0.165),
}


def linie(pts, n=24):
    out, s = [], []
    acc = 0.0
    for a, b in zip(pts[:-1], pts[1:]):
        a, b = np.array(a, float), np.array(b, float)
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(a + (b - a) * t)
            s.append(acc + np.linalg.norm(b - a) * t)
        acc += np.linalg.norm(b - a)
    out.append(np.array(pts[-1], float))
    s.append(acc)
    return np.array(out), np.array(s)


def laenge_bis(pts, i):
    return sum(np.linalg.norm(np.array(pts[j + 1], float) - np.array(pts[j], float)) for j in range(i))


def gewichte_wolf(P):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    W = {k: np.zeros(len(P), np.float32) for k in KN if k not in ('jaw', 'eyes')}
    legsum = np.zeros(len(P))
    info = {'fuss': np.zeros(len(P)), 'innen': np.zeros(len(P))}
    for vh, (pts, rad, oben) in LAEUFE.items():
        for sx, seite in ((1, 'L'), (-1, 'R')):
            sp = [(px * sx, py, pz) for px, py, pz in pts]
            fein, s = linie(sp)
            rr = np.interp(np.linspace(0, len(rad) - 1, len(fein)), np.arange(len(rad)), rad)
            D = np.linalg.norm(P[:, None, :] - fein[None, :, :], axis=2)
            j = D.argmin(1)
            d = D[np.arange(len(P)), j]
            w = sstep(0.64, 0.52, y) * sstep(rr[j] * 1.45 + 0.012, rr[j] * 1.1, d) * sstep(0.03, 0.075, x * sx)
            # unten (unter dem Rumpf) gehört alles in Laufnähe zum Lauf
            w = np.maximum(w, sstep(0.36, 0.30, y) * sstep(rr[j] * 1.6 + 0.02, rr[j] * 1.2, d) * (x * sx > 0.02))
            sj = s[j]
            s2, s3 = laenge_bis(sp, 2), laenge_bis(sp, 3)
            unter = sstep(s2 - 0.025, s2 + 0.025, sj)
            fuss = sstep(s3 - 0.02, s3 + 0.02, sj)
            W['leg' + vh + seite] += (w * (1 - unter)).astype(np.float32)
            W['low' + vh + seite] += (w * unter * (1 - fuss)).astype(np.float32)
            W['foot' + vh + seite] += (w * fuss).astype(np.float32)
            legsum += w
            info['fuss'] += w * fuss
            # Innenseite des Laufs (zur Mitte hin)
            info['innen'] += w * (x * sx < np.interp(sj, s, fein[:, 0] * sx))
    rest = np.clip(1 - legsum, 0, 1)
    # Rute: Abstand zur Rutenlinie, ab dem Ansatz; drei Glieder
    rp = [g['rute0'], g['rute1'], g['rute2'], g['rute3']]
    fein, s = linie(rp)
    D = np.linalg.norm(P[:, None, :] - fein[None, :, :], axis=2)
    j = D.argmin(1)
    d = D[np.arange(len(P)), j]
    sj = s[j]
    wt = sstep(0.095, 0.075, d) * sstep(-0.44, -0.475, z) * rest
    s1, s2 = laenge_bis(rp, 1), laenge_bis(rp, 2)
    t2 = sstep(s1 - 0.03, s1 + 0.03, sj)
    t3 = sstep(s2 - 0.03, s2 + 0.03, sj)
    W['tail'] = (wt * (1 - t2)).astype(np.float32)
    W['tail2'] = (wt * t2 * (1 - t3)).astype(np.float32)
    W['tail3'] = (wt * t3).astype(np.float32)
    info['rute'] = wt
    info['rute_s'] = sj / s[-1]
    rest = rest - wt
    # Ohren: Abstand zur Ohrachse, oberhalb des Ansatzes
    oa = g['ohr1'] - g['ohr0']
    wo = np.zeros(len(P))
    for sx, nm in ((1, 'earL'), (-1, 'earR')):
        o0 = g['ohr0'] * np.array([sx, 1, 1])
        ax = oa * np.array([sx, 1, 1])
        t = ((P - o0) @ ax) / (ax @ ax)
        q = o0 + np.clip(t, 0, 1)[:, None] * ax
        dd = np.linalg.norm(P - q, axis=1)
        ro = 0.047 + (0.016 - 0.047) * np.clip(t, 0, 1)
        w = sstep(0.02, 0.2, t) * sstep(ro + 0.014, ro + 0.003, dd) * (x * sx > 0.02) * rest
        W[nm] = w.astype(np.float32)
        wo += w
    info['ohr'] = wo
    rest = rest - wo
    # Kopf und Hals: Kopf ab dem Genick (Linie Genick–Nase), Hals dazwischen, Mähne zum Teil am Rumpf
    h0, h1 = np.array((0, 0.895, 0.51)), np.array((0, 0.85, 0.86))
    ax = h1 - h0
    t = ((P - h0) @ ax) / (ax @ ax)
    q = h0 + np.clip(t, 0, 1)[:, None] * ax
    dh = np.linalg.norm(P - q, axis=1)
    wh = sstep(0.47, 0.53, z) * sstep(0.16, 0.125, dh) * sstep(0.71, 0.77, y)
    n0, n1 = np.array((0, 0.74, 0.30)), np.array((0, 0.88, 0.50))
    ax = n1 - n0
    tn = ((P - n0) @ ax) / (ax @ ax)
    wn = sstep(-0.05, 0.4, tn) * (z > 0.22) * (1 - wh)
    W['head'] = (rest * wh).astype(np.float32)
    W['neck'] = (rest * wn).astype(np.float32)
    rest = rest - W['head'] - W['neck']
    # Becken (Hüfte) hinten, Brustkorb (Atmen) seitlich und unten an der Brust, der Rest am Rumpf
    wb = sstep(-0.03, -0.22, z) * rest
    wc = 0.6 * sstep(-0.10, 0.0, z) * sstep(0.40, 0.30, z) * sstep(0.80, 0.72, y) * (1 - wb) * rest
    W['hips'] = wb.astype(np.float32)
    W['chest'] = wc.astype(np.float32)
    W['body'] = np.clip(rest - wb - wc, 0, 1).astype(np.float32)
    info['beine'] = legsum
    info['kopf'] = W['head'] + wo
    return W, info


W, info = gewichte_wolf(P)
bi, bw8 = gewichte(W, KN)
x, y, z = P[:, 0], P[:, 1], P[:, 2]
ax_ = np.abs(x)

# --- Farbmasken (Reihenfolge = Mischfolge im Spiel) ----------------------------------------------------------------
beine = np.clip(info['beine'] * 1.4, 0, 1)
kopf = np.clip(info['kopf'], 0, 1)
rute = np.clip(info['rute'], 0, 1)
ny = N[:, 1]
# Sattel: dunkler Rücken von den Schultern bis zur Kruppe, die Flanken hinab auslaufend (auch von der Seite zu sehen),
# oben auf dem Nacken und auf der Rute
flanke = sstep(-0.4, 0.2, ny) * sstep(0.58, 0.71, y)
ruecken = np.maximum(sstep(0.15, 0.6, ny) * sstep(0.70, 0.78, y), 0.9 * flanke) * sstep(-0.47, -0.38, z) * sstep(0.50, 0.30, z) * (1 - beine)
ruecken = np.maximum(ruecken, rute * sstep(0.0, 0.5, ny) * 0.8) * (1 - kopf)
# Mähne: Kragen um Hals, Kehle und Schultern
dm = np.sqrt((x / 0.15) ** 2 + ((y - 0.77) / 0.17) ** 2 + ((z - 0.42) / 0.15) ** 2)
maehne = sstep(1.15, 0.85, dm) * (1 - 0.8 * kopf) * (1 - beine)
# helle Unterseite: Bauch, Brust, Kehle, Innenseite der Läufe, unter der Rute
unten = sstep(0.25, 0.7, -ny) * (1 - beine) * (1 - kopf)
brust = sstep(0.3, 0.8, N[:, 2]) * sstep(0.74, 0.62, y) * sstep(0.3, 0.38, z) * (1 - beine)
innen = np.clip(info['innen'] * 1.5, 0, 1) * sstep(0.62, 0.5, y)
bauch = np.clip(np.maximum.reduce([unten, brust, innen * 0.9, rute * sstep(0.0, 0.6, -ny)]), 0, 1)
# Schnauze: Nasenrücken
schnauze = sstep(0.655, 0.70, z) * sstep(0.2, 0.6, ny) * kopf
# helle Gesichtsmaske: Wangen und Oberlippe, Brauenflecken, Backenbart, Ohrmuschel
hell = np.zeros(len(P))
for sx in (1, -1):
    dc = np.sqrt(((x - sx * 0.062) / 0.05) ** 2 + ((y - 0.828) / 0.04) ** 2 + ((z - 0.62) / 0.08) ** 2)
    hell = np.maximum(hell, sstep(1.25, 0.85, dc))
    db = np.sqrt(((x - sx * 0.046) / 0.018) ** 2 + ((y - 0.93) / 0.01) ** 2 + ((z - 0.617) / 0.016) ** 2)
    hell = np.maximum(hell, sstep(1.3, 0.8, db))
lefzen = sstep(0.665, 0.70, z) * sstep(0.85, 0.835, y) * sstep(0.2, 0.6, np.abs(N[:, 0])) * kopf
hell = np.maximum(hell, lefzen)
ohrseite = N[:, 0] * np.sign(x) * ON[0] + N[:, 1] * ON[1] + N[:, 2] * ON[2]
hell = np.maximum(hell, info['ohr'] * sstep(0.1, 0.5, ohrseite))
for p, d, l, r, nrm in BACKEN:
    for sx in (1, -1):
        q = np.array((p[0] * sx, p[1], p[2])) + np.array((d[0] * sx, d[1], d[2])) / np.linalg.norm(d) * l * 0.5
        hell = np.maximum(hell, sstep(l * 0.9, l * 0.45, np.linalg.norm(P - q, axis=1)))
hell = hell * (1 - beine)
# Socken (Pfoten und Mittelfuß), Ohrrücken, Rutenspitze
dunkel = np.clip(info['fuss'], 0, 1)
ohr = np.clip(info['ohr'] * sstep(0.1, -0.3, ohrseite), 0, 1)
spitze = rute * sstep(0.72, 0.86, info['rute_s'])
# Maul innen: Gaumen unter dem Oberkiefer (sichtbar, wenn der Kiefer aufgeht)
vorn = sstep(0.645, 0.665, z) * kopf
maul = vorn * sstep(-0.75, -0.9, ny) * sstep(0.835, 0.825, y) * sstep(0.03, 0.022, ax_) * sstep(0.80, 0.785, z)
# Schwarz: Nasenspiegel, Lefzenrand (wo die Seite der Lefze nach unten umbiegt), Tränenstrich
dn = np.sqrt((x / 0.03) ** 2 + ((y - 0.866) / 0.024) ** 2 + ((z - 0.827) / 0.021) ** 2)
schwarz = sstep(1.2, 0.95, dn)
schwarz = np.maximum(schwarz, vorn * sstep(0.828, 0.82, y) * sstep(0.3, 0.6, np.abs(N[:, 0])) * sstep(0.026, 0.032, ax_))
schwarz = np.maximum(schwarz, vorn * sstep(0.83, 0.82, y) * sstep(0.79, 0.81, z))
for sx in (1, -1):
    au = AU * np.array([sx, 1, 1])
    t0 = g['auge'] * np.array([sx, 1, 1]) - au * 0.026
    t1 = t0 + np.array([-sx * 0.004, -0.03, 0.03])
    tt = np.clip(((P - t0) @ (t1 - t0)) / ((t1 - t0) @ (t1 - t0)), 0, 1)
    dd = np.linalg.norm(P - (t0 + tt[:, None] * (t1 - t0)), axis=1)
    schwarz = np.maximum(schwarz, 0.55 * sstep(0.008, 0.003, dd) * (1 - tt * 0.6) * kopf)
schwarz = schwarz * (1 - beine)
masken = {'ruecken': ruecken, 'maehne': maehne, 'bauch': bauch, 'schnauze': schnauze, 'hell': hell, 'dunkel': dunkel,
          'ohr': ohr, 'spitze': spitze, 'maul': maul, 'schwarz': np.clip(schwarz, 0, 1), 'ao': A}
masken = {k: np.clip(v, 0, 1).astype(np.float32) for k, v in masken.items()}


# --- Augen: eigene Scheibe je Auge, genau auf die Hülle gelegt (Strahl längs der Blickrichtung), mandelförmig mit
# Lidrand, Iris (zum Rand dunkler), runder Pupille und dunklen Augenwinkeln. Ringe mit doppelten Ecken geben scharfe
# Kanten zwischen Pupille, Iris und Lidrand; der äußerste Ring liegt unter der Hülle, so endet das Auge sauber im Fell.
def treffer(o, d):
    v0 = P[T[:, 0]]
    e1 = P[T[:, 1]] - v0
    e2 = P[T[:, 2]] - v0
    pv = np.cross(d, e2)
    det = (e1 * pv).sum(1)
    ok = np.abs(det) > 1e-12
    inv = np.where(ok, 1.0 / np.where(ok, det, 1.0), 0.0)
    tv = o - v0
    u = (tv * pv).sum(1) * inv
    qv = np.cross(tv, e1)
    v = (qv * d).sum(1) * inv
    t = (e2 * qv).sum(1) * inv
    hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6)
    if not hit.any():
        return None
    i = int(np.argmin(np.where(hit, t, np.inf)))
    n = (1 - u[i] - v[i]) * N[T[i, 0]] + u[i] * N[T[i, 1]] + v[i] * N[T[i, 2]]
    return o + d * t[i], n / np.linalg.norm(n)


AUGE_A, AUGE_B, IRIS, PUPILLE, KR = 0.023, 0.0125, 0.0135, 0.0052, 16


def mandel(U, V):
    if abs(U) >= 1:
        return False
    return -0.85 * (1 - U * U) ** 0.9 <= V <= (1 - U * U) ** 0.55 * (0.85 + 0.15 * U)


def mandel_r(phi):
    lo, hi = 0.0, 0.05
    for _ in range(32):
        m = (lo + hi) / 2
        if mandel(m * np.cos(phi) / AUGE_A, m * np.sin(phi) / AUGE_B):
            lo = m
        else:
            hi = m
    return lo


mitte, _n = treffer(g['auge'] + AN * 0.05, -AN)
AUGE_MITTE = mitte
# Ringe: (Radius, Art); Arten: Pupille, Iris innen/Mitte/außen, Limbus, Augenwinkel, Lidrand, unter dem Fell
RINGE = [(PUPILLE, 'pu'), (PUPILLE, 'ii'), (PUPILLE + 0.5 * (IRIS - PUPILLE), 'im'), (IRIS * 0.86, 'ia'),
         (IRIS, 'li'), (IRIS, 'sk'), ('r0.93', 'sk'), ('r0.93', 'ra'), ('r1.0', 'ra'), ('r1.22', 'un')]
MASKE = {'pu': (1, 0, 1), 'ii': (1, 0, 0), 'im': (1, 0, 0), 'ia': (1, 0.15, 0), 'li': (1, 0.85, 0), 'sk': (0, 1, 0),
         'ra': (0, 0, 1), 'un': (0, 0, 1)}
PA, TA, MA = [], [], []


def lage(u, v, art, rho, lidkante=False):
    q = mitte + AU * u + AV * v
    h = treffer(q + AN * 0.04, -AN)
    p0, n0 = (q, AN) if h is None else h
    if art in ('pu', 'ii', 'im', 'ia'):
        off = 0.0016 + 0.0015 * max(0.0, 1 - (rho / IRIS) ** 2)
    elif art == 'un':
        off = -0.0025
    elif lidkante:
        off = 0.0012
    else:
        off = 0.0016
    return p0 + n0 * off


def deckel(u, v):
    # Lid bei bösem Blick: innen oben gesenkt (Fläche über einer Schräge vom inneren Winkel nach oben außen)
    U, V = u / AUGE_A, v / AUGE_B
    return float(np.clip((V - (U + 1) / 1.4 + 0.05) / 0.15, 0, 1))


PA.append(lage(0, 0, 'pu', 0))
MA.append(MASKE['pu'] + (deckel(0, 0),))
for j in range(KR):
    phi = 2 * np.pi * j / KR
    R = mandel_r(phi)
    for i, (rr, art) in enumerate(RINGE):
        if isinstance(rr, str):
            rho = R * float(rr[1:])
        else:
            rho = min(rr, 0.93 * R)
        u, v = rho * np.cos(phi), rho * np.sin(phi)
        PA.append(lage(u, v, art, rho, rr == 'r1.0'))
        MA.append(MASKE[art] + (deckel(u, v),))
nr = len(RINGE)
for j in range(KR):
    j1 = (j + 1) % KR
    TA.append((0, 1 + j * nr, 1 + j1 * nr))
    for i in range(nr - 1):
        a0, a1 = 1 + j * nr + i, 1 + j1 * nr + i
        TA.append((a0, a0 + 1, a1 + 1))
        TA.append((a0, a1 + 1, a1))
PA, TA, MA = np.array(PA), np.array(TA), np.array(MA, float)
# rechtes Auge gespiegelt (Umlaufsinn umgedreht)
PA2 = np.concatenate([PA, PA * np.array([-1, 1, 1])])
TA2 = np.concatenate([TA, TA[:, ::-1] + len(PA)])
MA2 = np.concatenate([MA, MA])
bia = np.zeros((len(PA2), 4), np.uint8)
bia[:, 0] = 25
bwa = np.zeros((len(PA2), 4), np.int32)
bwa[:, 0] = 255
speichern('wolfauge', PA2, TA2, bia, bwa, {k: MA2[:, i].astype(np.float32) for i, k in
                                         enumerate(('iris', 'dunkel', 'schwarz', 'lid'))})
print('wolfauge: %d Dreiecke, Mitte %s' % (len(TA2), np.round(mitte, 4)))


# --- Skelett für das Spiel: [Lage, Eltern] je Knochen 0–26 (0–11 wie beast3, dazu Hüfte, Unterarme/-schenkel, Pfoten,
# Rutenglieder, Ohren, Augen, Brustkorb). Die Flügelknochen 8/9 bleiben ungenutzt (gleiche Nummern wie bei allen Tieren).
def sp(p, sx=1):
    return [float(p[0]) * sx, float(p[1]), float(p[2])]


SKELETT = [
    [[0, 0, 0], -1], [[0, 0.62, 0], 0], [sp(g['genick']), 10],
    [sp(g['schulter']), 1], [sp(g['schulter'], -1), 1], [sp(g['huefte']), 12], [sp(g['huefte'], -1), 12],
    [sp(g['rute0']), 12], [[0.14, 0.82, 0.05], 1], [[-0.14, 0.82, 0.05], 1], [sp(g['hals0']), 1], [sp(g['kiefer']), 2],
    [[0, 0.75, -0.17], 1],
    [sp(g['ellbogen']), 3], [sp(g['ellbogen'], -1), 4], [sp(g['knie']), 5], [sp(g['knie'], -1), 6],
    [sp(g['handgelenk']), 13], [sp(g['handgelenk'], -1), 14], [sp(g['sprunggelenk']), 15], [sp(g['sprunggelenk'], -1), 16],
    [sp(g['rute1']), 7], [sp(g['rute2']), 21], [sp(g['ohr0']), 2], [sp(g['ohr0'], -1), 2],
    [[0, float(mitte[1]), float(mitte[2])], 2], [[0, 0.62, 0.12], 1],
]
ANKER = {
    # Auge (linke Seite): Mitte auf der Hülle, Blickrichtung, Längs- und Hochachse, halbe Länge und Höhe der Öffnung,
    # Radius von Iris und Pupille
    'auge': [sp(mitte), AN.tolist(), AU.tolist(), AV.tolist(), AUGE_A, AUGE_B, IRIS, PUPILLE],
    'nase': [0, 0.868, 0.84], 'stopp': sp(g['stopp']), 'kiefer': sp(g['kiefer']),
    # Fänge: oben am Kopf (zeigen nach unten), unten am Unterkiefer (zeigen nach oben); Zunge
    'fangOben': [0.023, 0.812, 0.775], 'fangUnten': [0.019, 0.818, 0.76], 'zunge': [0, 0.815, 0.70],
    'ohr': [sp(g['ohr0']), sp(g['ohr1']), ON.tolist()],
    'pfoteV': [0.12, 0.033, 0.305, 0.368], 'pfoteH': [0.122, 0.033, -0.272, -0.213],
    'stirn': [0, 0.945, 0.612], 'krone': [0, 0.985, 0.55], 'hals': [0, 0.80, 0.42, 0.135],
    'rute': [sp(g['rute0']), sp(g['rute1']), sp(g['rute2']), sp(g['rute3'])],
    'maehne': [[0, 0.74, 0.30], [0, 0.88, 0.50]],
}
GELENKE = {k: [round(float(c), 4) for c in v] for k, v in G.items()}
speichern('wolf', P, T, bi, bw8, masken, extra={'skelett': SKELETT, 'anker': ANKER, 'gelenke': GELENKE})

# --- Schattenmodell: gröbere Fassung derselben Hülle mit denselben Gewichten
WS, _ = gewichte_wolf(PS)
bis, bws = gewichte(WS, KN)
speichern('wolfschatten', PS, TS, bis, bws, {'ao': np.ones(len(PS), np.float32)})

# --- Unterkiefer: Spanten vom Mundwinkel bis zum Kinn, schmaler als die Oberlippe (die Lefze liegt darüber), oben flach
# (Mundboden), unten das helle Kinn
J = Feld((0, 0.74, 0.55), (0.08, 0.85, 0.84), h=0.0025)
J.spanten([
    [0.585, 0.830, 0.772, 0.046, 0.8],
    [0.63, 0.826, 0.770, 0.044, 0.8],
    [0.68, 0.824, 0.774, 0.040, 0.8],
    [0.73, 0.823, 0.779, 0.035, 0.8],
    [0.77, 0.822, 0.785, 0.026, 0.85],
    [0.795, 0.820, 0.791, 0.018, 0.9],
    [0.807, 0.816, 0.798, 0.008, 1.0],
])
J.ellipsoid((0, 0.79, 0.776), (0.018, 0.015, 0.018), k=0.01)
J.ellipsoid((0, 0.88, 0.70), (0.2, 0.058, 0.35), k=0.004, weg=True)
PJ, TJ, NJ = J.netz(ziel=360, glatt=1)
AJ = ao(PJ, TJ, NJ, dist=0.05)
bij = np.full((len(PJ), 4), 0, np.uint8)
bij[:, 0] = 11
bwj = np.zeros((len(PJ), 4), np.int32)
bwj[:, 0] = 255
mj = {'bauch': sstep(0.0, 0.5, -NJ[:, 1]) + sstep(0.3, 0.7, np.abs(NJ[:, 0])), 'maul': sstep(0.85, 0.95, NJ[:, 1]),
      'schwarz': sstep(0.803, 0.81, PJ[:, 1]) * sstep(0.85, 0.7, NJ[:, 1]), 'ao': AJ}
speichern('wolfkiefer', PJ, TJ, bij, bwj, {k: np.clip(v, 0, 1).astype(np.float32) for k, v in mj.items()})

if os.environ.get('GERUEST'):
    with open(os.environ['GERUEST'], 'w') as f:
        json.dump({'punkte': G, 'knochen': KNOCHEN, 'auge': sp(mitte)}, f)
