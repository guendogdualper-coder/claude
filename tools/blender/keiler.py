# Wildschwein-Leib (boar3, js/drei-tiere.js): Rumpf, Nacken, Kopf und Beine als EIN glattes Stück (seit 16.19).
# Maße und Gelenke wie das alte Modell, damit Augen, Ohren, Hauer, Borstenkamm, Hufe und Schwanz (alte Teile) passen.
# Aufruf: python tools/blender/keiler.py  (Python mit bpy), danach python3 tools/blender/nach-js.py
import math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import Formen, ao, sstep, gewichte, speichern  # lädt bpy (erst danach gibt es mathutils)
from mathutils import Vector

F = Formen('keiler')
E = F.E
bodyY = 0.46
tilt = 0.38
hb = Vector((0, bodyY + 0.03, 0.42))
dirv = Vector((0, -math.sin(tilt), math.cos(tilt)))


def at(d, up=0.0, side=0.0):
    p = hb + dirv * d
    return (side, p.y + up, p.z)


# Rumpf: Keil – mächtige Schultern mit hohem Widerrist, Rücken fällt zur schmaleren Hüfte ab
E((0, 0.48, -0.33), (0.18, 0.19, 0.19), 3)             # Hinterhand
E((0, 0.475, -0.10), (0.19, 0.205, 0.2), 3)            # Mitte
E((0, 0.5, 0.15), (0.235, 0.22, 0.19), 3)              # Brustkorb
E((0, 0.65, 0.13), (0.16, 0.16, 0.2), 3)               # Widerrist (Buckel)
E((0, 0.57, -0.12), (0.12, 0.12, 0.2), 3)              # Rückenlinie
for sx in (-1, 1):
    E((sx * 0.14, 0.52, 0.18), (0.1, 0.17, 0.12), 4)   # Schulterblatt / Oberarm
    E((sx * 0.11, 0.46, -0.32), (0.1, 0.16, 0.14), 4)  # Keule (Oberschenkel)
# Nacken: kurz und dick, geht ohne Absatz in den Kopf über
E((0, 0.54, 0.34), (0.17, 0.2, 0.13), 3)
E((0, 0.40, 0.33), (0.12, 0.1, 0.1), 3)                # Kehle
# Kopf: Keil schräg nach vorn unten (gleiche Achse wie das alte Modell)
E(at(0.06, 0.05), (0.13, 0.11, 0.12), 3, (tilt, 0, 0))   # Stirn / Schädel
E(at(0.09), (0.15, 0.125, 0.12), 3, (tilt, 0, 0))
E(at(0.19), (0.12, 0.105, 0.1), 3, (tilt, 0, 0))
E(at(0.27), (0.09, 0.082, 0.07), 4, (tilt, 0, 0))
E(at(0.33), (0.074, 0.07, 0.05), 5, (tilt, 0, 0))        # Rüssel bis zur Scheibe (alt: Scheibe bei d=0.385)
for sx in (-1, 1):
    E(at(0.12, -0.05, sx * 0.095), (0.07, 0.085, 0.11), 4, (tilt, 0, 0))                     # Backen
    E((sx * 0.128, 0.524, 0.546), (0.042, 0.034, 0.042), 2, (tilt, 0, 0), neg=True)           # Augenhöhle
# Beine: kräftig oben (Unterarm / Unterschenkel), dünn zum Huf
for sx, z0, xl in ((1, 0.2, 0.13), (-1, 0.2, 0.13), (1, -0.32, 0.13), (-1, -0.32, 0.13)):
    vorn = z0 > 0
    zm = z0 + (0.02 if vorn else -0.05)       # Knie / Sprunggelenk
    zf = z0 + 0.01
    E((sx * xl, 0.33, z0 + (0.0 if vorn else -0.02)), (0.062, 0.1, 0.07), 5)
    for k, y in enumerate((0.25, 0.2, 0.15)):
        t = k / 2
        E((sx * xl, y, z0 + (zm - z0) * (0.5 + t * 0.5)), (0.042 - k * 0.004, 0.045, 0.044 - k * 0.003), 8)
    E((sx * xl, 0.10, zf + (zm - zf) * 0.3), (0.036, 0.05, 0.038), 8)
    E((sx * xl, 0.065, zf), (0.036, 0.03, 0.04), 8)          # Fessel über dem Huf

P, T, N = F.netz(2600)
A = ao(P, T, N)

# Knochen wie rigOf in boar3: Rumpf 1, Kopf 2, Beine 3–6, Nacken 10
x, y, z = P[:, 0], P[:, 1], P[:, 2]
W = {}
legsum = np.zeros(len(P), np.float32)
for name, lx, lz in (('legFL', 0.13, 0.2), ('legFR', -0.13, 0.2), ('legBL', 0.12, -0.32), ('legBR', -0.12, -0.32)):
    dh = np.sqrt((x - lx) ** 2 + (z - lz) ** 2)
    w = sstep(0.43, 0.31, y) * sstep(0.17, 0.1, dh) * (np.sign(x) == np.sign(lx))
    W[name] = w.astype(np.float32)
    legsum += w
rest = np.clip(1 - legsum, 0, 1)
dk = (P - np.array(hb)) @ np.array(dirv)           # Abstand entlang der Kopfachse vom Kopfgelenk
wh = sstep(-0.05, 0.06, dk) * (y > 0.24)
wn = sstep(0.2, 0.31, z) * (1 - wh) * (y > 0.3)
W['head'] = (rest * wh).astype(np.float32)
W['neck'] = (rest * wn).astype(np.float32)
W['body'] = np.clip(rest - W['head'] - W['neck'], 0, 1).astype(np.float32)
bi, bw8 = gewichte(W, {'body': 1, 'head': 2, 'legFL': 3, 'legFR': 4, 'legBL': 5, 'legBR': 6, 'neck': 10})

# Farbmasken: Bauch (nach unten zeigend, nicht an den Beinen), Unterbein dunkel, AO
bauch = np.clip((-N[:, 1] - 0.1) / 0.55, 0, 1) * (1 - np.clip(legsum * 1.5, 0, 1)) * (y > 0.2)
dunkel = sstep(0.24, 0.13, y)
speichern('keiler', P, T, bi, bw8, {'bauch': bauch, 'dunkel': dunkel, 'ao': A})
