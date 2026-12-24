# Hirsch und Steinbock (seit 16.28, Plan in docs/mobs-neu-plan.md): Rothirsch (Modell rothirsch, für Hirsch und
# Nachthirsch) und Alpensteinbock (Modell alpenbock, für den Donnerbock) aus einem Stück, nach dem Muster von Wolf,
# Katze, Bär und Keiler (tier.py): ein Gerüst aus Gelenkpunkten, darum das Fleisch als Abstandsfeld, dazu je Art
# Unterkiefer, Augen und ein Schattenmodell. Vorbild sind die echten Tiere:
# - Rothirsch: lange, dünne Läufe (Zehenspitzengänger auf zwei spitzen Hufen, kleine Afterklauen weit oben), tiefe,
#   schmale Brust, aufgezogener Bauch, der Widerrist etwas höher als die Kruppe; langer, kräftiger Hals schräg nach oben,
#   beim Hirsch mit Brunftmähne an der Kehle; langer, schmaler Kopf mit gerader Stirn, großen Augen und der dunklen
#   Voraugendrüse davor, große ovale Ohren, feuchter dunkler Nasenspiegel; kurzer Wedel im hellen Spiegel am Hinterteil.
#   Das Geweih setzt das Spiel auf die Rosenstöcke (Anker rose).
# - Alpensteinbock: gedrungen und kräftig, kurze Läufe, tiefe Brust, dicker Hals; kurzer Kopf mit geradem Profil,
#   kleine, seitlich abstehende Ohren, Kinnbart (am Unterkiefer, geht beim Kauen mit); die großen, nach hinten
#   gebogenen Hörner mit Knoten setzt das Spiel an (Anker rose). Hufe mit hartem Rand und weicher Sohle zum Klettern.
# Skelett und Knochennummern wie bei Wolf, Katze, Bär und Keiler, so laufen beide mit derselben Bewegung
# (js/drei-wolf.js) und ihrem eigenen Gangprofil (js/drei-hirsch.js).
# Aufruf: python tools/blender/hirsch.py (Python mit bpy und scikit-image), danach python3 tools/blender/nach-js.py.
# ARTEN=rothirsch baut nur eine Art; mit GERUEST=datei.json schreibt das Skript die Gerüstpunkte (für Skizzen).
import os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import Feld, ao, sstep, gewichte, speichern  # lädt bpy
from tier import KN, einheit, sp, gewichte_tier, augen, skelett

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
ARTEN = {
    'rothirsch': {
        'G': {
            'brustbein0': (0, 0.66, 0.42), 'brustbein1': (0, 0.53, 0.24), 'brustbein2': (0, 0.565, -0.02),
            'kreuz': (0, 0.945, -0.36), 'lende': (0, 0.94, -0.19), 'ruecken': (0, 0.95, 0.0), 'widerrist': (0, 0.99, 0.21),
            'schulterblatt': (0.1, 0.91, 0.22), 'schulter': (0.13, 0.72, 0.34), 'ellbogen': (0.135, 0.55, 0.22),
            'handgelenk': (0.12, 0.28, 0.255), 'fesselV': (0.12, 0.075, 0.268), 'vorderpfote': (0.12, 0.014, 0.29),
            'darmbein': (0.09, 0.92, -0.30), 'huefte': (0.12, 0.80, -0.38), 'sitzbein': (0.08, 0.84, -0.50),
            'knie': (0.14, 0.58, -0.27), 'sprunggelenk': (0.125, 0.37, -0.465), 'fesselH': (0.12, 0.075, -0.43),
            'hinterpfote': (0.12, 0.014, -0.408),
            'rute0': (0, 0.9, -0.535), 'rute1': (0, 0.872, -0.56), 'rute2': (0, 0.84, -0.572), 'rute3': (0, 0.806, -0.575),
            'hals0': (0, 0.86, 0.36), 'hals1': (0, 1.0, 0.465), 'genick': (0, 1.15, 0.54), 'schaedel': (0, 1.2, 0.6),
            'stopp': (0, 1.15, 0.69), 'nase': (0, 1.0, 0.885), 'kinn': (0, 0.953, 0.842), 'kiefer': (0, 1.04, 0.6),
            'auge': (0.08, 1.112, 0.672), 'ohr0': (0.062, 1.195, 0.565), 'ohr1': (0.18, 1.29, 0.515),
        },
        'RUMPF': [  # [z, Rücken, Bauch, halbe Breite, Kiel]
            [-0.565, 0.9, 0.8, 0.03, 1.0],
            [-0.535, 0.925, 0.7, 0.07, 0.95],
            [-0.47, 0.94, 0.63, 0.1, 0.9],
            [-0.36, 0.95, 0.615, 0.118, 0.88],
            [-0.22, 0.945, 0.628, 0.12, 0.86],
            [-0.08, 0.95, 0.595, 0.128, 0.84],
            [0.06, 0.965, 0.558, 0.135, 0.82],
            [0.17, 0.985, 0.535, 0.135, 0.8],
            [0.27, 0.985, 0.54, 0.128, 0.8],
            [0.36, 0.95, 0.57, 0.11, 0.82],
            [0.43, 0.88, 0.63, 0.075, 0.9],
        ],
        # Schädel und Oberkiefer: [z, Stirn, Unterkante, halbe Breite, Kiel]. Hinten reichen die Backen bis unter den
        # Unterkiefer (der dort unsichtbar im Kopf liegt), vorn ab dem Mundwinkel ist die Unterkante die Oberlippe
        'KOPF': [
            [0.52, 1.19, 1.035, 0.07, 0.95],
            [0.56, 1.212, 1.0, 0.08, 0.95],
            [0.6, 1.208, 0.976, 0.084, 0.97],
            [0.645, 1.188, 0.958, 0.082, 1.0],
            [0.69, 1.16, 0.948, 0.074, 1.0],
            [0.735, 1.13, 0.944, 0.064, 1.0],
            [0.775, 1.1, 0.952, 0.056, 1.0],
            [0.81, 1.074, 0.966, 0.051, 1.0],
            [0.85, 1.05, 0.971, 0.049, 1.0],
            [0.885, 1.03, 0.975, 0.046, 1.0],
        ],
        'MUND': 0.795,                                 # Mundwinkel (z)
        'KIEFER': [  # Unterkiefer (eigenes Stück): hinten in den Backen versteckt, vorn Unterlippe und Kinn
            [0.6, 1.035, 0.975, 0.05, 0.85],
            [0.65, 1.03, 0.966, 0.046, 0.85],
            [0.7, 1.02, 0.958, 0.042, 0.88],
            [0.75, 1.008, 0.952, 0.038, 0.92],
            [0.8, 0.997, 0.95, 0.036, 0.95],
            [0.845, 0.99, 0.953, 0.034, 1.0],
            [0.872, 0.985, 0.959, 0.028, 1.0],
        ],
        # Blickrichtung, Drehung, (a, b, Iris, Pupille): große Augen seitlich am Kopf
        'AUGE': ((0.86, 0.12, 0.5), 0.12, (0.021, 0.0152, 0.0145, 0.0062)),
        'OHR': ((0.5, 0.25, 0.83), 0.056, 0.018),     # Muschel nach vorn und außen; Radius Mitte, Spitze
        'ROSE': (0.046, 1.205, 0.598),                # Rosenstock (Ansatz des Geweihs)
        'feld': ((0, -0.01, -0.64), (0.25, 1.34, 0.93)),
        'koerper': (0, 0.78, 0), 'becken': (0, 0.88, -0.22), 'brust': (0, 0.72, 0.14), 'fluegel': (0.0, 0.97, 0.15),
        'bein_y': (0.7, 0.6), 'unten_y': (0.52, 0.46), 'kopf_y': (0.9, 0.95), 'hals_n0': (0, 0.82, 0.3),
        'becken_z': (-0.14, -0.3), 'brust_w': ((-0.08, 0.02), (0.36, 0.28), (0.8, 0.72)), 'rute_z': (-0.52, -0.545),
        'spiegel': ((0, 0.85, -0.54), (0.12, 0.14, 0.09)), 'dicke': 1.0,
        'hals': ((0, 0.8, 0.33), (0, 1.1, 0.53), 0.152, 0.09, 0.8), 'brust_vorn': ((0.045, 0.65, 0.37), (0.065, 0.09, 0.06)),
    },
    'alpenbock': {
        'G': {
            'brustbein0': (0, 0.54, 0.37), 'brustbein1': (0, 0.39, 0.2), 'brustbein2': (0, 0.43, -0.02),
            'kreuz': (0, 0.81, -0.32), 'lende': (0, 0.8, -0.16), 'ruecken': (0, 0.815, 0.0), 'widerrist': (0, 0.855, 0.18),
            'schulterblatt': (0.1, 0.78, 0.19), 'schulter': (0.145, 0.58, 0.31), 'ellbogen': (0.15, 0.42, 0.2),
            'handgelenk': (0.135, 0.2, 0.225), 'fesselV': (0.135, 0.062, 0.235), 'vorderpfote': (0.135, 0.013, 0.255),
            'darmbein': (0.095, 0.79, -0.26), 'huefte': (0.135, 0.67, -0.33), 'sitzbein': (0.09, 0.7, -0.43),
            'knie': (0.155, 0.45, -0.235), 'sprunggelenk': (0.14, 0.28, -0.39), 'fesselH': (0.135, 0.062, -0.362),
            'hinterpfote': (0.135, 0.013, -0.342),
            'rute0': (0, 0.77, -0.455), 'rute1': (0, 0.75, -0.48), 'rute2': (0, 0.722, -0.49), 'rute3': (0, 0.692, -0.493),
            'hals0': (0, 0.74, 0.32), 'hals1': (0, 0.84, 0.42), 'genick': (0, 0.935, 0.48), 'schaedel': (0, 0.985, 0.535),
            'stopp': (0, 0.955, 0.6), 'nase': (0, 0.84, 0.735), 'kinn': (0, 0.79, 0.7), 'kiefer': (0, 0.865, 0.54),
            'auge': (0.075, 0.928, 0.59), 'ohr0': (0.062, 0.975, 0.51), 'ohr1': (0.138, 0.992, 0.468),
        },
        'RUMPF': [
            [-0.49, 0.77, 0.68, 0.03, 1.0],
            [-0.46, 0.79, 0.57, 0.085, 0.95],
            [-0.4, 0.805, 0.5, 0.125, 0.9],
            [-0.29, 0.81, 0.47, 0.145, 0.88],
            [-0.16, 0.805, 0.455, 0.158, 0.86],
            [-0.03, 0.815, 0.425, 0.168, 0.84],
            [0.08, 0.835, 0.4, 0.17, 0.82],
            [0.18, 0.855, 0.39, 0.165, 0.8],
            [0.27, 0.85, 0.4, 0.15, 0.8],
            [0.34, 0.81, 0.44, 0.125, 0.82],
            [0.4, 0.75, 0.5, 0.08, 0.9],
        ],
        'KOPF': [
            [0.47, 0.99, 0.84, 0.074, 0.95],
            [0.505, 1.005, 0.812, 0.084, 0.95],
            [0.54, 1.0, 0.796, 0.088, 0.97],
            [0.575, 0.984, 0.787, 0.085, 1.0],
            [0.61, 0.96, 0.783, 0.076, 1.0],
            [0.645, 0.932, 0.786, 0.066, 1.0],
            [0.675, 0.906, 0.795, 0.058, 1.0],
            [0.71, 0.88, 0.803, 0.054, 1.0],
            [0.74, 0.862, 0.808, 0.05, 1.0],
        ],
        'MUND': 0.68,
        'KIEFER': [
            [0.53, 0.85, 0.8, 0.052, 0.85],
            [0.57, 0.845, 0.792, 0.048, 0.85],
            [0.61, 0.837, 0.786, 0.043, 0.88],
            [0.65, 0.828, 0.783, 0.038, 0.92],
            [0.69, 0.82, 0.786, 0.035, 0.95],
            [0.715, 0.816, 0.789, 0.031, 1.0],
            [0.732, 0.813, 0.794, 0.025, 1.0],
        ],
        'AUGE': ((0.84, 0.15, 0.52), 0.1, (0.018, 0.013, 0.0124, 0.0056)),
        'OHR': ((0.55, 0.1, 0.83), 0.028, 0.007),
        'ROSE': (0.037, 0.998, 0.535),
        'feld': ((0, -0.01, -0.56), (0.26, 1.06, 0.77)),
        'koerper': (0, 0.66, 0), 'becken': (0, 0.75, -0.2), 'brust': (0, 0.6, 0.13), 'fluegel': (0.0, 0.83, 0.14),
        'bein_y': (0.58, 0.49), 'unten_y': (0.42, 0.36), 'kopf_y': (0.72, 0.77), 'hals_n0': (0, 0.7, 0.28),
        'becken_z': (-0.12, -0.27), 'brust_w': ((-0.08, 0.02), (0.33, 0.25), (0.66, 0.58)), 'rute_z': (-0.46, -0.48),
        'spiegel': ((0, 0.74, -0.475), (0.09, 0.09, 0.06)), 'dicke': 1.18,
        'hals': ((0, 0.69, 0.3), (0, 0.9, 0.47), 0.155, 0.098, 0.9), 'brust_vorn': ((0.05, 0.55, 0.35), (0.075, 0.09, 0.065)),
    },
}


