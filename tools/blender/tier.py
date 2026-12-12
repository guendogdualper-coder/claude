# Vierbeiner mit Skelett (seit 16.25): was Wolf (wolf.py) und Katze (katze.py) gemeinsam haben – die Knochennummern
# des Spiels, Gewichte der Läufe (Oberarm bzw. -schenkel, Unterarm bzw. -schenkel, Pfote), der Rute (drei Glieder), der
# Ohren, von Kopf, Hals, Becken und Brustkorb, die Augen als eigene Scheiben auf der Hülle und das Skelett, wie es
# js/drei-wolf.js (tierDaten3) liest. Jede Art beschreibt nur ihre Form, ihre Farbmasken und ihre Ankerpunkte.
import numpy as np
from gemeinsam import sstep, speichern

# Knochen 0–11 wie beast3 (8 und 9 sind die Flügel, bei Wolf und Katze ungenutzt), dazu Hüfte, Unterarme und
# -schenkel, Pfoten, Rutenglieder, Ohren, Augen (Lider) und Brustkorb
KN = {'body': 1, 'head': 2, 'legFL': 3, 'legFR': 4, 'legBL': 5, 'legBR': 6, 'tail': 7, 'neck': 10, 'jaw': 11, 'hips': 12,
      'lowFL': 13, 'lowFR': 14, 'lowBL': 15, 'lowBR': 16, 'footFL': 17, 'footFR': 18, 'footBL': 19, 'footBR': 20,
      'tail2': 21, 'tail3': 22, 'earL': 23, 'earR': 24, 'eyes': 25, 'chest': 26}


def einheit(a):
    a = np.array(a, float)
    return a / np.linalg.norm(a)


def sp(p, sx=1):
    return [float(p[0]) * sx, float(p[1]), float(p[2])]


def linie(pts, n=24):
    out, s = [], []
    acc = 0.0
    for a, b in zip(pts[:-1], pts[1:]):
        a, b = np.array(a, float), np.array(b, float)
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(a + (b - a) * t)
            s.append(acc + np.linalg.norm(b - a) * t)
        acc += np.linalg.norm(b - a)
    out.append(np.array(pts[-1], float))
    s.append(acc)
    return np.array(out), np.array(s)


def laenge_bis(pts, i):
    return sum(np.linalg.norm(np.array(pts[j + 1], float) - np.array(pts[j], float)) for j in range(i))


