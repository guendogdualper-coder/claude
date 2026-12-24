# Greif (seit 16.44, Plan in docs/mobs-neu-plan.md): Federflügel für den Sturmgreif. Der Leib ist die Raubkatze
# (katze.py, Modell raubkatze); hier entsteht nur das Netz greiffluegel mit zwei Adlerflügeln. Vorbild sind Adler und
# Geier:
# - Arm aus Oberarm (Knochen 8 bzw. 9), Unterarm (27, 28) und Hand (29, 30), vorn am Arm eine runde Flügelkante
# - zehn Handschwingen an der Hand, die äußeren fünf zur Spitze hin schmal (die gespreizten „Finger“ des Adlers),
#   zehn Armschwingen am Unterarm, drei Schirmfedern am Oberarm; darüber große und mittlere Deckfedern und kleine an
#   der Flügelkante, am Handgelenk der Daumenfittich, auf der Schulter Schulterfedern über dem Flügelansatz
# - jede Feder ist eine dünne, gewölbte Fahne: der Kiel liegt oben, die Fahnen fallen zu den Rändern ab, die Spitze
#   hängt etwas; die Außenfahne ist schmaler als die Innenfahne. Masken: unten (Unterseite), deck (Deckfedern),
#   spitze (dunkle Schwingenspitzen), arm (Flügelkante), ao
# Gefaltet wird wie beim Vogel (Z-Faltung): der Oberarm liegt nach hinten, der Unterarm nach vorn, die Hand wieder nach
# hinten. Starr am Unterarm würden die Armschwingen dabei quer abstehen; darum hängt jede Handschwinge an einem eigenen
# Knochen, je zwei Armschwingen und die drei Schirmfedern ebenso (31–46 links, 47–62 rechts), jeweils mit ihren
# Deckfedern. Angelegt zeigen alle Federn nach hinten und liegen übereinander wie ein geschlossener Fächer: oben die
# Schirmfedern, darunter die Armschwingen, zuunterst die Handschwingen, deren Spitzen über das Kreuz hinausreichen.
# Die Faltstellung je Knochen steht in extra.falten (Quaternion x, y, z, w; die rechte Seite gespiegelt), das Skelett
# des Greifen (das der Raubkatze mit den Flügelknochen) in extra.skelett, die Knochen je Flügel in extra.fk (Oberarm,
# Unterarm, Hand, zehn Handschwingen, fünf Armschwingenpaare, Schirmfedern). Das Spiel öffnet die Flügel daraus
# (js/drei-greif.js, js/drei-wolf.js).
# Aufruf: python tools/blender/greif.py (Python mit bpy; liest Skelett und Hülle der Raubkatze aus
# js/blender-modelle.js), danach BLENDER_ERGAENZEN=1 python3 tools/blender/nach-js.py.
import os, sys, json, re, base64
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import sstep, gewichte, speichern  # lädt bpy
from tier import einheit

HIER = os.path.dirname(os.path.abspath(__file__))
JS = os.environ.get('BLENDER_ZIEL') or os.path.join(HIER, '..', '..', 'js', 'blender-modelle.js')

# Flügel ausgebreitet (linke Seite): Schulter, Ellbogen, Handgelenk, Ende der Hand
S = np.array([0.075, 0.662, 0.15])
E = np.array([0.30, 0.722, 0.11])
H = np.array([0.575, 0.775, 0.15])
TH = np.array([0.765, 0.79, 0.112])
# Angelegt: Oberseite der Federn schräg nach außen oben (zum Kreuz hin etwas steiler), Oberarm nach hinten und etwas
# nach außen, Unterarm nach vorn, Hand nach hinten; die Federn nach hinten, die Schirmfedern etwas zur Mitte
NF = einheit((0.6, 0.79, 0.1))
# Knochen je Seite: Oberarm, Unterarm, Hand, Handschwingen 1–10, Armschwingenpaare 0–4, Schirmfedern
KNL = {'rumpf': 1, 'arm': 8, 'unter': 27, 'hand': 29, 't': 46}
KNR = {'rumpf': 1, 'arm': 9, 'unter': 28, 'hand': 30, 't': 62}
for k in range(1, 11):
    KNL[('p', k)] = 30 + k
    KNR[('p', k)] = 46 + k
