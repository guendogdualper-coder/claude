# Flugdrache (seit 16.30, Plan in docs/mobs-neu-plan.md): Modell flugdrache für Feuerdrache, Drachenbrut, Kristallwyrm
# und Sonnenwyrm (mit ihren Formen aus Instanzen und Rissen), aus einem Stück nach dem Muster von Wolf, Katze, Bär,
# Keiler, Hirsch und Mammut (tier.py): ein Gerüst aus Gelenkpunkten, darum das Fleisch als Abstandsfeld, dazu
# Unterkiefer, Augen, ein Schattenmodell und die Flügel als eigenes Netz. Vorbild sind große Echsen und Flugsaurier:
# - schlanker Leib mit tiefer Brust und schmaler Taille, kräftige Keulen, Läufe mit Ellbogen, Knie und Sprunggelenk
#   (Zehengänger wie der Wolf, damit derselbe Gang mit Zwei-Knochen-IK passt), drei Zehen mit Krallen
# - langer Hals in leichtem S, keilförmiger Kopf mit Augenwülsten, Nüstern oben an der Schnauzenspitze, Backen,
#   Hornansätze und Ohrfächer (die Ohrknochen 23 und 24 stellen sie auf und legen sie an)
# - Rückenkamm aus flachen Zacken vom Hinterkopf bis zur Schwanzspitze, Bauchplatten mit Fugen, Schuppenflecken
# - langer Schwanz in drei Gliedern (7, 21, 22)
# Die Flügel sind ein eigenes Netz (flugdrachefluegel), ausgebreitet gebaut: Oberarm (Knochen 8 bzw. 9), Unterarm
# (27, 28), Handgelenk mit Daumenkralle und drei lange Finger (29–31 links, 32–34 rechts); dazwischen die Flughaut als
# dünne, geschlossene Doppelschicht mit Bögen am Hinterrand, innen an der Flanke bis zur Hüfte festgewachsen. Jede Ecke
# der Haut hängt an den nächsten Streben (Rumpf, Hüfte, Arm, Finger), so faltet sie sich mit. Die Ruhelage im Spiel
# sind die angelegten Flügel: für jeden Flügelknochen steht die Drehung zur Faltstellung in extra.falten (Quaternion
# x, y, z, w; die rechte Seite gespiegelt), das Spiel öffnet sie daraus (js/drei-flugdrache.js, js/drei-wolf.js).
# Aufruf: python tools/blender/drache.py (Python mit bpy und scikit-image), danach python3 tools/blender/nach-js.py.
# Mit GERUEST=datei.json schreibt das Skript die Gerüstpunkte (für Skizzen).
import os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import Feld, ao, sstep, gewichte, speichern, normalen  # lädt bpy
from tier import KN, einheit, sp, gewichte_tier, augen, skelett

KN2 = dict(KN, armL=8, armR=9, unterL=27, unterR=28, f1L=29, f2L=30, f3L=31, f1R=32, f2R=33, f3R=34)
KNOCHEN = [  # Linien der Skizze
    ('rute3', 'rute2'), ('rute2', 'rute1'), ('rute1', 'rute0'), ('rute0', 'kreuz'), ('kreuz', 'lende'), ('lende', 'ruecken'),
    ('ruecken', 'widerrist'), ('widerrist', 'hals0'), ('hals0', 'hals1'), ('hals1', 'genick'), ('genick', 'schaedel'),
    ('schaedel', 'stopp'), ('stopp', 'nase'), ('kiefer', 'kinn'),
    ('widerrist', 'brustbein0'), ('ruecken', 'brustbein1'), ('lende', 'brustbein2'), ('brustbein0', 'brustbein1'),
    ('brustbein1', 'brustbein2'),
    ('schulterblatt', 'schulter'), ('schulter', 'ellbogen'), ('ellbogen', 'handgelenk'), ('handgelenk', 'fesselV'),
    ('fesselV', 'vorderpfote'),
    ('darmbein', 'sitzbein'), ('darmbein', 'huefte'), ('huefte', 'knie'), ('knie', 'sprunggelenk'),
    ('sprunggelenk', 'fesselH'), ('fesselH', 'hinterpfote'), ('ohr0', 'ohr1'),
]

