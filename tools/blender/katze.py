# Katze (seit 16.25, Plan in docs/mobs-neu-plan.md): Luchs, Panther, Glutkatze, Schattenpirscher, Schattenkatze,
# Sonnenlöwe und ihre Verwandten aus einem Stück, nach dem Muster des Wolfs (wolf.py): ein Gerüst aus Gelenkpunkten,
# darum das Fleisch als Abstandsfeld. Großkatze statt Hund: längerer, tiefer getragener Rumpf mit tiefer Brust und
# leichter Bauchfalte, kurzer kräftiger Hals, runder Kopf mit kurzer breiter Schnauze, Schnurrhaarpolstern und großen,
# nach vorn gerichteten Augen, kleine runde Ohren, mächtige Vorderläufe mit runden Pfoten, lange Hinterläufe mit tiefem
# Sprunggelenk und eine lange Rute, die tief hängt und am Ende nach oben schwingt. Dazu der Unterkiefer
# (raubkatzenkiefer), ein Schattenmodell (raubkatzenschatten) und die Mähne des Löwen als eigenes Stück
# (raubkatzenmaehne). Das Modell heißt raubkatze, weil der alte Körper katze (vierbeiner.py) bei den Greifen bleibt.
# Skelett und Knochennummern wie beim Wolf (tier.py), so laufen Katze und Wolf mit derselben Bewegung (js/drei-wolf.js).
# Aufruf: python tools/blender/katze.py (Python mit bpy und scikit-image), danach python3 tools/blender/nach-js.py.
import os, sys, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import Feld, ao, sstep, gewichte, speichern, normalen  # lädt bpy
from tier import KN, einheit, sp, gewichte_tier, augen, skelett

