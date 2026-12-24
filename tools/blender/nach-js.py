# Alle Blender-Modelle (JSON aus tools/blender/*.py) kompakt in js/blender-modelle.js schreiben (Block zwischen den
# Markierungen). Lage als Int16 (mal 1/16384), Dreiecke als Uint16, Knochen/Gewichte/Masken als Bytes, alles Base64.
# Mit BLENDER_ERGAENZEN=1 (seit 16.44) bleiben die Modelle im Block, die nicht in BLENDER_AUS liegen, erhalten; nur
# die neu gebauten kommen hinzu bzw. werden ersetzt (sonst stünden danach nur noch diese im Block).
import base64, glob, json, os, re, sys, tempfile
import numpy as np

AUS = os.environ.get('BLENDER_AUS', os.path.join(tempfile.gettempdir(), 'blender-modelle'))
ZIEL = os.environ.get('BLENDER_ZIEL') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'js', 'blender-modelle.js')
A, B = '// --- Daten (tools/blender/nach-js.py) ---\n', '// --- Ende der Daten ---\n'
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
teile = []
for f in sorted(glob.glob(os.path.join(AUS, '*.json'))):
    name = os.path.splitext(os.path.basename(f))[0]
    d = json.load(open(f))
    pos = np.round(np.array(d['pos']) * 16384).astype('<i2')
    idx = np.array(d['idx']).astype('<u2')
    assert d['n'] < 65536 and len(pos) == d['n'] * 3 and len(idx) == d['tris'] * 3
    mask = np.round(np.clip(np.array(d['mask']), 0, 1) * 255).astype(np.uint8)
    k = ','.join(d['kanaele']) if isinstance(d.get('kanaele'), list) else 'bauch,dunkel,ao'
    # extra (seit 16.24, Wolf): Gelenke, Knochen und Ankerpunkte als JSON, gerundet auf 0,1 mm
    rund = lambda v: round(v, 4) if isinstance(v, float) else [rund(w) for w in v] if isinstance(v, list) else {q: rund(w) for q, w in v.items()} if isinstance(v, dict) else v
    x = (",\n    x: " + json.dumps(rund(d['extra']), separators=(',', ':'), ensure_ascii=False)) if d.get('extra') else ''
    teile.append("  %s: {\n    n: %d,\n    k: '%s',\n    pos: '%s',\n    idx: '%s',\n    bi: '%s',\n    bw: '%s',\n    mask: '%s'%s\n  }" % (
        name, d['n'], k, b64(pos), b64(idx), b64(np.array(d['bi'], np.uint8)), b64(np.array(d['bw'], np.uint8)), b64(mask), x))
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