# linke Seite bei x > 0, Kopf bei +z, Boden bei y = 0
G = {
    'brustbein0': (0, 0.46, 0.33), 'brustbein1': (0, 0.37, 0.15), 'brustbein2': (0, 0.4, -0.08),
    'kreuz': (0, 0.67, -0.36), 'lende': (0, 0.69, -0.18), 'ruecken': (0, 0.71, 0.0), 'widerrist': (0, 0.74, 0.18),
    'schulterblatt': (0.1, 0.66, 0.28), 'schulter': (0.15, 0.5, 0.27), 'ellbogen': (0.16, 0.31, 0.2),
    'handgelenk': (0.15, 0.1, 0.27), 'fesselV': (0.15, 0.04, 0.3), 'vorderpfote': (0.15, 0.015, 0.33),
    'darmbein': (0.1, 0.67, -0.3), 'huefte': (0.15, 0.53, -0.34), 'sitzbein': (0.09, 0.6, -0.47),
    'knie': (0.18, 0.35, -0.19), 'sprunggelenk': (0.16, 0.15, -0.4), 'fesselH': (0.16, 0.045, -0.36),
    'hinterpfote': (0.16, 0.015, -0.32),
    'rute0': (0, 0.62, -0.5), 'rute1': (0, 0.53, -0.71), 'rute2': (0, 0.43, -0.91), 'rute3': (0, 0.33, -1.08),
    'hals0': (0, 0.66, 0.34), 'hals1': (0, 0.82, 0.47), 'genick': (0, 0.95, 0.56), 'schaedel': (0, 1.07, 0.64),
    'stopp': (0, 1.04, 0.76), 'nase': (0, 0.965, 0.935), 'kinn': (0, 0.915, 0.92), 'kiefer': (0, 0.925, 0.62),
    'auge': (0.06, 1.0, 0.75), 'ohr0': (0.065, 0.99, 0.6), 'ohr1': (0.15, 1.025, 0.49),
}
RUMPF = [  # [z, Rücken, Bauch, halbe Breite, Kiel]
    [-0.56, 0.62, 0.5, 0.05, 1.0],
    [-0.5, 0.66, 0.46, 0.1, 0.95],
    [-0.42, 0.69, 0.43, 0.14, 0.9],
    [-0.32, 0.7, 0.42, 0.15, 0.85],
    [-0.2, 0.69, 0.43, 0.132, 0.8],
    [-0.08, 0.7, 0.41, 0.132, 0.75],
    [0.04, 0.715, 0.37, 0.142, 0.68],
    [0.14, 0.73, 0.345, 0.15, 0.64],
    [0.23, 0.735, 0.35, 0.145, 0.64],
    [0.31, 0.72, 0.39, 0.125, 0.68],
    [0.38, 0.7, 0.47, 0.095, 0.78],
    [0.42, 0.69, 0.55, 0.06, 0.9],
]
KOPF = [  # Schädel und Oberkiefer: [z, oben, unten, halbe Breite, Kiel]
    [0.54, 1.02, 0.925, 0.05, 0.9],
    [0.59, 1.065, 0.905, 0.074, 0.9],
    [0.65, 1.078, 0.908, 0.082, 0.92],
    [0.71, 1.07, 0.918, 0.076, 0.95],
    [0.76, 1.045, 0.925, 0.062, 1.0],
    [0.81, 1.018, 0.93, 0.05, 1.0],
    [0.86, 0.998, 0.935, 0.043, 1.0],
    [0.9, 0.985, 0.938, 0.037, 1.0],
    [0.935, 0.97, 0.942, 0.024, 1.0],
]
KIEFER = [  # Unterkiefer
    [0.6, 0.928, 0.868, 0.066, 0.8],
    [0.66, 0.93, 0.875, 0.064, 0.85],
    [0.74, 0.932, 0.887, 0.05, 0.9],
    [0.82, 0.936, 0.9, 0.04, 0.95],
    [0.9, 0.939, 0.912, 0.03, 1.0],
    [0.925, 0.94, 0.918, 0.02, 1.0],
]
MUND = 0.66
HALS = [(0, 0.6, 0.3), (0, 0.7, 0.38), (0, 0.82, 0.465), (0, 0.92, 0.53), (0, 0.985, 0.575)]
HR = [0.125, 0.098, 0.078, 0.066, 0.06]
SCHWANZ = [(0, 0.62, -0.5), (0, 0.53, -0.71), (0, 0.43, -0.91), (0, 0.33, -1.08), (0, 0.27, -1.18)]
SR = [0.085, 0.062, 0.044, 0.026, 0.01]
# Bauchlinie für die Platten: Kinn, Kehle, Brust, Bauch, Schwanz
BAUCH = [(0, 0.9, 0.86), (0, 0.885, 0.66), (0, 0.76, 0.5), (0, 0.6, 0.4), (0, 0.42, 0.24), (0, 0.38, 0.05), (0, 0.43, -0.2),
         (0, 0.47, -0.45), (0, 0.45, -0.7), (0, 0.36, -0.92), (0, 0.27, -1.1), (0, 0.24, -1.2)]
# Rückenlinie für den Kamm (Hinterkopf, Hals, Rücken, Schwanz) und Zackenhöhe je Stelle
KAMM = [(0, 1.06, 0.6), (0, 1.0, 0.53), (0, 0.9, 0.45), (0, 0.8, 0.36), (0, 0.75, 0.22), (0, 0.735, 0.05), (0, 0.71, -0.15),
        (0, 0.7, -0.34), (0, 0.66, -0.5), (0, 0.575, -0.7), (0, 0.47, -0.9), (0, 0.36, -1.07), (0, 0.29, -1.17)]
AUGE = ((0.85, 0.12, 0.5), 0.12, (0.0185, 0.0115, 0.0108, 0.0036))
OHR = ((0.9, 0.2, 0.35), 0.03, 0.006)
HORN = ((0.045, 1.06, 0.6), (0.25, 0.35, -1.0))               # Hornansatz und Richtung (das Horn setzt das Spiel an)

# Flügel ausgebreitet (linke Seite): Schulter, Ellbogen, Handgelenk, Daumenspitze, drei Fingerspitzen, Haut an der Flanke
FL = {
    'S': (0.1, 0.73, 0.13), 'E': (0.4, 0.88, 0.03), 'H': (0.84, 1.0, 0.15), 'D': (0.87, 1.045, 0.235),
    'F1': (1.5, 1.02, 0.02), 'F2': (1.36, 0.95, -0.4), 'F3': (1.0, 0.88, -0.74),
    'B1': (0.12, 0.62, -0.08), 'B2': (0.17, 0.64, -0.3),
}
# Faltstellung: Richtung je Knochen und wohin die Oberseite der Haut zeigt. Der Oberarm liegt nach hinten auf der
# Flanke, der Unterarm steigt nach vorn zum Handgelenk über der Schulter, die Finger laufen von dort nach hinten; die
# Haut hängt unter Fingern und Oberarm an der Flanke herab, ihre Oberseite zeigt dabei zum Leib (so bleibt die Haut
# zwischen allen Streben auf derselben Seite, nur hinter dem Ellbogen legt sie sich in die Falte)
FALT = {
    8: ((0.22, -0.05, -0.97), (-1.0, 0.0, 0.0)),
    27: ((-0.03, 0.3, 0.95), (-1.0, 0.0, 0.0)),
    29: ((0.03, -0.1, -0.99), (-1.0, 0.0, 0.0)),
    30: ((0.045, -0.2, -0.98), (-1.0, 0.0, 0.0)),
    31: ((0.06, -0.28, -0.95), (-1.0, 0.0, 0.0)),
}


def polylinie(P, pts):
    """Abstand zur Linie und Bogenlänge des nächsten Punkts."""
    pts = np.array(pts, float)
    d = np.full(len(P), 9.0)
    s = np.zeros(len(P))
    seg = np.zeros(len(P), int)
    acc = 0.0
    for i in range(len(pts) - 1):
        a, v = pts[i], pts[i + 1] - pts[i]
        L = np.linalg.norm(v)
        u = np.clip(((P - a) @ v) / (L * L), 0, 1)
        dd = np.linalg.norm(P - (a + u[:, None] * v), axis=1)
        b = dd < d
        d[b] = dd[b]
        s[b] = acc + u[b] * L
        seg[b] = i
        acc += L
    return d, s, acc, seg


def linienpunkt(pts, s):
    pts = np.array(pts, float)
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    return np.array([np.interp(s, L, pts[:, c]) for c in range(3)])


def rahmen(d, n):
    d = einheit(np.array(d, float))
    n = np.array(n, float)
    n = einheit(n - d * (n @ d))
    return np.stack([d, n, np.cross(d, n)], 1)