# Gerüst (linke Seite bei x > 0, Kopf bei +z, Boden bei y = 0); Widerrist 0,76, Kopf tiefer als beim Wolf
G = {
    'rute0': (0, 0.665, -0.475), 'kreuz': (0, 0.705, -0.385), 'lende': (0, 0.72, -0.18), 'ruecken': (0, 0.705, 0.02),
    'widerrist': (0, 0.735, 0.20), 'hals0': (0, 0.655, 0.30), 'hals1': (0, 0.705, 0.40), 'genick': (0, 0.75, 0.47),
    'schaedel': (0, 0.735, 0.515), 'stopp': (0, 0.752, 0.588), 'nase': (0, 0.708, 0.656), 'kinn': (0, 0.64, 0.618),
    'kiefer': (0, 0.69, 0.522),
    'brustbein0': (0, 0.47, 0.345), 'brustbein1': (0, 0.395, 0.18), 'brustbein2': (0, 0.43, -0.02),
    'schulterblatt': (0.064, 0.735, 0.165), 'schulter': (0.10, 0.52, 0.30), 'ellbogen': (0.105, 0.37, 0.212),
    'handgelenk': (0.11, 0.11, 0.262), 'vorderpfote': (0.112, 0.034, 0.30),
    'darmbein': (0.07, 0.72, -0.26), 'huefte': (0.095, 0.605, -0.335), 'sitzbein': (0.075, 0.625, -0.425),
    'knie': (0.11, 0.40, -0.195), 'sprunggelenk': (0.115, 0.17, -0.405), 'hinterpfote': (0.112, 0.034, -0.33),
    'rute1': (0, 0.52, -0.585), 'rute2': (0, 0.325, -0.66), 'rute3': (0, 0.215, -0.81),
    'auge': (0.044, 0.748, 0.585), 'ohr0': (0.066, 0.792, 0.484), 'ohr1': (0.086, 0.842, 0.47),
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

# Proportionen: gebaut wird im Maß des Wolfs, danach formt form() das fertige Netz (und alle Punkte des Gerüsts) zur
# Katze um – Läufe zwischen Pfote und Brust kürzer (weich gestaucht, die Pfoten bleiben rund), der Rumpf hinter dem
# Brustkorb länger, der Kopf um den Hinterkopf größer. So passen Hülle, Skelett, Augen und Ankerpunkte immer zusammen.
BK, RL, KS = 0.8, 0.1, 1.22
_yt = np.linspace(-0.05, 1.0, 2101)
_win = sstep(0.03, 0.09, _yt) * sstep(0.43, 0.37, _yt)
_yk = _yt - (1 - BK) * np.concatenate([[0], np.cumsum((_win[1:] + _win[:-1]) / 2 * np.diff(_yt))])
_yk -= np.interp(0.0, _yt, _yk)
KC = np.array([0, float(np.interp(0.70, _yt, _yk)), 0.47])


def form(Q):
    Q = np.array(Q, float)
    einzel = Q.ndim == 1
    Q = np.atleast_2d(Q)
    x, y, z = Q[:, 0], Q[:, 1], Q[:, 2]
    wk = sstep(0.39, 0.47, z) * sstep(0.56, 0.62, y)
    Q2 = np.stack([x, np.interp(y, _yt, _yk), z - RL * sstep(0.25, -0.45, z)], 1)
    Q2 = Q2 + ((KC + (Q2 - KC) * KS) - Q2) * wk[:, None]
    return Q2[0] if einzel else Q2

# Auge: fast nach vorn (gut 18° nach außen) und etwas hoch; Längsachse zum äußeren Winkel, gut 11° angehoben
AN = einheit((0.33, 0.07, 0.94))
_u0 = einheit(np.cross((0, 1, 0), AN))
_v0 = np.cross(AN, _u0)
AU = einheit(np.cos(0.2) * _u0 + np.sin(0.2) * _v0)
AV = np.cross(AN, AU)
# Ohr: Muschel nach vorn und etwas nach außen
ON = einheit((0.42, 0.05, 0.9))

F = Feld((0, -0.01, -0.86), (0.25, 0.92, 0.70), h=0.004)

# --- Rumpf: [z, Rücken, Bauch, halbe Breite, Kiel] – Gesäß, Lende mit leichter Bauchfalte, tiefe Brust bis unter den
# Ellbogen, vorn der Bug
F.spanten([
    [-0.485, 0.682, 0.615, 0.030, 1.0],
    [-0.445, 0.722, 0.545, 0.100, 1.0],
    [-0.37, 0.745, 0.500, 0.135, 1.0],
    [-0.27, 0.752, 0.462, 0.140, 1.0],
    [-0.15, 0.748, 0.448, 0.132, 0.95],
    [-0.03, 0.738, 0.430, 0.138, 0.9],
    [0.08, 0.738, 0.405, 0.150, 0.8],
    [0.18, 0.752, 0.388, 0.155, 0.72],
    [0.26, 0.762, 0.398, 0.146, 0.7],
    [0.33, 0.745, 0.445, 0.118, 0.72],
    [0.38, 0.705, 0.515, 0.082, 0.8],
    [0.41, 0.662, 0.575, 0.034, 1.0],
])
# Bauchfalte zwischen den Hinterläufen, Brustmuskeln vorn
F.ellipsoid((0, 0.47, -0.23), (0.095, 0.045, 0.12), k=0.05)
F.ellipsoid((0.048, 0.47, 0.325), (0.05, 0.075, 0.05), k=0.04)

# --- Hals: kurz und kräftig, oben der Nacken
F.kegel((0, 0.615, 0.30), (0, 0.712, 0.462), 0.14, 0.095, k=0.07, fx=0.9)
F.kegel((0, 0.70, 0.24), (0, 0.775, 0.45), 0.05, 0.045, k=0.06)

# --- Kopf: runder Schädel, breite Jochbögen, Stirn über den Augen, kurze breite Schnauze mit Schnurrhaarpolstern und
# kleinem Nasenspiegel; der Unterkiefer ist ein eigenes Stück (katzenkiefer)
F.ellipsoid(g['schaedel'], (0.094, 0.084, 0.088), k=0.05)
F.ellipsoid((0.062, 0.706, 0.548), (0.052, 0.05, 0.056), k=0.035)
F.ellipsoid((0.04, 0.772, 0.568), (0.036, 0.023, 0.03), k=0.025)
F.ellipsoid((0.064, 0.682, 0.528), (0.04, 0.04, 0.044), k=0.03)
F.spanten([
    [0.55, 0.782, 0.668, 0.062, 1.0],
    [0.585, 0.758, 0.666, 0.056, 1.05],
    [0.612, 0.742, 0.666, 0.050, 1.05],
    [0.635, 0.73, 0.668, 0.043, 1.0],
    [0.65, 0.72, 0.674, 0.030, 1.0],
], k=0.02)
F.ellipsoid((0.024, 0.684, 0.628), (0.031, 0.028, 0.03), k=0.016)
F.ellipsoid((0, 0.71, 0.652), (0.013, 0.01, 0.01), k=0.006)
F.ellipsoid((0.007, 0.706, 0.66), (0.0035, 0.0028, 0.0035), k=0.002, weg=True)

# --- Ohren: kleine, runde Dreiecke mit breiter Basis, vorn eine Muschel
F.kegel(g['ohr0'], g['ohr1'], 0.043, 0.02, k=0.02, flach=(ON, 0.36))
F.kegel(g['ohr0'] + ON * 0.011 + np.array([0, 0.016, 0]), g['ohr1'] + ON * 0.005 - np.array([0, 0.012, 0]), 0.026, 0.006,
        k=0.006, weg=True, flach=(ON, 0.3))

# --- Backen: kurzes, dichtes Fell hinter den Wangen (beim Luchs ein Backenbart)
BACKEN = [((0.075, 0.69, 0.51), (0.4, -0.5, -0.75), 0.05, 0.026, (1, 0, -0.2))]
for p, d, l, r, nrm in BACKEN:
    F.bueschel(p, d, l, r, nrm, k=0.025, flach=0.6)

# --- Vorderlauf: Schulterblatt, Oberarm mit Trizeps, Ellbogen, kräftiger Unterarm, Handgelenk, Mittelhand, runde Pfote
F.muskel(g['schulterblatt'], g['schulter'], 0.04, 0.075, k=0.05)
F.kegel(g['schulter'], g['ellbogen'], 0.074, 0.06, k=0.035, fx=0.85)
F.muskel((0.10, 0.52, 0.24), (0.105, 0.385, 0.198), 0.056, 0.058, k=0.04)
F.ellipsoid((0.105, 0.37, 0.198), (0.035, 0.033, 0.033), k=0.025)
F.kegel((0.105, 0.365, 0.218), g['handgelenk'], 0.064, 0.041, k=0.03, fx=0.9)
F.muskel((0.106, 0.36, 0.232), (0.108, 0.20, 0.252), 0.058, 0.052, k=0.03)
F.ellipsoid(g['handgelenk'], (0.038, 0.036, 0.036), k=0.02)
F.kegel(g['handgelenk'], (0.112, 0.05, 0.285), 0.038, 0.041, k=0.02)
F.ellipsoid((0.112, 0.034, 0.30), (0.051, 0.034, 0.054), k=0.02)
for dx, dz in ((0.017, 0.047), (0.041, 0.032)):
    for sx in (1, -1):
        F.ellipsoid((0.112 + sx * dx, 0.025, 0.30 + dz), (0.018, 0.018, 0.018), k=0.008)

# --- Hinterlauf: Gesäß, Keule, Kniescheibe, Unterschenkel mit Wade und Achillessehne, tiefes Sprunggelenk, Pfote
F.ellipsoid((0.068, 0.70, -0.33), (0.065, 0.06, 0.12), k=0.06)
F.muskel((0.09, 0.665, -0.36), (0.11, 0.43, -0.235), 0.078, 0.12, k=0.05)
F.kegel((0.105, 0.52, -0.29), g['knie'], 0.076, 0.048, k=0.04, fx=0.85)
F.ellipsoid((0.11, 0.405, -0.19), (0.04, 0.038, 0.036), k=0.03)
F.kegel((0.11, 0.40, -0.20), (0.115, 0.18, -0.395), 0.053, 0.034, k=0.03, fx=0.85)
F.muskel((0.112, 0.39, -0.25), (0.115, 0.26, -0.35), 0.047, 0.053, k=0.03)
F.kegel((0.115, 0.29, -0.37), (0.115, 0.185, -0.415), 0.022, 0.022, k=0.02)
F.ellipsoid(g['sprunggelenk'], (0.034, 0.036, 0.036), k=0.02)
F.kegel(g['sprunggelenk'], (0.112, 0.05, -0.345), 0.034, 0.038, k=0.02)
F.ellipsoid((0.112, 0.034, -0.33), (0.047, 0.032, 0.051), k=0.02)
for dx, dz in ((0.016, 0.045), (0.039, 0.031)):
    for sx in (1, -1):
        F.ellipsoid((0.112 + sx * dx, 0.025, -0.33 + dz), (0.017, 0.017, 0.017), k=0.008)

# --- Rute: lang, am Ansatz kräftig, hängt tief und schwingt am Ende nach hinten oben
F.kegel(g['rute0'], g['rute1'], 0.043, 0.034, k=0.035, fx=0.9)
F.kegel(g['rute1'], g['rute2'], 0.034, 0.031, k=0.02)
F.kegel(g['rute2'], g['rute3'], 0.031, 0.027, k=0.02)

(P, T, N), (PS, TS, NS) = F.netz(ziel=4400, glatt=2, weitere=(460,))


# --- Knochengewichte ---------------------------------------------------------------------------------------------
LAEUFE = {
    'F': ([(0.10, 0.60, 0.285), g['schulter'], g['ellbogen'], g['handgelenk'], g['vorderpfote'], (0.112, 0.02, 0.36)],
          [0.082, 0.078, 0.068, 0.045, 0.053, 0.05]),
    'B': ([(0.095, 0.66, -0.335), g['huefte'], g['knie'], g['sprunggelenk'], g['hinterpfote'], (0.112, 0.02, -0.278)],
          [0.12, 0.11, 0.062, 0.042, 0.049, 0.046]),
}
TEILE = {
    'laeufe': LAEUFE, 'bein_y': (0.57, 0.46), 'unten_y': (0.31, 0.26), 'bein_x': (0.03, 0.075),
    'rute': [g['rute0'], g['rute1'], g['rute2'], g['rute3']], 'rute_d': (0.075, 0.06), 'rute_z': (-0.46, -0.495),
    'ohr': (g['ohr0'], g['ohr1'], 0.043, 0.02),
    'kopf': ((0, 0.745, 0.47), (0, 0.70, 0.68), (0.43, 0.48), (0.14, 0.11), (0.585, 0.64)),
    'hals': ((0, 0.60, 0.28), (0, 0.74, 0.46), 0.20),
    'becken': (-0.03, -0.20), 'brust': ((-0.10, 0.0), (0.36, 0.27), (0.72, 0.64)),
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
# Rücken: etwas dunkler längs der Wirbelsäule bis in die Rute
ruecken = sstep(0.35, 0.8, ny) * sstep(0.66, 0.72, y) * sstep(-0.49, -0.42, z) * sstep(0.42, 0.30, z) * (1 - beine)
ruecken = np.maximum(ruecken, rute * sstep(0.2, 0.7, ny) * 0.6) * (1 - kopf)
# helle Unterseite: Bauch, Brust, Kehle, Innenseite der Läufe, unter der Rute
unten = sstep(0.2, 0.65, -ny) * (1 - beine) * (1 - kopf)
brust = sstep(0.25, 0.75, N[:, 2]) * sstep(0.64, 0.52, y) * sstep(0.28, 0.36, z) * (1 - beine)
kehle = sstep(0.3, 0.7, -ny) * sstep(0.36, 0.46, z) * sstep(0.70, 0.62, y)
innen = np.clip(info['innen'] * 1.5, 0, 1) * sstep(0.55, 0.45, y)
bauch = np.clip(np.maximum.reduce([unten, brust, kehle, innen * 0.9, rute * sstep(0.1, 0.6, -ny) * 0.8]), 0, 1)
# Nasenrücken
schnauze = sstep(0.585, 0.62, z) * sstep(0.3, 0.7, ny) * kopf
# hell: Schnurrhaarpolster, Kinn, Ring um die Augen, Ohrmuschel
hell = np.zeros(len(P))
for sx in (1, -1):
    dp = np.sqrt(((x - sx * 0.026) / 0.034) ** 2 + ((y - 0.683) / 0.03) ** 2 + ((z - 0.628) / 0.034) ** 2)
    hell = np.maximum(hell, sstep(1.25, 0.9, dp))
    ar = np.sqrt(((x - sx * 0.046) / 0.024) ** 2 + ((y - 0.738) / 0.012) ** 2 + ((z - 0.59) / 0.016) ** 2)
    hell = np.maximum(hell, 0.6 * sstep(1.3, 1.0, ar))
dk = np.sqrt((x / 0.03) ** 2 + ((y - 0.655) / 0.03) ** 2 + ((z - 0.6) / 0.05) ** 2)
hell = np.maximum(hell, sstep(1.2, 0.8, dk))
ohrseite = N[:, 0] * np.sign(x) * ON[0] + N[:, 1] * ON[1] + N[:, 2] * ON[2]
hell = np.maximum(hell, info['ohr'] * sstep(0.1, 0.5, ohrseite))
hell = hell * (1 - beine)
# Backen (beim Luchs aufgeplustert): Fell hinter den Wangen
backen = np.zeros(len(P))
for p, d, l, r, nrm in BACKEN:
    for sx in (1, -1):
        q = np.array((p[0] * sx, p[1], p[2])) + np.array((d[0] * sx, d[1], d[2])) / np.linalg.norm(d) * l * 0.35
        backen = np.maximum(backen, sstep(l * 1.1, l * 0.5, np.linalg.norm(P - q, axis=1)))
backen = backen * (1 - beine)
# Ohrrücken, Rutenspitze
ohr = np.clip(info['ohr'] * sstep(0.1, -0.3, ohrseite), 0, 1)
spitze = rute * sstep(0.8, 0.9, info['rute_s'])
# Maul innen: unter der Oberlippe
vorn = sstep(0.57, 0.59, z) * kopf
maul = vorn * sstep(-0.75, -0.9, ny) * sstep(0.68, 0.672, y) * sstep(0.028, 0.02, ax_)
# Schwarz: Nasenspiegel, Lippenrand, Tränenlinie vom inneren Augenwinkel zum Polster
dn = np.sqrt((x / 0.015) ** 2 + ((y - 0.711) / 0.012) ** 2 + ((z - 0.652) / 0.011) ** 2)
schwarz = sstep(1.25, 0.95, dn)
schwarz = np.maximum(schwarz, vorn * sstep(0.675, 0.668, y) * sstep(0.3, 0.6, np.abs(N[:, 0])))
for sx in (1, -1):
    au = AU * np.array([sx, 1, 1])
    t0 = g['auge'] * np.array([sx, 1, 1]) - au * 0.018
    t1 = np.array([sx * 0.028, 0.70, 0.622])
    tt = np.clip(((P - t0) @ (t1 - t0)) / ((t1 - t0) @ (t1 - t0)), 0, 1)
    dd = np.linalg.norm(P - (t0 + tt[:, None] * (t1 - t0)), axis=1)
    schwarz = np.maximum(schwarz, 0.6 * sstep(0.006, 0.0025, dd) * (1 - tt * 0.5) * kopf)
schwarz = schwarz * (1 - beine)
# fertig gefärbt: jetzt in die Proportionen der Katze bringen (Normalen und Schatten danach)
P = form(P)
PS = form(PS)
N = normalen(P, T)
A = ao(P, T, N)
g = {k: form(v) for k, v in g.items()}
masken = {'ruecken': ruecken, 'bauch': bauch, 'schnauze': schnauze, 'hell': hell, 'backen': backen, 'ohr': ohr,
          'spitze': spitze, 'maul': maul, 'schwarz': np.clip(schwarz, 0, 1), 'ao': A}
masken = {k: np.clip(v, 0, 1).astype(np.float32) for k, v in masken.items()}

# --- Augen: groß und rund-mandelförmig, die Iris füllt fast die ganze Öffnung (Pupille rund; der Schlitz entsteht im
# Spiel, wie beim Fuchs)
AUGE_A, AUGE_B, IRIS, PUPILLE = (round(v * KS, 5) for v in (0.0205, 0.0148, 0.0158, 0.0062))
mitte = augen(P, T, N, g['auge'], AN, AU, AV, (AUGE_A, AUGE_B, IRIS, PUPILLE, 16), 'raubkatzenauge', oben=0.9, unten=0.9)

# --- Skelett für das Spiel (wie beim Wolf, Knochen 0–26), Ankerpunkte
fp = lambda q: [round(float(c), 4) for c in form(q)]
SKELETT = skelett(g, mitte, koerper=fp((0, 0.57, 0)), becken=fp((0, 0.69, -0.16)), brust=fp((0, 0.57, 0.12)),
                  fluegel=fp((0.14, 0.72, 0.05)))
ANKER = {
    'auge': [sp(mitte), AN.tolist(), AU.tolist(), AV.tolist(), AUGE_A, AUGE_B, IRIS, PUPILLE],
    'nase': fp((0, 0.711, 0.656)), 'stopp': sp(g['stopp']), 'kiefer': sp(g['kiefer']),
    # Fänge: lange obere Eckzähne vor dem Kiefer, kurze untere; Zunge; Schnurrhaare am Polster
    'fangOben': fp((0.018, 0.672, 0.636)), 'fangUnten': fp((0.015, 0.666, 0.624)), 'zunge': fp((0, 0.666, 0.585)),
    'polster': fp((0.034, 0.684, 0.632)),
    'ohr': [sp(g['ohr0']), sp(g['ohr1']), ON.tolist()],
    'pfoteV': fp((0.112, 0.034, 0.30)) + [fp((0.112, 0.034, 0.36))[2]],
    'pfoteH': fp((0.112, 0.034, -0.33)) + [fp((0.112, 0.034, -0.278))[2]],
    'stirn': fp((0, 0.795, 0.548)), 'krone': fp((0, 0.82, 0.50)), 'hals': fp((0, 0.665, 0.39)) + [0.118],
    'rute': [sp(g['rute0']), sp(g['rute1']), sp(g['rute2']), sp(g['rute3'])],
    'maehne': [fp((0, 0.60, 0.28)), fp((0, 0.74, 0.46))],
}
GELENKE = {k: [round(float(c), 4) for c in v] for k, v in g.items()}
speichern('raubkatze', P, T, bi, bw8, masken, extra={'skelett': SKELETT, 'anker': ANKER, 'gelenke': GELENKE})

# --- Schattenmodell: gröbere Fassung derselben Hülle mit denselben Gewichten
WS, _ = gewichte_tier(PS, TEILE)
bis, bws = gewichte(WS, KN)
speichern('raubkatzenschatten', PS, TS, bis, bws, {'ao': np.ones(len(PS), np.float32)})

# --- Unterkiefer: kurz und kräftig, unter den Polstern; unten das helle Kinn
J = Feld((0, 0.62, 0.50), (0.07, 0.70, 0.67), h=0.0025)
J.spanten([
    [0.53, 0.680, 0.648, 0.040, 0.8],
    [0.565, 0.677, 0.644, 0.038, 0.8],
    [0.60, 0.675, 0.645, 0.032, 0.8],
    [0.625, 0.674, 0.650, 0.023, 0.85],
    [0.64, 0.672, 0.656, 0.012, 1.0],
])
J.ellipsoid((0, 0.65, 0.62), (0.016, 0.013, 0.016), k=0.01)
J.ellipsoid((0, 0.72, 0.58), (0.2, 0.044, 0.3), k=0.004, weg=True)
PJ, TJ, NJ = J.netz(ziel=300, glatt=1)
PJ0 = PJ.copy()
PJ = form(PJ)
NJ = normalen(PJ, TJ)
AJ = ao(PJ, TJ, NJ, dist=0.05)
bij = np.full((len(PJ), 4), 0, np.uint8)
bij[:, 0] = 11
bwj = np.zeros((len(PJ), 4), np.int32)
bwj[:, 0] = 255
mj = {'bauch': sstep(0.0, 0.5, -NJ[:, 1]) + sstep(0.3, 0.7, np.abs(NJ[:, 0])), 'maul': sstep(0.85, 0.95, NJ[:, 1]),
      'schwarz': sstep(0.669, 0.674, PJ0[:, 1]) * sstep(0.85, 0.7, NJ[:, 1]), 'ao': AJ}
speichern('raubkatzenkiefer', PJ, TJ, bij, bwj, {k: np.clip(v, 0, 1).astype(np.float32) for k, v in mj.items()})

# --- Mähne (Löwe): dichter Kragen um Hals und Hinterkopf, unter dem Kinn und über der Brust, mit Zotteln; das Gesicht
# bleibt frei. Hängt am Hals, vorn am Kopf und unten am Rumpf.
M = Feld((0, 0.30, 0.14), (0.27, 0.96, 0.62), h=0.004)
# Grundkörper: umschließt Hals und Hinterkopf, Stirn und Ohren bleiben frei
M.ellipsoid((0, 0.675, 0.385), (0.128, 0.152, 0.12), k=0.06)
M.ellipsoid((0, 0.545, 0.37), (0.088, 0.12, 0.085), k=0.06)
M.ellipsoid((0, 0.72, 0.455), (0.118, 0.115, 0.05), k=0.05)
zufall = np.random.default_rng(11)


def kranz(mitte, rx, ry, z, zoben, n, laenge, r, raus, zurueck, haengen, unten=1.0):
    """Ring aus Zotteln um die Achse des Kopfs: oben weiter hinten (zoben), Spitzen nach außen und hinten."""
    for i in range(n):
        w = (i + 0.5 * (zufall.random() - 0.5)) / n * 2 * np.pi
        sw, cw = np.sin(w), np.cos(w)
        if cw < -0.2 and unten < 1:
            continue
        p0 = np.array((rx * sw, mitte[1] + ry * cw, z + (zoben - z) * max(cw, 0)))
        radial = np.array((sw, cw * (1 if cw > 0 else unten), 0.0))
        d = radial * raus + np.array((0, 0, -zurueck))
        lg = laenge * (0.8 + 0.4 * zufall.random()) * (1.2 if cw < -0.5 else 1.0)
        M.bueschel(p0, d, lg, r, radial + np.array((0, 0, 0.4)), k=0.022, haengen=haengen, flach=0.5)


kranz((0, 0.70), 0.108, 0.112, 0.49, 0.43, 17, 0.1, 0.032, 0.9, 0.45, 0.15)
kranz((0, 0.69), 0.132, 0.148, 0.43, 0.39, 18, 0.12, 0.036, 0.75, 0.65, 0.3)
kranz((0, 0.665), 0.14, 0.16, 0.34, 0.32, 16, 0.12, 0.038, 0.5, 0.8, 0.45)
# Brustmähne: hängende Zotteln vom Hals bis vor die Brust
for x in (-0.05, -0.017, 0.017, 0.05):
    for y0, z0 in ((0.58, 0.44), (0.50, 0.40), (0.43, 0.36)):
        if abs(x) > 0.04 and y0 < 0.47:
            continue
        lg = 0.09 * (0.8 + 0.4 * zufall.random())
        M.bueschel((x, y0, z0), (x * 1.2, -1.0, 0.25), lg, 0.032, (np.sign(x) * 0.3, 0, 1), k=0.02, haengen=0.1, flach=0.5)
# Gesicht und Ohren frei
M.ellipsoid((0, 0.712, 0.57), (0.09, 0.095, 0.08), k=0.03, weg=True)
for sx in (1, -1):
    M.ellipsoid((sx * 0.078, 0.815, 0.482), (0.03, 0.052, 0.026), k=0.015, weg=True)
PM, TM, NM = M.netz(ziel=1400, glatt=2)
PM0 = PM.copy()
PM = form(PM)
NM = normalen(PM, TM)
AM = ao(PM, TM, NM, dist=0.12)
WM = {k: np.zeros(len(PM), np.float32) for k in KN}
zm, ym = PM0[:, 2], PM0[:, 1]
wk_ = sstep(0.42, 0.5, zm) * sstep(0.62, 0.7, ym)
wr_ = sstep(0.34, 0.26, zm) * (1 - wk_) + sstep(0.56, 0.46, ym) * (1 - wk_)
wr_ = np.clip(wr_, 0, 1)
WM['head'] = wk_.astype(np.float32)
WM['body'] = (wr_ * (1 - wk_)).astype(np.float32)
WM['neck'] = np.clip(1 - WM['head'] - WM['body'], 0, 1).astype(np.float32)
bim, bwm = gewichte(WM, KN)
dunkelm = sstep(0.3, -0.4, NM[:, 1]) * 0.6 + sstep(0.5, 0.35, ym) * 0.4
speichern('raubkatzenmaehne', PM, TM, bim, bwm, {'dunkel': np.clip(dunkelm, 0, 1).astype(np.float32), 'ao': AM.astype(np.float32)})

if os.environ.get('GERUEST'):
    with open(os.environ['GERUEST'], 'w') as f:
        json.dump({'punkte': GELENKE, 'knochen': KNOCHEN, 'auge': sp(mitte)}, f)
