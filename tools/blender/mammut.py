# Wollmammut (seit 16.29, Plan in docs/mobs-neu-plan.md): Modell wollmammut für Wollmammut und Nachtmammut, aus einem
# Stück nach dem Muster von Wolf, Katze, Bär, Keiler und Hirsch (tier.py): ein Gerüst aus Gelenkpunkten, darum das
# Fleisch als Abstandsfeld, dazu Unterkiefer, Augen und ein Schattenmodell. Vorbild ist das echte Wollmammut:
# - hoher, einfacher Schädeldom, dahinter eine Einsattelung im Nacken und der Fetthöcker über den Schultern; der
#   Rücken fällt steil zum niedrigen Hinterteil ab (Vorderbeine länger als Hinterbeine)
# - Säulenbeine: Ellbogen und Knie tief unter dem Rumpf, runde Füße mit Polster, vorn vier, hinten drei Zehennägel
# - kleine, runde, behaarte Ohren, kleine Augen, kurzer Schwanz mit Haarquaste
# - langes Deckhaar: ein Zottelrock an Flanken und Bauch, Haare an Kehle, Oberarm und Schenkel, Haarschopf auf dem Dom
# - der Rüssel hängt bis fast zum Boden, vorn ein Finger; er bekommt vier eigene Knochen, damit er pendeln, sich heben
#   und einrollen kann: 8 und 9 (bei Vierbeinern ohne Flügel sonst frei) und 21 und 22 (sonst die hinteren
#   Rutenglieder; der kurze Schwanz des Mammuts hängt ganz an Knochen 7). Die Stoßzähne setzt das Spiel an (Anker stoss,
#   js/drei-mammut.js).
# Skelett und Knochennummern sonst wie bei den anderen Vierbeinern, so läuft das Mammut mit derselben Bewegung
# (js/drei-wolf.js) und seinem eigenen Gangprofil (MAMMUT3_PR).
# Aufruf: python tools/blender/mammut.py (Python mit bpy und scikit-image), danach python3 tools/blender/nach-js.py.
# Mit GERUEST=datei.json schreibt das Skript die Gerüstpunkte (für Skizzen).
import os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import Feld, ao, sstep, gewichte, speichern  # lädt bpy
from tier import KN, einheit, sp, gewichte_tier, augen, skelett

KN2 = dict(KN, ruessel1=8, ruessel2=9, ruessel3=21, ruessel4=22)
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
    'brustbein0': (0, 0.62, 0.38), 'brustbein1': (0, 0.5, 0.2), 'brustbein2': (0, 0.49, -0.05),
    'kreuz': (0, 0.9, -0.4), 'lende': (0, 0.97, -0.22), 'ruecken': (0, 1.05, -0.02), 'widerrist': (0, 1.13, 0.16),
    'schulterblatt': (0.12, 1.0, 0.22), 'schulter': (0.165, 0.78, 0.31), 'ellbogen': (0.17, 0.5, 0.25),
    'handgelenk': (0.16, 0.17, 0.3), 'fesselV': (0.16, 0.08, 0.31), 'vorderpfote': (0.16, 0.015, 0.33),
    'darmbein': (0.11, 0.9, -0.36), 'huefte': (0.15, 0.76, -0.42), 'sitzbein': (0.1, 0.8, -0.52),
    'knie': (0.17, 0.42, -0.33), 'sprunggelenk': (0.16, 0.17, -0.4), 'fesselH': (0.16, 0.08, -0.4),
    'hinterpfote': (0.16, 0.015, -0.39),
    'rute0': (0, 0.86, -0.565), 'rute1': (0, 0.79, -0.605), 'rute2': (0, 0.71, -0.625), 'rute3': (0, 0.63, -0.63),
    'hals0': (0, 0.9, 0.36), 'hals1': (0, 0.97, 0.44), 'genick': (0, 1.06, 0.5), 'schaedel': (0, 1.2, 0.55),
    'stopp': (0, 1.04, 0.67), 'nase': (0, 0.88, 0.715), 'kinn': (0, 0.755, 0.675), 'kiefer': (0, 0.85, 0.55),
    'auge': (0.158, 0.99, 0.632), 'ohr0': (0.15, 1.08, 0.47), 'ohr1': (0.205, 0.98, 0.445),
}
RUMPF = [  # [z, Rücken, Bauch, halbe Breite, Kiel]
    [-0.6, 0.78, 0.68, 0.04, 1.0],
    [-0.57, 0.84, 0.6, 0.13, 0.95],
    [-0.51, 0.88, 0.54, 0.2, 0.9],
    [-0.42, 0.92, 0.5, 0.235, 0.88],
    [-0.28, 0.96, 0.475, 0.255, 0.86],
    [-0.12, 1.01, 0.465, 0.262, 0.84],
    [0.04, 1.07, 0.47, 0.262, 0.82],
    [0.17, 1.12, 0.49, 0.25, 0.8],
    [0.28, 1.1, 0.52, 0.228, 0.8],
    [0.36, 1.03, 0.57, 0.19, 0.82],
    [0.42, 0.96, 0.64, 0.13, 0.9],
]
KOPF = [  # Schädel mit Dom: [z, oben, unten, halbe Breite, Kiel]
    [0.4, 1.08, 0.86, 0.13, 0.95],
    [0.45, 1.19, 0.81, 0.16, 0.95],
    [0.5, 1.26, 0.78, 0.175, 0.95],
    [0.55, 1.275, 0.77, 0.18, 0.97],
    [0.6, 1.23, 0.775, 0.175, 1.0],
    [0.645, 1.13, 0.79, 0.16, 1.0],
    [0.685, 1.0, 0.81, 0.135, 1.0],
    [0.715, 0.9, 0.83, 0.11, 1.0],
]
KIEFER = [  # Unterkiefer mit spitzer Unterlippe unter dem Rüssel
    [0.56, 0.87, 0.79, 0.075, 0.85],
    [0.6, 0.86, 0.77, 0.065, 0.88],
    [0.64, 0.84, 0.755, 0.048, 0.95],
    [0.67, 0.82, 0.75, 0.032, 1.0],
    [0.685, 0.8, 0.752, 0.022, 1.0],
]
MUND = 0.6
# Rüssel: Mittellinie und Radien; vorn an der Spitze ein Finger
RUESSEL = [(0, 0.95, 0.69), (0, 0.85, 0.735), (0, 0.7, 0.765), (0, 0.55, 0.775), (0, 0.4, 0.775), (0, 0.27, 0.785),
           (0, 0.18, 0.805), (0, 0.13, 0.84)]
