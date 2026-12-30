#!/usr/bin/env python3
# Seelenstein – Bögen der 2D-Monster (seit 16.91): macht aus den Rohbildern von backen.js je Art einen Bogen
# bilder/mobs2d/<art>.webp (verlustfrei, feste Farbzahl) und das Verzeichnis js/mobs2d-daten.js.
#
#   python3 tools/mobs2d/packen.py <roh-ordner> [art …] [--schau <ordner>]
#
# Schritte: Farbstimmung des Pixel-Stils (wie pixGradeRGB in js/pixel2d.js), etwas mehr Zeichnung, gemeinsame Farbtafel je
# Art, ruhige Farbflächen (ein Bildpunkt nimmt lieber die Farbe seiner Nachbarn als eine fast gleiche andere), harte Kante,
# ein Bildpunkt dunkler Umriss. Arten mit genau gleichen Bildern teilen sich einen Bogen.
import base64, hashlib, json, os, re, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
UMRISS = (0x1a, 0x12, 0x10)
KANTE = 0.42
GRUPPEN = 'sgazt'
FARBEN = 32
SCHAERFE = 0.3
G = np.array([0.55, 0.77, 0.45], dtype=np.float32)


def farbe(c):
    l = c[..., 0] * 0.3 + c[..., 1] * 0.59 + c[..., 2] * 0.11
    x = l[..., None] + (c - l[..., None]) * 1.12
    x = (x - 128) * 1.07 + 128 + np.array([5, 1, -5.0])
    return np.clip(x, 0, 255)


def lesen(b):
    a = np.frombuffer(base64.b64decode(b['d']), dtype=np.uint8).reshape(b['h'], b['w'], 4).astype(np.float32)
    return a[..., :3], a[..., 3] / 255


def schaerfen(c, m):
    # Unscharfmaske nur innerhalb der Figur: kleine Formen (Augen, Falten, Finger) bleiben trotz Verkleinern lesbar
    w = m.astype(np.float32)
    s = np.zeros_like(c)
    g = np.zeros_like(w)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            k = 1.0 if dy == 0 and dx == 0 else 0.6 if dy == 0 or dx == 0 else 0.35
            s += k * np.roll(c * w[..., None], (dy, dx), (0, 1))
            g += k * np.roll(w, (dy, dx), (0, 1))
    s /= np.maximum(g, 1e-6)[..., None]
    return np.clip(c + SCHAERFE * (c - s), 0, 255)


def tafel(px, n):
    # Farbtafel: Median-Schnitt, dann k-Means; seltene kräftige Farben (Augen, Glut) zählen mehr
    if len(px) > 60000:
        px = px[np.random.default_rng(3).choice(len(px), 60000, replace=False)]
    sat = px.max(1) - px.min(1)
    mal = 1 + (sat > 120) * 2 + (px.max(1) > 225) * 1
    q = np.repeat(px, mal, axis=0).astype(np.uint8)
    im = Image.fromarray(q[None])
    p = im.quantize(colors=n, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE)
    return np.array(p.getpalette()[: 3 * n], dtype=np.float32).reshape(-1, 3)


def ruhig(c, m, pal, lam):
    # jedem Bildpunkt eine Farbe der Tafel geben: nah an der gemalten Farbe, aber möglichst dieselbe wie ringsum
    h, w = m.shape
    K = len(pal)
    D = (((c[:, :, None] - pal[None, None]) * G) ** 2).sum(3).astype(np.float32)
    L = D.argmin(2)
    eins = np.eye(K, dtype=np.float32)
    for _ in range(4):
        P = np.zeros((h + 2, w + 2, K), np.float32)
        P[1:-1, 1:-1] = eins[L] * m[..., None]
        E = P[1:-1, 2:] + P[1:-1, :-2] + P[2:, 1:-1] + P[:-2, 1:-1] + 0.5 * (P[2:, 2:] + P[2:, :-2] + P[:-2, 2:] + P[:-2, :-2])
        N = (D - lam * E).argmin(2)
        if (N == L).all():
            break
        L = N
    return L