def bau(name):
    A = ARTEN[name]
    hirsch = name == 'rothirsch'
    g = {k: np.array(v, float) for k, v in A['G'].items()}
    RUMPF, KOPF, KIEFER = A['RUMPF'], A['KOPF'], A['KIEFER']
    an0, adreh, amasse = A['AUGE']
    AN = einheit(an0)
    _u0 = einheit(np.cross((0, 1, 0), AN))
    _v0 = np.cross(AN, _u0)
    AU = einheit(np.cos(adreh) * _u0 + np.sin(adreh) * _v0)
    AV = np.cross(AN, AU)
    on0, ro_m, ro_s = A['OHR']
    ON = einheit(on0)
    lo, hi = A['feld']
    yl = lambda zz: np.interp(zz, [r[0] for r in KOPF], [r[2] for r in KOPF])     # Lippenlinie
    yo = lambda zz: np.interp(zz, [r[0] for r in KOPF], [r[1] for r in KOPF])     # Stirn- und Nasenlinie
    nz = KOPF[-1][0]
    MUND = A['MUND']

    F = Feld(lo, hi, h=0.004)

    # --- Rumpf: tiefe Brust, aufgezogener Bauch, Kruppe rund; Schultern und Keulen treten etwas vor
    F.spanten(RUMPF, k=0.0)
    wr, br = g['widerrist'], g['brustbein0']
    F.ellipsoid((0.085, wr[1] - 0.2, wr[2] - 0.01), (0.07, 0.13, 0.12), k=0.06)                # Schulter
    F.ellipsoid(A['brust_vorn'][0], A['brust_vorn'][1], k=0.06)                                  # Bug (Brust vorn)
    hu = g['huefte']
    F.ellipsoid((0.075, hu[1] - 0.02, hu[2] - 0.05), (0.072, 0.11, 0.1), k=0.06)               # Keule

    # --- Hals: lang und kräftig (Hirsch) bzw. kurz und dick (Steinbock), seitlich etwas schmaler; Kehle
    h0, gk = g['hals0'], g['genick']
    ha, hb, hra, hrb, hfx = A['hals']
    F.kegel(ha, hb, hra, hrb, k=0.07, fx=hfx)
    if hirsch:
        F.ellipsoid((0, 0.99, 0.53), (0.055, 0.07, 0.07), k=0.05)                              # Kehle
        # Brunftmähne: lange Haare an Kehle und Unterhals, hängen nach unten und hinten
        for i, (yy, zz) in enumerate(((0.8, 0.4), (0.86, 0.44), (0.92, 0.48), (0.98, 0.51))):
            for xs, dl in ((0.035, 0.0), (0.0, 0.01)):
                F.bueschel((xs, yy, zz), (0.25 if xs else 0.0, -1.0, -0.35), 0.085 + dl, 0.032, (1, -0.2, 0.5) if xs else (0.3, 0, 1),
                           k=0.03, haengen=0.25, flach=0.55)
    else:
        F.ellipsoid((0, 0.79, 0.45), (0.06, 0.07, 0.065), k=0.05)
        # Steinbock: Nackenkamm (dichtes Haar oben auf dem Hals)
        F.kegel((0, 0.86, 0.33), (0, 0.95, 0.45), 0.03, 0.022, k=0.04, flach=((1, 0, 0), 0.6))

    # --- Kopf: Schädel und Gesicht aus Spanten; Backen, Augenbögen, Nasenspitze, Rosenstöcke
    F.spanten(KOPF, k=0.03)
    kz = (KOPF[1][0] + KOPF[3][0]) / 2
    F.ellipsoid((0.052, yl(kz) + 0.02, kz + 0.01), (0.035, 0.045, 0.055), k=0.03)              # Backe (Kaumuskel)
    ea = g['auge']
    F.ellipsoid((ea[0] - 0.004, ea[1] + 0.016, ea[2] - 0.004), (0.022, 0.014, 0.03), k=0.022)  # Augenbogen
    nk = np.array((0, (yo(nz) + yl(nz)) / 2, nz))
    F.ellipsoid(nk, (KOPF[-1][3] * 1.0, (yo(nz) - yl(nz)) * 0.52, 0.026), k=0.015)             # Nasenspitze rund
    ro = np.array(A['ROSE'])
    F.kegel((ro[0] * 0.8, ro[1] - 0.025, ro[2] + 0.004), ro, 0.022, 0.019, k=0.012)           # Rosenstock

    # --- Ohren: groß und oval (Hirsch) bzw. klein und spitz zur Seite (Steinbock), vorn eine Muschel
    o0, o1 = g['ohr0'], g['ohr1']
    om = (o0 + o1) / 2
    F.kegel(o0, om, ro_m * 0.75, ro_m, k=0.012, flach=(ON, 0.32))
    F.kegel(om, o1, ro_m, ro_s, k=0.006, flach=(ON, 0.32))
    F.kegel(o0 + ON * 0.012 + (om - o0) * 0.25, o1 + ON * 0.004 - (o1 - om) * 0.2, ro_m * 0.62, ro_s * 0.4, k=0.004,
            weg=True, flach=(ON, 0.25))

    # --- Vorderlauf: Schulterblatt, Oberarm, Ellbogen, langer Unterarm, Vorderfußwurzel, dünne Röhre, Fessel, Hufe
    s, e, hg, fv = g['schulter'], g['ellbogen'], g['handgelenk'], g['fesselV']
    D = A['dicke']                                                                              # Steinbock: kräftigere Läufe
    F.muskel(g['schulterblatt'], s, 0.055, 0.1, k=0.05)
    F.kegel(s, e, 0.078 * D, 0.062 * D, k=0.04, fx=0.85)
    F.muskel(e + np.array([0, -0.02, 0.03]), e + (hg - e) * 0.5, 0.046 * D, 0.054 * D, k=0.04)  # Unterarm oben kräftig
    F.ellipsoid(e, (0.04 * D, 0.04 * D, 0.04 * D), k=0.025)
    F.kegel(e, hg, 0.044 * D, 0.025 * D, k=0.03, fx=0.9)
    F.ellipsoid(hg, (0.027 * D, 0.03 * D, 0.03 * D), k=0.016)
    F.kegel(hg, fv, 0.02 * D, 0.018 * D, k=0.012)
    F.ellipsoid(fv, (0.022 * D, 0.021 * D, 0.023 * D), k=0.01)
    # Hinterlauf: Keule, Oberschenkel, Knie, Unterschenkel, Sprunggelenk mit Fersenhöcker, lange Röhre, Fessel
    k_, sg, fh = g['knie'], g['sprunggelenk'], g['fesselH']
    F.muskel(hu + np.array([-0.02, -0.02, -0.02]), k_ + np.array([0, 0.03, -0.03]), 0.065 * D, 0.095 * D, k=0.05)
    F.kegel(hu, k_, 0.075 * D, 0.055 * D, k=0.04, fx=0.85)
    F.ellipsoid(k_, (0.04 * D, 0.04 * D, 0.04 * D), k=0.025)
    F.kegel(k_, sg, 0.048 * D, 0.025 * D, k=0.03, fx=0.9)
    F.muskel(k_ + (sg - k_) * 0.15, k_ + (sg - k_) * 0.75, 0.03 * D, 0.04 * D, k=0.03)         # Wade
    F.ellipsoid(sg, (0.025 * D, 0.03 * D, 0.03 * D), k=0.016)
    F.ellipsoid(sg + np.array([0, 0.012, -0.024]), (0.014, 0.02, 0.014), k=0.01)                # Fersenhöcker
    F.kegel(sg, fh, 0.021 * D, 0.018 * D, k=0.012)
    F.ellipsoid(fh, (0.022 * D, 0.021 * D, 0.023 * D), k=0.01)
    # Hufe: je zwei Klauen mit Spalt, spitz (Hirsch) bzw. breiter mit Rand (Steinbock); dahinter die Afterklauen
    HUFE = {}
    for vh, pf, fe in (('V', g['vorderpfote'], fv), ('H', g['hinterpfote'], fh)):
        L = []
        for d in (-1, 1):
            if hirsch:
                c = np.array((pf[0] + d * 0.0105, 0.028, pf[2] - 0.012))
                tip = np.array((pf[0] + d * 0.008, 0.009, pf[2] + 0.03))
                F.kegel(c, tip, 0.0165, 0.007, k=0.005, flach=((1, 0, 0), 0.78))
            else:
                c = np.array((pf[0] + d * 0.012, 0.027, pf[2] - 0.01))
                tip = np.array((pf[0] + d * 0.0105, 0.011, pf[2] + 0.024))
                F.kegel(c, tip, 0.0185, 0.0105, k=0.005, flach=((1, 0, 0), 0.82))
            a0 = np.array((pf[0] + d * 0.014, fe[1] - 0.008, fe[2] - 0.02))
            a1 = np.array((pf[0] + d * 0.016, fe[1] - 0.02, fe[2] - 0.028))
            F.kegel(a0, a1, 0.0065, 0.0045, k=0.004)
            L.append((c, tip, a0, a1))
        HUFE[vh] = L

    # --- Wedel: kurz und flach, hängt im Spiegel
    r0, r1, r2, r3 = g['rute0'], g['rute1'], g['rute2'], g['rute3']
    F.kegel(r0, r1, 0.028, 0.024, k=0.02, flach=((0, 0, 1), 0.55))
    F.kegel(r1, r3, 0.024, 0.014, k=0.01, flach=((0, 0, 1), 0.55))

    # --- Bauch: hinten aufgezogen, zwischen den Vorderläufen tief
    F.ellipsoid((0, g['brustbein1'][1] + 0.035, 0.12), (0.09, 0.04, 0.16), k=0.06)

    (P, T, N), (PS, TS, NS) = F.netz(ziel=4600, glatt=2, weitere=(460,))
    A_ = ao(P, T, N)

    # --- Knochengewichte -----------------------------------------------------------------------------------------------
    pv, ph = g['vorderpfote'], g['hinterpfote']
    LAEUFE = {
        'F': ([(0.1, wr[1] - 0.17, s[2] - 0.06), s, e, hg, fv, (pv[0], 0.012, pv[2] + 0.03)], [0.1, 0.08, 0.052, 0.034, 0.028, 0.026]),
        'B': ([(0.1, hu[1] + 0.03, hu[2] - 0.01), hu, k_, sg, fh, (ph[0], 0.012, ph[2] + 0.03)], [0.12, 0.095, 0.058, 0.036, 0.028, 0.026]),
    }
    TEILE = {
        'laeufe': LAEUFE, 'bein_y': A['bein_y'], 'unten_y': A['unten_y'], 'bein_x': (0.04, 0.085),
        'rute': [r0, r1, r2, r3 + np.array([0, -0.03, 0])], 'rute_d': (0.045, 0.034), 'rute_z': A['rute_z'],
        'ohr': (o0, o1, ro_m * 0.7, ro_s),
        'kopf': (gk, g['nase'], (gk[2] - 0.05, gk[2] + 0.02), (0.17, 0.135), A['kopf_y']),
        'hals': (A['hals_n0'], (0, gk[1], gk[2]), A['hals_n0'][2]),
        'becken': A['becken_z'], 'brust': A['brust_w'],
    }
    W, info = gewichte_tier(P, TEILE)
    bi, bw8 = gewichte(W, KN)
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    ax_ = np.abs(x)
    nx_, ny, nz_ = N[:, 0], N[:, 1], N[:, 2]

    # --- Farbmasken (Reihenfolge = Mischfolge im Spiel) ----------------------------------------------------------------
    beine = np.clip(info['beine'] * 1.4, 0, 1)
    kopf = np.clip(info['kopf'], 0, 1)
    hals = np.clip(W['neck'], 0, 1)
    # Rücken: dunkler längs der Wirbelsäule (beim Steinbock ein deutlicher Aalstrich)
    ruecken = sstep(0.3, 0.85, ny) * sstep(wr[1] - 0.12, wr[1] - 0.05, y) * (1 - beine) * (1 - kopf)
    if not hirsch:
        ruecken = np.maximum(ruecken * 0.6, sstep(0.035, 0.02, ax_) * sstep(0.5, 0.8, ny) * sstep(-0.45, -0.4, z) * (1 - kopf))
    # Mähne (Hirsch) bzw. dunkle Brust und Kehle (Steinbock): Unterseite und Seiten des Halses bis zur Brust
    n0 = np.array(A['hals_n0'], float)
    dax = einheit(np.array((0, gk[1], gk[2])) - n0)
    unter = (P - n0) @ np.array((0, -dax[2], dax[1]))
    maehne = sstep(-0.035, 0.03, unter) * np.clip(hals + (1 - kopf) * sstep(br[2] - 0.12, br[2] - 0.02, z) * (1 - beine), 0, 1) * (1 - kopf)
    # Unterseite: Bauch, Innenseite der Läufe (hell, beim Steinbock weiß)
    unten = sstep(0.2, 0.7, -ny) * (1 - beine) * (1 - kopf) * (1 - maehne)
    innen = np.clip(info['innen'] * 1.5, 0, 1) * sstep(A['bein_y'][1], A['bein_y'][1] - 0.1, y)
    bauch = np.clip(np.maximum(unten, innen * 0.6), 0, 1)
    # Spiegel am Hinterteil um den Wedel, mit dunklem Rand (Hirsch)
    sc0, sr0 = A['spiegel']
    dsp = np.sqrt((x / sr0[0]) ** 2 + ((y - sc0[1]) / sr0[1]) ** 2 + ((z - sc0[2]) / sr0[2]) ** 2)
    hinten = sstep(0.05, 0.45, -nz_)
    wedel = info['rute'] * sstep(0.2, 0.6, ny)                                                  # Wedel oben dunkler
    spiegel = sstep(1.0, 0.72, dsp) * hinten * (1 - beine * 0.5) * (1 - 0.8 * wedel)
    rand = sstep(1.35, 1.12, dsp) * sstep(0.95, 1.05, dsp) * hinten * (0.5 if hirsch else 0.0)
    ruecken = np.maximum(ruecken, 0.8 * wedel)
    # dunkle Läufe ab dem Unterarm; Steinbock: schwarzer Streifen vorn an den Läufen
    dunkel = np.clip(beine * sstep(A['unten_y'][1], 0.25, y), 0, 1)
    streifen = np.zeros(len(P))
    if not hirsch:
        streifen = beine * sstep(0.25, 0.6, nz_) * sstep(A['bein_y'][1], A['bein_y'][1] - 0.08, y)
    # Gesicht: Stirn und Nasenrücken dunkler; Kinn und Lippen hell
    gesicht = kopf * sstep(g['stopp'][2] - 0.08, g['stopp'][2], z) * sstep(0.1, 0.6, ny) * sstep(yl(z) + 0.05, yl(z) + 0.08, y)
    kinn = 0.6 * kopf * sstep(MUND, MUND + 0.03, z) * sstep(yl(z) + 0.014, yl(z) + 0.004, y)   # Rand der Oberlippe
    # Ohren: innen hell
    ohrseite = nx_ * np.sign(x) * ON[0] + ny * ON[1] + nz_ * ON[2]
    ohr = np.clip(info['ohr'] * sstep(0.0, 0.5, ohrseite), 0, 1)
    # Maul innen: Gaumen über dem Unterkiefer
    maul = (sstep(MUND - 0.01, MUND + 0.02, z) * sstep(nz - 0.01, nz - 0.03, z) * sstep(-0.7, -0.88, ny)
            * sstep(0.03, 0.02, ax_) * sstep(yl(z) + 0.03, yl(z) + 0.01, y) * kopf)
    # Schwarz: Nasenspiegel und Nasenlöcher, Lidrand, Voraugendrüse (Hirsch), Ohrränder, Hufe
    schwarz = np.zeros(len(P))
    nv = 0.0 if hirsch else 0.012                                                                # Steinbock: kleinere Nase
    nase = kopf * sstep(nz - 0.03 + nv, nz - 0.005 + nv, z) * sstep(0.35 + nv * 15, 0.75 + nv * 10, nz_ + 0.3 * ny) * sstep(yl(z) + 0.012, yl(z) + 0.025, y)
    schwarz = np.maximum(schwarz, nase * (1.0 if hirsch else 0.8))
    for sx in (1, -1):
        de = np.linalg.norm(P - g['auge'] * np.array([sx, 1, 1]), axis=1)
        schwarz = np.maximum(schwarz, 0.85 * sstep(amasse[0] * 1.45, amasse[0] * 1.1, de) * kopf)
        if hirsch:
            dv = np.sqrt(((x - sx * (ea[0] - 0.004)) / 0.012) ** 2 + ((y - ea[1] + 0.022) / 0.008) ** 2 + ((z - ea[2] - 0.03) / 0.016) ** 2)
            schwarz = np.maximum(schwarz, 0.9 * sstep(1.0, 0.7, dv) * kopf)
    rand_ohr = info['ohr'] * sstep(0.75, 0.95, np.linalg.norm(np.stack([ax_, y, z], 1) - o0, axis=1) / np.linalg.norm(o1 - o0))
    schwarz = np.maximum(schwarz, 0.6 * np.clip(rand_ohr, 0, 1))
    huf = beine * sstep(0.04, 0.03, y)
    schwarz = np.maximum(schwarz, huf)
    masken = {'ruecken': ruecken, 'maehne': maehne, 'bauch': bauch, 'spiegel': spiegel, 'rand': rand, 'dunkel': dunkel,
              'streifen': streifen, 'gesicht': gesicht, 'kinn': kinn, 'ohr': ohr, 'maul': maul,
              'schwarz': np.clip(schwarz, 0, 1), 'ao': A_}
    masken = {k: np.clip(v, 0, 1).astype(np.float32) for k, v in masken.items()}

    # --- Augen: groß und dunkel, seitlich am Kopf
    AUGE_A, AUGE_B, IRIS, PUPILLE = amasse
    mitte = augen(P, T, N, g['auge'], AN, AU, AV, (AUGE_A, AUGE_B, IRIS, PUPILLE, 16), name + 'auge', oben=0.85, unten=0.8)

    # --- Skelett für das Spiel (Knochen 0–26), Ankerpunkte
    SKELETT = skelett(g, mitte, koerper=A['koerper'], becken=A['becken'], brust=A['brust'], fluegel=A['fluegel'])
    rnd = lambda q: [round(float(c), 4) for c in q]
    ANKER = {
        'auge': [sp(mitte), AN.tolist(), AU.tolist(), AV.tolist(), AUGE_A, AUGE_B, IRIS, PUPILLE],
        'rose': rnd(ro), 'stopp': sp(g['stopp']), 'kiefer': sp(g['kiefer']), 'nase': rnd(nk),
        'zunge': rnd((0, yl(MUND + 0.03) - 0.01, MUND + 0.03)), 'kinn': sp(g['kinn']), 'mund': round(MUND, 4),
        'ohr': [sp(o0), sp(o1), ON.tolist()],
        'pfoteV': rnd(pv) + [round(float(pv[2] + 0.03), 4)],
        'pfoteH': rnd(ph) + [round(float(ph[2] + 0.03), 4)],
        'hufeV': [[rnd(c), rnd(t)] for c, t, a0, a1 in HUFE['V']], 'hufeH': [[rnd(c), rnd(t)] for c, t, a0, a1 in HUFE['H']],
        'stirn': rnd((0, g['stopp'][1] + 0.03, g['stopp'][2] - 0.03)), 'krone': rnd((0, ro[1] + 0.01, ro[2] - 0.01)),
        'hals': rnd((0, (h0[1] + gk[1]) / 2 - 0.02, (h0[2] + gk[2]) / 2)) + [0.1 if hirsch else 0.11],
        'rute': [sp(r0), sp(r1), sp(r2), sp(r3)],
    }
    GELENKE = {k: rnd(v) for k, v in g.items()}
    speichern(name, P, T, bi, bw8, masken, extra={'skelett': SKELETT, 'anker': ANKER, 'gelenke': GELENKE})

    # --- Schattenmodell: gröbere Fassung derselben Hülle mit denselben Gewichten
    WS, _ = gewichte_tier(PS, TEILE)
    bis, bws = gewichte(WS, KN)
    speichern(name + 'schatten', PS, TS, bis, bws, {'ao': np.ones(len(PS), np.float32)})

    # --- Unterkiefer: schlank, vorn das Kinn; beim Steinbock hängt der Bart daran
    yb0 = min(r[2] for r in KIEFER) - (0.11 if not hirsch else 0.03)
    J = Feld((0, yb0, KIEFER[0][0] - 0.05), (0.09, max(r[1] for r in KIEFER) + 0.03, KIEFER[-1][0] + 0.03), h=0.0025)
    J.spanten(KIEFER)
    J.ellipsoid(g['kinn'], (0.024, 0.012, 0.016), k=0.01)
    J.ellipsoid((0, max(r[1] for r in KIEFER) + 0.02, (KIEFER[0][0] + KIEFER[-1][0]) / 2), (0.2, 0.03, 0.3), k=0.004, weg=True)
    if not hirsch:
        kn_ = g['kinn']
        for xs, l in ((0.0, 0.1), (0.012, 0.085)):
            J.bueschel((xs, kn_[1] + 0.012, kn_[2] - 0.03), (0.0, -1.0, -0.25), l, 0.02, (1, 0, 0.3) if xs else (0.2, 0, 1),
                       k=0.012, haengen=0.1, flach=0.6)
    PJ, TJ, NJ = J.netz(ziel=360 if not hirsch else 300, glatt=1)
    AJ = ao(PJ, TJ, NJ, dist=0.05)
    bij = np.full((len(PJ), 4), 0, np.uint8)
    bij[:, 0] = 11
    bwj = np.zeros((len(PJ), 4), np.int32)
    bwj[:, 0] = 255
    ylj = np.interp(PJ[:, 2], [r[0] for r in KOPF], [r[2] for r in KOPF])
    mj = {'kinn': sstep(KIEFER[-1][0] - 0.1, KIEFER[-1][0] - 0.05, PJ[:, 2]) * sstep(-0.1, -0.5, NJ[:, 1]),
          'bauch': sstep(0.0, 0.5, -NJ[:, 1]) * 0.5,
          'maehne': sstep(g['kinn'][1] - 0.005, g['kinn'][1] - 0.03, PJ[:, 1]) * (0.0 if hirsch else 1.0),
          'maul': sstep(0.8, 0.93, NJ[:, 1]) * sstep(0.03, 0.02, np.abs(PJ[:, 0])),
          'schwarz': sstep(0.012, 0.004, ylj - PJ[:, 1]) * sstep(0.85, 0.6, NJ[:, 1]) * 0.7,
          'ao': AJ}
    speichern(name + 'kiefer', PJ, TJ, bij, bwj, {k: np.clip(v, 0, 1).astype(np.float32) for k, v in mj.items()})

    if os.environ.get('GERUEST'):
        with open(os.environ['GERUEST'].replace('.json', '-' + name + '.json'), 'w') as f:
            json.dump({'punkte': GELENKE, 'knochen': KNOCHEN, 'auge': sp(mitte)}, f)


for _n in (os.environ.get('ARTEN') or 'rothirsch,alpenbock').split(','):
    bau(_n)
