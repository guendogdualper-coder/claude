# Großdrache (seit 16.77): ein Körper aus einem Stück für alle Boss-Drachen (Weltendrache Ignar, Aelvyr, Urdrache Vharak,
# Brutmutter Ishra, Vorr, Vulkhar, Brakkar, Kaelos, Vindrakor). Bis 16.76 waren sie aus Röhren, Kugeln und Kästchen
# zusammengesetzt: ein aufrechter Rohrhals wie bei einem Seepferd, Kugelschultern, Stiefelfüße, Bretter als Flügel.
# Vorbild sind große Echsen (Waran, Krokodil), Raubkatzen (Schulter, Gang) und Fledermäuse (Flügel):
# - langer Leib mit tiefer Brust, schmaler Taille und kräftigen Keulen, Rippenbögen unter der Haut
# - Hals als liegendes S, an der Brust so breit wie die Schultern, zum Kopf hin schlank
# - keilförmiger Kopf mit Brauenwülsten, Backenmuskeln, Nüstern, Lefzen; Unterkiefer eigenes Teil
# - Läufe mit Schulterblatt, Ellbogen, Handgelenk bzw. Knie, Sprunggelenk, je vier lange Zehen mit Krallen
# - Bauchplatten vom Kinn bis zur Schwanzspitze als echte Stufen, Rückenzacken vom Nacken bis zum Schwanzende
# - Schwanz in sechs Gliedern
# Nur die linke Hälfte (x >= 0) wird gespeichert, das Spiel spiegelt sie (extra.spiegel). Normalen kommen vom feinen
# Netz (Feld-Gradient), damit die Fläche trotz weniger Dreiecke glatt schattiert ist (extra: Kanal nrm).
# Aufruf: python tools/blender/grossdrache.py (Python mit bpy und scikit-image), danach BLENDER_ERGAENZEN=1
# python3 tools/blender/nach-js.py. FEIN=0.012 baut schneller und gröber (Entwurf).
import os, sys, json, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import Feld, smin, _rundkegel, achsen, ao, sstep, normalen  # lädt bpy

T0 = time.time()
FEIN = float(os.environ.get('FEIN', '0.0085'))
e_ = lambda v: np.array(v, float) / np.linalg.norm(np.array(v, float))
A_ = lambda *v: np.array(v, float)

# --- Gerüst (linke Seite x > 0, Kopf bei +z, Boden y = 0) ---------------------------------------------------------------
G = {
    'becken': (0, 1.24, -0.82), 'lende': (0, 1.27, -0.36), 'ruecken': (0, 1.26, 0.1), 'brust': (0, 1.2, 0.5),
    # Hals: fünf Glieder als liegendes S, dann der Kopf
    'hals1': (0, 1.33, 0.92), 'hals2': (0, 1.44, 1.27), 'hals3': (0, 1.66, 1.57), 'hals4': (0, 1.95, 1.77),
    'hals5': (0, 2.23, 1.9), 'kopf': (0, 2.43, 2.1),
    # Schwanz: sechs Glieder
    'rute1': (0, 1.22, -1.24), 'rute2': (0, 1.1, -1.76), 'rute3': (0, 0.92, -2.3), 'rute4': (0, 0.73, -2.84),
    'rute5': (0, 0.58, -3.36), 'rute6': (0, 0.5, -3.86), 'rutenende': (0, 0.52, -4.4),
    # Vorderlauf
    'schulterblatt': (0.27, 1.5, 0.22), 'schulter': (0.42, 1.05, 0.66), 'ellbogen': (0.54, 0.73, 0.36),
    'handgelenk': (0.56, 0.26, 0.55), 'ballenV': (0.57, 0.08, 0.69), 'zeheV': (0.57, 0.03, 1.0),
    # Hinterlauf
    'huefte': (0.34, 1.14, -0.8), 'knie': (0.56, 0.79, -0.4), 'sprunggelenk': (0.54, 0.4, -1.04),
    'ballenH': (0.55, 0.085, -0.84), 'zeheH': (0.55, 0.03, -0.5),
    # Flügelansatz
    'fluegel': (0.29, 1.53, 0.4),
}
g = {k: A_(*v) for k, v in G.items()}

# Kopf in eigenen Koordinaten (Ursprung am Genick, z zur Schnauze, y nach oben), geneigt und verschoben
KOPF_NEIG = 0.24
KOPF_GR = 1.1
_ck, _sk = np.cos(KOPF_NEIG), np.sin(KOPF_NEIG)
KR = np.array([[1, 0, 0], [0, _ck, -_sk], [0, _sk, _ck]])  # Kopf -> Figur (Drehung um x, Schnauze nach unten)


def kw(p):
    """Kopfpunkt -> Figurenraum"""
    return KR @ (A_(*p) * KOPF_GR) + g['kopf']


# [z, oben, unten, halbe Breite, Kiel (Verjüngung nach unten)]
RUMPF = [
    [-1.42, 1.37, 1.06, 0.14, 1.0],
    [-1.26, 1.44, 0.98, 0.215, 0.96],
    [-1.05, 1.5, 0.9, 0.29, 0.92],
    [-0.8, 1.53, 0.88, 0.325, 0.88],
    [-0.52, 1.51, 0.95, 0.28, 0.84],
    [-0.24, 1.52, 0.94, 0.28, 0.8],
    [0.04, 1.57, 0.83, 0.335, 0.74],
    [0.28, 1.63, 0.715, 0.385, 0.68],
    [0.5, 1.66, 0.665, 0.4, 0.66],
    [0.7, 1.65, 0.7, 0.37, 0.7],
    [0.88, 1.61, 0.81, 0.31, 0.78],
    [1.04, 1.55, 0.97, 0.23, 0.9],
]
HALSR = {'hals1': 0.36, 'hals2': 0.292, 'hals3': 0.242, 'hals4': 0.208, 'hals5': 0.19, 'kopf': 0.185}
RUTER = {'becken2': 0.32, 'rute1': 0.262, 'rute2': 0.198, 'rute3': 0.15, 'rute4': 0.11, 'rute5': 0.077, 'rute6': 0.047, 'rutenende': 0.014}
SCHAEDEL = [  # Schädel und Oberkiefer (Kopfkoordinaten): kurz und wuchtig, zur Schnauze kantig
    [-0.15, 0.11, -0.13, 0.115, 0.9],
    [-0.06, 0.17, -0.14, 0.168, 0.85],
    [0.04, 0.2, -0.11, 0.198, 0.88],
    [0.15, 0.205, -0.08, 0.205, 0.92],
    [0.25, 0.186, -0.072, 0.182, 0.96],
    [0.35, 0.15, -0.07, 0.15, 1.0],
    [0.46, 0.124, -0.068, 0.132, 1.0],
    [0.57, 0.112, -0.066, 0.124, 1.0],
    [0.67, 0.108, -0.062, 0.12, 1.0],
    [0.755, 0.088, -0.058, 0.1, 1.0],
    [0.81, 0.044, -0.05, 0.064, 1.0],
]
KIEFER = [  # Unterkiefer (Kopfkoordinaten)
    [0.0, -0.075, -0.21, 0.15, 0.75],
    [0.1, -0.072, -0.225, 0.17, 0.72],
    [0.23, -0.07, -0.2, 0.152, 0.76],
    [0.38, -0.07, -0.168, 0.12, 0.84],
    [0.53, -0.068, -0.156, 0.106, 0.88],
    [0.66, -0.066, -0.156, 0.1, 0.9],
    [0.74, -0.066, -0.14, 0.078, 0.94],
    [0.785, -0.068, -0.11, 0.046, 1.0],
]
MUND = 0.1      # Mundwinkel (z im Kopf)
SCHARNIER = (0, -0.075, 0.02)

# Bauchlinie (Kehle … Schwanz) für die Platten, Rückenlinie für die Zacken
BAUCHL = [kw((0, -0.18, 0.26)), kw((0, -0.2, 0.05)), A_(0, 2.05, 2.05), A_(0, 1.79, 1.95), A_(0, 1.47, 1.77), A_(0, 1.2, 1.48), A_(0, 0.98, 1.16),
          A_(0, 0.76, 0.84), A_(0, 0.67, 0.5), A_(0, 0.79, 0.1), A_(0, 0.93, -0.3), A_(0, 0.89, -0.76), A_(0, 0.95, -1.2),
          A_(0, 0.91, -1.76), A_(0, 0.77, -2.3), A_(0, 0.62, -2.84), A_(0, 0.505, -3.36), A_(0, 0.453, -3.86), A_(0, 0.5, -4.36)]
RUECKENL = [kw((0, 0.13, -0.14)), A_(0, 2.42, 1.82), A_(0, 2.12, 1.62), A_(0, 1.87, 1.42), A_(0, 1.72, 1.16), A_(0, 1.67, 0.84), A_(0, 1.66, 0.5),
            A_(0, 1.58, 0.1), A_(0, 1.52, -0.3), A_(0, 1.53, -0.78), A_(0, 1.48, -1.2), A_(0, 1.29, -1.76), A_(0, 1.07, -2.3),
            A_(0, 0.84, -2.84), A_(0, 0.657, -3.36), A_(0, 0.55, -3.86), A_(0, 0.54, -4.36)]


def kurve(P, n=24):
    """Catmull-Rom durch die Punkte, dicht; dazu die Bogenlänge."""
    P = np.array(P, float)
    Q = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]])
    out = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1], Q[i], Q[i + 1], Q[i + 2]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(P[-1])
    out = np.array(out)
    return out, np.r_[0, np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))]


def naechster(P, K):
    """Index des nächsten Kurvenpunkts je Punkt (in Blöcken, damit der Speicher reicht)."""
    from scipy.spatial import cKDTree
    d, j = cKDTree(K).query(P, workers=-1)
    return d, j