def gewichte_tier(P, L):
    """Gewichte je Knochen (Name -> Array) und Hilfswerte für die Masken. L beschreibt die Art:
    laeufe   {'F': (Punkte, Radien), 'B': …}: Linie vom Ansatz über Schulter bzw. Hüfte, Ellbogen bzw. Knie, Hand- bzw.
             Sprunggelenk und Pfote zur Zehenspitze, Radien längs der Linie (linke Seite, die rechte wird gespiegelt)
    bein_y   oberhalb davon gehen die Läufe in den Rumpf über; unten_y: darunter gehört alles in Laufnähe zum Lauf
    bein_x   ab welchem Abstand zur Mitte ein Punkt zum Lauf gehören kann
    rute     vier Punkte der Rute; rute_d (Abstand), rute_z (Ansatz)
    ohr      (Ansatz, Spitze, Radius unten, Radius oben)
    kopf     (h0, h1, z, d, y): Achse Genick–Nase, ab z, innerhalb d, über y
    hals     (n0, n1, z): Achse des Halses, vor z
    becken   z-Bereich, in dem die Hüfte übernimmt; brust: (z1, z2, y) für den atmenden Brustkorb"""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    W = {k: np.zeros(len(P), np.float32) for k in KN if k not in ('jaw', 'eyes')}
    legsum = np.zeros(len(P))
    info = {'fuss': np.zeros(len(P)), 'innen': np.zeros(len(P))}
    by0, by1 = L['bein_y']
    uy0, uy1 = L['unten_y']
    bx0, bx1 = L['bein_x']
    for vh, lauf in L['laeufe'].items():
        pts, rad = lauf[0], lauf[1]
        for sx, seite in ((1, 'L'), (-1, 'R')):
            spt = [(px * sx, py, pz) for px, py, pz in pts]
            fein, s = linie(spt)
            rr = np.interp(np.linspace(0, len(rad) - 1, len(fein)), np.arange(len(rad)), rad)
            D = np.linalg.norm(P[:, None, :] - fein[None, :, :], axis=2)
            j = D.argmin(1)
            d = D[np.arange(len(P)), j]
            w = sstep(by0, by1, y) * sstep(rr[j] * 1.45 + 0.012, rr[j] * 1.1, d) * sstep(bx0, bx1, x * sx)
            # unten (unter dem Rumpf) gehört alles in Laufnähe zum Lauf
            w = np.maximum(w, sstep(uy0, uy1, y) * sstep(rr[j] * 1.6 + 0.02, rr[j] * 1.2, d) * (x * sx > 0.02))
            sj = s[j]
            s2, s3 = laenge_bis(spt, 2), laenge_bis(spt, 3)
            unter = sstep(s2 - 0.025, s2 + 0.025, sj)
            fuss = sstep(s3 - 0.02, s3 + 0.02, sj)
            W['leg' + vh + seite] += (w * (1 - unter)).astype(np.float32)
            W['low' + vh + seite] += (w * unter * (1 - fuss)).astype(np.float32)
            W['foot' + vh + seite] += (w * fuss).astype(np.float32)
            legsum += w
            info['fuss'] += w * fuss
            # Innenseite des Laufs (zur Mitte hin)
            info['innen'] += w * (x * sx < np.interp(sj, s, fein[:, 0] * sx))
    rest = np.clip(1 - legsum, 0, 1)
    # Rute: Abstand zur Rutenlinie, ab dem Ansatz; drei Glieder
    rp = L['rute']
    fein, s = linie(rp)
    D = np.linalg.norm(P[:, None, :] - fein[None, :, :], axis=2)
    j = D.argmin(1)
    d = D[np.arange(len(P)), j]
    sj = s[j]
    wt = sstep(L['rute_d'][0], L['rute_d'][1], d) * sstep(L['rute_z'][0], L['rute_z'][1], z) * rest
    s1, s2 = laenge_bis(rp, 1), laenge_bis(rp, 2)
    t2 = sstep(s1 - 0.03, s1 + 0.03, sj)
    t3 = sstep(s2 - 0.03, s2 + 0.03, sj)
    W['tail'] = (wt * (1 - t2)).astype(np.float32)
    W['tail2'] = (wt * t2 * (1 - t3)).astype(np.float32)
    W['tail3'] = (wt * t3).astype(np.float32)
    info['rute'] = wt
    info['rute_s'] = sj / s[-1]
    rest = rest - wt
    # Ohren: Abstand zur Ohrachse, oberhalb des Ansatzes
    og0, og1, ro0, ro1 = L['ohr']
    og0, og1 = np.array(og0, float), np.array(og1, float)
    oa = og1 - og0
    wo = np.zeros(len(P))
    for sx, nm in ((1, 'earL'), (-1, 'earR')):
        o0 = og0 * np.array([sx, 1, 1])
        ax = oa * np.array([sx, 1, 1])
        t = ((P - o0) @ ax) / (ax @ ax)
        q = o0 + np.clip(t, 0, 1)[:, None] * ax
        dd = np.linalg.norm(P - q, axis=1)
        ro = ro0 + (ro1 - ro0) * np.clip(t, 0, 1)
        w = sstep(0.02, 0.2, t) * sstep(ro + 0.014, ro + 0.003, dd) * (x * sx > 0.02) * rest
        W[nm] = w.astype(np.float32)
        wo += w
    info['ohr'] = wo
    rest = rest - wo
    # Kopf und Hals: Kopf ab dem Genick (Achse Genick–Nase), Hals dazwischen, Mähne zum Teil am Rumpf
    h0, h1, kz, kd, ky = L['kopf']
    h0, h1 = np.array(h0, float), np.array(h1, float)
    ax = h1 - h0
    t = ((P - h0) @ ax) / (ax @ ax)
    q = h0 + np.clip(t, 0, 1)[:, None] * ax
    dh = np.linalg.norm(P - q, axis=1)
    wh = sstep(kz[0], kz[1], z) * sstep(kd[0], kd[1], dh) * sstep(ky[0], ky[1], y)
    n0, n1, nz = L['hals']
    n0, n1 = np.array(n0, float), np.array(n1, float)
    ax = n1 - n0
    tn = ((P - n0) @ ax) / (ax @ ax)
    wn = sstep(-0.05, 0.4, tn) * (z > nz) * (1 - wh)
    W['head'] = (rest * wh).astype(np.float32)
    W['neck'] = (rest * wn).astype(np.float32)
    rest = rest - W['head'] - W['neck']
    # Becken (Hüfte) hinten, Brustkorb (Atmen) seitlich und unten an der Brust, der Rest am Rumpf
    wb = sstep(L['becken'][0], L['becken'][1], z) * rest
    cz1, cz2, cy = L['brust']
    wc = 0.6 * sstep(cz1[0], cz1[1], z) * sstep(cz2[0], cz2[1], z) * sstep(cy[0], cy[1], y) * (1 - wb) * rest
    W['hips'] = wb.astype(np.float32)
    W['chest'] = wc.astype(np.float32)
    W['body'] = np.clip(rest - wb - wc, 0, 1).astype(np.float32)
    info['beine'] = legsum
    info['kopf'] = W['head'] + wo
    return W, info