def quat(R):
    """Drehmatrix -> Quaternion (x, y, z, w)."""
    w = np.sqrt(max(1e-12, 1 + R[0, 0] + R[1, 1] + R[2, 2])) / 2
    if w > 0.05:
        return [(R[2, 1] - R[1, 2]) / (4 * w), (R[0, 2] - R[2, 0]) / (4 * w), (R[1, 0] - R[0, 1]) / (4 * w), w]
    i = int(np.argmax(np.diag(R)))
    j, k = (i + 1) % 3, (i + 2) % 3
    s = np.sqrt(max(1e-12, 1 + R[i, i] - R[j, j] - R[k, k])) * 2
    q = [0.0, 0.0, 0.0, 0.0]
    q[i] = s / 4
    q[j] = (R[j, i] + R[i, j]) / s
    q[k] = (R[k, i] + R[i, k]) / s
    q[3] = (R[k, j] - R[j, k]) / s
    return q


def faltung():
    """Weltdrehungen je Flügelknochen (ausgebreitet -> angelegt), daraus die örtlichen Drehungen (Kind relativ zum
    Elternknochen) und die gefalteten Gelenkpunkte."""
    f = {k: np.array(v, float) for k, v in FL.items()}
    spitze = {8: f['E'] - f['S'], 27: f['H'] - f['E'], 29: f['F1'] - f['H'], 30: f['F2'] - f['H'], 31: f['F3'] - f['H']}
    # Oberseite der ausgebreiteten Haut: Normale der Ebene Schulter, Handgelenk, mittlerer Finger
    n0 = einheit(np.cross(f['F2'] - f['S'], f['H'] - f['S']))
    if n0[1] < 0:
        n0 = -n0
    W = {}
    for kn, v in spitze.items():
        d, n = FALT[kn]
        W[kn] = rahmen(d, n) @ rahmen(v, n0).T
    lokal = {8: W[8], 27: W[8].T @ W[27]}
    for kn in (29, 30, 31):
        lokal[kn] = W[27].T @ W[kn]
    E_ = f['S'] + W[8] @ spitze[8]
    H_ = E_ + W[27] @ spitze[27]
    gef = {'S': f['S'], 'E': E_, 'H': H_, 'F1': H_ + W[29] @ spitze[29], 'F2': H_ + W[30] @ spitze[30],
           'F3': H_ + W[31] @ spitze[31]}
    return W, lokal, gef, n0


def roehre(pts, radien, n=8, kappe=True):
    """Röhre durch Punkte (je Punkt ein Ring), an den Enden geschlossen. Gibt (P, T, t) mit t = Anteil der Länge."""
    pts = np.array(pts, float)
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    P, T, tt = [], [], []
    ref = np.array([0.0, 1.0, 0.0])
    for i, p in enumerate(pts):
        d = einheit(pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)])
        if abs(d @ ref) > 0.9:
            ref = np.array([1.0, 0.0, 0.0])
        u = einheit(np.cross(d, ref))
        w = np.cross(d, u)
        for j in range(n):
            a = 2 * np.pi * j / n
            P.append(p + radien[i] * (np.cos(a) * u + np.sin(a) * w))
            tt.append(L[i] / L[-1])
    for i in range(len(pts) - 1):
        for j in range(n):
            a0, a1 = i * n + j, i * n + (j + 1) % n
            T += [(a0, a1 + n, a1), (a0, a0 + n, a1 + n)]
    if kappe:
        for i, sgn in ((0, 1), (len(pts) - 1, -1)):
            c = len(P)
            d = einheit(pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)])
            P.append(pts[i] - sgn * d * radien[i] * 0.6)
            tt.append(L[i] / L[-1])
            for j in range(n):
                a0, a1 = i * n + j, i * n + (j + 1) % n
                T.append((c, a1, a0) if sgn > 0 else (c, a0, a1))
    return np.array(P), np.array(T), np.array(tt)