def bogen(A):
    bilder = []
    for gr in GRUPPEN:
        for r in ('v', 'h'):
            for i, b in enumerate(A[r].get(gr, [])):
                c, a = lesen(b)
                m = a > KANTE
                c = schaerfen(farbe(c), m)
                bilder.append(dict(gr=gr, r=r, i=i, c=c, m=m, x=b['x'], y=b['y']))
    alle = np.concatenate([q['c'][q['m']] for q in bilder])
    pal = tafel(alle, FARBEN)
    # große Körper vertragen ruhigere Flächen (und werden dadurch deutlich kleinere Dateien)
    lam = 100 if A['v']['s'][0]['h'] < 90 else 180
    zellen, y = {}, 0
    # große Bosse breiter legen, damit der Bogen nie höher als 4096 Bildpunkte wird
    breite = 1400 if A['v']['s'][0]['w'] < 170 else 2046
    for gr in GRUPPEN:
        L = [q for q in bilder if q['gr'] == gr]
        if not L:
            continue
        x0 = y0 = 10 ** 6
        x1 = y1 = -10 ** 6
        for q in L:
            ys, xs = np.where(q['m'])
            if not len(ys):
                continue
            x0 = min(x0, q['x'] + xs.min() - 1); x1 = max(x1, q['x'] + xs.max() + 2)
            y0 = min(y0, q['y'] + ys.min() - 1); y1 = max(y1, q['y'] + ys.max() + 2)
        n = len([q for q in L if q['r'] == 'v'])
        w, h = int(x1 - x0), int(y1 - y0)
        # ein Bildpunkt Abstand, damit beim Vergrößern nichts vom Nachbarbild hereinragt
        sp = max(1, min(2 * n, breite // (w + 1)))
        zellen[gr] = [w, h, int(-x0), int(-y0), y, sp, n]
        y += (h + 1) * ((2 * n + sp - 1) // sp)
    B = max((z[0] + 1) * z[5] for z in zellen.values())
    out = np.zeros((y, B, 4), dtype=np.uint8)
    for q in bilder:
        w, h, ax, ay, yy, sp, n = zellen[q['gr']]
        k = q['i'] + (n if q['r'] == 'h' else 0)
        X, Y = (k % sp) * (w + 1), yy + (k // sp) * (h + 1)
        feld = np.zeros((h, w, 4), dtype=np.uint8)
        ys, xs = np.where(q['m'])
        fx, fy = xs + q['x'] + ax, ys + q['y'] + ay
        m = np.zeros((h, w), bool)
        m[fy, fx] = True
        feld[fy, fx, :3] = pal[ruhig(q['c'], q['m'], pal, lam)[ys, xs]].round().astype(np.uint8)
        rand = np.zeros_like(m)
        rand[1:] |= m[:-1]; rand[:-1] |= m[1:]; rand[:, 1:] |= m[:, :-1]; rand[:, :-1] |= m[:, 1:]
        rand &= ~m
        feld[rand, :3] = UMRISS
        feld[m | rand, 3] = 255
        out[Y:Y + h, X:X + w] = feld
    return out, zellen


def eine(auftrag):
    typ, roh, ziel = auftrag
    A = json.load(open(os.path.join(roh, typ + '.json')))
    out, z = bogen(A)
    p = os.path.join(ziel, typ + '.webp')
    Image.fromarray(out).save(p, 'WEBP', lossless=True, quality=100, method=6, exact=False)
    # Geister wiederholen sich nicht genau (Rest r): Länge negativ, das Spiel zeigt ihre acht Bilder dann hin und zurück
    g = A['gang']
    lang = g['L'] * 28.7 / 32
    eintrag = [round(-lang * 1.75) if g['r'] > 0.2 else round(lang), round(z['s'][3] * 1.35)]
    return typ, hashlib.sha1(out.tobytes()).hexdigest(), eintrag, [z[g] for g in GRUPPEN if g in z], os.path.getsize(p), out.shape[0] * out.shape[1]


def main():
    args = sys.argv[1:]
    schau, kerne = None, 3
    if '--schau' in args:
        i = args.index('--schau'); schau = args[i + 1]; del args[i:i + 2]
    if '--kerne' in args:
        i = args.index('--kerne'); kerne = int(args[i + 1]); del args[i:i + 2]
    roh, nur = args[0], args[1:]
    ziel = schau or os.path.join(ROOT, 'bilder', 'mobs2d')
    os.makedirs(ziel, exist_ok=True)
    typen = sorted(f[:-5] for f in os.listdir(roh) if f.endswith('.json') and (not nur or f[:-5] in nur))
    daten, gleich, summe, punkte = {}, {}, 0, 0
    with Pool(kerne) as pool:
        for typ, key, eintrag, zellen, groesse, flaeche in pool.imap(eine, [(t, roh, ziel) for t in typen]):
            ref = gleich.get(key)
            if ref:
                os.remove(os.path.join(ziel, typ + '.webp'))
            else:
                gleich[key] = typ
                summe += groesse
                punkte += flaeche
            daten[typ] = eintrag + [ref or 0] + zellen
    if not schau:
        js = os.path.join(ROOT, 'js', 'mobs2d-daten.js')
        if nur:  # nur einige Arten neu gepackt: ihre Zeilen ersetzen, alle anderen bleiben
            alt = {m[1]: json.loads(m[2]) for m in re.finditer(r'^  (\w+): (\[.*\]),?$', open(js).read(), re.M)}
            daten = dict(sorted({**alt, **daten}.items()))
        with open(js, 'w') as fh:
            fh.write('// Automatisch erzeugt von tools/mobs2d/packen.py – nicht von Hand ändern.\n'
                     '// Je Art: Länge eines Doppelschritts (Welt; negativ: Bilder hin und zurück), Höhe im Stand (Welt), Bogen einer anderen Art (oder 0), dann je Gruppe\n'
                     '// (Stand, Gang, Angriff, Zauber nur bei fünf Gruppen, Sturz): Breite, Höhe, Fußpunkt x und y, erste Zeile, Bilder je Zeile, Bilder je Richtung\n'
                     'const MOB2D_DATEN = {\n')
            fh.write(',\n'.join('  %s: %s' % (k, json.dumps(v, separators=(',', ':'))) for k, v in daten.items()))
            fh.write('\n};\n')
    if schau:
        json.dump(daten, open(os.path.join(schau, 'daten.json'), 'w'))
    print(len(typen), 'Arten,', len(gleich), 'Bögen,', round(summe / 1024), 'KB,', round(punkte / 1e6, 1), 'Mio. Bildpunkte')


if __name__ == '__main__':
    main()