def treffer(P, T, N, o, d):
    """Erster Schnitt des Strahls o + t·d (t > 0) mit dem Netz: (Punkt, Normale) oder None."""
    v0 = P[T[:, 0]]
    e1 = P[T[:, 1]] - v0
    e2 = P[T[:, 2]] - v0
    pv = np.cross(d, e2)
    det = (e1 * pv).sum(1)
    ok = np.abs(det) > 1e-12
    inv = np.where(ok, 1.0 / np.where(ok, det, 1.0), 0.0)
    tv = o - v0
    u = (tv * pv).sum(1) * inv
    qv = np.cross(tv, e1)
    v = (qv * d).sum(1) * inv
    t = (e2 * qv).sum(1) * inv
    hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6)
    if not hit.any():
        return None
    i = int(np.argmin(np.where(hit, t, np.inf)))
    n = (1 - u[i] - v[i]) * N[T[i, 0]] + u[i] * N[T[i, 1]] + v[i] * N[T[i, 2]]
    return o + d * t[i], n / np.linalg.norm(n)


def augen(P, T, N, punkt, AN, AU, AV, masse, name, knochen=25, oben=0.85, unten=0.85, spalt=None):
    """Augen als eigene Scheiben, genau auf die Hülle gelegt (Strahl längs der Blickrichtung AN): Öffnung mandelförmig
    (halbe Länge a längs AU, halbe Höhe b längs AV; oben/unten wie weit die Lider wölben), Iris zum Rand dunkler,
    runde Pupille, dunkle Augenwinkel und Lidrand. Ringe mit doppelten Ecken geben scharfe Kanten zwischen Pupille, Iris
    und Lidrand; der äußerste Ring liegt unter der Hülle, so endet das Auge sauber im Fell. Masken: iris, dunkel,
    schwarz, lid (bei bösem Blick ein gesenktes Oberlid innen). spalt = (quer, hoch): die Pupille als Schlitz (Echsen,
    Drachen), quer schmaler und hoch gestreckt. Gibt die Augenmitte (linke Seite) zurück."""
    AUGE_A, AUGE_B, IRIS, PUPILLE, KR = masse

    def mandel(U, V):
        if abs(U) >= 1:
            return False
        return -unten * (1 - U * U) ** 0.9 <= V <= (1 - U * U) ** 0.55 * (oben + 0.15 * U)

    def mandel_r(phi):
        lo, hi = 0.0, 0.05
        for _ in range(32):
            m = (lo + hi) / 2
            if mandel(m * np.cos(phi) / AUGE_A, m * np.sin(phi) / AUGE_B):
                lo = m
            else:
                hi = m
        return lo

    mitte, _n = treffer(P, T, N, np.array(punkt, float) + AN * 0.05, -AN)
    # Ringe: (Radius, Art); Arten: Pupille, Iris innen/Mitte/außen, Limbus, Augenwinkel, Lidrand, unter dem Fell
    RINGE = [(PUPILLE, 'pu'), (PUPILLE, 'ii'), (PUPILLE + 0.5 * (IRIS - PUPILLE), 'im'), (IRIS * 0.86, 'ia'),
             (IRIS, 'li'), (IRIS, 'sk'), ('r0.93', 'sk'), ('r0.93', 'ra'), ('r1.0', 'ra'), ('r1.22', 'un')]
    MASKE = {'pu': (1, 0, 1), 'ii': (1, 0, 0), 'im': (1, 0, 0), 'ia': (1, 0.15, 0), 'li': (1, 0.85, 0), 'sk': (0, 1, 0),
             'ra': (0, 0, 1), 'un': (0, 0, 1)}
    PA, TA, MA = [], [], []

    def lage(u, v, art, rho, lidkante=False):
        q = mitte + AU * u + AV * v
        h = treffer(P, T, N, q + AN * 0.04, -AN)
        p0, n0 = (q, AN) if h is None else h
        if art in ('pu', 'ii', 'im', 'ia'):
            off = 0.0016 + 0.0015 * max(0.0, 1 - (rho / IRIS) ** 2)
        elif art == 'un':
            off = -0.0025
        elif lidkante:
            off = 0.0012
        else:
            off = 0.0016
        return p0 + n0 * off

    def deckel(u, v):
        # Lid bei bösem Blick: innen oben gesenkt (Fläche über einer Schräge vom inneren Winkel nach oben außen)
        U, V = u / AUGE_A, v / AUGE_B
        return float(np.clip((V - (U + 1) / 1.4 + 0.05) / 0.15, 0, 1))

    PA.append(lage(0, 0, 'pu', 0))
    MA.append(MASKE['pu'] + (deckel(0, 0),))
    for j in range(KR):
        phi = 2 * np.pi * j / KR
        R = mandel_r(phi)
        for i, (rr, art) in enumerate(RINGE):
            if isinstance(rr, str):
                rho = R * float(rr[1:])
            else:
                rho = min(rr, 0.93 * R)
            u, v = rho * np.cos(phi), rho * np.sin(phi)
            if spalt is not None and art in ('pu', 'ii', 'im'):
                pu, pv = PUPILLE * spalt[0] * np.cos(phi), min(PUPILLE * spalt[1], 0.8 * IRIS) * np.sin(phi)
                if art == 'im':
                    rho = (np.hypot(pu, pv) + IRIS * 0.86) / 2
                    u, v = rho * np.cos(phi), rho * np.sin(phi)
                else:
                    u, v = pu, pv
                    rho = np.hypot(u, v)
            PA.append(lage(u, v, art, rho, rr == 'r1.0'))
            MA.append(MASKE[art] + (deckel(u, v),))
    nr = len(RINGE)
    for j in range(KR):
        j1 = (j + 1) % KR
        TA.append((0, 1 + j * nr, 1 + j1 * nr))
        for i in range(nr - 1):
            a0, a1 = 1 + j * nr + i, 1 + j1 * nr + i
            TA.append((a0, a0 + 1, a1 + 1))
            TA.append((a0, a1 + 1, a1))
    PA, TA, MA = np.array(PA), np.array(TA), np.array(MA, float)
    # rechtes Auge gespiegelt (Umlaufsinn umgedreht)
    PA2 = np.concatenate([PA, PA * np.array([-1, 1, 1])])
    TA2 = np.concatenate([TA, TA[:, ::-1] + len(PA)])
    MA2 = np.concatenate([MA, MA])
    bia = np.zeros((len(PA2), 4), np.uint8)
    bia[:, 0] = knochen
    bwa = np.zeros((len(PA2), 4), np.int32)
    bwa[:, 0] = 255
    speichern(name, PA2, TA2, bia, bwa, {k: MA2[:, i].astype(np.float32) for i, k in
                                         enumerate(('iris', 'dunkel', 'schwarz', 'lid'))})
    print('%s: %d Dreiecke, Mitte %s' % (name, len(TA2), np.round(mitte, 4)))
    return mitte