for j in range(5):
    KNL[('s', j)] = 41 + j
    KNR[('s', j)] = 57 + j
ELTERN = {'arm': 'rumpf', 'unter': 'arm', 'hand': 'unter', 't': 'arm'}
for k in range(1, 11):
    ELTERN[('p', k)] = 'hand'
for j in range(5):
    ELTERN[('s', j)] = 'unter'

SS = np.array([0, 0.12, 0.35, 0.65, 0.88, 1.0])
FORM = {
    'arm': (0.45, 0.9, 1.0, 1.0, 0.86, 0.42),     # Armschwinge: breit, runde Spitze
    'hand': (0.4, 0.85, 1.0, 0.94, 0.72, 0.26),   # innere Handschwinge
    'finger': (0.4, 0.9, 1.0, 0.6, 0.46, 0.16),   # äußere Handschwinge, zur Spitze schmal
    'deck': (0.55, 0.95, 1.0, 0.92, 0.7, 0.34),   # Deckfeder
}


def rahmen(d, n):
    d = einheit(np.array(d, float))
    n = np.array(n, float)
    n = einheit(n - d * (n @ d))
    return np.stack([d, n, np.cross(d, n)], 1)


def quat(R):
    """Drehmatrix -> Quaternion (x, y, z, w)."""
    w = np.sqrt(max(1e-12, 1 + R[0, 0] + R[1, 1] + R[2, 2])) / 2
    if w > 0.05:
        return [(R[2, 1] - R[1, 2]) / (4 * w), (R[0, 2] - R[2, 0]) / (4 * w), (R[1, 0] - R[0, 1]) / (4 * w), w]
    i = int(np.argmax(np.diag(R)))
    j, k = (i + 1) % 3, (i + 2) % 3
    s = np.sqrt(max(1e-12, 1 + R[i, i] - R[j, j] - R[k, k])) * 2
    q = [0.0, 0.0, 0.0, 0.0]
    q[i] = s / 4
    q[j] = (R[j, i] + R[i, j]) / s
    q[k] = (R[k, i] + R[i, k]) / s
    q[3] = (R[k, j] - R[j, k]) / s
    return q


def katze():
    """Skelett und Hülle der Raubkatze aus js/blender-modelle.js (dieselben Zahlen wie im Spiel)."""
    s = open(JS, encoding='utf-8').read()
    i = s.index('\n  raubkatze: {')
    blk = s[i:s.index('\n  }', i + 5)]
    get = lambda k: re.search(r"\n    %s: '([^']*)'" % k, blk).group(1)
    pos = np.frombuffer(base64.b64decode(get('pos')), '<i2').astype(float).reshape(-1, 3) / 16384
    idx = np.frombuffer(base64.b64decode(get('idx')), '<u2').astype(int).reshape(-1, 3)
    x = json.loads(re.search(r'\n    x: (.*)', blk).group(1))
    return x['skelett'], pos, idx


