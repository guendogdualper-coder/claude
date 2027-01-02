# Bär (seit 16.26, Plan in docs/mobs-neu-plan.md): Braunbär (Modell waldbaer) und Eisbär (Modell eisbaer) aus einem
# Stück, nach dem Muster von Wolf und Katze (tier.py): ein Gerüst aus Gelenkpunkten, darum das Fleisch als Abstandsfeld,
# dazu je Art Unterkiefer, Augen und ein Schattenmodell. Vorbild sind echte Bären:
# - Braunbär: mächtiger Schulterbuckel (die höchste Stelle), Rücken zur Kruppe hin abfallend, kurzer dicker Hals, breiter
#   Schädel mit Stirnabsatz und leicht eingesenktem Nasenrücken, kleine runde Ohren, kleine Augen, lange breite Schnauze
#   mit großer Nase, zottiges Fell an Buckel, Backen, Bauch und Läufen, dunkle Läufe und helle Haarspitzen am Buckel.
# - Eisbär: kein Buckel (die Kruppe ist höher als die Schulter), langer Hals, langer schmaler Kopf mit geradem Profil,
#   kleine tief sitzende Ohren, sehr große Pfoten, langes Haar hinten an den Läufen.
# - beide: Sohlengänger – die Hinterpfote liegt mit der ganzen Sohle auf, die Ferse am Boden; vorn steht das Handgelenk
#   knapp über dem Boden, fünf Zehen mit langen Krallen. Die Rute ist ein kurzer Stummel im Fell.
# Skelett und Knochennummern wie Wolf und Katze, so läuft der Bär mit derselben Bewegung (js/drei-wolf.js) und seinem
# eigenen Gangprofil (js/drei-baer.js).
# Aufruf: python tools/blender/baer.py (Python mit bpy und scikit-image), danach python3 tools/blender/nach-js.py.
# ARTEN=waldbaer baut nur eine Art; mit GERUEST=datei.json schreibt das Skript die Gerüstpunkte (für Skizzen).
import os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import Feld, ao, sstep, gewichte, speichern, normalen  # lädt bpy
from tier import KN, einheit, sp, gewichte_tier, augen, skelett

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