def skelett(g, mitte, koerper=(0, 0.62, 0), becken=(0, 0.75, -0.17), brust=(0, 0.62, 0.12), fluegel=(0.14, 0.82, 0.05)):
    """Skelett für das Spiel: [Lage, Eltern] je Knochen 0–26 aus den Gelenkpunkten g (Lagen absolut, das Spiel rechnet
    sie relativ zum Elternknochen um)."""
    fl = list(fluegel)
    return [
        [[0, 0, 0], -1], [list(koerper), 0], [sp(g['genick']), 10],
        [sp(g['schulter']), 1], [sp(g['schulter'], -1), 1], [sp(g['huefte']), 12], [sp(g['huefte'], -1), 12],
        [sp(g['rute0']), 12], [fl, 1], [[-fl[0], fl[1], fl[2]], 1], [sp(g['hals0']), 1], [sp(g['kiefer']), 2],
        [list(becken), 1],
        [sp(g['ellbogen']), 3], [sp(g['ellbogen'], -1), 4], [sp(g['knie']), 5], [sp(g['knie'], -1), 6],
        [sp(g['handgelenk']), 13], [sp(g['handgelenk'], -1), 14], [sp(g['sprunggelenk']), 15], [sp(g['sprunggelenk'], -1), 16],
        [sp(g['rute1']), 7], [sp(g['rute2']), 21], [sp(g['ohr0']), 2], [sp(g['ohr0'], -1), 2],
        [[0, float(mitte[1]), float(mitte[2])], 2], [list(brust), 1],
    ]