class Drachenfeld(Feld):
    def versatz(self, lo, hi, fn, nah=0.06):
        """Fläche im Kasten lo–hi um fn(Punkte) nach außen schieben (nur nahe der Fläche gerechnet)."""
        i0 = [max(0, int((lo[i] - self.lo[i]) / self.h)) for i in range(3)]
        i1 = [min(self.n[i], int((hi[i] - self.lo[i]) / self.h) + 2) for i in range(3)]
        sl = tuple(slice(i0[i], i1[i]) for i in range(3))
        d = self.d[sl]
        ix = np.nonzero(np.abs(d) < nah)
        if not len(ix[0]):
            return
        P = np.stack([self.ax[k][sl[k]][ix[k]] for k in range(3)], 1)
        d[ix] -= fn(P).astype(np.float32)

    def wert(self, P):
        """Feldwert an Punkten (trilinear), für Normalen vom feinen Feld."""
        from scipy.ndimage import map_coordinates
        Q = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1)
        c = [(Q[:, k] - self.lo[k]) / self.h for k in range(3)]
        return map_coordinates(self.d, c, order=1, mode='nearest')

    def kopfteil(self, st, k, art='schaedel', sx=1.0):
        """Spanten in Kopfkoordinaten ins Figurenfeld."""
        S = np.array(st, float)
        S[:, :4] *= KOPF_GR
        n = len(S)
        rows = []
        for i in range(n - 1):
            A, B, C, D = S[max(0, i - 1)], S[i], S[i + 1], S[min(n - 1, i + 2)]
            for t in np.linspace(0, 1, 40, endpoint=False):
                rows.append(0.5 * (2 * B + (-A + C) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (-A + 3 * B - 3 * C + D) * t ** 3))
        rows.append(S[-1])
        Q = np.array(rows)
        z0, z1 = Q[0, 0], Q[-1, 0]
        ecken = [KR @ A_(x, y, z) + g['kopf'] for x in (0, Q[:, 3].max()) for y in (Q[:, 2].min(), Q[:, 1].max()) for z in (z0, z1)]
        lo, hi = np.min(ecken, 0), np.max(ecken, 0)
        hoch = 1.7 if art == 'schaedel' else 2.0

        def f(X, Y, Z):
            y0, z0_ = Y - g['kopf'][1], Z - g['kopf'][2]
            yy = _ck * y0 + _sk * z0_
            zz = -_sk * y0 + _ck * z0_
            zq = np.clip(zz, z0, z1)
            top, bot, w, kl = (np.interp(zq.ravel(), Q[:, 0], Q[:, c]).reshape(zq.shape) for c in (1, 2, 3, 4))
            cy = (top + bot) / 2
            hh = np.maximum((top - bot) / 2, 1e-3)
            v = (yy - cy) / hh
            wv = np.maximum(w * (1 - (1 - kl) * sstep(0, -1, v)), 1e-3)
            # Superellipse (hoch > 2: kantiger, < 2: spitzer): Oberkiefer leicht kantig wie ein Krokodil
            e = 2.35
            F = (np.abs(X / wv) ** e + np.abs(v) ** e) ** (1 / e) - 1
            d = F * np.minimum(wv, hh)
            dz = np.maximum(np.maximum(z0 - zz, zz - z1), 0)
            return np.sqrt(np.maximum(d, 0) ** 2 + dz ** 2) + np.minimum(d, 0)
        self._teil(f, (0, lo[1], lo[2]), (hi[0], hi[1], hi[2]), k, sym=True)

    def kk(self, a, b, ra, rb, k=0.0, **o):
        """Kegel in Kopfkoordinaten"""
        if o.get('flach') is not None:
            o['flach'] = (KR @ A_(*o['flach'][0]), o['flach'][1])
        self.kegel(kw(a), kw(b), ra * KOPF_GR, rb * KOPF_GR, k, **o)

    def ke(self, c, r, k=0.0, R=None, weg=False):
        """Ellipsoid in Kopfkoordinaten"""
        R = KR if R is None else KR @ R
        self.ellipsoid(kw(c), A_(*r) * KOPF_GR, k, R, weg)


ZEHEN = []      # (Kuppe, Richtung) je Kralle für die Maske
ZACKEN = []     # (Fuß, Spitze, Radius)
KRALLEN = []


def bau_koerper(F):
    # --- Rumpf ---
    F.spanten(RUMPF)
    # Lendenmuskeln neben dem Rückgrat, Rückenmuskel zum Flügelansatz, breiter Rückenmuskel an der Flanke
    F.muskel((0.1, 1.45, -0.95), (0.14, 1.5, 0.2), 0.075, 0.06, k=0.08)
    F.muskel((0.16, 1.56, 0.62), (0.2, 1.52, 0.02), 0.1, 0.08, k=0.08)
    F.muskel((0.3, 1.46, 0.34), (0.3, 1.02, -0.12), 0.15, 0.055, k=0.08, quer=(0, 0, 1))
    # Brustmuskeln: vom Brustbein zum Oberarm
    F.muskel((0.08, 0.86, 0.86), (0.42, 0.98, 0.62), 0.15, 0.1, k=0.09, quer=(0, 1, 0))
    # --- Hals ---
    H = ['hals1', 'hals2', 'hals3', 'hals4', 'hals5', 'kopf']
    F.kegel(A_(0, 1.2, 0.56), g['hals1'], 0.42, HALSR['hals1'], k=0.12, fx=0.84)
    for i in range(5):
        F.kegel(g[H[i]], g[H[i + 1]], HALSR[H[i]], HALSR[H[i + 1]], k=0.07, fx=0.84)
    # Kopfwender: vom Hinterkopf schräg zur Brust
    F.muskel((0.11, 2.36, 1.96), (0.14, 1.9, 1.84), 0.055, 0.06, k=0.06)
    F.muskel((0.14, 1.96, 1.82), (0.22, 1.42, 1.38), 0.07, 0.065, k=0.07)
    F.muskel((0.2, 1.56, 1.5), (0.33, 1.12, 0.86), 0.1, 0.08, k=0.08)
    # Nackenmuskel
    F.muskel((0.08, 1.98, 1.58), (0.16, 1.62, 0.8), 0.09, 0.08, k=0.08)
    # --- Schwanz ---
    R = ['rute1', 'rute2', 'rute3', 'rute4', 'rute5', 'rute6', 'rutenende']
    F.kegel(A_(0, 1.22, -0.98), g['rute1'], RUTER['becken2'], RUTER['rute1'], k=0.09, fx=0.86)
    for i in range(6):
        F.kegel(g[R[i]], g[R[i + 1]], RUTER[R[i]], RUTER[R[i + 1]], k=0.03, fx=0.88)
    F.muskel((0.15, 1.18, -1.0), (0.09, 1.08, -1.78), 0.08, 0.1, k=0.07)
    # --- Vorderlauf: Schulterblatt, Deltamuskel, Oberarm, Trizeps, Unterarm ---
    s, e, w, bv = g['schulter'], g['ellbogen'], g['handgelenk'], g['ballenV']
    F.muskel((0.27, 1.54, 0.26), (0.43, 1.0, 0.62), 0.1, 0.2, k=0.09, quer=(1, 0.4, 0))
    F.kegel(s + A_(-0.03, 0.03, -0.05), e, 0.17, 0.128, k=0.11)
    F.muskel((0.42, 1.24, 0.5), s * 0.35 + e * 0.65 + A_(0.055, 0, 0.03), 0.11, 0.1, k=0.07, quer=(0, 0.3, 1))
    F.muskel((0.39, 1.22, 0.36), e + A_(0, 0.05, -0.015), 0.115, 0.125, k=0.08, quer=(1, 0.2, 0))
    F.kegel(e + A_(0, 0.01, -0.03), e + A_(0.005, 0.04, -0.09), 0.065, 0.035, k=0.05)
    F.kegel(e, w, 0.122, 0.084, k=0.07)
    F.muskel(e + A_(0.03, 0.05, 0.06), e * 0.42 + w * 0.58 + A_(0.02, 0, 0.035), 0.075, 0.075, k=0.06)
    F.kegel(w, bv, 0.088, 0.096, k=0.05)
    # --- Hinterlauf: Keule, Schenkel, Wade, Mittelfuß ---
    h, kn, sg, bh = g['huefte'], g['knie'], g['sprunggelenk'], g['ballenH']
    F.muskel((0.2, 1.5, -0.86), (0.48, 0.92, -0.58), 0.14, 0.26, k=0.1, quer=(1, 0.5, 0))
    F.kegel(h, kn, 0.235, 0.135, k=0.09)
    F.muskel((0.28, 1.22, -1.1), (0.5, 0.74, -0.62), 0.1, 0.15, k=0.08, quer=(1, 0.3, 0))
    F.kegel(kn + A_(-0.01, 0.01, -0.02), sg, 0.142, 0.072, k=0.08)
    F.muskel(kn + A_(-0.005, 0.0, -0.13), kn * 0.36 + sg * 0.64 + A_(0, 0.04, -0.03), 0.085, 0.09, k=0.06)
    F.kegel(sg + A_(0, 0.03, -0.02), sg + A_(0, 0.055, -0.08), 0.05, 0.022, k=0.035)
    F.kegel(sg, bh, 0.076, 0.096, k=0.045)
    # --- Zehen: Ballen, zwei Glieder, Kralle; hinten innen bzw. außen eine Afterkralle ---
    for fuss, gross, hinten in ((bv, 1.16, False), (bh, 1.2, True)):
        F.ellipsoid(fuss + A_(0, -0.01, 0.02), (0.1 * gross, 0.066, 0.1 * gross), k=0.04)
        for j, (wi, la) in enumerate(((-0.52, 0.9), (-0.17, 1.05), (0.17, 1.03), (0.52, 0.86))):
            r = A_(np.sin(wi), 0, np.cos(wi))
            la = la * gross
            a = fuss + r * 0.045 + A_(0, -0.004, 0)
            b = fuss * A_(1, 0, 1) + r * 0.17 * la + A_(0, 0.088, 0)
            c = fuss * A_(1, 0, 1) + r * 0.265 * la + A_(0, 0.045, 0)
            F.kegel(a, b, 0.06, 0.051, k=0.026)
            F.kegel(b, c, 0.051, 0.042, k=0.016)
            F.ellipsoid(c + A_(0, -0.012, -0.012), (0.042, 0.034, 0.058), k=0.016)
            k0 = c + r * 0.012 + A_(0, 0.02, 0)
            k1 = c + r * 0.095 * gross + A_(0, 0.024, 0)
            k2 = c + r * 0.175 * gross + A_(0, -0.032, 0)
            KRALLEN.append((k0, k1, k2, 0.029 * gross))
        r = A_(-0.75, 0, -0.55) if not hinten else A_(-0.8, 0, 0.1)
        r = e_(r)
        b0 = fuss + r * 0.05 + A_(0, 0.045, -0.02)
        F.kegel(b0, b0 + r * 0.075 + A_(0, -0.02, 0), 0.038, 0.028, k=0.02)
        KRALLEN.append((b0 + r * 0.07 + A_(0, -0.01, 0), b0 + r * 0.12 + A_(0, -0.03, 0), b0 + r * 0.14 + A_(0, -0.075, 0), 0.02))
    # --- Flügelansatz: Wulst über der Schulter ---
    F.kegel(g['fluegel'] + A_(-0.1, -0.08, -0.05), g['fluegel'] + A_(0.02, 0.03, -0.03), 0.15, 0.115, k=0.1)