# Läufe und Rumpfgerüst sind bei beiden Arten gleich (linke Seite bei x > 0, Kopf bei +z, Boden bei y = 0)
LAUF = {
    'brustbein0': (0, 0.43, 0.37), 'brustbein1': (0, 0.33, 0.18), 'brustbein2': (0, 0.35, -0.05),
    'schulterblatt': (0.11, 0.78, 0.20), 'schulter': (0.15, 0.545, 0.31), 'ellbogen': (0.16, 0.345, 0.205),
    'handgelenk': (0.168, 0.085, 0.252), 'vorderpfote': (0.172, 0.034, 0.31),
    'darmbein': (0.10, 0.73, -0.31), 'huefte': (0.135, 0.575, -0.37), 'sitzbein': (0.10, 0.63, -0.47),
    'knie': (0.155, 0.35, -0.245), 'sprunggelenk': (0.158, 0.075, -0.425), 'hinterpfote': (0.161, 0.034, -0.275),
    'rute0': (0, 0.64, -0.515), 'rute1': (0, 0.615, -0.548), 'rute2': (0, 0.588, -0.57), 'rute3': (0, 0.56, -0.582),
}
ARTEN = {
    # Braunbär: Buckel über den Schulterblättern, Kopf tief am kurzen Hals, Stirnabsatz
    'waldbaer': {
        'G': dict(LAUF, **{
            'kreuz': (0, 0.775, -0.41), 'lende': (0, 0.792, -0.20), 'ruecken': (0, 0.805, 0.0), 'widerrist': (0, 0.85, 0.18),
            'hals0': (0, 0.70, 0.36), 'hals1': (0, 0.675, 0.46), 'genick': (0, 0.672, 0.525), 'schaedel': (0, 0.645, 0.577),
            'stopp': (0, 0.69, 0.645), 'nase': (0, 0.598, 0.82), 'kinn': (0, 0.512, 0.755), 'kiefer': (0, 0.585, 0.585),
            'auge': (0.054, 0.662, 0.664), 'ohr0': (0.088, 0.716, 0.552), 'ohr1': (0.1, 0.755, 0.545),
        }),
        'rumpf': [
            [-0.54, 0.68, 0.59, 0.035, 1.0],
            [-0.505, 0.735, 0.50, 0.125, 1.0],
            [-0.435, 0.776, 0.42, 0.178, 1.0],
            [-0.32, 0.795, 0.36, 0.203, 0.95],
            [-0.18, 0.80, 0.33, 0.212, 0.92],
            [-0.04, 0.806, 0.316, 0.215, 0.9],
            [0.08, 0.818, 0.316, 0.21, 0.88],
            [0.18, 0.832, 0.33, 0.198, 0.85],
            [0.27, 0.82, 0.355, 0.178, 0.8],
            [0.35, 0.782, 0.40, 0.143, 0.8],
            [0.41, 0.728, 0.47, 0.094, 0.85],
            [0.44, 0.69, 0.53, 0.04, 1.0],
        ],
        'buckel': ((0, 0.80, 0.16), (0.15, 0.085, 0.18)),
        'hals': ((0, 0.645, 0.33), (0, 0.648, 0.51), 0.165, 0.135),
        'nacken': ((0, 0.725, 0.30), (0, 0.712, 0.50), 0.07, 0.058),
        'schaedel': (0.108, 0.094, 0.098),
        'backe': ((0.074, 0.606, 0.588), (0.06, 0.058, 0.068)),
        'stirn': ((0, 0.69, 0.632), (0.072, 0.042, 0.054)),
        'braue': ((0.046, 0.68, 0.66), (0.034, 0.02, 0.028)),
        'schnauze': [
            [0.62, 0.692, 0.548, 0.078, 1.0],
            [0.665, 0.662, 0.545, 0.068, 1.0],
            [0.71, 0.641, 0.546, 0.058, 1.0],
            [0.75, 0.627, 0.549, 0.050, 1.0],
            [0.785, 0.614, 0.553, 0.041, 1.0],
            [0.812, 0.602, 0.560, 0.027, 1.0],
        ],
        'nasenspitze': ((0, 0.599, 0.81), (0.034, 0.024, 0.02)),
        'kiefer': [
            [0.60, 0.572, 0.52, 0.052, 0.65],
            [0.65, 0.566, 0.514, 0.05, 0.65],
            [0.70, 0.567, 0.514, 0.044, 0.65],
            [0.75, 0.567, 0.518, 0.034, 0.7],
            [0.78, 0.564, 0.527, 0.022, 0.8],
        ],
        'kinn': ((0, 0.531, 0.768), (0.028, 0.016, 0.022)),
        'unterbacke': ((0.052, 0.552, 0.612), (0.05, 0.036, 0.066)),
        'ohr': (0.04, 0.033), 'pfote': 1.0, 'zottel': 1.0, 'hose': 0.0,
        'auge': ((0.42, 0.13, 0.9), 0.22, (0.0148, 0.0118, 0.0114, 0.0052)),
    },
    # Eisbär: Kruppe höher als die Schulter, langer Hals, langer schmaler Kopf mit geradem Profil, große Pfoten
    'eisbaer': {
        'G': dict(LAUF, **{
            'kreuz': (0, 0.785, -0.41), 'lende': (0, 0.79, -0.20), 'ruecken': (0, 0.782, 0.0), 'widerrist': (0, 0.77, 0.18),
            'hals0': (0, 0.68, 0.36), 'hals1': (0, 0.662, 0.50), 'genick': (0, 0.66, 0.60), 'schaedel': (0, 0.634, 0.652),
            'stopp': (0, 0.66, 0.73), 'nase': (0, 0.592, 0.905), 'kinn': (0, 0.518, 0.835), 'kiefer': (0, 0.582, 0.665),
            'auge': (0.047, 0.65, 0.742), 'ohr0': (0.074, 0.69, 0.628), 'ohr1': (0.084, 0.718, 0.622),
        }),
        'rumpf': [
            [-0.55, 0.685, 0.60, 0.035, 1.0],
            [-0.515, 0.738, 0.51, 0.125, 1.0],
            [-0.445, 0.778, 0.43, 0.18, 1.0],
            [-0.32, 0.792, 0.368, 0.2, 0.95],
            [-0.18, 0.79, 0.335, 0.205, 0.92],
            [-0.04, 0.785, 0.322, 0.205, 0.9],
            [0.08, 0.778, 0.322, 0.198, 0.88],
            [0.18, 0.772, 0.336, 0.186, 0.85],
            [0.27, 0.758, 0.362, 0.168, 0.8],
            [0.35, 0.728, 0.41, 0.134, 0.8],
            [0.41, 0.69, 0.48, 0.088, 0.85],
            [0.44, 0.66, 0.53, 0.04, 1.0],
        ],
        'buckel': None,
        'hals': ((0, 0.625, 0.34), (0, 0.636, 0.60), 0.138, 0.104),
        'nacken': ((0, 0.69, 0.30), (0, 0.685, 0.58), 0.055, 0.045),
        'schaedel': (0.092, 0.084, 0.10),
        'backe': ((0.056, 0.6, 0.665), (0.046, 0.046, 0.062)),
        'stirn': None,
        'braue': ((0.04, 0.663, 0.735), (0.03, 0.016, 0.026)),
        'schnauze': [
            [0.70, 0.674, 0.546, 0.066, 1.0],
            [0.75, 0.653, 0.545, 0.057, 1.0],
            [0.80, 0.633, 0.548, 0.049, 1.0],
            [0.85, 0.614, 0.552, 0.041, 1.0],
            [0.885, 0.601, 0.558, 0.031, 1.0],
            [0.905, 0.593, 0.565, 0.019, 1.0],
        ],
        'nasenspitze': ((0, 0.594, 0.896), (0.03, 0.021, 0.018)),
        'kiefer': [
            [0.68, 0.572, 0.522, 0.047, 0.65],
            [0.73, 0.572, 0.517, 0.044, 0.65],
            [0.78, 0.572, 0.517, 0.038, 0.65],
            [0.83, 0.572, 0.522, 0.03, 0.7],
            [0.862, 0.57, 0.53, 0.019, 0.8],
        ],
        'kinn': ((0, 0.534, 0.85), (0.024, 0.015, 0.02)),
        'unterbacke': ((0.04, 0.556, 0.69), (0.038, 0.03, 0.06)),
        'ohr': (0.03, 0.025), 'pfote': 1.16, 'zottel': 0.45, 'hose': 1.0,
        'auge': ((0.36, 0.12, 0.93), 0.18, (0.0135, 0.0105, 0.0104, 0.0048)),
    },
}


