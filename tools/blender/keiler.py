# Keiler (seit 16.27, Plan in docs/mobs-neu-plan.md): das Wildschwein (Modell eber) aus einem Stück, nach dem Muster von
# Wolf, Katze und Bär (tier.py): ein Gerüst aus Gelenkpunkten, darum das Fleisch als Abstandsfeld, dazu Unterkiefer,
# Augen und ein Schattenmodell. Vorbild ist das echte Wildschwein:
# - Keilform: vorn hoch und mächtig, der Widerrist mit dem Borstenkamm ist die höchste Stelle, der Rücken fällt zur
#   schmaleren, runden Kruppe ab; der Leib ist seitlich schmal (so schiebt sich das Tier durchs Dickicht), die Brust tief
# - kaum Hals: der lange Keilkopf sitzt tief an den Schultern, die Stirnlinie läuft gerade bis zur Rüsselscheibe mit
#   den zwei Nasenlöchern; kleine Augen hoch und weit hinten am Kopf, aufrechte spitze Ohren, helle Borsten an den Backen
# - ein kräftiger Unterkiefer; die Hauer (unten lang und nach oben gebogen, oben kurz) setzt das Spiel an (Anker)
# - dünne Läufe, Zehenspitzengänger: zwei Hufe je Fuß mit Spalt, dahinter höher die beiden Afterklauen
# - dünner, gerader Schwanz, der herabhängt, am Ende eine flache Quaste
# Skelett und Knochennummern wie bei Wolf, Katze und Bär, so läuft der Keiler mit derselben Bewegung (js/drei-wolf.js)
# und seinem eigenen Gangprofil (js/drei-keiler.js).
# Aufruf: python tools/blender/keiler.py (Python mit bpy und scikit-image), danach python3 tools/blender/nach-js.py.
# Mit GERUEST=datei.json schreibt das Skript die Gerüstpunkte (für Skizzen).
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
G = {
    'brustbein0': (0, 0.37, 0.36), 'brustbein1': (0, 0.31, 0.18), 'brustbein2': (0, 0.32, -0.05),
    'kreuz': (0, 0.655, -0.40), 'lende': (0, 0.69, -0.20), 'ruecken': (0, 0.725, 0.0), 'widerrist': (0, 0.76, 0.18),
    'schulterblatt': (0.09, 0.70, 0.22), 'schulter': (0.125, 0.50, 0.30), 'ellbogen': (0.13, 0.335, 0.21),
    'handgelenk': (0.13, 0.15, 0.245), 'fesselV': (0.13, 0.055, 0.258), 'vorderpfote': (0.13, 0.012, 0.272),
    'darmbein': (0.08, 0.645, -0.30), 'huefte': (0.11, 0.52, -0.365), 'sitzbein': (0.075, 0.555, -0.455),
    'knie': (0.13, 0.35, -0.30), 'sprunggelenk': (0.13, 0.17, -0.388), 'fesselH': (0.13, 0.055, -0.372),
    'hinterpfote': (0.13, 0.012, -0.358),
    'rute0': (0, 0.605, -0.50), 'rute1': (0, 0.555, -0.526), 'rute2': (0, 0.5, -0.54), 'rute3': (0, 0.45, -0.546),
    'hals0': (0, 0.61, 0.36), 'hals1': (0, 0.595, 0.43), 'genick': (0, 0.60, 0.47), 'schaedel': (0, 0.585, 0.535),
    'stopp': (0, 0.575, 0.61), 'nase': (0, 0.418, 0.815), 'kinn': (0, 0.345, 0.748), 'kiefer': (0, 0.478, 0.555),
    'auge': (0.07, 0.57, 0.585), 'ohr0': (0.06, 0.648, 0.49), 'ohr1': (0.112, 0.758, 0.462),
}
RUMPF = [  # [z, Rücken, Bauch, halbe Breite, Kiel]
    [-0.52, 0.585, 0.5, 0.03, 1.0],
    [-0.485, 0.628, 0.43, 0.088, 0.95],
    [-0.42, 0.648, 0.395, 0.115, 0.9],
    [-0.30, 0.668, 0.37, 0.132, 0.88],
    [-0.15, 0.69, 0.35, 0.146, 0.86],
    [0.0, 0.715, 0.325, 0.156, 0.84],
    [0.12, 0.742, 0.312, 0.162, 0.82],
    [0.22, 0.756, 0.315, 0.158, 0.8],
    [0.31, 0.746, 0.335, 0.146, 0.8],
    [0.39, 0.72, 0.38, 0.12, 0.82],
    [0.45, 0.68, 0.44, 0.07, 0.9],
]
KOPF = [  # Schädel und Oberkiefer bis zur Lippenlinie: [z, Stirn, Unterkante, halbe Breite, Kiel]
    [0.43, 0.69, 0.45, 0.10, 0.9],
    [0.48, 0.682, 0.43, 0.11, 0.9],
    [0.535, 0.66, 0.425, 0.106, 0.92],
    [0.585, 0.63, 0.426, 0.095, 0.95],
    [0.63, 0.598, 0.42, 0.082, 1.0],
    [0.675, 0.565, 0.406, 0.071, 1.0],
    [0.72, 0.53, 0.39, 0.063, 1.0],
    [0.76, 0.5, 0.374, 0.057, 1.0],
    [0.79, 0.476, 0.364, 0.053, 1.0],
]
KIEFER = [  # Unterkiefer (eigenes Stück): oben im Oberkiefer versteckt, unten das Kinn
    [0.56, 0.45, 0.382, 0.068, 0.7],
    [0.61, 0.44, 0.37, 0.058, 0.72],
    [0.66, 0.425, 0.359, 0.049, 0.78],
    [0.70, 0.41, 0.351, 0.042, 0.85],
    [0.735, 0.397, 0.346, 0.035, 0.9],
    [0.762, 0.386, 0.344, 0.027, 1.0],
]
SCHEIBE = ((0, 0.418, 0.80), (0.054, 0.049, 0.016), 0.25)   # Rüsselscheibe: Mitte, Halbachsen, Neigung nach unten
AUGE = ((0.75, 0.2, 0.62), 0.2, (0.0112, 0.0086, 0.0085, 0.0036))  # Blickrichtung, Drehung, (a, b, Iris, Pupille)