def hoehenfeld(pos, idx, xs, zs):
    """Höhe der Oberfläche über einem Gitter (x, z); -9 außerhalb."""
    A, B, C = pos[idx[:, 0]], pos[idx[:, 1]], pos[idx[:, 2]]
    d0 = (B[:, 2] - C[:, 2]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (A[:, 2] - C[:, 2])
    ok = np.abs(d0) > 1e-12
    A, B, C, d0 = A[ok], B[ok], C[ok], d0[ok][:, None]
    X = xs[None, :]
    Hf = np.full((len(zs), len(xs)), -9.0)
    for iz, z in enumerate(zs):
        l1 = ((B[:, 2:3] - C[:, 2:3]) * (X - C[:, 0:1]) + (C[:, 0:1] - B[:, 0:1]) * (z - C[:, 2:3])) / d0
        l2 = ((C[:, 2:3] - A[:, 2:3]) * (X - C[:, 0:1]) + (A[:, 0:1] - C[:, 0:1]) * (z - C[:, 2:3])) / d0
        inn = (l1 >= 0) & (l2 >= 0) & (l1 + l2 <= 1)
        y = np.where(inn, l1 * A[:, 1:2] + l2 * B[:, 1:2] + (1 - l1 - l2) * C[:, 1:2], -9.0)
        Hf[iz] = y.max(0)
    return Hf


def feder(b, d, n, L, W, form, lage, haengen=0.05, aussen=0.75):
    """Eine Feder als dünne, gewölbte Fahne: b Ansatz, d Richtung, n Oberseite der Fläche, L Länge, W Breite, lage
    Abstand über der Fläche. Querschnitt je Reihe: Außenfahne, Kiel oben, Innenfahne, Kiel unten.
    Gibt Ecken, Dreiecke, Anteil der Länge und oben (1) bzw. unten (0) je Ecke."""
    d = einheit(d)
    n = einheit(n - d * (n @ d))
    q = np.cross(d, n)
    P, s_, ob = [], [], []
    for s, w in zip(SS, FORM[form]):
        c = b + d * (s * L) + n * (lage - haengen * L * s * s)
        hw = 0.5 * W * w
        wo = 0.16 * hw
        th = 0.0011 + 0.003 * (1 - s)
        P += [c + q * hw * aussen - n * wo, c + n * th * 0.5, c - q * hw - n * wo, c - n * th * 0.5]
        s_ += [s] * 4
        ob += [1, 1, 1, 0]
    P = np.array(P)
    T = []
    for i in range(len(SS) - 1):
        a, c = 4 * i, 4 * (i + 1)
        for j in range(4):
            j1 = (j + 1) % 4
            T += [(a + j, c + j, c + j1), (a + j, c + j1, a + j1)]
    k = 4 * (len(SS) - 1)
    kappen = [(0, 2, 1), (0, 3, 2), (k, k + 1, k + 2), (k, k + 2, k + 3)]
    T = np.array(T + kappen)
    # Dreiecke nach außen drehen: weg vom Kiel, an Ansatz und Spitze längs der Feder
    g = P[T].mean(1)
    t = np.clip((g - b) @ d, 0, L)
    o = g - (b + t[:, None] * d + n * (lage - haengen * L * (t / L) ** 2)[:, None])
    o[-4:-2] = -d
    o[-2:] = d
    nt = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    um = (nt * o).sum(1) < 0
    T[um] = T[um][:, ::-1]
    return P, T, np.array(s_, float), np.array(ob, float)


def roehre(pts, radien, n=8):
    """Röhre durch Punkte, an den Enden geschlossen. Gibt (P, T, t) mit t = Anteil der Länge."""
    pts = np.array(pts, float)
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    P, T, tt = [], [], []
    ref = np.array([0.0, 1.0, 0.0])
    for i, p in enumerate(pts):
        d = einheit(pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)])
        u = einheit(np.cross(d, ref))
        w = np.cross(d, u)
        for j in range(n):
            a = 2 * np.pi * j / n
            P.append(p + radien[i] * (np.cos(a) * u + np.sin(a) * w))
            tt.append(L[i] / L[-1])
    for i in range(len(pts) - 1):
        for j in range(n):
            a0, a1 = i * n + j, i * n + (j + 1) % n
            T += [(a0, a1 + n, a1), (a0, a0 + n, a1 + n)]
    for i, sgn in ((0, 1), (len(pts) - 1, -1)):
        c = len(P)
        d = einheit(pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)])
        P.append(pts[i] - sgn * d * radien[i] * 0.6)
        tt.append(L[i] / L[-1])
        for j in range(n):
            a0, a1 = i * n + j, i * n + (j + 1) % n
            T.append((c, a1, a0) if sgn > 0 else (c, a0, a1))
    P, T = np.array(P), np.array(T)
    # nach außen drehen (Mitte der Röhre je Ring)
    g = P[T].mean(1)
    ring = np.array([pts[min(len(pts) - 1, int(round(v)))] for v in np.interp(np.array(tt)[T].mean(1), L / L[-1], np.arange(len(pts)))])
    nt = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    um = (nt * (g - ring)).sum(1) < 0
    T[um] = T[um][:, ::-1]
    return P, T, np.array(tt)


