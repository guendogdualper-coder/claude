# Alle Blender-Modelle (JSON aus tools/blender/*.py) kompakt in js/blender-modelle.js schreiben (Block zwischen den
# Markierungen). Lage als Int16 (mal 1/16384 bzw. 1/q), Dreiecke als Uint16, Knochen/Gewichte/Masken als Bytes, alles Base64.
# Mit BLENDER_ERGAENZEN=1 (seit 16.44) bleiben die Modelle im Block, die nicht in BLENDER_AUS liegen, erhalten; nur
# die neu gebauten kommen hinzu bzw. werden ersetzt (sonst stünden danach nur noch diese im Block).
import base64, glob, json, os, re, sys, tempfile
import numpy as np

AUS = os.environ.get('BLENDER_AUS', os.path.join(tempfile.gettempdir(), 'blender-modelle'))
ZIEL = os.environ.get('BLENDER_ZIEL') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'js', 'blender-modelle.js')
A, B = '// --- Daten (tools/blender/nach-js.py) ---\n', '// --- Ende der Daten ---\n'
b64 = lambda a: base64.b64encode(a.tobytes()).decode()


def heile_normalen(d):
    """Ecken ohne Normale (Länge 0, wo entartete Dreiecke zusammenlaufen) bekämen im Spiel ein schwarzes Dreieck:
    erst die Flächen ringsum, sonst die Normalen der Nachbarecken."""
    N = np.array(d['nor'], float).reshape(-1, 3)
    P = np.array(d['pos'], float).reshape(-1, 3)
    T = np.array(d['idx'], int).reshape(-1, 3)
    F = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    G = np.zeros_like(N)
    for c in range(3):
        np.add.at(G, T[:, c], F)
    lang = lambda v: np.linalg.norm(v, axis=1)
    kaputt = lang(N) < 0.5
    if kaputt.all():  # Schattenmodell: braucht keine
        return N
    gut = kaputt & (lang(G) > 1e-9)
    N[gut] = G[gut] / lang(G)[gut][:, None]
    offen = kaputt & ~gut
    for _ in range(8):
        if not offen.any():
            break
        H = np.zeros_like(N)
        for a in range(3):
            for b in range(3):
                if a != b:
                    ok = ~offen[T[:, b]]
                    np.add.at(H, T[ok, a], N[T[ok, b]])
        nun = offen & (lang(H) > 1e-6)
        N[nun] = H[nun] / lang(H)[nun][:, None]
        offen &= ~nun
    N[offen] = (0, 1, 0)
    if kaputt.any():
        print('   Normalen ergänzt:', int(kaputt.sum()), 'davon aus Nachbarn', int((kaputt & ~gut).sum()), 'ohne', int(offen.sum()))
    return N


teile = []
for f in sorted(glob.glob(os.path.join(AUS, '*.json'))):
    name = os.path.splitext(os.path.basename(f))[0]
    d = json.load(open(f))
    # große Modelle (seit 16.77): Punkte weiter als 2 Einheiten vom Ursprung passen nicht in 1/16384 – dann eigener Teiler q
    gr = max(1e-9, float(np.abs(np.array(d['pos'])).max()))
    teiler = 16384 if gr < 1.999 else int(32760 / gr)
    pos = np.round(np.array(d['pos']) * teiler).astype('<i2')
    idx = np.array(d['idx']).astype('<u2')
    assert d['n'] < 65536 and len(pos) == d['n'] * 3 and len(idx) == d['tris'] * 3
    mask = np.round(np.clip(np.array(d['mask']), 0, 1) * 255).astype(np.uint8)
    k = ','.join(d['kanaele']) if isinstance(d.get('kanaele'), list) else 'bauch,dunkel,ao'
    # extra (seit 16.24, Wolf): Gelenke, Knochen und Ankerpunkte als JSON, gerundet auf 0,1 mm
    rund = lambda v: round(v, 4) if isinstance(v, float) else [rund(w) for w in v] if isinstance(v, list) else {q: rund(w) for q, w in v.items()} if isinstance(v, dict) else v
    x = (",\n    x: " + json.dumps(rund(d['extra']), separators=(',', ':'), ensure_ascii=False)) if d.get('extra') else ''
    # eigene Normalen (seit 16.77, vom feinen Netz): als Bytes
    q = '' if teiler == 16384 else '\n    q: %d,' % teiler
    if d.get('nor'):
        q += "\n    nor: '%s'," % b64(np.round(np.clip(heile_normalen(d), -1, 1) * 127).astype(np.int8))
    teile.append("  %s: {\n    n: %d,\n    k: '%s',%s\n    pos: '%s',\n    idx: '%s',\n    bi: '%s',\n    bw: '%s',\n    mask: '%s'%s\n  }" % (
        name, d['n'], k, q, b64(pos), b64(idx), b64(np.array(d['bi'], np.uint8)), b64(np.array(d['bw'], np.uint8)), b64(mask), x))
    print(name, d['n'], 'Ecken', d['tris'], 'Dreiecke')
if not teile:
    sys.exit('keine Modelle in ' + AUS)
s = open(ZIEL, encoding='utf-8').read()
i, j = s.index(A), s.index(B)
if os.environ.get('BLENDER_ERGAENZEN'):
    neu = {t.split(':', 1)[0].strip() for t in teile}
    alt = s[i + len(A):j].split('\n', 1)[1].rsplit('\n};', 1)[0]
    for t in re.split(r',\n  (?=\S)', alt):
        name = t.strip().split(':', 1)[0]
        if name not in neu:
            teile.append('  ' + t.strip())
    teile.sort(key=lambda t: t.strip().split(':', 1)[0])
s = s[:i] + A + 'const BLENDER3 = {\n' + ',\n'.join(teile) + '\n};\n' + s[j:]
open(ZIEL, 'w', encoding='utf-8').write(s)
print('geschrieben:', os.path.normpath(ZIEL))