def kugel(c, r, n=8):
    P, T = [], []
    for i in range(n // 2 + 1):
        th = np.pi * i / (n // 2)
        for j in range(n):
            ph = 2 * np.pi * j / n
            P.append(np.array(c) + r * np.array([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)]))
    for i in range(n // 2):
        for j in range(n):
            a0, a1 = i * n + j, i * n + (j + 1) % n
            T += [(a0, a1, a1 + n), (a0, a1 + n, a0 + n)]
    return np.array(P), np.array(T)


def bogen(a, b, zu, zug, n):
    """Hinterrand zwischen zwei Spitzen: nach innen gewölbt (Richtung zu, Anteil zug), ohne Endpunkt b."""
    a, b, zu = (np.array(v, float) for v in (a, b, zu))
    m = (a + b) / 2
    c = m + (zu - m) * zug * 2
    return [(1 - t) ** 2 * a + 2 * (1 - t) * t * c + t * t * b for t in np.linspace(0, 1, n, endpoint=False)]


def innen(Q, poly):
    """Gerade-ungerade-Regel: liegen die Punkte Q (2D) im Vieleck poly?"""
    x, y = Q[:, 0], Q[:, 1]
    r = np.zeros(len(Q), bool)
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]
        xj, yj = poly[j]
        c = ((yi > y) != (yj > y)) & (x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi)
        r ^= c
        j = i
    return r


def fluegel(name, ao_):
    """Flügel als eigenes Netz: Arm, Finger, Daumenkralle und die Flughaut (Doppelschicht mit Rand), beide Seiten."""
    from scipy.spatial import Delaunay
    f = {k: np.array(v, float) for k, v in FL.items()}
    S, E, H = f['S'], f['E'], f['H']
    # --- Umriss der Haut: vorn vor dem Arm (Flughaut zwischen Schulter und Handgelenk), längs des ersten Fingers,
    #     Bögen am Hinterrand, innen an der Flanke zurück zur Schulter
    vorn = [S + np.array([0.01, 0.02, 0.05]), np.array([0.4, 0.9, 0.1]), H + np.array([0.0, 0.01, 0.035])]
    # Zu jedem Randpunkt, an welchem Knochen er festhängt (None: freier Rand); daraus werden unten die Gewichte
    rand, lab = [], []
    for i in range(len(vorn) - 1):
        for t in np.linspace(0, 1, 5, endpoint=False):
            rand.append(vorn[i] * (1 - t) + vorn[i + 1] * t)
            lab.append('rumpf' if i == 0 and t == 0 else None)
    for t in np.linspace(0, 1, 10, endpoint=False):                                       # erster Finger (Vorderkante)
        rand.append(H * (1 - t) + f['F1'] * t)
        lab.append(27 if t == 0 else 29)
    for a_, b_, zu_, zug_, n_, kn_ in ((f['F1'], f['F2'], H, 0.2, 9, 29), (f['F2'], f['F3'], H, 0.24, 10, 30),
                                       (f['F3'], f['B2'], E, 0.3, 12, 31)):
        bb = bogen(a_, b_, zu_, zug_, n_)
        rand += bb
        lab += [kn_] + [None] * (len(bb) - 1)
    for t in np.linspace(0, 1, 4, endpoint=False):                                        # an der Flanke
        rand.append(f['B2'] * (1 - t) + f['B1'] * t)
        lab.append('rumpf')
    for t in np.linspace(0, 1, 4, endpoint=False):
        rand.append(f['B1'] * (1 - t) + vorn[0] * t)
        lab.append('rumpf')
    rand = np.array(rand)
    # Ebene der Haut (Mitte, zwei Achsen, Normale nach oben)
    c0 = rand.mean(0)
    _, _, Vt = np.linalg.svd(rand - c0)
    eu, ev, en = Vt[0], Vt[1], Vt[2]
    if en[1] < 0:
        en = -en
    ev = np.cross(en, eu)
    zwei = lambda Q: np.stack([(Q - c0) @ eu, (Q - c0) @ ev], 1)
    poly = zwei(rand)
    # Innere Punkte: Gitter mit versetzten Reihen, dazu Punkte längs der Streben (Arm, Finger)
    lo, hi = poly.min(0), poly.max(0)
    g = []
    dx = 0.064
    for j, v in enumerate(np.arange(lo[1], hi[1], dx * 0.87)):
        for u in np.arange(lo[0] + (dx / 2 if j % 2 else 0), hi[0], dx):
            g.append((u, v))
    g = np.array(g)
    streben = [((S, E), 8), ((E, H), 27), ((H, f['F2']), 30), ((H, f['F3']), 31)]
    sp_, splab = [], []
    for (a, b), kn in streben:
        n = max(2, int(np.linalg.norm(b - a) / 0.045))
        for t in np.linspace(0, 1, n + 1)[1:-1]:
            sp_.append(a * (1 - t) + b * t)
            splab.append(kn)
    sp2 = zwei(np.array(sp_))
    # Gitterpunkte zu nah am Rand oder an den Streben fallen weg
    def abstand(Q, R):
        return np.min(np.linalg.norm(Q[:, None, :] - R[None, :, :], axis=2), 1)
    g = g[innen(g, poly)]
    g = g[(abstand(g, poly) > dx * 0.45) & (abstand(g, sp2) > dx * 0.4)]
    drin = innen(sp2, poly)
    sp2 = sp2[drin]
    splab = [l for l, d in zip(splab, drin) if d]
    Q2 = np.concatenate([poly, sp2, g])
    tri = Delaunay(Q2).simplices
    m2 = Q2[tri].mean(1)
    tri = tri[innen(m2, poly)]
    # Dreiecke außen an konkaven Stellen (alle Ecken auf dem Rand, Schwerpunkt außerhalb) sind schon weg; Splitter
    # am Rand (sehr flach) ebenso
    A2 = Q2[tri]
    e1, e2 = A2[:, 1] - A2[:, 0], A2[:, 2] - A2[:, 0]
    fl2 = np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]) / 2
    lang = np.max(np.linalg.norm(A2 - np.roll(A2, 1, 1), axis=2), 1)
    tri = tri[fl2 > 0.02 * lang * lang]
    # zurück in 3D: Punkte des Rands und der Streben wie gebaut, die übrigen in der Ebene; dazu die Wölbung (die Haut
    # hängt zwischen den Streben etwas durch)
    M3 = np.concatenate([rand, np.array(sp_)[innen(zwei(np.array(sp_)), poly)],
                         c0 + g[:, :1] * eu + g[:, 1:2] * ev])
    nr = len(rand)
    alle_streben = [(S, E), (E, H), (H, f['F1']), (H, f['F2']), (H, f['F3']), (S, f['B1']), (f['B1'], f['B2'])]
    ds = np.full(len(M3), 9.0)
    for a, b in alle_streben:
        v = b - a
        u = np.clip(((M3 - a) @ v) / (v @ v), 0, 1)
        ds = np.minimum(ds, np.linalg.norm(M3 - (a + u[:, None] * v), axis=1))
    M3 = M3 - en * np.minimum(0.055, 0.22 * ds)[:, None]
    # Kanten des Rands (nur an einem Dreieck)
    from collections import Counter
    kanten = Counter()
    for t in tri:
        for i in range(3):
            a, b = t[i], t[(i + 1) % 3]
            kanten[(min(a, b), max(a, b))] += 1
    # Umlaufsinn: Oberseite (Normale nach oben)
    A3 = M3[tri]
    nn = np.cross(A3[:, 1] - A3[:, 0], A3[:, 2] - A3[:, 0])
    tri = np.where((nn @ en < 0)[:, None], tri[:, ::-1], tri)
    dick = 0.0045 + 0.004 * sstep(0.25, 0.0, ds)                                          # an den Streben dicker
    nM = len(M3)
    PO = M3 + en * dick[:, None]
    PU = M3 - en * dick[:, None]
    PH = np.concatenate([PO, PU])
    TH = [tri, tri[:, ::-1] + nM]
    rk = []
    for (a, b), c in kanten.items():
        if c == 1:
            # Richtung so, dass die Randfläche nach außen zeigt: Kante im Dreieck finden
            t = tri[np.any(tri == a, 1) & np.any(tri == b, 1)][0]
            i = list(t).index(a)
            if t[(i + 1) % 3] != b:
                a, b = b, a
            rk += [(a, b + nM, b), (a, a + nM, b + nM)]
    TH.append(np.array(rk))
    TH = np.concatenate(TH)
    # --- Streben als Röhren: Oberarm, Unterarm, Finger, Daumen; Knöchel an Ellbogen und Handgelenk
    teile = []

    def teil(P, T, knochen, art):
        teile.append((P, T, knochen, art))
    P, T, t = roehre([S, (S + E) / 2, E], [0.04, 0.032, 0.026], n=8)
    teil(P, T, [(8, 1 - 0.5 * sstep(0.8, 1.0, t)), (27, 0.5 * sstep(0.8, 1.0, t))], 'arm')
    P, T, t = roehre([E, (E + H) / 2, H], [0.026, 0.021, 0.019], n=8)
    teil(P, T, [(27, 1 - 0.5 * sstep(0.2, 0.0, t)), (8, 0.5 * sstep(0.2, 0.0, t))], 'arm')
    P, T = kugel(E, 0.03, 10)
    teil(P, T, [(8, 0.5), (27, 0.5)], 'arm')
    P, T = kugel(H, 0.025, 10)
    teil(P, T, [(27, 1.0)], 'arm')
    for kn, k in ((29, 'F1'), (30, 'F2'), (31, 'F3')):
        a, b = H, f[k]
        P, T, t = roehre([a + (b - a) * s for s in (0.0, 0.3, 0.7, 1.0)], [0.017, 0.013, 0.009, 0.004], n=6)
        teil(P, T, [(kn, 1 - 0.5 * sstep(0.12, 0.0, t)), (27, 0.5 * sstep(0.12, 0.0, t))], 'finger')
    P, T, t = roehre([H, H + (f['D'] - H) * 0.5, f['D']], [0.015, 0.011, 0.002], n=8)
    teil(P, T, [(27, np.ones(len(P)))], 'kralle')
    # --- Haut: Gewichte als harmonische Funktion über die Haut (seit 16.30): Jeder Knochen hält seine Strebe (Rand
    #     und Strebenpunkte), dazwischen fließen die Gewichte so glatt wie möglich (Laplace mit Kotangens-Gewichten auf
    #     dem ebenen Netz). Um ein Gelenk herum ändern sie sich dann gleichmäßig mit dem Winkel – beim Falten schiebt
    #     sich die Haut wie ein Fächer zusammen, statt dort, wo zwei Knochen sich die Haut teilen, umzuklappen
    import scipy.sparse as sps
    from scipy.sparse.linalg import spsolve
    labels = lab + splab + [None] * len(g)
    keys = ['rumpf', 8, 27, 29, 30, 31]
    n2 = len(Q2)
    I_, J_, C_ = [], [], []
    for k in range(3):
        i, j, o = tri[:, k], tri[:, (k + 1) % 3], tri[:, (k + 2) % 3]
        a2, b2 = Q2[i] - Q2[o], Q2[j] - Q2[o]
        cr = np.abs(a2[:, 0] * b2[:, 1] - a2[:, 1] * b2[:, 0])
        ct = 0.5 * (a2 * b2).sum(1) / np.maximum(cr, 1e-12)
        I_ += [i, j]
        J_ += [j, i]
        C_ += [ct, ct]
    Am = sps.coo_matrix((np.concatenate(C_), (np.concatenate(I_), np.concatenate(J_))), shape=(n2, n2)).tocsr()
    Lp = (sps.diags(np.asarray(Am.sum(1)).ravel()) - Am).tocsr()
    benutzt = np.zeros(n2, bool)
    benutzt[np.unique(tri)] = True
    fest = np.array([l is not None for l in labels]) & benutzt
    fi, ci = np.nonzero(~fest & benutzt)[0], np.nonzero(fest)[0]
    X = np.zeros((n2, len(keys)))
    for i in ci:
        X[i, keys.index(labels[i])] = 1
    rhs = -(Lp[fi][:, ci] @ X[ci])
    Lff = Lp[fi][:, fi].tocsc()
    for c in range(len(keys)):
        X[fi, c] = spsolve(Lff, rhs[:, c])
    for i in np.nonzero(~benutzt)[0]:
        j = np.nonzero(benutzt)[0][np.argmin(np.linalg.norm(Q2[benutzt] - Q2[i], axis=1))]
        X[i] = X[j]
    X = np.clip(X, 0, None)
    X /= X.sum(1, keepdims=True)
    # Ausgleich für das lineare Mischen der Knochen: Zwei Knochen, die sich beim Falten weit gegeneinander drehen
    # (Unterarm und letzter Finger gut 80 Grad), mischen bei halben Gewichten nicht die halbe Drehung, sondern springen
    # dort schnell von einer zur anderen – die Haut in der Mitte des Fächers klappt um. Darum je Punkt die Gewichte
    # gegenüber dem stärksten Knochen so verbiegen, dass der Winkel gleichmäßig mitwandert (Anteil t -> Drehung t*th)
    Wf_ = faltung()[0]
    Rw = {'rumpf': np.eye(3), 8: Wf_[8], 27: Wf_[27], 29: Wf_[29], 30: Wf_[30], 31: Wf_[31]}
    th = np.array([[np.arccos(np.clip((np.trace(Rw[a].T @ Rw[b]) - 1) / 2, -1, 1)) for b in keys] for a in keys])
    Y = np.zeros_like(X)
    for i in range(n2):
        a = int(X[i].argmax())
        for b in range(len(keys)):
            if b == a:
                Y[i, b] = 1.0
            elif X[i, b] > 0:
                t, T_ = X[i, b] / (X[i, a] + X[i, b]), th[a, b]
                Y[i, b] = t / (1 - t) if T_ < 1e-3 else np.sin(t * T_) / max(np.sin((1 - t) * T_), 1e-9)
    X = Y / Y.sum(1, keepdims=True)
    X = np.concatenate([X, X])
    Wn = {kn: X[:, c] for c, kn in enumerate(keys)}
    rumpf = Wn.pop('rumpf')
    hz = sstep(-0.05, -0.28, PH[:, 2])
    Wn[1] = rumpf * (1 - hz)
    Wn[12] = rumpf * hz
    # --- alles zusammen (linke Seite), dann gespiegelt
    PL, TL, WL, art = [PH], [TH], [], []
    tot = sum(Wn.values())
    WL.append({k: v / tot for k, v in Wn.items()})
    art.append(np.full(len(PH), 'haut', object))
    off = len(PH)
    for P, T, kn, a in teile:
        PL.append(P)
        TL.append(T + off)
        w = {}
        for k, v in kn:
            w[k] = np.broadcast_to(np.asarray(v, float), (len(P),)).copy()
        WL.append(w)
        art.append(np.full(len(P), a, object))
        off += len(P)
    P = np.concatenate(PL)
    T = np.concatenate(TL)
    art = np.concatenate(art)
    alle = sorted({k for w in WL for k in w})
    Wm = {k: np.concatenate([w.get(k, np.zeros(len(PL[i]))) for i, w in enumerate(WL)]) for k in alle}
    spiegel = {8: 9, 27: 28, 29: 32, 30: 33, 31: 34, 1: 1, 12: 12}
    P2 = np.concatenate([P, P * np.array([-1, 1, 1])])
    T2 = np.concatenate([T, T[:, ::-1] + len(P)])
    W2 = {}
    for k in alle:
        W2['L%d' % k] = np.concatenate([Wm[k], np.zeros(len(P))]).astype(np.float32)
        W2['R%d' % spiegel[k]] = W2.get('R%d' % spiegel[k], np.zeros(2 * len(P), np.float32)) + np.concatenate([np.zeros(len(P)), Wm[k]]).astype(np.float32)
    nummern = {}
    for k in alle:
        nummern['L%d' % k] = k
        nummern['R%d' % spiegel[k]] = spiegel[k]
    # Rumpf und Hüfte beider Seiten zusammenlegen
    for k in (1, 12):
        W2['L%d' % k] = W2['L%d' % k] + W2.pop('R%d' % k)
    nummern = {k: v for k, v in nummern.items() if k in W2}
    bi, bw8 = gewichte(W2, nummern)
    art2 = np.concatenate([art, art])
    # --- Masken: Haut (Flughaut, innen heller zum Licht), Adern (dunklere Linien vom Handgelenk in die Haut),
    #     Rand (dunkler Saum am Hinterrand), Arm (Knochen der Streben), Kralle
    N2 = normalen(P2, T2)
    haut = (art2 == 'haut').astype(float)
    Pl = np.abs(P2[:, 0])[:, None] * np.array([1, 0, 0]) + P2 * np.array([0, 1, 1])
    adern = np.zeros(len(P2))
    for zz in (0.33, 0.66):
        for a, b in ((f['F1'], f['F2']), (f['F2'], f['F3'])):
            q = a * (1 - zz) + b * zz
            v = q - H
            u = np.clip(((Pl - H) @ v) / (v @ v), 0, 1)
            d = np.linalg.norm(Pl - (H + u[:, None] * v), axis=1)
            adern = np.maximum(adern, sstep(0.012, 0.004, d) * sstep(0.1, 0.3, u) * sstep(1.0, 0.8, u))
    adern *= haut
    # Saum: Abstand zum Hinterrand (Bögen) klein
    hinten = np.array(bogen(f['F1'], f['F2'], H, 0.2, 9) + bogen(f['F2'], f['F3'], H, 0.24, 10) + bogen(f['F3'], f['B2'], E, 0.3, 12))
    dh = np.min(np.linalg.norm(Pl[:, None, :] - hinten[None, :, :], axis=2), 1)
    saum = sstep(0.05, 0.012, dh) * haut
    unten = sstep(0.1, -0.4, N2[:, 1]) * haut
    masken = {'unten': unten, 'adern': adern, 'saum': saum, 'arm': (art2 == 'arm') + 0.0 + (art2 == 'finger') * 0.85,
              'kralle': (art2 == 'kralle') + 0.0, 'ao': np.ones(len(P2)) * (1 - 0.25 * (art2 != 'haut'))}
    masken = {k: np.clip(v, 0, 1).astype(np.float32) for k, v in masken.items()}
    speichern(name, P2, T2, bi, bw8, masken)
    return P2, T2, bi, bw8