def bau():
    sk, kpos, kidx = katze()
    # Ebene des ausgebreiteten Flügels: Oberseite n0 (leicht zur Mitte geneigt, der Flügel steigt nach außen),
    # u0 zur Spitze, v0 nach hinten
    n0 = einheit(np.cross(TH - S, [0, 0, -1.0]))
    u0 = einheit((TH - S) - n0 * ((TH - S) @ n0))
    v0 = np.cross(n0, u0)
    assert v0[2] < 0
    richt = lambda phi: np.cos(np.radians(phi)) * v0 + np.sin(np.radians(phi)) * u0
    vorn = -v0
    lin = lambda a, b, f: a + (b - a) * f
    F = []   # (Knochen, Ansatz, Richtung, Länge, Breite, Form, Lage, Art, Spitzenanteil)
    piv, dir0 = {}, {}
    # Handschwingen: von innen (1, am Handgelenk) nach außen (10), gefächert von schräg hinten bis fast seitwärts
    PL = [0.29, 0.32, 0.35, 0.38, 0.41, 0.44, 0.46, 0.46, 0.43, 0.37]
    for k in range(1, 11):
        f = (k - 1) / 9
        b = lin(H, TH, 0.02 + 0.96 * f) + v0 * 0.006
        d = richt(26 + 62 * f ** 0.9)
        L = PL[k - 1]
        lage = 0.0024 * (10 - k)
        F.append((('p', k), b, d, L, 0.066 if k <= 5 else 0.062, 'hand' if k <= 5 else 'finger', lage, 'hand', 1.0))
        F.append((('p', k), b + vorn * 0.006, d, 0.3 * L, 0.058, 'deck', lage + 0.013, 'deck', 0))
        piv[('p', k)], dir0[('p', k)] = b, d
    # Armschwingen: von außen (1, am Handgelenk) nach innen (10, am Ellbogen), nach hinten
    sb, sd = [], []
    for j in range(1, 11):
        f = (j - 1) / 9
        b = lin(H, E, 0.03 + 0.92 * f) + v0 * 0.006
        d = richt(20 - 26 * f)
        L = 0.32 - 0.025 * f
        lage = 0.026 + 0.0024 * (j - 1)
        kn = ('s', (j - 1) // 2)
        F.append((kn, b, d, L, 0.074, 'arm', lage, 'arm', 0.75))
        F.append((kn, b + vorn * 0.006, d, 0.42 * L, 0.062, 'deck', lage + 0.013, 'deck', 0))
        sb.append(b)
        sd.append(d)
    for j in range(5):
        piv[('s', j)] = (sb[2 * j] + sb[2 * j + 1]) / 2
        dir0[('s', j)] = einheit(sd[2 * j] + sd[2 * j + 1])
    # mittlere und kleine Deckfedern über dem Unterarm, je am nächsten Armschwingenpaar
    for i in range(7):
        f = 0.05 + 0.9 * i / 6
        b = lin(H, E, f) + vorn * 0.012
        kn = ('s', min(4, int(f * 5)))
        d = richt(20 - 26 * f)
        F.append((kn, b, d, 0.09, 0.052, 'deck', 0.062, 'deck', 0))
        F.append((kn, b + vorn * 0.014, d, 0.052, 0.042, 'deck', 0.07, 'deck', 0))
    # kleine Deckfedern an der Kante der Hand, je an der nächsten Handschwinge
    for i in range(4):
        f = 0.08 + 0.84 * i / 3
        k = 1 + int(round(f * 9))
        b = lin(H, TH, f) + vorn * 0.012
        F.append((('p', k), b, richt(40 + 40 * f), 0.06, 0.044, 'deck', 0.0024 * (10 - k) + 0.024, 'deck', 0))
    # Schirmfedern am Oberarm, nach hinten und etwas zur Mitte
    for i, (f, phi, L) in enumerate(((0.6, -4, 0.27), (0.78, -9, 0.245), (0.94, -15, 0.215))):
        b = lin(E, S, f) + v0 * 0.006
        F.append(('t', b, richt(phi), L, 0.072, 'arm', 0.05 + 0.003 * i, 'schirm', 0.45))
        F.append(('t', b + vorn * 0.006, richt(phi), 0.4 * L, 0.062, 'deck', 0.064 + 0.003 * i, 'deck', 0))
        if i == 1:
            piv['t'], dir0['t'] = b, richt(phi)
    # Daumenfittich am Handgelenk
    for phi, L, dl in ((99, 0.115, 0.0), (91, 0.088, 0.012)):
        F.append(('hand', H + vorn * 0.012 + u0 * dl, richt(phi), L, 0.034, 'deck', 0.03, 'deck', 0))
    # Schulterfedern über dem Ansatz (am Rumpf)
    for x, y, z in ((0.035, 0.705, 0.25), (0.07, 0.69, 0.235), (0.105, 0.665, 0.215)):
        b = np.array([x, y, z])
        F.append(('rumpf', b, einheit((0.12, -0.12, -1.0)), 0.16, 0.075, 'deck', 0.0, 'schulter', 0))

    # --- Netz der linken Seite
    PL_, TL_, KN_, S_, OB_, ART_, SP_ = [], [], [], [], [], [], []
    off = 0
    for kn, b, d, L, W, form, lage, art, sp in F:
        n = n0 if kn != 'rumpf' else einheit((0.3, 1.0, 0.1))
        P, T, s, ob = feder(b, d, n, L, W, form, lage, haengen=0.05 if art in ('hand', 'arm', 'schirm') else 0.12)
        PL_.append(P)
        TL_.append(T + off)
        KN_ += [kn] * len(P)
        S_.append(s)
        OB_.append(ob)
        ART_ += [art] * len(P)
        SP_.append(sp * np.ones(len(P)))
        off += len(P)
    # Flügelkante als Röhre längs des Arms (Gewichte nach der Länge, weich an Schulter, Ellbogen und Handgelenk)
    kpts = [S, lin(S, E, 0.5), E, lin(E, H, 0.5), H, lin(H, TH, 0.5), TH]
    kpts = [p + n0 * 0.012 + vorn * 0.006 for p in kpts]
    PR, TR, tt = roehre(kpts, [0.016, 0.018, 0.021, 0.02, 0.019, 0.014, 0.007], n=8)
    L1, L2, L3 = np.linalg.norm(E - S), np.linalg.norm(H - E), np.linalg.norm(TH - H)
    sa = tt * (L1 + L2 + L3)
    w_e = sstep(L1 - 0.025, L1 + 0.025, sa)
    w_h = sstep(L1 + L2 - 0.025, L1 + L2 + 0.025, sa)
    wr = {1: sstep(0.05, 0.0, sa) * 0.7, 8: 1 - w_e, 27: w_e * (1 - w_h), 29: w_h}
    PL_.append(PR)
    TL_.append(TR + off)
    P = np.concatenate(PL_)
    T = np.concatenate(TL_)
    nf = len(P) - len(PR)
    s_all = np.concatenate(S_ + [np.zeros(len(PR))])
    ob_all = np.concatenate(OB_ + [np.ones(len(PR))])
    art = np.array(ART_ + ['kante'] * len(PR), object)
    spf = np.concatenate(SP_ + [np.zeros(len(PR))])
    Wl = {}
    for i, kn in enumerate(KN_):
        Wl.setdefault(KNL[kn], np.zeros(len(P)))[i] = 1.0
    for kb, w in wr.items():
        Wl.setdefault(kb, np.zeros(len(P)))[nf:] += w

    # --- Faltung: Weltdrehung je Knochen (ausgebreitet -> angelegt), daraus die örtlichen Drehungen. Angelegt liegt der
    #     Flügel wie ein Umhang an der oberen Flanke: Oberarm von der Schulter nach hinten unten zur Flanke, Unterarm
    #     schräg nach vorn oben zum Handgelenk vor der Schulter, Hand nach hinten oben am Rücken entlang; die Federn zeigen
    #     nach hinten (unten etwas nach außen, über die Keulen), ihre Oberseite nach außen, je nach Höhe mehr oder weniger
    #     nach oben gekippt (wie die Flanke dort: unten fast senkrecht, oben schräg)
    def flanke(y):
        th = np.radians(np.interp(y, (0.48, 0.7), (12, 58)))
        return np.array([np.cos(th), np.sin(th), 0.08])
    arm = {'arm': (E - S, (0.42, -0.72, -0.56)), 'unter': (H - E, (-0.12, 0.72, 0.62)), 'hand': (TH - H, (0.02, -0.04, -1.0))}
    Rw = {'rumpf': np.eye(3)}
    piv.update({'rumpf': np.zeros(3), 'arm': S, 'unter': E, 'hand': H})
    gpiv = {'rumpf': np.zeros(3), 'arm': S}
    for kn in ('arm', 'unter', 'hand'):
        d0, d = arm[kn]
        if kn != 'arm':
            gpiv[kn] = gpiv[ELTERN[kn]] + Rw[ELTERN[kn]] @ (piv[kn] - piv[ELTERN[kn]])
        mid = gpiv[kn] + einheit(d) * 0.1
        Rw[kn] = rahmen(d, flanke(mid[1])) @ rahmen(d0, n0).T
    federn = ['t'] + [('p', k) for k in range(1, 11)] + [('s', j) for j in range(5)]
    for kn in federn:
        el = ELTERN[kn]
        gpiv[kn] = gpiv[el] + Rw[el] @ (piv[kn] - piv[el])
        y = gpiv[kn][1]
        tief = float(np.clip((0.66 - y) / 0.14, 0, 1))
        if kn == 't':
            d, n = einheit((-0.1, 0.02, -1.0)), np.array([0.45, 0.89, 0.08])
        else:
            d, n = einheit((0.03 + 0.07 * tief, -0.03, -1.0)), flanke(y)
        Rw[kn] = rahmen(d, n) @ rahmen(dir0[kn], n0).T
    lokal = {kn: Rw[ELTERN[kn]].T @ Rw[kn] for kn in ('arm', 'unter', 'hand', *federn)}

    # --- Prüfung: Abstand der Federn zur Hülle der Katze (ausgebreitet und angelegt)
    xs = np.arange(-0.2, 0.201, 0.005)
    zs = np.arange(-0.95, 0.72, 0.005)
    Hf = hoehenfeld(kpos, kidx, xs, zs)
    def abstand(Q):
        ix = np.clip(np.round((Q[:, 0] - xs[0]) / 0.005).astype(int), 0, len(xs) - 1)
        iz = np.clip(np.round((Q[:, 2] - zs[0]) / 0.005).astype(int), 0, len(zs) - 1)
        h = Hf[iz, ix]
        inn = (h > -9) & (np.abs(Q[:, 0]) < 0.2)
        return np.where(inn, Q[:, 1] - h, 9.0)
    kn_v = KN_ + [None] * len(PR)
    G = np.array(P)
    for i, kn in enumerate(kn_v):
        if kn is None:
            kb = max(wr, key=lambda b: wr[b][i - nf])
            kn = {1: 'rumpf', 8: 'arm', 27: 'unter', 29: 'hand'}[kb]
        G[i] = gpiv[kn] + Rw[kn] @ (P[i] - piv[kn])
    a0, a1 = abstand(P), abstand(G)
    print('Abstand zur Hülle: ausgebreitet min %.3f, angelegt min %.3f (Federn), %d Ecken unter 0.005' % (
        a0[:nf].min(), a1[:nf].min(), int((a1[:nf] < 0.005).sum())))
    zz = G[:nf, 2]
    print('angelegt: z %.3f..%.3f, x %.3f..%.3f, y %.3f..%.3f' % (zz.min(), zz.max(), G[:nf, 0].min(), G[:nf, 0].max(), G[:nf, 1].min(), G[:nf, 1].max()))
    print('ausgebreitet: x bis %.3f, Spannweite %.2f' % (P[:, 0].max(), 2 * P[:, 0].max()))

    # --- beide Seiten
    P2 = np.concatenate([P, P * np.array([-1, 1, 1])])
    T2 = np.concatenate([T, T[:, ::-1] + len(P)])
    W2 = {}
    spiegel = {KNL[k]: KNR[k] for k in KNL}
    for kb, w in Wl.items():
        W2['L%d' % kb] = np.concatenate([w, np.zeros(len(P))])
        W2['R%d' % spiegel[kb]] = np.concatenate([np.zeros(len(P)), w])
    W2['L1'] = W2['L1'] + W2.pop('R1')
    nummern = {k: int(k[1:]) for k in W2}
    bi, bw8 = gewichte(W2, nummern)
    s2, ob2, art2, sp2 = (np.concatenate([a, a]) for a in (s_all, ob_all, art, spf))
    schwinge = np.isin(art2, ['hand', 'arm', 'schirm'])
    deck = np.isin(art2, ['deck', 'schulter'])
    masken = {
        'unten': (1 - ob2) * (schwinge | deck) * 0.85,
        'deck': deck * 1.0,
        'spitze': schwinge * sp2 * np.where(art2 == 'hand', sstep(0.48, 0.96, s2), sstep(0.7, 1.0, s2)),
        'arm': (art2 == 'kante') * 1.0,
        'ao': np.where(schwinge, 0.78 + 0.22 * sstep(0.0, 0.5, s2), np.where(art2 == 'kante', 0.88, 0.97)),
    }
    masken = {k: np.clip(v, 0, 1).astype(np.float32) for k, v in masken.items()}

    # --- Skelett des Greifen: das der Raubkatze, 8 und 9 an der Schulter, dazu Arm und Federknochen
    rnd = lambda v: [round(float(c), 4) for c in v]
    mir = lambda v: rnd(np.array(v) * np.array([-1, 1, 1]))
    SK = [list(e) for e in sk]
    SK[8] = [rnd(S), 1]
    SK[9] = [mir(S), 1]
    SK += [[rnd(E), 8], [mir(E), 9], [rnd(H), 27], [mir(H), 28]]
    for kn in [('p', k) for k in range(1, 11)] + [('s', j) for j in range(5)] + ['t']:
        SK.append([rnd(piv[kn]), KNL[ELTERN[kn]]])
    for kn in [('p', k) for k in range(1, 11)] + [('s', j) for j in range(5)] + ['t']:
        SK.append([mir(piv[kn]), KNR[ELTERN[kn]]])
    assert len(SK) == 63 and all(KNL[k] < 47 for k in KNL)
    spiegelq = lambda q: [q[0], -q[1], -q[2], q[3]]
    FALTEN = {}
    for kn, R in lokal.items():
        q = [round(float(c), 5) for c in quat(R)]
        FALTEN[str(KNL[kn])] = q
        FALTEN[str(KNR[kn])] = spiegelq(q)
    reihe = ['arm', 'unter', 'hand'] + [('p', k) for k in range(1, 11)] + [('s', j) for j in range(5)] + ['t']
    FK = [[KNL[k] for k in reihe], [KNR[k] for k in reihe]]
    ANKER = {'fluegel': {'S': rnd(S), 'E': rnd(E), 'H': rnd(H), 'T': rnd(TH)},
             'gefaltet': {k: rnd(gpiv[v]) for k, v in (('E', 'unter'), ('H', 'hand'))}}
    speichern('greiffluegel', P2, T2, bi, bw8, masken, extra={'skelett': SK, 'falten': FALTEN, 'fk': FK, 'anker': ANKER})
    if os.environ.get('GERUEST'):
        # für Skizzen: Ecken ausgebreitet und angelegt (beide Seiten), Dreiecke, Art je Ecke, die Hülle der Katze
        G2 = np.concatenate([G, G * np.array([-1, 1, 1])])
        with open(os.environ['GERUEST'], 'w') as fo:
            json.dump({'P': np.round(P2, 4).tolist(), 'G': np.round(G2, 4).tolist(), 'T': T2.tolist(), 'art': art2.tolist(),
                       'spitze': np.round(masken['spitze'], 2).tolist(), 'kpos': np.round(kpos, 4).tolist(), 'kidx': kidx.tolist()}, fo)


bau()