def bau_kopf(F):
    F.kopfteil(SCHAEDEL, k=0.055)
    # Brauenwulst (kräftig, nach hinten ansteigend), Jochbogen, Kaumuskel
    F.kk((0.125, 0.205, -0.02), (0.112, 0.17, 0.3), 0.05, 0.026, k=0.03)
    F.kk((0.168, 0.035, 0.02), (0.12, 0.0, 0.34), 0.052, 0.022, k=0.035)
    F.ke((0.155, -0.03, 0.02), (0.065, 0.115, 0.115), k=0.05)
    # Nasenrücken mit Kante, Nüsternwulst, Lefzen
    F.kk((0, 0.165, 0.3), (0, 0.112, 0.62), 0.034, 0.028, k=0.035)
    F.kk((0.07, 0.125, 0.36), (0.068, 0.1, 0.62), 0.022, 0.024, k=0.03)
    F.ke((0.066, 0.09, 0.69), (0.045, 0.044, 0.064), k=0.028)
    F.kk((0.134, -0.052, 0.18), (0.114, -0.05, 0.5), 0.021, 0.02, k=0.022)
    F.kk((0.114, -0.05, 0.5), (0.09, -0.046, 0.755), 0.02, 0.02, k=0.022)
    F.kk((0, -0.025, 0.78), (0, -0.08, 0.82), 0.036, 0.014, k=0.03)
    # Augenhöhle: Mulde unter dem Wulst, darin die Lidwölbung
    F.ke((0.2, 0.108, 0.185), (0.036, 0.042, 0.072), k=0.03, weg=True)
    F.ke((0.146, 0.104, 0.185), (0.036, 0.038, 0.056), k=0.012)
    # Nasenloch
    F.kk((0.082, 0.102, 0.715), (0.13, 0.094, 0.685), 0.011, 0.016, k=0.008, weg=True)
    # Hornansätze (die Hörner setzt das Spiel an)
    F.kk((0.1, 0.17, -0.03), (0.135, 0.235, -0.13), 0.068, 0.055, k=0.04)
    F.kk((0.155, 0.07, -0.07), (0.2, 0.085, -0.15), 0.046, 0.034, k=0.03)
    # Backenstacheln (kurze, nach hinten zeigende Dornen am Jochbogen)
    for j, (a, b, r) in enumerate((((0.18, 0.0, -0.04), (0.285, -0.01, -0.19), 0.036), ((0.175, -0.085, -0.02), (0.265, -0.12, -0.15), 0.03))):
        F.kk(a, b, r, 0.004, k=0.025, flach=((0, 1, 0), 0.7))
        ZACKEN.append((kw(a), kw(b), r))


def bau_falten(F):
    """Weiche Rippenbögen hinter der Schulter."""
    def rippen(P):
        x, y, z = P[:, 0], P[:, 1], P[:, 2]
        m = sstep(0.8, 1.0, y) * sstep(1.42, 1.25, y) * sstep(-0.55, -0.35, z) * sstep(0.25, 0.0, z) * sstep(0.12, 0.2, x)
        ph = (z + 0.38 * (y - 1.1)) / 0.17
        return m * 0.008 * np.cos(2 * np.pi * ph)
    F.versatz((0.1, 0.7, -0.7), (0.5, 1.5, 0.4), rippen)


def rueckenzacken():
    """Zacken entlang der Rückenlinie: (Fuß, Spitze, Radius, Fußlänge) je Stelle."""
    K, S = kurve(RUECKENL)
    L = S[-1]
    out = []
    s = 0.1
    while s < L - 0.1:
        u = s / L
        i = int(np.searchsorted(S, s))
        t = e_(K[min(i + 2, len(K) - 1)] - K[max(0, i - 2)])
        auf = e_(A_(0, -t[2], t[1]))
        if auf[1] < 0:
            auf = -auf
        # hoch über Nacken und Schultern, klein zur Schwanzspitze
        h = np.interp(u, [0, 0.1, 0.24, 0.36, 0.52, 0.72, 0.9, 1], [0.12, 0.2, 0.23, 0.2, 0.18, 0.15, 0.09, 0.05])
        r = h * 0.27
        # Die Rückenlinie läuft vom Kopf zum Schwanz: t zeigt nach hinten, dorthin neigen sich die Zacken
        out.append((K[i], K[i] + auf * h * 0.86 + t * h * 0.78, r, t, auf))
        s += np.interp(u, [0, 0.25, 0.5, 1], [0.13, 0.165, 0.17, 0.1])
    return out


def bau_zacken(F):
    for p, q, r, t, auf in rueckenzacken():
        m = p + (q - p) * 0.5 + auf * r * 0.28
        F.kegel(p - auf * 0.02 - t * r * 0.5, m, r * 1.05, r * 0.62, k=0.03, flach=((1, 0, 0), 0.42))
        F.kegel(p + t * r * 0.7 - auf * 0.03, m, r * 0.9, r * 0.6, k=0.02, flach=((1, 0, 0), 0.42))
        F.kegel(m, q, r * 0.62, 0.005, k=0.008, flach=((1, 0, 0), 0.5))
        ZACKEN.append((p, q, r))
    # Ellbogen- und Fersensporn
    e, sg = g['ellbogen'], g['sprunggelenk']
    for a, b, r in ((e + A_(0.0, 0.0, -0.09), e + A_(0.03, 0.08, -0.26), 0.036), (sg + A_(0, 0.03, -0.05), sg + A_(0.02, 0.12, -0.2), 0.03)):
        F.kegel(a, b, r, 0.004, k=0.02)
        ZACKEN.append((a, b, r))


def bau_krallen(F):
    for k0, k1, k2, r in KRALLEN:
        F.kegel(k0, k1, r, r * 0.72, k=0.008)
        F.kegel(k1, k2, r * 0.72, 0.004, k=0.006)


def halbnetz(F, ziel, glatt=2, xs=None):
    """Nullfläche nur der linken Hälfte: Marching Cubes auf dem ganzen (gespiegelten) Feld, an x = 0 aufschneiden,
    dann auf ziel Dreiecke senken, der Schnittrand bleibt auf der Ebene."""
    import bpy, bmesh
    from skimage.measure import marching_cubes
    D = np.concatenate([self_d(F)[3:0:-1], self_d(F)], 0)
    v, f, _, _ = marching_cubes(D, 0.0, spacing=(F.h,) * 3)
    v = v + np.array([-3 * F.h, F.lo[1], F.lo[2]])
    vol = np.einsum('ij,ij->i', v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])).sum() / 6
    if vol < 0:
        f = f[:, ::-1]
    me = bpy.data.meshes.new('halb')
    me.from_pydata(v.tolist(), [], f.tolist())
    me.update()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    if glatt:
        for _ in range(glatt):
            bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True)
    for q in bm.verts:
        if abs(q.co.x) < F.h * 0.02:
            q.co.x = 0
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new('halb', me)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def self_d(F):
    return F.d