def bau():
    name = 'flugdrache'
    g = {k: np.array(v, float) for k, v in G.items()}
    an0, adreh, amasse = AUGE
    AN = einheit(an0)
    _u0 = einheit(np.cross((0, 1, 0), AN))
    _v0 = np.cross(AN, _u0)
    AU = einheit(np.cos(adreh) * _u0 + np.sin(adreh) * _v0)
    AV = np.cross(AN, AU)
    on0, ro_m, ro_s = OHR
    ON = einheit(on0)
    yl = lambda zz: np.interp(zz, [r[0] for r in KOPF], [r[2] for r in KOPF])

    F = Feld((0, -0.01, -1.24), (0.34, 1.16, 0.97), h=0.005)
    ZACKEN = []                                                        # (Fuß, Spitze, Radius) für die Maske

    def zacke(p, q, r, k=0.012):
        F.kegel(p, q, r, 0.003, k=k, flach=((1, 0, 0), 0.32))
        ZACKEN.append((np.array(p, float), np.array(q, float), r))

    # --- Rumpf: tiefe Brust, schmale Taille, kräftige Keulen
    F.spanten(RUMPF, k=0.0)
    F.ellipsoid((0.11, 0.6, -0.36), (0.075, 0.12, 0.13), k=0.05)                                  # Keule
    F.muskel((0.07, 0.72, 0.2), (0.09, 0.71, 0.04), 0.05, 0.035, k=0.05)                         # Flügelansatz
    # --- Hals in leichtem S
    for i in range(len(HALS) - 1):
        F.kegel(HALS[i], HALS[i + 1], HR[i], HR[i + 1], k=0.05 if i == 0 else 0.03, fx=0.92)
    # --- Kopf: Schädel, Augenwülste, Backen, Hornansätze, Nüstern
    F.spanten(KOPF, k=0.03)
    ea = g['auge']
    F.ellipsoid((ea[0] - 0.01, ea[1] + 0.03, ea[2] - 0.005), (0.024, 0.013, 0.045), k=0.02)   # Augenwulst
    F.ellipsoid((0.062, 0.935, 0.62), (0.03, 0.04, 0.055), k=0.03)                               # Backe
    hb, hr_ = np.array(HORN[0]), einheit(HORN[1])
    F.kegel(hb - hr_ * 0.01, hb + hr_ * 0.035, 0.022, 0.016, k=0.02)                             # Hornansatz
    F.ellipsoid((0.017, 0.973, 0.92), (0.008, 0.006, 0.011), k=0.004, weg=True)                  # Nüstern
    for dz in (0.0, 0.03):                                                                          # Wangendornen
        zacke((0.075, 0.93, 0.6 - dz), (0.115, 0.91, 0.555 - dz), 0.014, k=0.008)
    # --- Ohrfächer: flach, spitz nach hinten
    o0, o1 = g['ohr0'], g['ohr1']
    om = (o0 + o1) / 2
    F.kegel(o0, om, ro_m, ro_m * 0.8, k=0.015, flach=(ON, 0.3))
    F.kegel(om, o1, ro_m * 0.8, ro_s, k=0.006, flach=(ON, 0.3))
    # --- Läufe: vorn Schulterblatt, Oberarm, Ellbogen, Unterarm, Hand mit drei Zehen; hinten Keule, Knie, Unter-
    #     schenkel, Sprunggelenk, Mittelfuß, drei Zehen
    s, e, hg, fv, pv = g['schulter'], g['ellbogen'], g['handgelenk'], g['fesselV'], g['vorderpfote']
    F.muskel(g['schulterblatt'], s, 0.055, 0.1, k=0.05)
    F.kegel(s, e, 0.072, 0.052, k=0.05, fx=0.92)
    F.kegel(e, hg, 0.048, 0.032, k=0.035)
    F.kegel(hg, fv, 0.032, 0.03, k=0.02)
    hu, k_, sg, fh, ph = g['huefte'], g['knie'], g['sprunggelenk'], g['fesselH'], g['hinterpfote']
    F.muskel(g['darmbein'], hu, 0.075, 0.12, k=0.05)
    F.kegel(hu, k_, 0.095, 0.062, k=0.05, fx=0.95)
    F.kegel(k_, sg, 0.058, 0.034, k=0.035)
    F.kegel(sg, fh, 0.034, 0.03, k=0.02)
    ZEHEN = []
    for fuss, winkel, lang in ((fv, (-0.42, 0.0, 0.42), 0.075), (fh, (-0.36, 0.0, 0.36), 0.085)):
        for w in winkel:
            dz = np.array([np.sin(w), 0, np.cos(w)])
            a = np.array([fuss[0], 0.03, fuss[2]])
            b = a + dz * lang + np.array([0, -0.018, 0])
            F.kegel(a, b, 0.02, 0.009, k=0.012)
            ZEHEN.append((b, dz))
    # --- Schwanz: lang und spitz
    for i in range(len(SCHWANZ) - 1):
        F.kegel(SCHWANZ[i], SCHWANZ[i + 1], SR[i], SR[i + 1], k=0.03 if i == 0 else 0.01)
    # --- Rückenkamm: flache Zacken vom Hinterkopf bis zur Schwanzspitze, auf dem Rücken am größten
    _, _, Lk, _ = polylinie(np.zeros((1, 3)), KAMM)
    for sk in np.arange(0.05, Lk - 0.03, 0.062):
        p = linienpunkt(KAMM, sk)
        t = einheit(linienpunkt(KAMM, min(Lk, sk + 0.01)) - linienpunkt(KAMM, max(0, sk - 0.01)))
        auf = einheit(np.array([0, -t[2], t[1]]) * -1)                                     # nach oben, quer zur Linie
        if auf[1] < 0:
            auf = -auf
        rel = sk / Lk
        h = 0.03 + 0.03 * np.sin(np.pi * min(1, rel * 1.6)) * (1 - 0.6 * rel)
        zacke(p - auf * 0.01, p + auf * h - t * h * 0.55, 0.018 + 0.012 * (1 - rel))
    # --- Sohlen flach auf dem Boden
    F.ellipsoid((0, -1.0, 0.0), (3.0, 1.0, 3.0), k=0.006, weg=True)

    (P, T, N), (PS, TS, NS) = F.netz(ziel=5600, glatt=2, weitere=(560,))
    A_ = ao(P, T, N)

    # --- Knochengewichte ------------------------------------------------------------------------------------------------
    LAEUFE = {
        'F': ([(0.1, 0.62, s[2] - 0.02), s, e, hg, fv, (pv[0], 0.012, pv[2] + 0.07)], [0.1, 0.085, 0.06, 0.045, 0.04, 0.04]),
        'B': ([(0.11, hu[1] + 0.06, hu[2] - 0.01), hu, k_, sg, fh, (ph[0], 0.012, ph[2] + 0.08)], [0.12, 0.11, 0.07, 0.045, 0.04, 0.04]),
    }
    r0, r1, r2, r3 = (np.array(SCHWANZ[i], float) for i in range(4))
    TEILE = {
        'laeufe': LAEUFE, 'bein_y': (0.5, 0.42), 'unten_y': (0.4, 0.34), 'bein_x': (0.05, 0.1),
        'rute': [r0, r1, r2, np.array(SCHWANZ[4], float)], 'rute_d': (0.11, 0.09), 'rute_z': (-0.44, -0.5),
        'ohr': (o0, o1, ro_m * 0.9, ro_s),
        'kopf': (g['genick'], g['nase'], (0.5, 0.56), (0.2, 0.16), (0.82, 0.88)),
        'hals': ((0, 0.6, 0.28), (0, g['genick'][1], g['genick'][2]), 0.26),
        'becken': (-0.16, -0.3), 'brust': ((-0.05, 0.05), (0.32, 0.24), (0.55, 0.48)),
    }

    def gewichte_drache(Q):
        W, info = gewichte_tier(Q, TEILE)
        # Flügelansatz auf dem Rücken geht etwas mit dem Oberarm
        for sx, kn in ((1, 'armL'), (-1, 'armR')):
            d = np.linalg.norm((Q - np.array([0.09 * sx, 0.72, 0.12])) * np.array([1, 1.4, 0.8]), axis=1)
            w = 0.35 * sstep(0.07, 0.03, d) * (Q[:, 0] * sx > 0.03)
            for k in list(W.keys()):
                W[k] = (W[k] * (1 - w)).astype(np.float32)
            W[kn] = w.astype(np.float32)
        return W, info

    W, info = gewichte_drache(P)
    bi, bw8 = gewichte(W, KN2)
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    ax_ = np.abs(x)
    nx_, ny, nz_ = N[:, 0], N[:, 1], N[:, 2]

    # --- Farbmasken (Reihenfolge = Mischfolge im Spiel) ------------------------------------------------------------------
    beine = np.clip(info['beine'] * 1.4, 0, 1)
    kopf = np.clip(info['kopf'], 0, 1)
    # Rückenrichtung je Stelle (quer zur Bauchlinie nach oben); Bauch zeigt dagegen
    db, sb, Lb, segb = polylinie(P, BAUCH)
    BA = np.array(BAUCH, float)
    tang = np.array([einheit(BA[i + 1] - BA[i]) for i in range(len(BA) - 1)])[segb]
    rueck = np.stack([np.zeros(len(P)), -tang[:, 2], tang[:, 1]], 1) * -1
    rueck[rueck[:, 1] < 0] *= -1
    nd = np.einsum('ij,ij->i', N, rueck)
    bauch = sstep(-0.3, -0.75, nd) * (1 - beine) * sstep(0.15, 0.08, db + 0.0) * (1 - info['rute'] * 0.0)
    fuge = bauch * sstep(0.62, 0.86, np.abs(np.sin(np.pi * sb / 0.05)))
    ruecken = sstep(0.25, 0.85, nd) * (1 - kopf * 0.3)
    # Schuppenflecken: Zellen um zufällige Punkte, jede mit eigener Helligkeit
    from scipy.spatial import cKDTree
    rng = np.random.default_rng(30)
    zellen = P[rng.choice(len(P), len(P) // 5, replace=False)]
    _, ji = cKDTree(zellen).query(P)
    flecken = rng.random(len(zellen))[ji] * (1 - bauch) * 0.8
    kamm = np.zeros(len(P))
    for p0, p1, r in ZACKEN:
        for sx in (1, -1):
            a = p0 * np.array([sx, 1, 1])
            v = (p1 - p0) * np.array([sx, 1, 1])
            u = np.clip(((P - a) @ v) / (v @ v), 0, 1)
            dd = np.linalg.norm(P - (a + u[:, None] * v), axis=1)
            kamm = np.maximum(kamm, sstep(r * (1 - u) + 0.012, r * (1 - u) + 0.003, dd) * sstep(0.15, 0.4, u))
    kamm = np.maximum(kamm, sstep(0.03, 0.012, np.linalg.norm(P - hb * np.array([1, 1, 1]), axis=1) - 0.0) * 0.0)
    krallen = np.zeros(len(P))
    for b, dz in ZEHEN:
        for sx in (1, -1):
            q = b * np.array([sx, 1, 1])
            krallen = np.maximum(krallen, sstep(0.03, 0.012, np.linalg.norm(P - q, axis=1)))
    krallen *= beine
    maul = sstep(MUND - 0.02, MUND + 0.02, z) * sstep(-0.6, -0.85, ny) * sstep(0.04, 0.02, ax_) * sstep(yl(z) + 0.025, yl(z) + 0.008, y) * kopf
    schwarz = np.zeros(len(P))
    for sx in (1, -1):
        de = np.linalg.norm(P - g['auge'] * np.array([sx, 1, 1]), axis=1)
        schwarz = np.maximum(schwarz, 0.8 * sstep(amasse[0] * 1.5, amasse[0] * 1.1, de) * kopf)
        dn = np.linalg.norm((P - np.array([0.017 * sx, 0.973, 0.92])) / np.array([1, 1, 1.2]), axis=1)
        schwarz = np.maximum(schwarz, sstep(0.016, 0.009, dn) * kopf)
    masken = {'flecken': flecken, 'ruecken': ruecken, 'bauch': bauch, 'fuge': fuge, 'kamm': kamm, 'krallen': krallen,
              'maul': maul, 'schwarz': np.clip(schwarz, 0, 1), 'ao': A_}
    masken = {k: np.clip(v, 0, 1).astype(np.float32) for k, v in masken.items()}

    # --- Augen: seitlich unter dem Wulst, Pupille ein senkrechter Schlitz
    AUGE_A, AUGE_B, IRIS, PUPILLE = amasse
    mitte = augen(P, T, N, g['auge'], AN, AU, AV, (AUGE_A, AUGE_B, IRIS, PUPILLE, 16), name + 'auge', oben=0.8, unten=0.7,
                  spalt=(0.45, 2.6))

    # --- Skelett für das Spiel: Knochen 0–26 wie die anderen Vierbeiner, 8 und 9 die Oberarme der Flügel, dazu 27 und
    #     28 (Unterarme) und 29–34 (Finger)
    f = {k: np.array(v, float) for k, v in FL.items()}
    SKELETT = skelett(g, mitte, koerper=(0, 0.62, 0), becken=(0, 0.66, -0.22), brust=(0, 0.5, 0.16), fluegel=tuple(f['S']))
    SKELETT += [[sp(f['E']), 8], [sp(f['E'], -1), 9]]
    SKELETT += [[sp(f['H']), 27]] * 3 + [[sp(f['H'], -1), 28]] * 3
    Wf, lokal, gef, n0 = faltung()
    spiegelq = lambda q: [q[0], -q[1], -q[2], q[3]]
    FALTEN = {}
    for kn, kr in ((8, 9), (27, 28), (29, 32), (30, 33), (31, 34)):
        q = [round(float(c), 5) for c in quat(lokal[kn])]
        FALTEN[str(kn)] = q
        FALTEN[str(kr)] = spiegelq(q)
    rnd = lambda q: [round(float(c), 4) for c in q]
    ANKER = {
        'auge': [sp(mitte), AN.tolist(), AU.tolist(), AV.tolist(), AUGE_A, AUGE_B, IRIS, PUPILLE],
        'stopp': sp(g['stopp']), 'kiefer': sp(g['kiefer']), 'nase': sp(g['nase']), 'kinn': sp(g['kinn']),
        'zunge': rnd((0, yl(MUND + 0.05) + 0.01, MUND + 0.05)), 'mund': round(MUND, 4),
        'maul': rnd((0, 0.93, 0.94)), 'horn': [rnd(hb), rnd(hr_)],
        'ohr': [sp(o0), sp(o1), ON.tolist()],
        'pfoteV': rnd(pv) + [round(float(pv[2] + 0.07), 4)], 'pfoteH': rnd(ph) + [round(float(ph[2] + 0.08), 4)],
        'stirn': rnd((0, 1.06, 0.72)), 'krone': rnd((0, 1.085, 0.64)),
        'hals': rnd((0, 0.76, 0.42)) + [0.1],
        'rute': [rnd(r0), rnd(r1), rnd(r2), rnd(r3)], 'spitze': rnd(SCHWANZ[4]),
        'kamm': [rnd(p) for p in KAMM],
        'fluegel': {k: rnd(v) for k, v in FL.items()}, 'gefaltet': {k: rnd(v) for k, v in gef.items()},
    }
    GELENKE = {k: rnd(v) for k, v in g.items()}
    speichern(name, P, T, bi, bw8, masken, extra={'skelett': SKELETT, 'anker': ANKER, 'gelenke': GELENKE, 'falten': FALTEN})

    # --- Schattenmodell: gröbere Fassung derselben Hülle mit denselben Gewichten
    WS, _ = gewichte_drache(PS)
    bis, bws = gewichte(WS, KN2)
    speichern(name + 'schatten', PS, TS, bis, bws, {'ao': np.ones(len(PS), np.float32)})

    # --- Unterkiefer
    J = Feld((0, 0.85, KIEFER[0][0] - 0.05), (0.09, 0.96, KIEFER[-1][0] + 0.03), h=0.0025)
    J.spanten(KIEFER)
    J.ellipsoid(g['kinn'], (0.02, 0.012, 0.016), k=0.008)
    PJ, TJ, NJ = J.netz(ziel=320, glatt=1)
    AJ = ao(PJ, TJ, NJ, dist=0.05)
    bij = np.full((len(PJ), 4), 0, np.uint8)
    bij[:, 0] = 11
    bwj = np.zeros((len(PJ), 4), np.int32)
    bwj[:, 0] = 255
    mj = {'bauch': sstep(0.0, 0.6, -NJ[:, 1]),
          'maul': sstep(0.6, 0.9, NJ[:, 1]) * sstep(0.035, 0.02, np.abs(PJ[:, 0])),
          'ao': AJ}
    speichern(name + 'kiefer', PJ, TJ, bij, bwj, {k: np.clip(v, 0, 1).astype(np.float32) for k, v in mj.items()})

    # --- Flügel
    fluegel(name + 'fluegel', A_)

    if os.environ.get('GERUEST'):
        with open(os.environ['GERUEST'].replace('.json', '-' + name + '.json'), 'w') as fo:
            json.dump({'punkte': GELENKE, 'knochen': KNOCHEN, 'auge': sp(mitte), 'fluegel': ANKER['fluegel'],
                       'gefaltet': ANKER['gefaltet']}, fo)


bau()
