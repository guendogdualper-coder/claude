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
from tier import KN, einheit, sp, gewichte_tier, augen, skelett  # seit 16.25 mit der Katze geteilt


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
# Läufe: Linie vom Ansatz über die Gelenke zur Zehenspitze, Radien längs der Linie, Gelenke für die Teilung in Oberarm
# (Oberschenkel), Unterarm (Unterschenkel) und Pfote
LAEUFE = {
    'F': ([(0.114, 0.66, 0.29), g['schulter'], g['ellbogen'], g['handgelenk'], g['vorderpfote'], (0.12, 0.02, 0.36)],
          [0.07, 0.068, 0.058, 0.037, 0.044, 0.042]),
    'B': ([(0.105, 0.70, -0.33), g['huefte'], g['knie'], g['sprunggelenk'], g['hinterpfote'], (0.122, 0.02, -0.215)],
          [0.10, 0.095, 0.056, 0.037, 0.042, 0.04]),
}
TEILE = {
    'laeufe': LAEUFE, 'bein_y': (0.64, 0.52), 'unten_y': (0.36, 0.30), 'bein_x': (0.03, 0.075),
    'rute': [g['rute0'], g['rute1'], g['rute2'], g['rute3']], 'rute_d': (0.095, 0.075), 'rute_z': (-0.44, -0.475),
    'ohr': (g['ohr0'], g['ohr1'], 0.047, 0.016),
    'kopf': ((0, 0.895, 0.51), (0, 0.85, 0.86), (0.47, 0.53), (0.16, 0.125), (0.71, 0.77)),
    'hals': ((0, 0.74, 0.30), (0, 0.88, 0.50), 0.22),
    'becken': (-0.03, -0.22), 'brust': ((-0.10, 0.0), (0.40, 0.30), (0.80, 0.72)),
}


W, info = gewichte_tier(P, TEILE)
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


# --- Augen: eigene Scheibe je Auge auf der Hülle (tier.augen), mandelförmig mit Lidrand, Iris, runder Pupille
AUGE_A, AUGE_B, IRIS, PUPILLE = 0.023, 0.0125, 0.0135, 0.0052
mitte = augen(P, T, N, g['auge'], AN, AU, AV, (AUGE_A, AUGE_B, IRIS, PUPILLE, 16), 'wolfauge')


# --- Skelett für das Spiel: [Lage, Eltern] je Knochen 0–26 (0–11 wie beast3, dazu Hüfte, Unterarme/-schenkel, Pfoten,
# Rutenglieder, Ohren, Augen, Brustkorb). Die Flügelknochen 8/9 bleiben ungenutzt (gleiche Nummern wie bei allen Tieren).
SKELETT = skelett(g, mitte)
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
WS, _ = gewichte_tier(PS, TEILE)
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