def bau(name, A):
    G = A['G']
    g = {k: np.array(v, float) for k, v in G.items()}
    pf = A['pfote']
    zo = A['zottel']
    an0, adreh, amasse = A['auge']
    # Auge: nach vorn und etwas nach außen, leicht hoch; Längsachse zum äußeren Winkel etwas angehoben
    AN = einheit(an0)
    _u0 = einheit(np.cross((0, 1, 0), AN))
    _v0 = np.cross(AN, _u0)
    AU = einheit(np.cos(adreh) * _u0 + np.sin(adreh) * _v0)
    AV = np.cross(AN, AU)
    # Ohr: Muschel nach vorn und außen
    ON = einheit((0.5, 0.08, 0.86))
    zv = g['nase'][2]

    F = Feld((0, -0.01, -0.62), (0.30, 0.95, zv + 0.06), h=0.004)

    # --- Rumpf: [z, Rücken, Bauch, halbe Breite, Kiel] – rundes Gesäß, tiefer, voller Bauch, breite Brust
    F.spanten(A['rumpf'])
    if A['buckel']:
        # Schulterbuckel: Muskelpaket über den Schulterblättern, die höchste Stelle des Braunbären
        F.ellipsoid(A['buckel'][0], A['buckel'][1], k=0.07)
    # Brustmuskeln vorn zwischen den Läufen
    F.ellipsoid((0.06, 0.45, 0.35), (0.07, 0.09, 0.06), k=0.05)

    # --- Hals: dick und kurz (Braunbär) bzw. lang (Eisbär), darüber der Nacken
    h0, h1, hr0, hr1 = A['hals']
    F.kegel(h0, h1, hr0, hr1, k=0.07)
    n0, n1, nr0, nr1 = A['nacken']
    F.kegel(n0, n1, nr0, nr1, k=0.06)

    # --- Kopf: breiter Schädel, Backen, Stirn mit Absatz (Braunbär), Brauen über den kleinen Augen; die Schnauze
    # (Oberkiefer bis zur Lippenlinie) als Spanten, vorn die große Nase. Der Unterkiefer ist ein eigenes Stück.
    F.ellipsoid(g['schaedel'], A['schaedel'], k=0.05)
    F.ellipsoid(A['backe'][0], A['backe'][1], k=0.04)
    # Kaumuskel und Kehle reichen tief herab und decken den hinteren Unterkiefer
    F.ellipsoid(A['unterbacke'][0], A['unterbacke'][1], k=0.035)
    if A['stirn']:
        F.ellipsoid(A['stirn'][0], A['stirn'][1], k=0.04)
    F.ellipsoid(A['braue'][0], A['braue'][1], k=0.02)
    F.spanten([r[:4] + [1.1] for r in A['schnauze']], k=0.025)
    nc, nr = A['nasenspitze']
    F.ellipsoid(nc, nr, k=0.012)
    for sx in (1,):
        F.ellipsoid((0.013, nc[1] - 0.006, nc[2] + nr[2] * 0.85), (0.007, 0.005, 0.006), k=0.003, weg=True)

    # --- Ohren: klein und rund, vorn eine flache Muschel
    or0, or1 = A['ohr']
    F.kegel(g['ohr0'], g['ohr1'], or0, or1, k=0.02, flach=(ON, 0.45))
    F.kegel(g['ohr0'] + ON * 0.012 + np.array([0, 0.014, 0]), g['ohr1'] + ON * 0.007 - np.array([0, 0.006, 0]),
            or0 * 0.62, or1 * 0.5, k=0.006, weg=True, flach=(ON, 0.35))

    # --- Backen: Fell hinter den Wangen, seitlich und nach hinten gelegt
    BACKEN = [((g['schaedel'][0] + 0.098, g['schaedel'][1] - 0.035, g['schaedel'][2] - 0.02), (0.45, -0.45, -0.8),
               0.065 * (0.6 + 0.4 * zo), 0.034, (1, 0, -0.2))]
    for p, d, l, r, nrm in BACKEN:
        F.bueschel(p, d, l, r, nrm, k=0.03, flach=0.6)

    # --- Vorderlauf: Schulterblatt, Oberarm mit Trizeps, Ellbogen, kräftiger Unterarm, Handgelenk, breite Pfote
    F.muskel(g['schulterblatt'], g['schulter'], 0.065, 0.11, k=0.06)
    F.kegel(g['schulter'], g['ellbogen'], 0.115, 0.095, k=0.04, fx=0.9)
    F.muskel((0.15, 0.52, 0.25), (0.16, 0.37, 0.185), 0.082, 0.08, k=0.045)
    F.ellipsoid(g['ellbogen'], (0.066, 0.06, 0.06), k=0.03)
    F.kegel((0.16, 0.335, 0.21), g['handgelenk'], 0.095, 0.072, k=0.035, fx=0.95)
    F.muskel((0.165, 0.33, 0.232), (0.168, 0.15, 0.258), 0.078, 0.085, k=0.03)
    F.ellipsoid(g['handgelenk'], (0.07, 0.054, 0.062), k=0.025)
    pv = g['vorderpfote']
    F.ellipsoid((pv[0], 0.038, pv[2] - 0.005), (0.08 * pf, 0.042, 0.085 * pf), k=0.025)
    ZV = []
    for dx, dz in ((-0.05, -0.014), (-0.025, -0.001), (0.0, 0.005), (0.025, -0.001), (0.049, -0.014)):
        q = (pv[0] + dx * pf, 0.031, pv[2] + (0.05 + dz) * pf)
        F.ellipsoid(q, (0.021 * pf, 0.022, 0.022 * pf), k=0.008)
        ZV.append(q)

    # --- Hinterlauf: Gesäß, mächtige Keule, Knie, Unterschenkel mit Wade, Ferse am Boden, lange Sohle, fünf Zehen
    F.ellipsoid((0.085, 0.69, -0.395), (0.10, 0.09, 0.12), k=0.06)
    F.muskel((0.12, 0.665, -0.40), (0.155, 0.40, -0.275), 0.11, 0.145, k=0.06)
    F.kegel((0.13, 0.55, -0.35), g['knie'], 0.115, 0.08, k=0.04, fx=0.9)
    F.ellipsoid(g['knie'], (0.064, 0.058, 0.058), k=0.03)
    F.kegel(g['knie'], (0.158, 0.10, -0.415), 0.085, 0.064, k=0.035, fx=0.9)
    F.muskel((0.157, 0.33, -0.295), (0.158, 0.15, -0.40), 0.074, 0.085, k=0.03)
    F.ellipsoid(g['sprunggelenk'], (0.06, 0.056, 0.056), k=0.025)
    ph = g['hinterpfote']
    F.ellipsoid((ph[0], 0.037, -0.35), (0.066 * pf, 0.036, 0.108 + 0.012 * (pf - 1)), k=0.03)
    ZH = []
    for dx, dz in ((-0.041, -0.014), (-0.021, -0.003), (0.0, 0.001), (0.021, -0.003), (0.041, -0.014)):
        q = (ph[0] + dx * pf, 0.03, ph[2] + (0.03 + dz) * pf)
        F.ellipsoid(q, (0.019 * pf, 0.02, 0.02 * pf), k=0.008)
        ZH.append(q)

    # --- Rute: kurzer Stummel im Fell
    F.kegel(g['rute0'], g['rute2'] - np.array([0, 0.01, -0.004]), 0.034, 0.022, k=0.03)

    # --- Fell: voller, tief hängender Bauch, Büschel hinten an Ellbogen und Unterschenkel (beim Eisbär lange „Hosen“)
    F.ellipsoid((0, 0.335, -0.06), (0.16, 0.055, 0.27), k=0.06)
    F.ellipsoid((0.11, 0.37, -0.06), (0.09, 0.06, 0.25), k=0.06)
    ho = A['hose']
    F.bueschel((0.168, 0.36, 0.175), (0.08, -0.75, -0.65), 0.06 + 0.03 * ho, 0.036, (1, 0, -0.1), k=0.03, flach=0.6)
    F.bueschel((0.165, 0.24, 0.19), (0.05, -0.8, -0.6), 0.045 + 0.04 * ho, 0.032, (1, 0, -0.1), k=0.025, flach=0.6)
    F.bueschel((0.155, 0.31, -0.355), (0.03, -0.8, -0.6), 0.05 + 0.05 * ho, 0.036, (0.7, 0, -0.7), k=0.03, flach=0.6)

    (P, T, N), (PS, TS, NS) = F.netz(ziel=4400, glatt=2, weitere=(460,))
    A_ = ao(P, T, N)

    # --- Knochengewichte ---------------------------------------------------------------------------------------------
    LAEUFE = {
        'F': ([(0.15, 0.64, 0.29), g['schulter'], g['ellbogen'], g['handgelenk'], g['vorderpfote'], (pv[0], 0.02, pv[2] + 0.07 * pf)],
              [0.13, 0.122, 0.1, 0.076, 0.086 * pf, 0.064 * pf]),
        'B': ([(0.13, 0.66, -0.37), g['huefte'], g['knie'], g['sprunggelenk'], g['hinterpfote'], (ph[0], 0.02, ph[2] + 0.05 * pf)],
              [0.16, 0.15, 0.095, 0.07, 0.074 * pf, 0.062 * pf]),
    }
    kk = g['genick']
    TEILE = {
        'laeufe': LAEUFE, 'bein_y': (0.52, 0.42), 'unten_y': (0.27, 0.22), 'bein_x': (0.045, 0.095),
        'rute': [g['rute0'], g['rute1'], g['rute2'], g['rute3']], 'rute_d': (0.05, 0.035), 'rute_z': (-0.50, -0.53),
        'ohr': (g['ohr0'], g['ohr1'], or0, or1),
        'kopf': (kk, g['nase'], (kk[2] - 0.05, kk[2] + 0.01), (0.17, 0.135), (0.44, 0.48)),
        'hals': ((0, 0.62, 0.30), (0, kk[1], kk[2]), 0.27),
        'becken': (-0.10, -0.26), 'brust': ((-0.10, 0.0), (0.36, 0.27), (0.55, 0.45)),
    }
    W, info = gewichte_tier(P, TEILE)
    bi, bw8 = gewichte(W, KN)
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    ax_ = np.abs(x)

    # --- Farbmasken (Reihenfolge = Mischfolge im Spiel) ----------------------------------------------------------------
    beine = np.clip(info['beine'] * 1.4, 0, 1)
    kopf = np.clip(info['kopf'], 0, 1)
    ny = N[:, 1]
    # Rücken: etwas dunkler längs der Wirbelsäule vom Nacken bis zur Kruppe
    ruecken = sstep(0.4, 0.85, ny) * sstep(0.66, 0.74, y) * sstep(-0.53, -0.44, z) * sstep(0.45, 0.30, z) * (1 - beine) * (1 - kopf)
    # Unterseite: Bauch, Brust, Kehle, Innenseite der Läufe
    unten = sstep(0.2, 0.7, -ny) * (1 - beine) * (1 - kopf)
    innen = np.clip(info['innen'] * 1.5, 0, 1) * sstep(0.5, 0.4, y)
    bauch = np.clip(np.maximum.reduce([unten, innen * 0.7]), 0, 1)
    # Schnauze: der ganze vordere Teil des Kopfes (beim Braunbären heller)
    schnauze = sstep(g['stopp'][2] - 0.01, g['stopp'][2] + 0.04, z) * kopf
    # dunkle Läufe: nach unten dunkler, die Pfoten am dunkelsten
    dunkel = np.clip(beine * sstep(0.5, 0.12, y), 0, 1)
    # helle Haarspitzen am Buckel und an den Schultern (Braunbär)
    db = np.sqrt((x / 0.2) ** 2 + ((y - 0.86) / 0.16) ** 2 + ((z - 0.16) / 0.24) ** 2)
    spitze = sstep(1.1, 0.6, db) * sstep(-0.2, 0.4, ny) * (1 - kopf) * (1 - beine * 0.7) * (1 if A['buckel'] else 0.0)
    # Ohren: Rückseite und Rand
    ohrseite = N[:, 0] * np.sign(x) * ON[0] + N[:, 1] * ON[1] + N[:, 2] * ON[2]
    ohr = np.clip(info['ohr'] * (0.55 + 0.45 * sstep(0.1, -0.3, ohrseite)), 0, 1)
    # Maul innen: Gaumen unter dem Oberkiefer (sichtbar, wenn der Kiefer aufgeht)
    sz = A['schnauze']
    vorn = sstep(sz[0][0] - 0.02, sz[0][0] + 0.01, z) * kopf
    # nur vor den Mundwinkeln (unter den Augen)
    mund = sstep(g['auge'][2] - 0.01, g['auge'][2] + 0.02, z)
    # Gaumen nur über dem Unterkiefer: davor (unter der Nase) bleibt die Schnauze von unten fellfarben
    kv = min(zv - 0.03, A['kiefer'][-1][0] - 0.005)
    maul = vorn * mund * sstep(-0.7, -0.88, ny) * sstep(0.555, 0.548, y) * sstep(0.045, 0.035, ax_) * sstep(kv, kv - 0.02, z)
    # Schwarz: Nase, Lippenrand, Lidrand um die Augen, Ballen unter den Pfoten
    dn = np.sqrt((x / (nr[0] * 1.05)) ** 2 + ((y - nc[1]) / (nr[1] * 1.15)) ** 2 + ((z - nc[2]) / (nr[2] * 1.6)) ** 2)
    schwarz = sstep(1.25, 0.95, dn) * sstep(-0.6, 0.2, N[:, 2] + 0.3 * ny)
    schwarz = np.maximum(schwarz, vorn * mund * sstep(0.556, 0.549, y) * sstep(0.3, 0.6, np.abs(N[:, 0])))
    for sx in (1, -1):
        de = np.linalg.norm(P - g['auge'] * np.array([sx, 1, 1]), axis=1)
        schwarz = np.maximum(schwarz, 0.85 * sstep(0.028, 0.02, de) * kopf)
    sohle = beine * sstep(0.022, 0.012, y) * sstep(-0.3, -0.7, ny)
    schwarz = np.maximum(schwarz, sohle)
    masken = {'ruecken': ruecken, 'bauch': bauch, 'schnauze': schnauze, 'dunkel': dunkel, 'spitze': spitze, 'ohr': ohr,
              'maul': maul, 'schwarz': np.clip(schwarz, 0, 1), 'ao': A_}
    masken = {k: np.clip(v, 0, 1).astype(np.float32) for k, v in masken.items()}

    # --- Augen: klein, fast rund, die dunkle Iris füllt fast die ganze Öffnung
    AUGE_A, AUGE_B, IRIS, PUPILLE = amasse
    mitte = augen(P, T, N, g['auge'], AN, AU, AV, (AUGE_A, AUGE_B, IRIS, PUPILLE, 16), name + 'auge', oben=0.9, unten=0.85)

    # --- Skelett für das Spiel (wie Wolf und Katze, Knochen 0–26), Ankerpunkte
    SKELETT = skelett(g, mitte, koerper=(0, 0.56, 0), becken=(0, 0.66, -0.22), brust=(0, 0.5, 0.12), fluegel=(0.15, 0.8, 0.05))
    rnd = lambda q: [round(float(c), 4) for c in q]
    ANKER = {
        'auge': [sp(mitte), AN.tolist(), AU.tolist(), AV.tolist(), AUGE_A, AUGE_B, IRIS, PUPILLE],
        'nase': rnd(nc), 'stopp': sp(g['stopp']), 'kiefer': sp(g['kiefer']),
        # Eckzähne: oben vor dem Kiefer unter der Lippe, unten am Kiefer; Zunge im Maul
        'fangOben': rnd((0.026, 0.553, zv - 0.048)), 'fangUnten': rnd((0.022, 0.552, zv - 0.058)),
        'zunge': rnd((0, 0.548, zv - 0.12)),
        'ohr': [sp(g['ohr0']), sp(g['ohr1']), ON.tolist()],
        'pfoteV': rnd(pv) + [round(float(pv[2] + 0.07 * pf), 4)],
        'pfoteH': rnd(ph) + [round(float(ph[2] + 0.05 * pf), 4)],
        'zehenV': [rnd(q) for q in ZV], 'zehenH': [rnd(q) for q in ZH],
        'stirn': rnd((0, g['stopp'][1] + 0.035, g['stopp'][2] - 0.03)), 'krone': rnd((0, g['schaedel'][1] + 0.1, g['schaedel'][2])),
        'hals': rnd((0, 0.66, (h0[2] + h1[2]) / 2)) + [round(float((hr0 + hr1) / 2), 4)],
        'rute': [sp(g['rute0']), sp(g['rute1']), sp(g['rute2']), sp(g['rute3'])],
    }
    GELENKE = {k: rnd(v) for k, v in g.items()}
    speichern(name, P, T, bi, bw8, masken, extra={'skelett': SKELETT, 'anker': ANKER, 'gelenke': GELENKE})

    # --- Schattenmodell: gröbere Fassung derselben Hülle mit denselben Gewichten
    WS, _ = gewichte_tier(PS, TEILE)
    bis, bws = gewichte(WS, KN)
    speichern(name + 'schatten', PS, TS, bis, bws, {'ao': np.ones(len(PS), np.float32)})

    # --- Unterkiefer: breit und kräftig unter der Schnauze, unten das Kinn; oben das dunkle Maul
    kj = A['kiefer']
    J = Feld((0, 0.47, kj[0][0] - 0.04), (0.09, 0.6, kj[-1][0] + 0.03), h=0.0025)
    J.spanten(kj)
    J.ellipsoid(A['kinn'][0], A['kinn'][1], k=0.012)
    J.ellipsoid((0, 0.598, (kj[0][0] + kj[-1][0]) / 2), (0.2, 0.03, 0.3), k=0.004, weg=True)
    PJ, TJ, NJ = J.netz(ziel=320, glatt=1)
    AJ = ao(PJ, TJ, NJ, dist=0.05)
    bij = np.full((len(PJ), 4), 0, np.uint8)
    bij[:, 0] = 11
    bwj = np.zeros((len(PJ), 4), np.int32)
    bwj[:, 0] = 255
    mj = {'bauch': sstep(0.0, 0.5, -NJ[:, 1]) * 0.6, 'maul': sstep(0.8, 0.93, NJ[:, 1]) * sstep(0.036, 0.026, np.abs(PJ[:, 0])),
          'schwarz': sstep(0.543, 0.55, PJ[:, 1]) * sstep(0.85, 0.6, NJ[:, 1]) * sstep(0.2, 0.5, np.abs(NJ[:, 0]) + NJ[:, 2]), 'ao': AJ}
    speichern(name + 'kiefer', PJ, TJ, bij, bwj, {k: np.clip(v, 0, 1).astype(np.float32) for k, v in mj.items()})

    if os.environ.get('GERUEST'):
        with open(os.environ['GERUEST'].replace('.json', '-' + name + '.json'), 'w') as f:
            json.dump({'punkte': GELENKE, 'knochen': KNOCHEN, 'auge': sp(mitte)}, f)


for nm in os.environ.get('ARTEN', 'waldbaer,eisbaer').split(','):
    bau(nm, ARTEN[nm])