def bau(name='eber'):
    g = {k: np.array(v, float) for k, v in G.items()}
    an0, adreh, amasse = AUGE
    AN = einheit(an0)
    _u0 = einheit(np.cross((0, 1, 0), AN))
    _v0 = np.cross(AN, _u0)
    AU = einheit(np.cos(adreh) * _u0 + np.sin(adreh) * _v0)
    AV = np.cross(AN, AU)
    # Ohr: spitz und aufrecht, die Muschel nach vorn und außen
    ON = einheit((0.62, 0.02, 0.78))
    sc, sr, sa = SCHEIBE
    sc = np.array(sc, float)
    SN = np.array((0, -np.sin(sa), np.cos(sa)))       # Blickrichtung der Scheibe: nach vorn, etwas nach unten
    zv = sc[2] + sr[2]

    F = Feld((0, -0.01, -0.62), (0.26, 0.86, zv + 0.03), h=0.0036)

    # --- Rumpf: Keil – vorn hoch und tief, hinten schmaler und runder; seitlich schmal
    F.spanten(RUMPF, k=0.0)
    # Schild: dicke Schwarte über Schultern und Flanken (beim Keiler), die Schultern treten etwas vor
    F.ellipsoid((0.085, 0.60, 0.20), (0.08, 0.12, 0.13), k=0.06)
    # Brust vorn zwischen den Läufen
    F.ellipsoid((0.05, 0.43, 0.35), (0.06, 0.08, 0.05), k=0.05)
    # Borstenkamm: vom Genick über den Widerrist bis zur Rückenmitte, seitlich flach
    F.kegel((0, 0.66, 0.45), (0, 0.762, 0.2), 0.026, 0.036, k=0.04, flach=((1, 0, 0), 0.5))
    F.kegel((0, 0.762, 0.2), (0, 0.722, -0.06), 0.036, 0.022, k=0.04, flach=((1, 0, 0), 0.5))
    F.kegel((0, 0.722, -0.06), (0, 0.682, -0.28), 0.022, 0.008, k=0.04, flach=((1, 0, 0), 0.5))

    # --- Hals: kurz und dick, geht ohne Absatz in Kopf und Schultern über; Kehle tief
    F.kegel((0, 0.555, 0.32), (0, 0.55, 0.47), 0.17, 0.13, k=0.07)
    F.ellipsoid((0, 0.43, 0.45), (0.085, 0.07, 0.1), k=0.05)

    # --- Kopf: langer Keil mit gerader Stirn bis zur Rüsselscheibe; Backen breit, darunter der Kaumuskel
    F.spanten(KOPF, k=0.03)
    F.ellipsoid((0.06, 0.52, 0.53), (0.055, 0.075, 0.08), k=0.035)      # Backe
    F.ellipsoid((0.055, 0.43, 0.53), (0.05, 0.055, 0.075), k=0.03)      # Kaumuskel und Kieferwinkel
    F.ellipsoid((0.056, 0.59, 0.6), (0.026, 0.012, 0.03), k=0.025)     # Braue über dem Auge
    # Oberlippe über den Hauern etwas gewölbt (dort stehen die Hauer heraus)
    F.ellipsoid((0.05, 0.405, 0.69), (0.021, 0.023, 0.04), k=0.02)
    # Oberlippe: voll und unten breit, sie deckt den Unterkiefer seitlich etwas zu
    F.kegel((0.054, 0.445, 0.6), (0.038, 0.385, 0.77), 0.026, 0.02, k=0.025)
    # Rüsselscheibe: flache, runde Scheibe vorn, leicht nach unten gerichtet; zwei Nasenlöcher
    RS = np.array([[1, 0, 0], [0, np.cos(sa), -np.sin(sa)], [0, np.sin(sa), np.cos(sa)]])
    F.ellipsoid(sc, sr, k=0.01, R=RS)
    for sx in (1,):
        F.ellipsoid((0.016, sc[1] - 0.003, sc[2] + sr[2] * 0.9), (0.0075, 0.0105, 0.01), k=0.003, weg=True)

    # --- Ohren: spitz und aufrecht, vorn eine Muschel
    F.kegel(g['ohr0'], g['ohr1'], 0.052, 0.01, k=0.012, flach=(ON, 0.3))
    F.kegel(g['ohr0'] + ON * 0.012 + np.array([0, 0.03, 0]), g['ohr1'] + ON * 0.005 - np.array([0, 0.024, 0]),
            0.03, 0.003, k=0.004, weg=True, flach=(ON, 0.25))

    # --- Backenbart: Borsten hinter den Mundwinkeln, schräg nach hinten unten gelegt
    for p, d, l, r, nrm in (((0.088, 0.5, 0.55), (0.45, -0.5, -0.75), 0.06, 0.03, (1, 0, -0.2)),
                            ((0.07, 0.445, 0.5), (0.3, -0.7, -0.6), 0.05, 0.026, (1, -0.3, -0.2))):
        F.bueschel(p, d, l, r, nrm, k=0.025, flach=0.55)

    # --- Vorderlauf: Schulterblatt, Oberarm, Ellbogen, Unterarm (oben kräftig), schlanke Röhre, Fessel, zwei Hufe
    F.muskel(g['schulterblatt'], g['schulter'], 0.06, 0.11, k=0.05)
    F.kegel(g['schulter'], g['ellbogen'], 0.095, 0.075, k=0.04, fx=0.85)
    F.muskel((0.125, 0.47, 0.255), (0.13, 0.31, 0.205), 0.066, 0.075, k=0.04)
    F.ellipsoid(g['ellbogen'], (0.048, 0.048, 0.048), k=0.025)
    F.kegel((0.13, 0.33, 0.215), g['handgelenk'], 0.058, 0.034, k=0.03, fx=0.9)
    F.ellipsoid(g['handgelenk'], (0.034, 0.032, 0.034), k=0.018)
    F.kegel(g['handgelenk'], g['fesselV'], 0.028, 0.024, k=0.015)
    F.ellipsoid(g['fesselV'], (0.027, 0.025, 0.027), k=0.012)
    # Hinterlauf: Keule, Oberschenkel, Knie, Unterschenkel, Sprunggelenk mit Fersenhöcker, Röhre, Fessel, Hufe
    F.ellipsoid((0.07, 0.57, -0.41), (0.07, 0.085, 0.09), k=0.06)
    F.muskel((0.1, 0.6, -0.40), (0.13, 0.37, -0.31), 0.072, 0.1, k=0.05)
    F.kegel(g['huefte'], g['knie'], 0.085, 0.06, k=0.04, fx=0.85)
    F.ellipsoid(g['knie'], (0.044, 0.042, 0.044), k=0.025)
    F.kegel(g['knie'], g['sprunggelenk'], 0.056, 0.032, k=0.03, fx=0.9)
    F.muskel((0.13, 0.34, -0.31), (0.13, 0.2, -0.385), 0.036, 0.046, k=0.03)
    F.ellipsoid(g['sprunggelenk'], (0.032, 0.034, 0.034), k=0.018)
    F.ellipsoid((0.13, 0.178, -0.41), (0.016, 0.022, 0.016), k=0.012)  # Fersenhöcker
    F.kegel(g['sprunggelenk'], g['fesselH'], 0.028, 0.024, k=0.015)
    F.ellipsoid(g['fesselH'], (0.027, 0.025, 0.027), k=0.012)
    # Hufe: je zwei spitze Klauen mit Spalt, die Sohle flach am Boden; dahinter höher die Afterklauen
    HUFE = {}
    for vh, pf, fe in (('V', g['vorderpfote'], g['fesselV']), ('H', g['hinterpfote'], g['fesselH'])):
        L = []
        for d in (-1, 1):
            c = np.array((pf[0] + d * 0.0125, 0.03, pf[2] - 0.01))
            tip = np.array((pf[0] + d * 0.0105, 0.011, pf[2] + 0.024))
            F.kegel(c, tip, 0.019, 0.0095, k=0.005, flach=((1, 0, 0), 0.82))
            # Afterklaue: hinten über dem Huf, nach hinten unten
            a0 = np.array((pf[0] + d * 0.017, 0.048, fe[2] - 0.018))
            a1 = np.array((pf[0] + d * 0.019, 0.036, fe[2] - 0.026))
            F.kegel(a0, a1, 0.008, 0.0055, k=0.005)
            L.append((c, tip, a0, a1))
        HUFE[vh] = L

    # --- Schwanz: dünn und gerade, hängt herab; am Ende eine flache Quaste (quer zum Körper)
    F.kegel(g['rute0'], g['rute1'], 0.022, 0.015, k=0.02)
    F.kegel(g['rute1'], g['rute3'], 0.015, 0.01, k=0.008)
    qe = g['rute3'] + np.array([0, -0.055, -0.006])
    F.kegel(g['rute3'] + np.array([0, 0.012, 0]), qe, 0.011, 0.024, k=0.006, flach=((0, 0, 1), 0.38))

    # --- Bauch: fast gerade Unterlinie, hinten etwas aufgezogen
    F.ellipsoid((0, 0.335, 0.06), (0.1, 0.04, 0.18), k=0.06)

    (P, T, N), (PS, TS, NS) = F.netz(ziel=4200, glatt=2, weitere=(440,))
    A_ = ao(P, T, N)

    # --- Knochengewichte -----------------------------------------------------------------------------------------------
    pv, ph = g['vorderpfote'], g['hinterpfote']
    LAEUFE = {
        'F': ([(0.11, 0.62, 0.27), g['schulter'], g['ellbogen'], g['handgelenk'], g['fesselV'], (pv[0], 0.012, pv[2] + 0.03)],
              [0.1, 0.09, 0.06, 0.04, 0.034, 0.03]),
        'B': ([(0.105, 0.63, -0.385), g['huefte'], g['knie'], g['sprunggelenk'], g['fesselH'], (ph[0], 0.012, ph[2] + 0.03)],
              [0.12, 0.1, 0.06, 0.04, 0.034, 0.03]),
    }
    kk = g['genick']
    TEILE = {
        'laeufe': LAEUFE, 'bein_y': (0.46, 0.38), 'unten_y': (0.27, 0.22), 'bein_x': (0.04, 0.085),
        'rute': [g['rute0'], g['rute1'], g['rute2'], g['rute3'] + np.array([0, -0.06, -0.006])], 'rute_d': (0.04, 0.03),
        'rute_z': (-0.49, -0.515),
        'ohr': (g['ohr0'], g['ohr1'], 0.052, 0.01),
        'kopf': (kk, g['nase'], (kk[2] - 0.05, kk[2] + 0.02), (0.17, 0.135), (0.3, 0.34)),
        'hals': ((0, 0.57, 0.30), (0, kk[1], kk[2]), 0.27),
        'becken': (-0.12, -0.27), 'brust': ((-0.10, 0.0), (0.34, 0.26), (0.5, 0.42)),
    }
    W, info = gewichte_tier(P, TEILE)
    bi, bw8 = gewichte(W, KN)
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    ax_ = np.abs(x)

    # --- Farbmasken (Reihenfolge = Mischfolge im Spiel) ----------------------------------------------------------------
    beine = np.clip(info['beine'] * 1.4, 0, 1)
    kopf = np.clip(info['kopf'], 0, 1)
    ny = N[:, 1]
    # Rücken: dunkler längs der Wirbelsäule; Kamm: die langen Borsten vom Genick bis zur Rückenmitte, am dunkelsten
    ruecken = sstep(0.3, 0.85, ny) * sstep(0.6, 0.7, y) * sstep(-0.55, -0.45, z) * (1 - beine) * (1 - kopf * 0.6)
    kamm = sstep(0.05, 0.02, ax_) * sstep(0.2, 0.6, ny) * sstep(-0.16, -0.06, z) * sstep(0.47, 0.42, z) * sstep(0.62, 0.67, y)
    # Unterseite: Bauch, Brust, Kehle, Innenseite der Läufe (etwas heller, dünn behaart)
    unten = sstep(0.2, 0.7, -ny) * (1 - beine) * (1 - kopf)
    innen = np.clip(info['innen'] * 1.5, 0, 1) * sstep(0.45, 0.35, y)
    bauch = np.clip(np.maximum.reduce([unten, innen * 0.6]), 0, 1)
    # dunkle Läufe: ab dem Unterarm fast schwarz
    dunkel = np.clip(beine * sstep(0.42, 0.22, y), 0, 1)
    # Backen: helle, graue Borsten an den Backen und um die Mundwinkel (Backenbart)
    db = np.sqrt(((y - 0.44 - 0.15 * (z - 0.53)) / 0.032) ** 2 + ((z - 0.53) / 0.1) ** 2)
    backe = 0.6 * sstep(1.15, 0.5, db) * sstep(0.2, 0.6, np.abs(N[:, 0]) - 0.3 * N[:, 1]) * sstep(0.04, 0.07, ax_)
    # Schnauze: der vordere Teil des Kopfes dunkel (Nasenrücken und Rüssel)
    schnauze = sstep(0.62, 0.7, z) * kopf
    # Rüsselscheibe: rosa bis graubraun, vorn flach
    scheibe = sstep(0.4, 0.75, N @ SN) * sstep(sc[2] - 0.01, sc[2], z) * kopf
    # Ohren: Rückseite und Rand dunkel
    ohrseite = N[:, 0] * np.sign(x) * ON[0] + N[:, 1] * ON[1] + N[:, 2] * ON[2]
    ohr = np.clip(info['ohr'] * (0.55 + 0.45 * sstep(0.1, -0.3, ohrseite)), 0, 1)
    # Maul innen: Gaumen über dem Unterkiefer (sichtbar, wenn der Kiefer aufgeht)
    maul = (sstep(0.57, 0.6, z) * sstep(0.76, 0.74, z) * sstep(-0.7, -0.88, ny) * sstep(0.03, 0.02, ax_)
            * sstep(0.47, 0.44, y) * kopf)
    # Schwarz: Nasenlöcher, Lippenrand, Lidrand um die Augen, Hufe und Afterklauen
    schwarz = np.zeros(len(P))
    for sx in (1, -1):
        dn = np.sqrt(((x - sx * 0.016) / 0.012) ** 2 + ((y - sc[1] + 0.003) / 0.015) ** 2 + ((z - sc[2] - sr[2]) / 0.02) ** 2)
        schwarz = np.maximum(schwarz, sstep(1.1, 0.8, dn) * kopf)
        de = np.linalg.norm(P - g['auge'] * np.array([sx, 1, 1]), axis=1)
        schwarz = np.maximum(schwarz, 0.8 * sstep(0.022, 0.016, de) * kopf)
    # Lippenrand: dunkle Linie über der Lippenlinie (Unterkante des Oberkiefers)
    lippe = sstep(0.6, 0.64, z) * sstep(0.79, 0.77, z) * kopf
    yl = np.interp(z, [r[0] for r in KOPF], [r[2] for r in KOPF])
    schwarz = np.maximum(schwarz, lippe * sstep(yl + 0.012, yl + 0.004, y) * sstep(0.2, 0.5, np.abs(N[:, 0])))
    huf = beine * sstep(0.05, 0.04, y)
    schwarz = np.maximum(schwarz, huf)
    masken = {'ruecken': ruecken, 'kamm': kamm, 'bauch': bauch, 'dunkel': dunkel, 'backe': backe, 'schnauze': schnauze,
              'scheibe': scheibe, 'ohr': ohr, 'maul': maul, 'schwarz': np.clip(schwarz, 0, 1), 'ao': A_}
    masken = {k: np.clip(v, 0, 1).astype(np.float32) for k, v in masken.items()}

    # --- Augen: klein, dunkel, hoch und weit hinten am Kopf
    AUGE_A, AUGE_B, IRIS, PUPILLE = amasse
    mitte = augen(P, T, N, g['auge'], AN, AU, AV, (AUGE_A, AUGE_B, IRIS, PUPILLE, 16), name + 'auge', oben=0.85, unten=0.8)

    # --- Skelett für das Spiel (wie Wolf, Katze und Bär, Knochen 0–26), Ankerpunkte; Knochen 8 (sonst Flügel) trägt
    # die Borsten des Kamms, damit sie sich beim Drohen aufstellen
    SKELETT = skelett(g, mitte, koerper=(0, 0.5, 0), becken=(0, 0.6, -0.22), brust=(0, 0.45, 0.12), fluegel=(0.0, 0.72, 0.15))
    rnd = lambda q: [round(float(c), 4) for c in q]
    ANKER = {
        'auge': [sp(mitte), AN.tolist(), AU.tolist(), AV.tolist(), AUGE_A, AUGE_B, IRIS, PUPILLE],
        'scheibe': rnd(sc) + [sr[0]], 'stopp': sp(g['stopp']), 'kiefer': sp(g['kiefer']),
        # Hauer: unten aus dem Unterkiefer vor den Backenzähnen, oben aus der Oberlippe dahinter; Zunge im Maul
        'hauerUnten': rnd((0.042, 0.4, 0.70)), 'hauerOben': rnd((0.05, 0.408, 0.675)), 'zunge': rnd((0, 0.405, 0.67)),
        'ohr': [sp(g['ohr0']), sp(g['ohr1']), ON.tolist()],
        'pfoteV': rnd(pv) + [round(float(pv[2] + 0.03), 4)],
        'pfoteH': rnd(ph) + [round(float(ph[2] + 0.03), 4)],
        'hufeV': [[rnd(c), rnd(t)] for c, t, a0, a1 in HUFE['V']], 'hufeH': [[rnd(c), rnd(t)] for c, t, a0, a1 in HUFE['H']],
        'stirn': rnd((0, g['stopp'][1] + 0.04, g['stopp'][2] - 0.03)), 'krone': rnd((0, 0.71, g['schaedel'][2] - 0.04)),
        'hals': rnd((0, 0.56, 0.40)) + [0.15],
        'rute': [sp(g['rute0']), sp(g['rute1']), sp(g['rute2']), sp(g['rute3'])],
    }
    GELENKE = {k: rnd(v) for k, v in g.items()}
    speichern(name, P, T, bi, bw8, masken, extra={'skelett': SKELETT, 'anker': ANKER, 'gelenke': GELENKE})

    # --- Schattenmodell: gröbere Fassung derselben Hülle mit denselben Gewichten
    WS, _ = gewichte_tier(PS, TEILE)
    bis, bws = gewichte(WS, KN)
    speichern(name + 'schatten', PS, TS, bis, bws, {'ao': np.ones(len(PS), np.float32)})

    # --- Unterkiefer: kräftig, vorn spitz zum Kinn; oben das dunkle Maul
    J = Feld((0, 0.31, KIEFER[0][0] - 0.03), (0.09, 0.49, KIEFER[-1][0] + 0.03), h=0.0025)
    J.spanten(KIEFER)
    J.ellipsoid(g['kinn'], (0.024, 0.014, 0.018), k=0.01)
    J.ellipsoid((0, 0.47, (KIEFER[0][0] + KIEFER[-1][0]) / 2), (0.2, 0.035, 0.3), k=0.004, weg=True)
    PJ, TJ, NJ = J.netz(ziel=300, glatt=1)
    AJ = ao(PJ, TJ, NJ, dist=0.05)
    bij = np.full((len(PJ), 4), 0, np.uint8)
    bij[:, 0] = 11
    bwj = np.zeros((len(PJ), 4), np.int32)
    bwj[:, 0] = 255
    mj = {'bauch': sstep(0.0, 0.5, -NJ[:, 1]) * 0.5,
          'maul': sstep(0.8, 0.93, NJ[:, 1]) * sstep(0.03, 0.02, np.abs(PJ[:, 0])),
          'schwarz': sstep(0.012, 0.004, np.interp(PJ[:, 2], [r[0] for r in KOPF], [r[2] for r in KOPF]) - PJ[:, 1])
          * sstep(0.85, 0.6, NJ[:, 1]),
          'ao': AJ}
    speichern(name + 'kiefer', PJ, TJ, bij, bwj, {k: np.clip(v, 0, 1).astype(np.float32) for k, v in mj.items()})

    if os.environ.get('GERUEST'):
        with open(os.environ['GERUEST'].replace('.json', '-' + name + '.json'), 'w') as f:
            json.dump({'punkte': GELENKE, 'knochen': KNOCHEN, 'auge': sp(mitte)}, f)


bau()