RR = [0.115, 0.1, 0.083, 0.07, 0.06, 0.052, 0.047, 0.043]
R_KNS = (0.12, 0.33, 0.53, 0.7)                                 # Rüsselknochen 8, 9, 21, 22 (Bogenlänge ab dem Ansatz)
STOSS = (0.085, 0.84, 0.66)                                     # Zahnfach (Ansatz der Stoßzähne)
AUGE = ((0.8, 0.18, 0.57), 0.05, (0.016, 0.0108, 0.0094, 0.0044))
OHR = ((0.9, 0.0, 0.42), 0.066, 0.056)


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
    return d, s, acc


def linienpunkt(pts, s):
    """Punkt der Linie pts bei Bogenlänge s."""
    pts = np.array(pts, float)
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    return np.array([np.interp(s, L, pts[:, c]) for c in range(3)])


def bau():
    name = 'wollmammut'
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

    F = Feld((0, -0.01, -0.74), (0.44, 1.33, 0.9), h=0.005)
    ZOTTEL = []                                                       # (Ansatz, Ende) der Strähnen für die Maske

    def straehne(p, richtung, laenge, r, normale, k=0.03, haengen=0.12, flach=0.5):
        F.bueschel(p, richtung, laenge, r, normale, k=k, haengen=haengen, flach=flach)
        d = np.array(richtung, float)
        d /= np.linalg.norm(d)
        ZOTTEL.append((np.array(p, float), np.array(p, float) + d * laenge - np.array([0, haengen * laenge, 0]), r))

    # --- Rumpf: tiefer, breiter Leib, Fetthöcker über den Schultern, Schultern und Keulen
    F.spanten(RUMPF, k=0.0)
    wr = g['widerrist']
    F.ellipsoid((0, wr[1] - 0.04, wr[2] - 0.02), (0.15, 0.09, 0.2), k=0.08)                      # Höcker
    F.ellipsoid((0.12, 0.74, -0.42), (0.1, 0.15, 0.12), k=0.06)                                   # Keule
    # --- Hals: kurz und dick, oben die Einsattelung zwischen Höcker und Dom
    F.kegel((0, 0.86, 0.34), (0, 1.0, 0.47), 0.22, 0.2, k=0.07, fx=0.92)
    # --- Kopf: Dom, steile Stirn, Backen, Zahnfächer, Augenbogen
    F.spanten(KOPF, k=0.04)
    F.ellipsoid((STOSS[0] + 0.015, STOSS[1] - 0.01, STOSS[2] + 0.01), (0.065, 0.075, 0.07), k=0.08)  # Zahnfach
    for dx, dz in ((0.0, 0.0), (0.06, -0.015), (0.11, -0.04)):                                   # Haarschopf auf dem Dom
        straehne((dx, 1.245 - 0.5 * dx * dx * 10, 0.58 + dz), (dx * 2, 0.08, -1), 0.1, 0.036, (dx * 3, 1, 0.1), k=0.035, haengen=0.12, flach=0.35)
    ea = g['auge']
    F.ellipsoid((ea[0] - 0.006, ea[1] + 0.014, ea[2] - 0.004), (0.022, 0.012, 0.028), k=0.03)   # Augenbogen
    # --- Rüssel: dick am Ansatz, bis fast zum Boden, vorn ein Finger
    for i in range(len(RUESSEL) - 1):
        F.kegel(RUESSEL[i], RUESSEL[i + 1], RR[i], RR[i + 1], k=0.02 if i else 0.05)
    F.ellipsoid((0, 0.13, 0.87), (0.026, 0.032, 0.022), k=0.012)                                 # Finger
    F.ellipsoid((0, 0.095, 0.835), (0.026, 0.018, 0.026), k=0.008, weg=True)                     # Öffnung unten
    # --- Ohren: klein, rund, flach und behaart
    o0, o1 = g['ohr0'], g['ohr1']
    om = (o0 + o1) / 2
    F.kegel(o0, om, ro_m * 0.85, ro_m, k=0.025, flach=(ON, 0.36))
    F.kegel(om, o1, ro_m, ro_s, k=0.012, flach=(ON, 0.34))
    # --- Läufe: Säulen; Schulterblatt, Oberarm, Ellbogen tief, Unterarm, Handgelenk, runder Fuß
    s, e, hg, fv, pv = g['schulter'], g['ellbogen'], g['handgelenk'], g['fesselV'], g['vorderpfote']
    F.muskel(g['schulterblatt'], s, 0.07, 0.13, k=0.06)
    F.kegel(s, e, 0.125, 0.108, k=0.06, fx=0.92)
    F.kegel(e, hg, 0.1, 0.086, k=0.05, fx=0.95)
    F.ellipsoid(hg, (0.088, 0.05, 0.09), k=0.03)
    F.kegel(hg, (pv[0], 0.03, pv[2] - 0.01), 0.086, 0.104, k=0.03)                                 # Fuß wird unten breiter
    hu, k_, sg, fh, ph = g['huefte'], g['knie'], g['sprunggelenk'], g['fesselH'], g['hinterpfote']
    F.muskel(g['darmbein'], hu, 0.08, 0.13, k=0.06)
    F.kegel(hu, k_, 0.13, 0.102, k=0.06, fx=0.92)
    F.ellipsoid(k_, (0.09, 0.07, 0.09), k=0.04)
    F.kegel(k_, sg, 0.094, 0.082, k=0.05, fx=0.95)
    F.ellipsoid(sg, (0.082, 0.05, 0.088), k=0.03)
    F.kegel(sg, (ph[0], 0.03, ph[2] + 0.0), 0.082, 0.098, k=0.03)
    # --- Schwanz: kurz, mit Haarquaste
    r0, r1, r2, r3 = g['rute0'], g['rute1'], g['rute2'], g['rute3']
    F.kegel(r0, r1, 0.036, 0.028, k=0.03)
    F.kegel(r1, r3, 0.028, 0.018, k=0.01)
    for dx, dz in ((0.0, 0.0), (0.012, -0.006)):
        straehne((dx, r3[1] + 0.01, r3[2] + dz), (0.1 if dx else 0, -1, -0.1), 0.1, 0.022, (1, 0, 0.3) if dx else (0, 0, 1), k=0.01, haengen=0.05)
    # --- Zottelrock: lange, breite Strähnen in zwei versetzten Reihen an Flanken und Bauch (ungleich lang), dazu
    #     langes Haar an Kehle und Brust und Hosen an Oberarm und Schenkel
    zf = np.random.default_rng(29)
    RZ, RT, RB, RW, RK = (np.array([r[c] for r in RUMPF]) for c in range(5))

    def flanke(z, y):
        top, bot, w, kl = (np.interp(z, RZ, q) for q in (RT, RB, RW, RK))
        v = (y - (top + bot) / 2) / ((top - bot) / 2)
        wv = w * (1 - (1 - kl) * float(sstep(0, -1, v)))
        return wv * np.sqrt(max(0.0, 1 - v * v))
    for i, z in enumerate(np.arange(-0.52, 0.41, 0.048)):
        bot = np.interp(z, RZ, RB)
        for reihe, (hoch, lang, rr) in enumerate(((0.21, 0.27, 0.05), (0.1, 0.22, 0.046))):
            zz = z + (0.024 if (i + reihe) % 2 else 0.0)
            yy = bot + hoch
            straehne((flanke(zz, yy) * 0.93, yy, zz), (0.22, -1, 0.04 * zf.standard_normal()), lang * (0.8 + 0.4 * zf.random()), rr,
                     (1, 0, 0), k=0.035, haengen=0.1, flach=0.42)
        straehne((flanke(z, bot + 0.03) * 0.6, bot + 0.02, z + 0.024), (0.12, -1, 0), 0.12 * (0.8 + 0.4 * zf.random()), 0.042,
                 (0.3, 0, 1), k=0.03, flach=0.5)                                                  # Bauch
    for xs, yy, zz in ((0.0, 0.74, 0.47), (0.07, 0.73, 0.455), (0.0, 0.64, 0.43), (0.09, 0.63, 0.41), (0.14, 0.67, 0.38),
                       (0.05, 0.56, 0.4)):
        straehne((xs, yy, zz), (0.1 if xs else 0, -1, 0.05), 0.18 * (0.85 + 0.3 * zf.random()), 0.045,
                 (0.4, 0, 1) if xs else (0, 0, 1), k=0.035)                                    # Kehle und Brust
    for p in (s, hu):
        for a in (-1.4, -0.7, 0.0, 0.7, 1.4):                                                    # Hosen: außen, vorn und hinten
            ca, sa = np.cos(a), np.sin(a)
            straehne((p[0] + 0.1 * ca, p[1] - 0.17, p[2] + 0.1 * sa), (0.28 * ca, -1, 0.28 * sa), 0.17 * (0.85 + 0.3 * zf.random()),
                     0.042, (ca, 0, sa), k=0.03, haengen=0.08, flach=0.45)
    # --- Bauch unten zwischen den Läufen etwas voller
    F.ellipsoid((0, 0.52, 0.05), (0.18, 0.05, 0.3), k=0.08)
    # --- Sohlen flach auf dem Boden
    F.ellipsoid((0, -1.0, 0.0), (3.0, 1.0, 3.0), k=0.008, weg=True)

    (P, T, N), (PS, TS, NS) = F.netz(ziel=5200, glatt=2, weitere=(520,))
    A_ = ao(P, T, N)

    # --- Knochengewichte ------------------------------------------------------------------------------------------------
    LAEUFE = {
        'F': ([(0.12, wr[1] - 0.2, s[2] - 0.06), s, e, hg, fv, (pv[0], 0.012, pv[2] + 0.06)], [0.15, 0.135, 0.115, 0.1, 0.1, 0.1]),
        'B': ([(0.12, hu[1] + 0.04, hu[2] - 0.01), hu, k_, sg, fh, (ph[0], 0.012, ph[2] + 0.06)], [0.16, 0.14, 0.11, 0.098, 0.098, 0.098]),
    }
    TEILE = {
        'laeufe': LAEUFE, 'bein_y': (0.64, 0.54), 'unten_y': (0.46, 0.4), 'bein_x': (0.06, 0.12),
        'rute': [r0, r1, r2, r3 + np.array([0, -0.08, 0])], 'rute_d': (0.06, 0.045), 'rute_z': (-0.55, -0.58),
        'ohr': (o0, o1, ro_m * 0.8, ro_s),
        'kopf': (g['genick'], g['nase'], (0.42, 0.48), (0.3, 0.24), (0.74, 0.8)),
        'hals': ((0, 0.86, 0.3), (0, g['genick'][1], g['genick'][2]), 0.3),
        'becken': (-0.18, -0.34), 'brust': ((-0.1, 0.0), (0.34, 0.26), (0.78, 0.7)),
    }

    def gewichte_mammut(Q):
        W, info = gewichte_tier(Q, TEILE)
        W['tail'] = W['tail'] + W.pop('tail2') + W.pop('tail3')
        d, sb, L = polylinie(Q, RUESSEL)
        rr = np.interp(sb, np.cumsum([0] + [np.linalg.norm(np.subtract(RUESSEL[i + 1], RUESSEL[i])) for i in range(len(RUESSEL) - 1)]), RR)
        nah = sstep(rr + 0.045, rr + 0.02, d)
        # ab dem Ansatz unter dem Gesicht; die Zahnfächer seitlich bleiben am Kopf
        wr_ = nah * sstep(0.06, 0.16, sb) * sstep(0.92, 0.86, Q[:, 1]) * (1 - sstep(0.06, 0.1, np.abs(Q[:, 0])) * sstep(0.74, 0.8, Q[:, 1]))
        g1, g2, g3 = (sstep(a - 0.05, a + 0.05, sb) for a in R_KNS[1:])
        for k in list(W.keys()):
            W[k] = (W[k] * (1 - wr_)).astype(np.float32)
        W['ruessel1'] = (wr_ * (1 - g1)).astype(np.float32)
        W['ruessel2'] = (wr_ * g1 * (1 - g2)).astype(np.float32)
        W['ruessel3'] = (wr_ * g2 * (1 - g3)).astype(np.float32)
        W['ruessel4'] = (wr_ * g3).astype(np.float32)
        info['ruessel'] = wr_
        info['ruessel_s'] = sb
        return W, info

    W, info = gewichte_mammut(P)
    bi, bw8 = gewichte(W, KN2)
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    ax_ = np.abs(x)
    nx_, ny, nz_ = N[:, 0], N[:, 1], N[:, 2]

    # --- Farbmasken (Reihenfolge = Mischfolge im Spiel) ------------------------------------------------------------------
    beine = np.clip(info['beine'] * 1.4, 0, 1)
    kopf = np.clip(info['kopf'], 0, 1)
    zottel = np.zeros(len(P))
    for p0, p1, r in ZOTTEL:
        for sx in (1, -1):
            a = p0 * np.array([sx, 1, 1])
            v = (p1 - p0) * np.array([sx, 1, 1])
            u = np.clip(((P - a) @ v) / (v @ v), 0, 1)
            dd = np.linalg.norm(P - (a + u[:, None] * v), axis=1)
            zottel = np.maximum(zottel, sstep(r + 0.03, r + 0.008, dd) * sstep(0.05, 0.3, u))
    dom = sstep(1.18, 1.22, y) * kopf
    hoecker = sstep(1.06, 1.12, y) * sstep(0.35, 0.3, z) * (1 - kopf)
    zottel = np.maximum.reduce([zottel, dom, hoecker * 0.7, np.clip(info['ohr'], 0, 1) * 0.5])
    # dunkle Unterbeine und Füße, Haut an Sohle, Rüsselspitze und Ohr innen
    dunkel = np.clip(beine * sstep(0.3, 0.12, y), 0, 1)
    ohrseite = nx_ * np.sign(x) * ON[0] + ny * ON[1] + nz_ * ON[2]
    haut = np.maximum.reduce([beine * sstep(0.02, 0.008, y), info['ruessel'] * sstep(0.72, 0.84, info['ruessel_s']),
                              ])
    # Zehennägel: vorn am Fuß, vorn vier, hinten drei
    naegel = np.zeros(len(P))
    for pf, winkel in ((pv, (-0.62, -0.21, 0.21, 0.62)), (ph, (-0.45, 0.0, 0.45))):
        for sx in (1, -1):
            phi = np.arctan2(x - sx * pf[0], z - (pf[2] - 0.01))
            for w0 in winkel:
                naegel = np.maximum(naegel, sstep(0.17, 0.11, np.abs(phi - w0)) * sstep(0.065, 0.045, y) * sstep(0.008, 0.016, y)
                                    * (np.hypot(x - sx * pf[0], z - pf[2]) > 0.06) * (np.hypot(x - sx * pf[0], z - pf[2]) < 0.14))
    naegel *= beine
    # Maul innen und Lippenlinie, Lidrand
    maul = sstep(MUND - 0.02, MUND + 0.02, z) * sstep(0.72, 0.68, z) * sstep(-0.6, -0.85, ny) * sstep(0.05, 0.03, ax_) * sstep(yl(z) + 0.03, yl(z) + 0.01, y) * kopf
    schwarz = np.zeros(len(P))
    for sx in (1, -1):
        de = np.linalg.norm(P - g['auge'] * np.array([sx, 1, 1]), axis=1)
        schwarz = np.maximum(schwarz, 0.85 * sstep(amasse[0] * 1.5, amasse[0] * 1.12, de) * kopf)
    masken = {'zottel': zottel, 'dunkel': dunkel, 'haut': haut, 'naegel': naegel, 'maul': maul,
              'schwarz': np.clip(schwarz, 0, 1), 'ao': A_}
    masken = {k: np.clip(v, 0, 1).astype(np.float32) for k, v in masken.items()}

    # --- Augen: klein, seitlich hinter dem Rüsselansatz
    AUGE_A, AUGE_B, IRIS, PUPILLE = amasse
    mitte = augen(P, T, N, g['auge'], AN, AU, AV, (AUGE_A, AUGE_B, IRIS, PUPILLE, 16), name + 'auge', oben=0.8, unten=0.75)

    # --- Skelett für das Spiel (Knochen 0–26; 8, 9, 21 und 22 tragen den Rüssel), Ankerpunkte
    SKELETT = skelett(g, mitte, koerper=(0, 0.82, 0), becken=(0, 0.86, -0.24), brust=(0, 0.72, 0.16))
    for kn, eltern, sr in ((8, 2, R_KNS[0]), (9, 8, R_KNS[1]), (21, 9, R_KNS[2]), (22, 21, R_KNS[3])):
        SKELETT[kn] = [sp(linienpunkt(RUESSEL, sr)), eltern]
    rnd = lambda q: [round(float(c), 4) for c in q]
    ANKER = {
        'auge': [sp(mitte), AN.tolist(), AU.tolist(), AV.tolist(), AUGE_A, AUGE_B, IRIS, PUPILLE],
        'stoss': rnd(STOSS), 'stopp': sp(g['stopp']), 'kiefer': sp(g['kiefer']), 'nase': sp(g['nase']),
        'ruessel': [rnd(p) for p in RUESSEL], 'spitze': rnd((0, 0.12, 0.85)),
        'zunge': rnd((0, yl(MUND + 0.04) + 0.01, MUND + 0.04)), 'kinn': sp(g['kinn']), 'mund': round(MUND, 4),
        'ohr': [sp(o0), sp(o1), ON.tolist()],
        'pfoteV': rnd(pv) + [round(float(pv[2] + 0.06), 4)], 'pfoteH': rnd(ph) + [round(float(ph[2] + 0.06), 4)],
        'stirn': rnd((0, 1.13, 0.66)), 'krone': rnd((0, 1.285, 0.55)),
        'hals': rnd((0, 0.95, 0.43)) + [0.225],
        'rute': [sp(r0), sp(r1), sp(r2), sp(r3)],
    }
    GELENKE = {k: rnd(v) for k, v in g.items()}
    speichern(name, P, T, bi, bw8, masken, extra={'skelett': SKELETT, 'anker': ANKER, 'gelenke': GELENKE})

    # --- Schattenmodell: gröbere Fassung derselben Hülle mit denselben Gewichten
    WS, _ = gewichte_mammut(PS)
    bis, bws = gewichte(WS, KN2)
    speichern(name + 'schatten', PS, TS, bis, bws, {'ao': np.ones(len(PS), np.float32)})

    # --- Unterkiefer: klein, vorn die spitze Unterlippe
    J = Feld((0, 0.72, KIEFER[0][0] - 0.05), (0.1, 0.9, KIEFER[-1][0] + 0.03), h=0.0025)
    J.spanten(KIEFER)
    J.ellipsoid(g['kinn'], (0.022, 0.014, 0.02), k=0.01)
    PJ, TJ, NJ = J.netz(ziel=280, glatt=1)
    AJ = ao(PJ, TJ, NJ, dist=0.05)
    bij = np.full((len(PJ), 4), 0, np.uint8)
    bij[:, 0] = 11
    bwj = np.zeros((len(PJ), 4), np.int32)
    bwj[:, 0] = 255
    mj = {'haut': sstep(0.0, 0.5, -NJ[:, 1]) * 0.6,
          'maul': sstep(0.7, 0.9, NJ[:, 1]) * sstep(0.04, 0.025, np.abs(PJ[:, 0])),
          'ao': AJ}
    speichern(name + 'kiefer', PJ, TJ, bij, bwj, {k: np.clip(v, 0, 1).astype(np.float32) for k, v in mj.items()})

    if os.environ.get('GERUEST'):
        with open(os.environ['GERUEST'].replace('.json', '-' + name + '.json'), 'w') as f:
            json.dump({'punkte': GELENKE, 'knochen': KNOCHEN, 'auge': sp(mitte), 'ruessel': RUESSEL}, f)


bau()