def senke_halb(obj, ziel):
    """Halbes Netz auf ziel Dreiecke senken (Rand an der Mitte bleibt in der Ebene)."""
    import bpy
    k = obj.copy()
    k.data = obj.data.copy()
    bpy.context.scene.collection.objects.link(k)
    for o in bpy.context.selected_objects:
        o.select_set(False)
    bpy.context.view_layer.objects.active = k
    k.select_set(True)
    m = k.modifiers.new('senken', 'DECIMATE')
    m.ratio = min(1.0, ziel / max(1, len(k.data.polygons)))
    bpy.ops.object.modifier_apply(modifier='senken')
    k.modifiers.new('drei', 'TRIANGULATE')
    bpy.ops.object.modifier_apply(modifier='drei')
    me = k.data
    me.calc_loop_triangles()
    P = np.zeros(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', P)
    P = P.reshape(-1, 3)
    T = np.zeros(len(me.loop_triangles) * 3, np.int32)
    me.loop_triangles.foreach_get('vertices', T)
    P[np.abs(P[:, 0]) < 0.0025, 0] = 0
    return P, T.reshape(-1, 3)


def feldnormalen(F, P, eps=None):
    """Normalen aus der Steigung des feinen Feldes (die Einzelheiten bleiben auch nach dem Senken sichtbar)."""
    e = eps or F.h * 1.3
    N = np.stack([F.wert(P + A_(*(e if k == a else 0 for k in range(3)))) - F.wert(P - A_(*(e if k == a else 0 for k in range(3)))) for a in range(3)], 1)
    N[P[:, 0] == 0, 0] = 0
    return N / np.maximum(np.linalg.norm(N, axis=1)[:, None], 1e-9)


def spiegeln(P, T):
    """Ganzes Netz aus der Hälfte: Punkte auf der Mitte werden geteilt. Gibt (P, T, Zuordnung auf die Hälfte)."""
    n = len(P)
    mitte = P[:, 0] == 0
    neu = np.full(n, -1)
    neu[mitte] = np.nonzero(mitte)[0]
    rest = np.nonzero(~mitte)[0]
    neu[rest] = n + np.arange(len(rest))
    P2 = np.concatenate([P, P[rest] * np.array([-1, 1, 1], np.float32)])
    T2 = np.concatenate([T, neu[T][:, ::-1]])
    return P2, T2, np.r_[np.arange(n), rest]


# ------------------------------------------------------------------------------------------------------------------------
# Kiefer (eigenes Teil am Kieferknochen), Zähne, Zunge
# ------------------------------------------------------------------------------------------------------------------------
def bau_kiefer(F):
    F.kopfteil(KIEFER, k=0.0, art='kiefer')
    F.ke((0.12, -0.125, 0.05), (0.06, 0.09, 0.11), k=0.05)
    # Kinnspitze und Kieferkante mit zwei Dornen
    F.kk((0, -0.12, 0.74), (0, -0.175, 0.71), 0.03, 0.012, k=0.03)
    F.kk((0.13, -0.16, 0.12), (0.17, -0.225, 0.0), 0.03, 0.004, k=0.02, flach=((1, 0, 0), 0.7))
    F.kk((0.115, -0.15, 0.28), (0.14, -0.205, 0.18), 0.024, 0.004, k=0.018, flach=((1, 0, 0), 0.7))


def breite(st, z, h=3):
    a = np.array(st)
    return float(np.interp(z, a[:, 0], a[:, h]))


def zaehne(oben):
    """[(Fuß, Spitze, Radius)] in Kopfkoordinaten, linke Seite."""
    out = []
    if oben:
        for z, l in ((0.735, 0.06), (0.665, 0.105), (0.59, 0.055), (0.52, 0.07), (0.45, 0.05), (0.38, 0.062), (0.31, 0.045), (0.24, 0.04)):
            x = breite(SCHAEDEL, z) - 0.008
            out.append(((x, -0.052, z), (x + 0.004, -0.062 - l, z - l * 0.28), 0.0165 if l < 0.09 else 0.024))
        out.append(((0.03, -0.05, 0.795), (0.03, -0.11, 0.785), 0.014))
    else:
        for z, l in ((0.7, 0.08), (0.625, 0.05), (0.555, 0.055), (0.485, 0.045), (0.415, 0.05), (0.345, 0.04), (0.275, 0.035)):
            x = breite(KIEFER, z) - 0.014
            out.append(((x, -0.078, z), (x + 0.012, -0.058 + l * 0.75, z - l * 0.18), 0.015 if l < 0.07 else 0.02))
        out.append(((0.025, -0.085, 0.76), (0.025, -0.02, 0.765), 0.012))
    return out


def kegelnetz(liste, seiten=5):
    """Spitze Kegel als Netz: (P, T, N, Spitze 0..1)."""
    P, T, N, SP = [], [], [], []
    for a, b, r in liste:
        a, b = A_(*a), A_(*b)
        t = e_(b - a)
        u = e_(np.cross(t, A_(1, 0, 0) if abs(t[0]) < 0.8 else A_(0, 1, 0)))
        v = np.cross(t, u)
        n0 = len(P)
        for j in range(seiten):
            w = 2 * np.pi * j / seiten
            q = u * np.cos(w) + v * np.sin(w)
            P.append(a + q * r)
            N.append(q)
            SP.append(0)
            P.append(a + (b - a) * 0.55 + q * r * 0.62)
            N.append(e_(q + t * 0.3))
            SP.append(0.55)
        P.append(b)
        N.append(t)
        SP.append(1)
        for j in range(seiten):
            k = (j + 1) % seiten
            T += [[n0 + 2 * j, n0 + 2 * k, n0 + 2 * k + 1], [n0 + 2 * j, n0 + 2 * k + 1, n0 + 2 * j + 1], [n0 + 2 * j + 1, n0 + 2 * k + 1, n0 + 2 * seiten]]
    P, T, N = np.array(P), np.array(T), np.array(N)
    # Umlauf prüfen: Fläche soll nach außen zeigen
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    um = np.einsum('ij,ij->i', fn, N[T].sum(1)) < 0
    T[um] = T[um][:, ::-1]
    return P, T, N, np.array(SP)


# ------------------------------------------------------------------------------------------------------------------------
# Bauchplatten: eigene Schuppenreihe vom Kinn bis zum Schwanz, liegt auf der Haut, jede Platte überlappt die nächste
# ------------------------------------------------------------------------------------------------------------------------
def bau_plattennetz(F):
    K, S = kurve(BAUCHL)
    TG = np.gradient(K, axis=0)
    TG /= np.linalg.norm(TG, axis=1)[:, None]
    L = S[-1]
    # Mitte des Leibs unter der Bauchlinie: Abstand nach innen
    tief = np.interp(S, [0, 0.4, 1.4, 2.2, 2.8, 3.6, 4.4, 5.2, L], [0.1, 0.15, 0.24, 0.32, 0.36, 0.28, 0.26, 0.18, 0.02])
    lang = np.interp(S, [0, 0.6, 1.8, 2.6, 3.6, 5.2, 6.4, L], [0.085, 0.1, 0.13, 0.16, 0.165, 0.14, 0.11, 0.075])
    win = np.interp(S, [0, 0.5, 1.6, 2.4, 3.2, 4.2, 5.4, L], [0.75, 0.85, 0.95, 0.85, 0.8, 0.85, 0.8, 0.7])
    dick = np.interp(S, [0, 0.8, 2.6, 4.4, L], [0.012, 0.018, 0.026, 0.02, 0.007])
    grenzen = [0.05]
    while grenzen[-1] < L - 0.22:
        grenzen.append(grenzen[-1] + float(np.interp(grenzen[-1], S, lang)))
    us = [0.0, 0.55, 1.0]
    vs = [0.0, 0.4, 0.78, 1.0]

    def ort(s_, w):
        i = np.interp(s_, S, np.arange(len(S)))
        i0 = int(min(len(S) - 2, i))
        f = i - i0
        c = K[i0] * (1 - f) + K[i0 + 1] * f
        t = e_(TG[i0] * (1 - f) + TG[i0 + 1] * f)
        n = A_(0, -t[2], t[1])      # quer zur Linie, vom Leib weg
        if n @ (c - (c + A_(0, 0.3, -0.05))) < 0:
            n = -n
        R = float(np.interp(s_, S, tief))
        m = c - n * R
        d = n * np.cos(w) + A_(1, 0, 0) * np.sin(w)
        # Strahl von innen nach außen bis zur Haut
        ls = np.linspace(R * 0.3, R + 0.1, 60)
        f_ = F.wert(m[None] + d[None] * ls[:, None])
        j = np.nonzero(f_ > 0)[0]
        if not len(j):
            l = R + 0.02
        elif j[0] == 0:
            l = ls[0]
        else:
            j = j[0]
            l = ls[j - 1] + (ls[j] - ls[j - 1]) * float(np.clip(-f_[j - 1] / max(1e-6, f_[j] - f_[j - 1]), 0, 1))
        return m + d * l, d, t
    P, N, T, KA, S_ = [], [], [], [], []
    MI = []      # je Ecke der Punkt auf der Mitte ihrer Platte (Gewichte: jede Platte bewegt sich als Ganzes)
    VA = []      # je Ecke die Lage quer zur Platte (0 = Mitte, 1 = Seitenrand)
    for a, b in zip(grenzen[:-1], grenzen[1:]):
        len_ = b - a
        h = float(np.interp((a + b) / 2, S, dick))
        w0 = float(np.interp((a + b) / 2, S, win))
        base = len(P)
        G_ = np.zeros((len(us) + 1, len(vs), 3))
        for i, u in enumerate(us + [1.0]):
            for j, v in enumerate(vs):
                # Hinterkante gewölbt: außen weiter vorn als in der Mitte
                s_ = a - len_ * 0.12 + len_ * 1.12 * u - len_ * 0.22 * u * v * v
                q, d, t = ort(max(0.0, min(L - 0.02, s_)), v * w0)
                hoch = h * (0.1 + 0.9 * u) if i < len(us) else -0.006
                hoch = hoch * (1 - v ** 6) - 0.006 * v ** 6
                G_[i, j] = q + d * hoch
        mitte = [ort(a + len_ * 0.5, v * w0)[0] for v in vs]
        # Punkte: Oberseite und Lippe getrennt, damit die Kante scharf schattiert
        def reihe(rows, kante):
            n0 = len(P)
            g_ = G_[rows]
            du = np.gradient(g_, axis=0)
            dv = np.gradient(g_, axis=1)
            nn = np.cross(du, dv)
            for i in range(len(rows)):
                for j in range(len(vs)):
                    n_ = nn[i, j]
                    P.append(g_[i, j].copy())
                    N.append(n_ / max(1e-9, np.linalg.norm(n_)))
                    KA.append(kante[i] if not isinstance(kante, float) else kante)
                    S_.append((a + b) / 2)
                    MI.append(mitte[j])
                    VA.append(vs[j])
            m_ = len(vs)
            for i in range(len(rows) - 1):
                for j in range(m_ - 1):
                    q00, q01, q10, q11 = n0 + i * m_ + j, n0 + i * m_ + j + 1, n0 + (i + 1) * m_ + j, n0 + (i + 1) * m_ + j + 1
                    T.append([q00, q10, q11])
                    T.append([q00, q11, q01])
        reihe([0, 1, 2], [0.0, 0.6, 1.0])
        reihe([2, 3], [0.35, 0.0])
    P, N, T = np.array(P), np.array(N), np.array(T)
    # Ausrichtung: Normalen vom Feld weg
    G = feldnormalen(F, P, F.h * 3)
    um = np.einsum('ij,ij->i', N, G) < 0
    # Lippen zeigen nach hinten: dort entscheidet die Tangente
    N[um] = -N[um]
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    um = np.einsum('ij,ij->i', fn, N[T].sum(1)) < 0
    T[um] = T[um][:, ::-1]
    P[np.abs(P[:, 0]) < 1e-6, 0] = 0
    N[P[:, 0] == 0, 0] = 0
    N /= np.maximum(np.linalg.norm(N, axis=1)[:, None], 1e-9)
    return P, T, N, np.array(KA), np.array(MI), np.array(VA)


# ------------------------------------------------------------------------------------------------------------------------
# Flügel (links, offen gespannt): Arm mit Muskeln, vier Finger mit zwei Gliedern, gewölbte Haut mit Bogenrand
# ------------------------------------------------------------------------------------------------------------------------
FL = {
    'S': (0.3, 1.57, 0.36), 'E': (0.98, 2.0, -0.1), 'W': (1.66, 2.2, 0.6),
    'F1': [(2.68, 2.3, 0.5), (3.78, 1.98, -0.28)],
    'F2': [(2.56, 2.18, -0.12), (3.36, 1.7, -1.32)],
    'F3': [(2.24, 2.06, -0.52), (2.6, 1.5, -1.95)],
    'F4': [(1.82, 1.97, -0.56), (1.7, 1.42, -2.02)],
    'daumen': (1.74, 2.36, 0.86),
}


def bez(a, b, c, t):
    """Quadratische Kurve, die bei t = 0.5 durch b läuft."""
    m = 2 * b - (a + c) / 2
    t = np.asarray(t)[..., None]
    return (1 - t) ** 2 * a + 2 * t * (1 - t) * m + t ** 2 * c


def rohr(weg, radien, seiten=8, flach=1.0, oben=(0, 1, 0)):
    """Rohr entlang der Punkte: (P, T, N, Weg 0..1)."""
    W = np.array(weg, float)
    n = len(W)
    P, N, T, U = [], [], [], []
    o = A_(*oben)
    for i in range(n):
        t = e_(W[min(i + 1, n - 1)] - W[max(i - 1, 0)])
        q = e_(np.cross(t, o))
        h = np.cross(q, t)
        for j in range(seiten):
            w = 2 * np.pi * j / seiten
            r = q * np.cos(w) + h * np.sin(w) * flach
            P.append(W[i] + r * radien[i])
            N.append(e_(q * np.cos(w) * flach + h * np.sin(w)))
            U.append(i / (n - 1))
    for i in range(n - 1):
        for j in range(seiten):
            k = (j + 1) % seiten
            a, b, c, d = i * seiten + j, i * seiten + k, (i + 1) * seiten + j, (i + 1) * seiten + k
            T += [[a, b, d], [a, d, c]]
    P, N, T = np.array(P), np.array(N), np.array(T)
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    um = np.einsum('ij,ij->i', fn, N[T].sum(1)) < 0
    T[um] = T[um][:, ::-1]
    return P, T, N, np.array(U)


# Knochennummern (linke Seite; 0–36 wie BD3 im Spiel, neue ab 37)
B = {'body': 1, 'chest': 2, 'neck': 3, 'head': 4, 'jaw': 5, 't1': 6, 't2': 7, 't3': 8, 'upF': 9, 'loF': 10, 'pwF': 11,
     'upB': 15, 'loB': 16, 'pwB': 17, 'neck2': 23, 'neck3': 24, 'w1': 25, 'w2': 26, 'f1': 29, 'f2': 30, 'f3': 31, 'f4': 32,
     'neck4': 37, 'neck5': 38, 't4': 39, 't5': 40, 't6': 41, 'toF': 42, 'toB': 44, 'hand': 46,
     'g1': 48, 'g2': 49, 'g3': 50, 'g4': 51, 'lende': 56, 'rippen': 57}


def fluegel(F, grob=False):
    """Gibt (P, T, N, W, Masken); W: Liste von Name -> Gewicht je Ecke. F: Feld des Leibs für den Hautansatz.
    grob: weniger Unterteilungen (Fernbild)."""
    S, E, W = (A_(*FL[k]) for k in 'SEW')
    FI = [[A_(*q) for q in FL['F%d' % i]] for i in (1, 2, 3, 4)]
    teile = []      # (P, T, N, [dict], Masken-dict)

    def dazu(P, T, N, gew, **m):
        teile.append((np.array(P), np.array(T), np.array(N), gew, m))
    # --- Arm ---
    weg = [S + (S - E) * 0.12, S + (E - S) * 0.12, S + (E - S) * 0.35, S + (E - S) * 0.62, S + (E - S) * 0.88, E + A_(0.0, 0.01, -0.02),
           E + (W - E) * 0.14, E + (W - E) * 0.36, E + (W - E) * 0.64, E + (W - E) * 0.9, W + (W - E) * 0.05]
    rad = [0.15, 0.14, 0.13, 0.112, 0.092, 0.095, 0.1, 0.092, 0.07, 0.062, 0.066]
    P, T, N, U = rohr(weg, rad, 6 if grob else 9, 0.86)
    ai = np.round(U * (len(weg) - 1)).astype(int)
    wa = [{'chest': 1.0}, {'chest': 0.35, 'w1': 0.65}, {'w1': 1.0}, {'w1': 1.0}, {'w1': 0.85, 'w2': 0.15}, {'w1': 0.5, 'w2': 0.5}, {'w1': 0.15, 'w2': 0.85},
          {'w2': 1.0}, {'w2': 1.0}, {'w2': 0.7, 'hand': 0.3}, {'w2': 0.3, 'hand': 0.7}]
    dazu(P, T, N, [wa[i] for i in ai], arm=np.ones(len(P)))
    # Ellbogensporn und Daumenkralle
    P, T, N, SP = kegelnetz([(E + A_(-0.02, 0.0, -0.05), E + A_(-0.03, 0.05, -0.3), 0.045)], 6)
    dazu(P, T, N, [{'w1': 0.5, 'w2': 0.5}] * len(P), kralle=0.35 + 0.65 * SP)
    D = A_(*FL['daumen'])
    P, T, N, U = rohr([W, W + (D - W) * 0.45 + A_(0, 0.05, 0), D + A_(0, 0.02, 0.01), D + A_(0.02, -0.09, 0.1)], [0.05, 0.042, 0.03, 0.004], 6)
    dazu(P, T, N, [{'hand': 1.0}] * len(P), kralle=sstep(0.3, 0.6, U))
    # --- Finger ---
    for i, (m, t) in enumerate(FI):
        us = np.array([0, 0.12, 0.28, 0.46, 0.54, 0.72, 0.9, 1.0])
        w = bez(W, m, t, us)
        r = np.interp(us, [0, 0.12, 0.46, 0.5, 0.56, 1], np.array([0.05, 0.036, 0.027, 0.033, 0.024, 0.006]) * (1.15 if i == 0 else 1.0))
        P, T, N, U = rohr(w, r, 3 if grob else 5)
        uu = us[np.round(U * (len(us) - 1)).astype(int)]
        g1 = sstep(0.4, 0.6, uu)
        g0 = sstep(0.06, 0.0, uu)
        dazu(P, T, N, [{'hand': float(a), 'f%d' % (i + 1): float((1 - a) * (1 - b)), 'g%d' % (i + 1): float((1 - a) * b)} for a, b in zip(g0, g1)],
             arm=1 - 0.6 * uu, kralle=sstep(0.93, 1.0, uu) * 0.9)
    # --- Haut ---
    def fw(i, a):
        b = float(sstep(0.36, 0.64, a))
        h = float(sstep(0.1, 0.0, a))
        return {'hand': h, 'f%d' % i: (1 - h) * (1 - b), 'g%d' % i: (1 - h) * b}

    def misch(paare):
        o = {}
        for d, k in paare:
            for q, v in d.items():
                o[q] = o.get(q, 0) + v * k
        return o

    def blatt(PT, WT, a_, b_, saum):
        """Raster (na × nb) doppelseitig: Oberseite und Unterseite je eigene Punkte."""
        na, nb = PT.shape[:2]
        du = np.gradient(PT, axis=0)
        dv = np.gradient(PT, axis=1)
        nn = np.cross(du, dv)
        nn /= np.maximum(np.linalg.norm(nn, axis=2)[:, :, None], 1e-9)
        if np.linalg.norm(PT[0, 0] - PT[0, -1]) < 1e-6:
            nn[0] = nn[1]      # alle Punkte am Handgelenk: Normale der nächsten Reihe
        if nn[na // 2, nb // 2, 1] < 0:
            nn = -nn
        for s_ in (1, -1):
            P = (PT + nn * 0.007 * s_).reshape(-1, 3)
            N = (nn * s_).reshape(-1, 3)
            T = []
            for i in range(na - 1):
                for j in range(nb - 1):
                    q = i * nb + j
                    T += [[q, q + nb, q + nb + 1], [q, q + nb + 1, q + 1]]
            T = np.array(T)
            fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
            um = np.einsum('ij,ij->i', fn, N[T].sum(1)) < 0
            T[um] = T[um][:, ::-1]
            dazu(P, T, N, WT, unten=np.full(len(P), 1.0 if s_ < 0 else 0.0), haut=np.ones(len(P)), saum=saum.reshape(-1), weit=a_.reshape(-1), quer=b_.reshape(-1))
    NA, NB = (5, 4) if grob else (9, 7)
    for i in range(3):
        a0, b0 = np.linspace(0, 1, NA), np.linspace(0, 1, NB)
        A2, B2 = np.meshgrid(a0, b0, indexing='ij')
        bogen = 1 - 0.2 * (1 - np.abs(2 * B2 - 1) ** 2.2)
        aw = A2 * bogen
        Pa = bez(W, *FI[i], aw)
        Pb = bez(W, *FI[i + 1], aw)
        PT = Pa * (1 - B2[..., None]) + Pb * B2[..., None]
        # Wölbung nach oben, zur Kante hin wieder flach
        breit_ = np.linalg.norm(Pa - Pb, axis=2)
        PT[..., 1] += breit_ * 0.17 * np.sin(np.pi * B2) * np.sin(np.pi * np.clip(A2, 0, 1) ** 0.8) + breit_ * 0.05 * np.sin(np.pi * B2) * A2
        WT = [misch([(fw(i + 1, aw[u, v]), 1 - b0[v]), (fw(i + 2, aw[u, v]), b0[v])]) for u in range(NA) for v in range(NB)]
        blatt(PT, WT, A2, B2, sstep(0.86, 1.0, A2))
    # innere Haut: Arm – Finger 4 – Flanke (Coons-Fläche)
    ZF = np.linspace(0, 1, 12)
    fl_z = np.interp(ZF, [0, 1], [0.2, -1.02])
    fl_y = np.interp(ZF, [0, 0.3, 0.7, 1], [1.5, 1.44, 1.4, 1.4])
    FP = []
    for y, z in zip(fl_y, fl_z):
        xs = np.linspace(0.02, 0.7, 120)
        f_ = F.wert(np.stack([xs, np.full(120, y), np.full(120, z)], 1))
        j = np.nonzero(f_ > 0)[0]
        FP.append(A_(xs[j[0]] - 0.02 if len(j) else 0.3, y, z))
    FP = np.array(FP)
    FP[0] = S      # die Haut beginnt am Schultergelenk
    koerper = lambda a: np.array([np.interp(a, ZF, FP[:, c]) for c in range(3)]).T
    NA, NB = (5, 6) if grob else (10, 11)
    a0, b0 = np.linspace(0, 1, NA), np.linspace(0, 1, NB)

    def arm(b):
        out = []
        for q in b:
            out.append(W + (E - W) * (q / 0.5) if q < 0.5 else E + (S - E) * ((q - 0.5) / 0.5))
        return np.array(out)
    ende = FI[3][1]
    hin = koerper(np.array([1.0]))[0]
    A2, B2 = np.meshgrid(a0, b0, indexing='ij')
    # Hinterkante: zwei Bögen (Finger 4 – Stütze am Ellbogen – Hüfte)
    stz = ende * 0.42 + hin * 0.58 + A_(0.02, 0.05, -0.28)
    rand = []
    for q in b0:
        if q < 0.55:
            u = q / 0.55
            p_ = ende * (1 - u) + stz * u + A_(0, 0.03, 0.2) * (1 - abs(2 * u - 1) ** 2.2)
        else:
            u = (q - 0.55) / 0.45
            p_ = stz * (1 - u) + hin * u + A_(0, 0.03, 0.13) * (1 - abs(2 * u - 1) ** 2.2)
        rand.append(p_)
    rand = np.array(rand)
    c0, c1 = arm(b0), rand
    d0, d1 = bez(W, *FI[3], a0), koerper(a0)
    PT = np.zeros((NA, NB, 3))
    for i, a in enumerate(a0):
        for j, b in enumerate(b0):
            q = (1 - a) * c0[j] + a * c1[j] + (1 - b) * d0[i] + b * d1[i]
            q -= (1 - a) * (1 - b) * W + (1 - a) * b * S + a * (1 - b) * ende + a * b * hin
            PT[i, j] = q
    PT[..., 1] += 0.16 * np.sin(np.pi * B2) * np.sin(np.pi * A2 ** 0.8)
    WT = []
    for i, a in enumerate(a0):
        for j, b in enumerate(b0):
            wk = sstep(-0.62, -0.2, float(koerper(np.array([a]))[0][2]))
            kw_ = {'body': 1 - float(wk), 'chest': float(wk)}
            aw_ = {'w2': 1.0} if b < 0.42 else {'w1': 1.0} if b > 0.58 else {'w2': (0.58 - b) / 0.16, 'w1': (b - 0.42) / 0.16}
            if b > 0.94:
                aw_ = {'w1': 0.4, 'chest': 0.6}
            # (seit 16.87) nur die ersten Reihen folgen dem Arm, dahinter spannt sich die Haut zwischen Finger 4 und Flanke:
            # so legt sie sich beim Falten an den Leib, statt sich mit dem Oberarm zu einer Platte aufzustellen
            rand_ = j == 0 or j == NB - 1
            arm_ = (0.5 if rand_ else 1.0) if i == 0 else 0.0 if rand_ else (1 - a) ** 8
            WT.append(misch([(aw_, arm_), (fw(4, a), (1 - arm_) * (1 - b)), (kw_, (1 - arm_) * b)]))
    blatt(PT, WT, A2, B2, sstep(0.9, 1.0, A2))
    # vordere Haut: Schulter – Handgelenk vor dem Arm
    NA, NB = (3, 5) if grob else (5, 9)
    a0, b0 = np.linspace(0, 1, NA), np.linspace(0, 1, NB)
    A2, B2 = np.meshgrid(a0, b0, indexing='ij')
    vorn0 = A_(0.3, 1.56, 0.62)
    arm2 = arm(1 - b0)
    kante = np.array([vorn0 * (1 - b) + W * b + A_(0.02, 0.0, -0.16) * np.sin(np.pi * b) for b in b0])
    PT = np.array([[arm2[j] * (1 - a) + kante[j] * a for j in range(NB)] for a in a0])
    PT[..., 1] += 0.05 * np.sin(np.pi * B2) * np.sin(np.pi * A2)
    WT = []
    for a in a0:
        for b in b0:
            aw_ = {'chest': 0.6, 'w1': 0.4} if b < 0.06 else {'w1': 1.0} if b < 0.42 else {'w2': 1.0} if b > 0.58 else {'w1': (0.58 - b) / 0.16, 'w2': (b - 0.42) / 0.16}
            kw_ = misch([({'chest': 1.0}, (1 - b) ** 1.5), ({'hand': 0.4, 'w2': 0.6}, b ** 1.5), ({'w1': 0.5, 'w2': 0.5}, 0.8 * np.sin(np.pi * b))])
            WT.append(misch([(aw_, 1 - a), (kw_, a)]))
    blatt(PT, WT, A2 * 0.3, B2, sstep(0.8, 1.0, A2))
    # --- zusammensetzen ---
    kan = ['arm', 'kralle', 'haut', 'unten', 'saum', 'weit', 'quer']
    Ps, Ts, Ns, Gs, Ms, n = [], [], [], [], [], 0
    for P, T, N, gew, m in teile:
        Ps.append(P)
        Ts.append(T + n)
        Ns.append(N)
        Gs += list(gew)
        Ms.append(np.stack([np.broadcast_to(m.get(k, 0.0), (len(P),)) for k in kan], 1))
        n += len(P)
    return np.concatenate(Ps), np.concatenate(Ts), np.concatenate(Ns), Gs, np.concatenate(Ms), kan


# ------------------------------------------------------------------------------------------------------------------------
# Gewichte: Blender verteilt sie nach Wärme (wie bei einem Skelett in der Szene), danach auf höchstens vier Knochen je Ecke
# ------------------------------------------------------------------------------------------------------------------------
def knochenliste():
    """Name -> (Kopf, Ende) für das Skelett der Verformung; Gliedmaßen links, rechts gespiegelt."""
    K = {}
    K['body'] = ((0, 1.24, -1.0), (0, 1.29, -0.56))
    K['lende'] = ((0, 1.29, -0.56), (0, 1.28, -0.04))
    K['chest'] = ((0, 1.28, -0.04), (0, 1.27, 0.72))
    kette = ['hals1', 'hals2', 'hals3', 'hals4', 'hals5', 'kopf']
    for n, a, b in zip(['neck', 'neck2', 'neck3', 'neck4', 'neck5'], kette[:-1], kette[1:]):
        K[n] = (G[a], G[b])
    K['head'] = (G['kopf'], tuple(kw((0, 0.02, 0.7))))
    R = ['rute1', 'rute2', 'rute3', 'rute4', 'rute5', 'rute6', 'rutenende']
    for i in range(6):
        K['t%d' % (i + 1)] = (G[R[i]], G[R[i + 1]])
    for sx, e in ((1, ''), (-1, '_r')):
        m = lambda q: (sx * q[0], q[1], q[2])
        K['upF' + e] = (m(G['schulter']), m(G['ellbogen']))
        K['loF' + e] = (m(G['ellbogen']), m(G['handgelenk']))
        K['pwF' + e] = (m(G['handgelenk']), m(G['ballenV']))
        K['toF' + e] = (m(G['ballenV']), m(G['zeheV']))
        K['upB' + e] = (m(G['huefte']), m(G['knie']))
        K['loB' + e] = (m(G['knie']), m(G['sprunggelenk']))
        K['pwB' + e] = (m(G['sprunggelenk']), m(G['ballenH']))
        K['toB' + e] = (m(G['ballenH']), m(G['zeheH']))
    return K


def waerme(P, T):
    """Gewichte je Ecke der linken Hälfte: Array (n, Knochen) und Namen."""
    import bpy
    from mathutils import Vector
    P2, T2, z = spiegeln(P, T)
    me = bpy.data.meshes.new('leib')
    me.from_pydata(P2.tolist(), [], T2.tolist())
    me.update()
    ob = bpy.data.objects.new('leib', me)
    bpy.context.scene.collection.objects.link(ob)
    ar = bpy.data.armatures.new('skelett')
    ao_ = bpy.data.objects.new('skelett', ar)
    bpy.context.scene.collection.objects.link(ao_)
    for o in bpy.context.selected_objects:
        o.select_set(False)
    bpy.context.view_layer.objects.active = ao_
    ao_.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    K = knochenliste()
    for n, (a, b) in K.items():
        eb = ar.edit_bones.new(n)
        eb.head = Vector([float(q) for q in a])
        eb.tail = Vector([float(q) for q in b])
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in bpy.context.selected_objects:
        o.select_set(False)
    ob.select_set(True)
    ao_.select_set(True)
    bpy.context.view_layer.objects.active = ao_
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    names = [vg.name for vg in ob.vertex_groups]
    W = np.zeros((len(P2), len(names)))
    for v in ob.data.vertices:
        for ge in v.groups:
            W[v.index, ge.group] = ge.weight
    n = len(P)
    ohne = int((W[:n].sum(1) < 1e-4).sum())
    print('Wärme: Knochen', len(names), 'Ecken ohne Gewicht', ohne)
    W = W[:n]
    if ohne:
        # einzelne Ecken, die die Wärme nicht erreicht (enge Falten im feinen Netz): Gewichte der nächsten Ecke
        from scipy.spatial import cKDTree
        leer = W.sum(1) < 1e-4
        voll = np.nonzero(~leer)[0]
        W[leer] = W[voll[cKDTree(P[voll]).query(P[leer])[1]]]
    return W, names


def glaetten(W, P, T, runden=3, k=0.5):
    """Gewichte über Nachbarn glätten (weiche Beugen)."""
    from scipy.sparse import coo_matrix
    n = len(P)
    i = np.concatenate([T[:, 0], T[:, 1], T[:, 2], T[:, 1], T[:, 2], T[:, 0]])
    j = np.concatenate([T[:, 1], T[:, 2], T[:, 0], T[:, 0], T[:, 1], T[:, 2]])
    A = coo_matrix((np.ones(len(i)), (i, j)), shape=(n, n)).tocsr()
    A.data[:] = 1
    gr = np.maximum(np.asarray(A.sum(1)).ravel(), 1)
    for _ in range(runden):
        W = W * (1 - k) + (A @ W) / gr[:, None] * k
    return W


# ------------------------------------------------------------------------------------------------------------------------
# Zonen: welcher Werkstoff an der Ecke sitzt. Das Spiel mischt daraus je Boss die Farben, die Schuppen und die Glut.
# ------------------------------------------------------------------------------------------------------------------------
HAUT, PLATTE, HORN, KRALLE, ZAHN, MAUL, FLUGHAUT, ARM = range(8)


def achse():
    """Mittellinie Schwanz – Rumpf – Hals mit Bogenlänge."""
    P = [g['rutenende'], g['rute6'], g['rute5'], g['rute4'], g['rute3'], g['rute2'], g['rute1'], A_(0, 1.22, -0.8), A_(0, 1.24, -0.3), A_(0, 1.18, 0.3),
         A_(0, 1.17, 0.62), g['hals1'], g['hals2'], g['hals3'], g['hals4'], g['hals5'], g['kopf']]
    return kurve(P, 16)


def leibzonen(P, N, W, namen, FG):
    n = len(P)
    zone = np.zeros(n, int)
    v = np.zeros((n, 3))
    K, S = achse()
    TG = np.gradient(K, axis=0)
    TG /= np.linalg.norm(TG, axis=1)[:, None]
    d, j = naechster(P, K)
    t = TG[j]
    auf = np.stack([np.zeros(n), t[:, 2], -t[:, 1]], 1)
    auf[auf[:, 1] < 0] *= -1
    r = P - K[j]
    r -= np.einsum('ij,ij->i', r, t)[:, None] * t
    r /= np.maximum(np.linalg.norm(r, axis=1)[:, None], 1e-6)
    c = np.einsum('ij,ij->i', r, auf)          # 1 = Rücken, -1 = Bauch
    glied = sum(W[:, namen.index(k)] for k in namen if k[:2] in ('up', 'lo', 'pw', 'to'))
    glied = np.clip(glied / np.maximum(W.sum(1), 1e-9), 0, 1)
    fuss = np.clip(sum(W[:, namen.index(k)] for k in namen if k[:2] in ('pw', 'to')) / np.maximum(W.sum(1), 1e-9), 0, 1)
    kopf = W[:, namen.index('head')] / np.maximum(W.sum(1), 1e-9)
    # Kopfkoordinaten
    Q = (P - g['kopf']) @ KR / KOPF_GR
    # dunkler Rücken, heller Bauch
    rue = sstep(0.1, 0.85, c) * (1 - 0.75 * glied) + 0.35 * glied * sstep(0.4, 1.1, P[:, 1]) + 0.55 * fuss
    kr = sstep(0.2, 0.9, N[:, 1]) * 0.85
    rue = rue * (1 - kopf) + kr * kopf
    hell = sstep(-0.35, -0.85, c) * (1 - glied) + 0.6 * glied * sstep(0.1, -0.7, N[:, 0]) * (1 - fuss)
    hell = hell * (1 - kopf) + kopf * sstep(0.0, -0.8, N[:, 1]) * 0.7
    # Glut zwischen den Schuppen: untere Flanke von der Kehle bis zum Schwanz, Backen
    s_ = S[j] / S[-1]
    lang = np.interp(s_, [0, 0.2, 0.42, 0.6, 0.75, 0.9, 1], [0.0, 0.25, 0.55, 0.9, 1.0, 1.0, 0.7])
    gl = lang * sstep(0.35, -0.35, c) * (1 - 0.7 * glied)
    gl = gl * (1 - kopf) + kopf * 0.5 * sstep(0.05, -0.1, Q[:, 1]) * sstep(0.3, 0.0, Q[:, 2])
    v[:, 0], v[:, 1], v[:, 2] = rue, hell, gl
    # Zacken und Krallen: was außerhalb der glatten Haut liegt und nahe an einer Achse
    aus = FG.wert(P)
    for liste, z in ((ZACKEN, HORN), (KRALLEN, KRALLE)):
        for q in liste:
            a, b, rad = (A_(*q[0]), A_(*q[1]), q[2]) if z == HORN else (q[0], q[2], q[3])
            l = np.linalg.norm(b - a)
            u = np.clip((P - a) @ (b - a) / l ** 2, 0, 1)
            ab = np.linalg.norm(P - (a + (b - a) * u[:, None]), axis=1)
            nah = (ab < rad * 1.6 + 0.012) & (aus > (0.012 if z == HORN else 0.004)) if z == HORN or z == KRALLE else None
            if z == KRALLE:
                nah = (ab < rad * 1.5 + 0.006) & (u > 0.12)
            zone[nah] = z
            v[nah, 0] = np.maximum(u[nah], v[nah, 0] * 0)
            v[nah, 1:] = 0
    # Gaumen
    m = (kopf > 0.6) & (Q[:, 1] < -0.045) & (Q[:, 2] > 0.12) & (Q[:, 2] < 0.76) & (np.abs(Q[:, 0]) < np.interp(Q[:, 2], [r_[0] for r_ in SCHAEDEL], [r_[3] for r_ in SCHAEDEL]) - 0.03)
    zone[m] = MAUL
    v[m] = 0
    return zone, v


def kehle(P, W, namen):
    """Kehle: das Kopfgewicht läuft über mehrere Platten weich in den Hals aus. Sonst bricht es an einer einzigen ab, und
    beim gestreckten Hals (Biss, Feuerspeien, gefallen) steht dort eine Kante heraus."""
    kette = [g[n][1:] for n in ('hals1', 'hals2', 'hals3', 'hals4', 'hals5', 'kopf')]
    J = np.array([(float(a), float(b)) for a, b in kette])
    D = np.vstack([np.diff(J, axis=0), [[0.05, 1.0]]])
    D /= np.linalg.norm(D, axis=1)[:, None]
    # Anteil je Glied: weiche Ebenen durch die Gelenke (Winkelhalbierende)
    c = np.ones((len(P), 7))
    c[:, 6] = 0
    for j in range(1, 6):
        n = e_(D[j - 1] + D[j])
        c[:, j] = np.minimum(c[:, j - 1], sstep(-0.2, 0.2, (P[:, 1:] - J[j]) @ n))
    E = c[:, :6] - c[:, 1:]
    # nur vorn an der Kehle, vom Kinnansatz abwärts
    r = (2.26 - P[:, 1]) * 0.835 + (2.26 - P[:, 2]) * 0.55
    k = sstep(0, 0.42, r) * sstep(0.95, 0.7, r) * sstep(0, 0.14, (P[:, 1:] - J[3]) @ np.array([-D[3][1], D[3][0]]))
    W = W * (1 - k)[:, None]
    for j, n in enumerate(('neck', 'neck2', 'neck3', 'neck4', 'neck5', 'head')):
        W[:, namen.index(n)] += E[:, j] * k
    return W


def weich(P, N, W, namen):
    """Kopf starr, Rippenknochen abzweigen; gibt Gewichte als Liste von Wörterbüchern zurück."""
    Q = (P - g['kopf']) @ KR / KOPF_GR
    W = W / np.maximum(W.sum(1), 1e-9)[:, None]
    k = sstep(-0.2, -0.03, Q[:, 2]) * sstep(-0.5, -0.32, Q[:, 1] + 0.0)
    i = namen.index('head')
    W = W * (1 - k)[:, None]
    W[:, i] += k
    W = kehle(P, W, namen)
    rip = sstep(-0.4, 0.05, P[:, 2]) * sstep(0.85, 0.5, P[:, 2]) * sstep(1.5, 1.3, P[:, 1]) * 0.75
    out = []
    for q in range(len(P)):
        o = {namen[c]: float(W[q, c]) for c in np.nonzero(W[q] > 0.004)[0]}
        r = 0.0
        for n in ('chest', 'lende'):
            if n in o:
                t = o[n] * rip[q]
                o[n] -= t
                r += t
        if r > 0.004:
            o['rippen'] = r
        out.append(o)
    return out


def knochen_nr(name):
    if name.endswith('_r'):
        n = name[:-2]
        return {'upF': 12, 'loF': 13, 'pwF': 14, 'toF': 43, 'upB': 18, 'loB': 19, 'pwB': 20, 'toB': 45}[n]
    return B[name]


def packen(teile):
    """Teile (P, T, N, Gewichte, Zone, v, ao) zu einem Netz; Gewichte auf vier Knochen, Summe 255."""
    P = np.concatenate([t[0] for t in teile])
    N = np.concatenate([t[2] for t in teile])
    T, n = [], 0
    for t in teile:
        T.append(t[1] + n)
        n += len(t[0])
    T = np.concatenate(T)
    bi, bw = np.zeros((n, 4), int), np.zeros((n, 4), int)
    q = 0
    for t in teile:
        for o in t[3]:
            sm = {}
            for k, w in o.items():
                sm[knochen_nr(k)] = sm.get(knochen_nr(k), 0) + w
            top = sorted(sm.items(), key=lambda x: -x[1])[:4]
            ges = sum(w for _, w in top) or 1
            ws = [int(round(w / ges * 255)) for _, w in top]
            ws[0] += 255 - sum(ws)
            for c, ((k, _), w) in enumerate(zip(top, ws)):
                bi[q, c], bw[q, c] = (k, w) if w > 0 else (0, 0)
            q += 1
    M = np.zeros((n, 5))
    q = 0
    for t in teile:
        m = len(t[0])
        M[q:q + m, 0] = np.asarray(t[4]) / 255
        M[q:q + m, 1:4] = np.clip(t[5], 0, 1)
        M[q:q + m, 4] = np.clip(t[6], 0, 1)
        q += m
    return P, T, N, bi, bw, M


def ablegen(name, P, T, N, bi, bw, M, extra=None):
    from gemeinsam import AUS
    os.makedirs(AUS, exist_ok=True)
    d = {'n': int(len(P)), 'tris': int(len(T)), 'pos': np.round(P, 5).ravel().tolist(), 'nor': np.round(N, 4).ravel().tolist(), 'idx': T.ravel().tolist(),
         'bi': bi.ravel().tolist(), 'bw': bw.ravel().tolist(), 'mask': np.round(M, 4).ravel().tolist(), 'kanaele': ['zone', 'v1', 'v2', 'v3', 'ao']}
    if extra:
        d['extra'] = extra
    json.dump(d, open(os.path.join(AUS, name + '.json'), 'w'))
    print('%s: %d Ecken, %d Dreiecke (halb)' % (name, len(P), len(T)), P.min(0).round(3), P.max(0).round(3))


def zunge():
    """Halbe Zunge (x >= 0) auf dem Unterkiefer, vorn gespalten."""
    P, N, T, V = [], [], [], []
    us = np.linspace(0, 1, 7)
    for i, u in enumerate(us):
        z = 0.08 + 0.56 * u
        y = -0.105 + 0.045 * np.sin(np.pi * u) + 0.01
        b = 0.055 * (1 - 0.35 * u) * (1 if u < 0.75 else 1 - (u - 0.75) * 2.2)
        spalt = max(0.0, u - 0.7) / 0.3 * 0.022
        for j, w in enumerate((0.0, 0.6, 1.0)):
            P.append(kw((spalt * (1 - w) + (b + spalt) * w, y - 0.014 * w * w + (0.004 if j == 0 else 0), z)))
            N.append(KR @ e_(A_(0.5 * w, 1, 0)))
            V.append(u)
    for i in range(6):
        for j in range(2):
            a = i * 3 + j
            T += [[a, a + 3, a + 4], [a, a + 4, a + 1]]
    P, N, T = np.array(P), np.array(N), np.array(T)
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    um = np.einsum('ij,ij->i', fn, N[T].sum(1)) < 0
    T[um] = T[um][:, ::-1]
    return P, T, N, np.array(V)


def auf_dreiecken(q, A, B, C):
    """Nächster Punkt zu q auf den Dreiecken ABC: (Abstand, Nummer des Dreiecks, Anteile der drei Ecken)."""
    ab, ac, ap = B - A, C - A, q - A
    d1, d2 = (ab * ap).sum(1), (ac * ap).sum(1)
    bp, cp = q - B, q - C
    d3, d4, d5, d6 = (ab * bp).sum(1), (ac * bp).sum(1), (ab * cp).sum(1), (ac * cp).sum(1)
    va, vb, vc = d3 * d6 - d5 * d4, d5 * d2 - d1 * d6, d1 * d4 - d3 * d2
    t = lambda z, n: z / np.where(np.abs(n) < 1e-14, 1e-14, n)
    m = np.maximum(va + vb + vc, 1e-14)
    v, w = vb / m, vc / m                                              # Fläche
    fall = [((d6 >= 0) & (d5 <= d6), 0 * v, 0 * v + 1), ((d3 >= 0) & (d4 <= d3), 0 * v + 1, 0 * v), ((d1 <= 0) & (d2 <= 0), 0 * v, 0 * v)]      # Ecken
    k1, k2, k3 = t(d1, d1 - d3), t(d2, d2 - d6), t(d4 - d3, (d4 - d3) + (d5 - d6))
    for ja, x, y in [((va <= 0) & (d4 >= d3) & (d5 >= d6), 1 - k3, k3), ((vb <= 0) & (d2 >= 0) & (d6 <= 0), 0 * v, k2), ((vc <= 0) & (d1 >= 0) & (d3 <= 0), k1, 0 * v)] + fall:
        v, w = np.where(ja, x, v), np.where(ja, y, w)
    nah = A + ab * v[:, None] + ac * w[:, None]
    ds = ((nah - q) ** 2).sum(1)
    i = int(np.argmin(ds))
    return float(np.sqrt(ds[i])), i, (1 - v[i] - w[i], v[i], w[i])


def haut_unter_platten(P, N, gew, zone, v, PP, PT, pg, PV):
    """Die Haut unter den Bauchplatten geht mit den Platten mit (seit 17.04). Vorher folgte sie den Beinen stärker als die
    Platten darüber: beim tiefen Ducken und beim Absprung stach sie als dunkle Zacken hindurch. Jetzt bekommt sie die
    Gewichte der Platte (daneben weich auslaufend), liegt etwas tiefer und ist hell ohne Glut wie der Bauch."""
    from scipy.spatial import cKDTree
    A, B, C = PP[PT[:, 0]], PP[PT[:, 1]], PP[PT[:, 2]]
    baum = cKDTree((A + B + C) / 3)
    P, v, gew = P.copy(), v.copy(), list(gew)
    m = 0
    for q in np.nonzero(zone == HAUT)[0]:
        j = np.array(baum.query_ball_point(P[q], 0.34), int)
        if not len(j):
            continue
        d, i, an = auf_dreiecken(P[q], A[j], B[j], C[j])
        k = float(1 - sstep(0.03, 0.2, d))
        if k <= 0.01:
            continue
        ecken = PT[j[i]]
        o = {n_: w * (1 - k) for n_, w in gew[q].items()}
        for e, a in zip(ecken, an):
            for n_, w in pg[e].items():
                o[n_] = o.get(n_, 0) + w * a * k
        gew[q] = o
        # nur was wirklich unter der Platte liegt, wird hell und tiefer gelegt; zum Seitenrand hin auslaufend (dort
        # schließt die Haut an und behält ihre Farbe)
        innen = float((1 - sstep(0.72, 0.98, sum(PV[e] * a for e, a in zip(ecken, an)))) * (1 - sstep(0.03, 0.07, d)))
        v[q, 1] = max(v[q, 1], innen)
        v[q, 0] *= 1 - innen
        v[q, 2] *= 1 - innen
        punkt = sum(PP[e] * a for e, a in zip(ecken, an))
        hoch = float((punkt - P[q]) @ N[q])
        if innen > 0:
            x = P[q, 0]
            P[q] = P[q] - N[q] * max(0.0, min(0.05, 0.03 - hoch)) * innen
            P[q, 0] = x if x < 2e-3 else max(P[q, 0], x * 0.5)      # die Naht in der Mitte bleibt, wo sie ist
        m += 1
    print('Haut unter Platten:', m, 'Ecken')
    return P, gew, v


def zusammen(P, T, N, W, namen, FG, FK, platten, zunge_, grob):
    """Alle Teile der linken Seite: Leib, Platten, Zähne, Kiefer, Zunge, Flügel."""
    from scipy.spatial import cKDTree
    zone, v = leibzonen(P, N, W, namen, FG)
    gew = weich(P, N, W, namen)
    teile = [(P, T, N, gew, zone, v, None)]
    baum = cKDTree(P)
    if platten:
        PP, PT, PN, PK, PM, PV = platten
        _, j = baum.query(PM, k=3)
        pg = []
        for q in range(len(PP)):
            o = {}
            for c in j[q]:
                for k, w in gew[c].items():
                    if k[:2] in ('up', 'lo', 'pw', 'to'):
                        w = w * 0.35
                    o[k] = o.get(k, 0) + w / 3
            pg.append(o)
        teile.append((PP, PT, PN, pg, np.full(len(PP), PLATTE), np.stack([PK, np.zeros(len(PP)), np.zeros(len(PP))], 1), None))
        P, gew, v = haut_unter_platten(P, N, gew, zone, v, PP, PT, pg, PV)
        teile[0] = (P, T, N, gew, zone, v, None)
    seiten = 3 if grob else 5
    for oben, kn in ((True, 'head'), (False, 'jaw')):
        ZP, ZT, ZN, SP = kegelnetz([(kw(a), kw(b), r * KOPF_GR) for a, b, r in zaehne(oben)], seiten)
        teile.append((ZP, ZT, ZN, [{kn: 1.0}] * len(ZP), np.full(len(ZP), ZAHN), np.stack([SP, SP * 0, SP * 0], 1), None))
    KP, KT = senke_halb(halb_kiefer, 320 if grob else 700)
    KN_ = feldnormalen(FK, KP)
    Q = (KP - g['kopf']) @ KR / KOPF_GR
    innen = (Q[:, 1] > -0.085) & (Q[:, 2] > 0.1) & (np.abs(Q[:, 0]) < np.interp(Q[:, 2], [r_[0] for r_ in KIEFER], [r_[3] for r_ in KIEFER]) - 0.03)
    kz = np.where(innen, MAUL, HAUT)
    kv = np.stack([0.25 * sstep(0.1, 0.8, KN_[:, 1]), 0.75 * sstep(0.1, -0.7, KN_[:, 1]), 0.35 * sstep(0.4, 0.1, Q[:, 2])], 1)
    kv[innen] = 0
    teile.append((KP, KT, KN_, [{'jaw': 1.0}] * len(KP), kz, kv, None))
    if zunge_:
        P_, T_, N_, V_ = zunge()
        teile.append((P_, T_, N_, [{'jaw': 1.0}] * len(P_), np.full(len(P_), MAUL), np.stack([np.ones(len(P_)), V_, V_ * 0], 1), None))
    WP, WT, WN, WG, WM, WK = fluegel(FG, grob)
    c = {k: WM[:, i] for i, k in enumerate(WK)}
    wz = np.where(c['kralle'] > 0.3, KRALLE, np.where(c['haut'] > 0.5, FLUGHAUT, ARM))
    wv = np.where((c['haut'] > 0.5)[:, None], np.stack([c['unten'], c['saum'], c['weit']], 1), np.where((c['kralle'] > 0.3)[:, None], np.stack([c['kralle'], c['kralle'] * 0, c['kralle'] * 0], 1), np.stack([1 - c['arm'], c['arm'] * 0, c['arm'] * 0], 1)))
    teile.append((WP, WT, WN, WG, wz, wv, None))
    # Verdeckung gemeinsam für alle Teile außer den Flügeln (offen gespannt würden sie den ganzen Rücken abdunkeln)
    Pg = np.concatenate([t[0] for t in teile[:-1]])
    Ng = np.concatenate([t[2] for t in teile[:-1]])
    n, Tg = 0, []
    for t in teile[:-1]:
        Tg.append(t[1] + n)
        n += len(t[0])
    Tg = np.concatenate(Tg)
    A = ao(np.concatenate([Pg, Pg * A_(-1, 1, 1)]), np.concatenate([Tg, Tg[:, ::-1] + n]), np.concatenate([Ng, Ng * A_(-1, 1, 1)]), 0.3, 24 if grob else 40)[:n]
    out, n = [], 0
    for t in teile[:-1]:
        out.append(t[:6] + (A[n:n + len(t[0])],))
        n += len(t[0])
    out.append(teile[-1][:6] + (np.ones(len(WP)),))
    return out


def schattennetz(P, T, W, namen, FG):
    """Grobes Netz für den Schattenwurf: Leib und Flügel, ohne Einzelheiten."""
    gew = weich(P, P, W, namen)
    WP, WT, WN, WG, WM, WK = fluegel(FG, True)
    # nur eine Lage der Haut und kein Arm: Dreiecke, deren Ecken Haut sind und oben liegen
    haut = (WM[:, WK.index('haut')] > 0.5) & (WM[:, WK.index('unten')] < 0.5)
    t = WT[haut[WT].all(1)]
    neu = np.cumsum(haut) - 1
    ix = np.nonzero(haut)[0]
    n = len(P)
    return [(P, T, np.zeros_like(P), gew, np.zeros(n), np.zeros((n, 3)), np.ones(n)),
            (WP[ix], neu[t], np.zeros((len(ix), 3)), [WG[i] for i in ix], np.zeros(len(ix)), np.zeros((len(ix), 3)), np.ones(len(ix)))]


if __name__ == '__main__':
    RAUM = ((0, -0.03, -4.55), (0.86, 3.05, 3.2))
    F = Drachenfeld(*RAUM, h=FEIN)
    bau_koerper(F)
    bau_kopf(F)
    bau_falten(F)
    glatt_d = F.d.copy()          # Haut ohne Zacken und Krallen: darauf liegen die Bauchplatten
    bau_zacken(F)
    bau_krallen(F)
    F.ellipsoid((0, -1.0, 0.0), (6.0, 1.0, 9.0), k=0.004, weg=True)
    print('Gitter', F.n, 'Körper', round(time.time() - T0, 1))
    # erst alle Felder, dann die Netze: ein neues Feld leert die Blender-Szene
    FG = Drachenfeld(*RAUM, h=FEIN)
    FG.d = glatt_d
    FK = Drachenfeld((0, 1.7, 1.9), (0.4, 2.7, 3.2), h=0.0065)
    bau_kiefer(FK)
    obj = halbnetz(F, 0)
    halb_kiefer = halbnetz(FK, 0)
    platten = bau_plattennetz(FG)
    print('Platten', len(platten[1]), round(time.time() - T0, 1))

    def fassung(name, ziel, grob):
        P, T = senke_halb(obj, ziel)
        N = feldnormalen(F, P)
        W, namen = waerme(P, T)
        W = glaetten(W, P, T, 3)
        teile = zusammen(P, T, N, W, namen, FG, FK, None if grob else platten, not grob, grob)
        ex = None
        if not grob:
            J = {k: list(map(float, v_)) for k, v_ in G.items()}
            J['kiefer'] = kw(SCHARNIER).tolist()
            J['maul'] = kw((0, -0.07, 0.8)).tolist()
            J['auge'] = kw((0.168, 0.108, 0.187)).tolist()
            J['horn'] = [kw((0.125, 0.215, -0.1)).tolist(), kw((0.19, 0.08, -0.13)).tolist()]
            J['nuester'] = kw((0.11, 0.1, 0.71)).tolist()
            J['fl'] = {k: [list(map(float, q)) for q in v_] if isinstance(v_, list) else list(map(float, v_)) for k, v_ in FL.items()}
            J['ruecken'] = [[float(q) for q in a_] + [float(r_)] for a_, b_, r_, t_, u_ in rueckenzacken()]
            J['neigung'] = KOPF_NEIG
            ex = {'g': J}
        ablegen(name, *packen(teile), extra=ex)
        print(name, 'fertig', round(time.time() - T0, 1))
        return P, T, W, namen
    fassung('grossdrache', int(os.environ.get('ZIEL', '5600')), False)
    fassung('grossdrache_fern', 1900, True)
    P, T = senke_halb(obj, 420)
    W, namen = waerme(P, T)
    ablegen('grossdrache_schatten', *packen(schattennetz(P, T, W, namen, FG)))
    print('Ende', round(time.time() - T0, 1))
