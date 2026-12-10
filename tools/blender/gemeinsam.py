# Gemeinsame Bausteine für Tiermodelle aus Blender (seit 16.19). Blender läuft dabei als Python-Modul ohne Fenster
# (pip install bpy, Python 3.13). Ablauf je Tier: Formen als Metaballs (Blender verschmilzt sie weich), daraus ein Netz,
# leicht glätten, auf ein Dreiecksbudget senken, je Ecke Umgebungsverdeckung (AO) per Strahltest, Knochengewichte und
# Farbmasken; Ausgabe als JSON, das nach-js.py in js/blender-modelle.js schreibt.
# Koordinaten wie im Spiel (Figurenraum): x seitlich, y oben, z vorn (Kopf bei +z).
import bpy, bmesh, math, os, json, tempfile
import numpy as np
from mathutils import Vector, Euler
from mathutils.bvhtree import BVHTree

AUS = os.environ.get('BLENDER_AUS', os.path.join(tempfile.gettempdir(), 'blender-modelle'))
THR = 0.6


def sichtbar(s):
    # sichtbarer Radius einer einzelnen Kugel im Verhältnis zum Einflussradius (Blender: s*(1-r²/R²)³ = Schwelle)
    return math.sqrt(1 - (THR / s) ** (1 / 3))


def kette_anteil(h, s, R):
    """Sichtbarer Querschnitt einer langen, dichten Kette (Abstand h) aus Formen mit Einfluss R längs der Kette, als
    Anteil des Einflusses quer. Das Feld der Kette ist s/h·R·32/35·c^3,5 (c = 1 - Abstand²/Einfluss²); es erreicht
    die Schwelle bei c0, sichtbar bleibt sqrt(1 - c0). Nachgerechnet gegen die Summe der Einzelfelder: gleich auf
    vier Stellen, auch zwischen zwei Formen (keine Wellen)."""
    c0 = (THR * h * 35 / (32 * s * R)) ** (2 / 7)
    return math.sqrt(max(1e-6, 1 - c0))


def catmull_rom(punkte, n=40):
    """Dichte Punkte auf einer Kurve wie THREE.CatmullRomCurve3 im Spiel (zentripetal, Enden gespiegelt) und die
    Bogenlänge bis zu jedem Punkt."""
    P = [np.array(p, float) for p in punkte]
    Q = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]
    out = []
    for i in range(1, len(Q) - 2):
        p0, p1, p2, p3 = Q[i - 1], Q[i], Q[i + 1], Q[i + 2]
        d0, d1, d2 = (float(np.sum((b - a) ** 2)) ** 0.25 for a, b in ((p0, p1), (p1, p2), (p2, p3)))
        if d1 < 1e-4:
            d1 = 1.0
        d0 = d0 if d0 >= 1e-4 else d1
        d2 = d2 if d2 >= 1e-4 else d1
        t1 = ((p1 - p0) / d0 - (p2 - p0) / (d0 + d1) + (p2 - p1) / d1) * d1
        t2 = ((p2 - p1) / d1 - (p3 - p1) / (d1 + d2) + (p3 - p2) / d2) * d1
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(p1 + t1 * t + (-3 * p1 + 3 * p2 - 2 * t1 - t2) * t * t + (2 * p1 - 2 * p2 + t1 + t2) * t ** 3)
    out.append(P[-1])
    out = np.array(out)
    return out, np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))])


class Formen:
    """Metaball-Sammlung; E() setzt eine Ellipsoid-Form mit sichtbaren Halbachsen semi (wie bei einer einzelnen Form)."""

    def __init__(self, name, res=0.007):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.sc = bpy.context.scene
        self.mb = bpy.data.metaballs.new(name)
        self.mb.threshold = THR
        self.mb.resolution = res
        self.mb.render_resolution = res
        self.obj = bpy.data.objects.new(name, self.mb)
        self.sc.collection.objects.link(self.obj)

    def E(self, co, semi, s=3.0, rot=(0, 0, 0), neg=False):
        el = self.mb.elements.new(type='ELLIPSOID')
        f = sichtbar(s)
        el.co = co
        el.radius = 1.0
        el.size_x, el.size_y, el.size_z = (semi[0] / f, semi[1] / f, semi[2] / f)
        el.stiffness = s
        el.rotation = Euler(rot, 'XYZ').to_quaternion()
        el.use_negative = neg
        return el

    def glied(self, a, b, r0, r1, s=6.0, n=4, flach=1.0):
        """Kette von n Formen von a nach b (Radius r0 bis r1), z. B. Beine, Schwänze, Hälse. Mindestens so viele Formen,
        dass ihr Abstand unter 0,8 Radien bleibt: weiter auseinander wird die Röhre wellig wie eine Perlenkette
        (bei fünf Formen am Unterlauf des Hirschs etwa 16 %, dicht gesetzt 1 bis 3 %)."""
        a, b = Vector(a), Vector(b)
        d = b - a
        q = d.normalized().to_track_quat('Z', 'Y')
        L = d.length
        n = max(n, math.ceil(L / (0.8 * min(r0, r1))))
        for k in range(n):
            t = (k + 0.5) / n
            r = r0 + (r1 - r0) * t
            el = self.mb.elements.new(type='ELLIPSOID')
            f = sichtbar(s)
            el.co = a + d * t
            el.radius = 1.0
            el.size_x, el.size_y, el.size_z = (r / f, r * flach / f, max(r, L / n * 0.75) / f)
            el.stiffness = s
            el.rotation = q

    def kette(self, punkte, radien, s=6.0):
        """Glatte Röhre entlang einer Kurve durch die Punkte (Catmull-Rom), z. B. ein Rüssel: Kugeln im Abstand unter
        0,8 Radien, der Radius läuft nach der Bogenlänge von radien[0] nach radien[1]. Anders als mehrere glied()
        hintereinander gibt es an den Stützpunkten keine Beulen."""
        P = np.array(punkte, float)
        Q = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]])
        fein = []
        for i in range(1, len(Q) - 2):
            p0, p1, p2, p3 = Q[i - 1], Q[i], Q[i + 1], Q[i + 2]
            for t in np.linspace(0, 1, 40, endpoint=False):
                fein.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
        fein.append(P[-1])
        fein = np.array(fein)
        bogen = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(fein, axis=0), axis=1))])
        r0, r1 = radien
        n = max(2, math.ceil(bogen[-1] / (0.8 * min(r0, r1))) + 1)
        for k in range(n):
            u = k / (n - 1)
            p = [float(np.interp(u * bogen[-1], bogen, fein[:, c])) for c in range(3)]
            r = r0 + (r1 - r0) * u
            self.E(p, (r, r, r), s)

    def form(self, co, groesse, s):
        """Eine Form mit Einflussradien groesse (ohne Umrechnung auf den sichtbaren Radius)."""
        el = self.mb.elements.new(type='ELLIPSOID')
        el.co = co
        el.radius = 1.0
        el.size_x, el.size_y, el.size_z = groesse
        el.stiffness = s

    def roehre(self, punkte, radien, s=5.0):
        """Röhre wie tubeProfile3 im Spiel: Kurve durch die Punkte, Radius stückweise linear über gleiche Anteile der
        Bogenlänge. Dicht gesetzte Kugeln, so groß, dass die sichtbare Röhre genau diese Radien hat (kette_anteil)."""
        fein, bogen = catmull_rom(punkte)
        Lg = bogen[-1]
        n = max(2, math.ceil(Lg / (0.35 * min(radien))) + 1)
        h = Lg / (n - 1)
        rq = np.array(radien, float)
        for k in range(n):
            u = k / (n - 1)
            p = [float(np.interp(u * Lg, bogen, fein[:, c])) for c in range(3)]
            r = float(np.interp(u, np.linspace(0, 1, len(rq)), rq))
            lo, hi = r, 4 * r
            for _ in range(50):
                R = (lo + hi) / 2
                lo, hi = (R, hi) if R * kette_anteil(h, s, R) < r else (lo, R)
            self.form(p, (R, R, R), s)

    def rumpf(self, stationen, s=3.0, h=0.012, rz=0.07):
        """Leib wie loft3 im Spiel. stationen: [z, y, rx, ru, rd] (Mitte, halbe Breite, Höhe nach oben und unten),
        dazwischen Catmull-Rom über die Stationen wie im Spiel. Dichte Kette von Ellipsoiden längs z (Abstand h,
        Einfluss rz längs), quer so groß, dass der sichtbare Querschnitt den Stationen entspricht."""
        S = np.array(stationen, float)
        n = len(S)
        rows = []
        for i in range(n - 1):
            A, B, C, D = S[max(0, i - 1)], S[i], S[i + 1], S[min(n - 1, i + 2)]
            for t in np.linspace(0, 1, 40, endpoint=False):
                rows.append(0.5 * (2 * B + (-A + C) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (-A + 3 * B - 3 * C + D) * t ** 3))
        rows.append(S[-1])
        R = np.array(rows)
        R[:, 2:] = np.maximum(R[:, 2:], 0.002)
        z0, z1 = R[0, 0], R[-1, 0]
        m = max(2, math.ceil((z1 - z0) / h) + 1)
        k = kette_anteil((z1 - z0) / (m - 1), s, rz)
        for j in range(m):
            z = z0 + (z1 - z0) * j / (m - 1)
            y, rx, ru, rd = (float(np.interp(z, R[:, 0], R[:, q])) for q in (1, 2, 3, 4))
            self.form((0, y + (ru - rd) / 2, z), (rx / k, (ru + rd) / 2 / k, rz), s)

    def netz(self, ziel=2600, glatt=3):
        """Metaballs zu einem Dreiecksnetz mit etwa ziel Dreiecken; gibt (P, T, N) als numpy zurück."""
        deps = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(self.obj.evaluated_get(deps))
        obj = bpy.data.objects.new('leib', me)
        self.sc.collection.objects.link(obj)
        bpy.data.objects.remove(self.obj)
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        if glatt:
            m = obj.modifiers.new('glatt', 'SMOOTH')
            m.iterations = glatt
            m.factor = 0.5
            bpy.ops.object.modifier_apply(modifier='glatt')
        vor = len(me.polygons)
        m = obj.modifiers.new('senken', 'DECIMATE')
        m.ratio = min(1.0, ziel / max(1, vor))
        bpy.ops.object.modifier_apply(modifier='senken')
        obj.modifiers.new('drei', 'TRIANGULATE')
        bpy.ops.object.modifier_apply(modifier='drei')
        me = obj.data
        me.calc_loop_triangles()
        nv = len(me.vertices)
        P = np.zeros(nv * 3, np.float32)
        me.vertices.foreach_get('co', P)
        P = P.reshape(-1, 3)
        T = np.zeros(len(me.loop_triangles) * 3, np.int32)
        me.loop_triangles.foreach_get('vertices', T)
        T = T.reshape(-1, 3)
        return P, T, normalen(P, T)


def normalen(P, T):
    # wie im Spiel (computeVertexNormals): flächengewichtet
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    N = np.zeros_like(P)
    for c in range(3):
        np.add.at(N, T[:, c], fn)
    return N / np.maximum(1e-9, np.linalg.norm(N, axis=1))[:, None]


def ao(P, T, N, dist=0.28, strahlen=64, seed=7):
    """Umgebungsverdeckung je Ecke (1 = frei, kleiner = in einer Falte), Strahltest mit Blenders BVH."""
    bvh = BVHTree.FromPolygons([tuple(v) for v in P.tolist()], [tuple(t) for t in T.tolist()], all_triangles=True)
    rng = np.random.default_rng(seed)
    u1 = rng.random(strahlen)
    u2 = rng.random(strahlen)
    hz = np.sqrt(1 - u1)
    hr = np.sqrt(u1)
    H = np.stack([hr * np.cos(2 * math.pi * u2), hr * np.sin(2 * math.pi * u2), hz], 1)
    out = np.zeros(len(P), np.float32)
    for i in range(len(P)):
        n = Vector(N[i])
        o = Vector(P[i]) + n * 0.004
        q = n.to_track_quat('Z', 'Y')
        hit = 0.0
        for h in H:
            loc, _, _, d = bvh.ray_cast(o, q @ Vector(h), dist)
            if loc is not None:
                hit += 1.0 - (d / dist) ** 2 * 0.5
        out[i] = 1.0 - hit / strahlen
    return out


def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def gewichte(W, knochen):
    """W: Name -> Gewicht je Ecke; knochen: Name -> Knochennummer im Spiel. Bis zu vier Knochen je Ecke, Summe 255."""
    names = list(W.keys())
    Wm = np.stack([W[k] for k in names], 1).astype(np.float64)
    Wm /= np.maximum(1e-6, Wm.sum(1))[:, None]
    ordn = np.argsort(-Wm, 1)[:, :4]
    bi = np.array([[knochen[names[j]] for j in row] for row in ordn], np.uint8)
    bw = np.take_along_axis(Wm, ordn, 1)
    bw /= np.maximum(1e-6, bw.sum(1))[:, None]
    bw8 = np.round(bw * 255).astype(np.int32)
    bw8[:, 0] += 255 - bw8.sum(1)
    bi[bw8 == 0] = 0
    return bi, bw8


def speichern(name, P, T, bi, bw8, masken):
    """masken: Name -> Array 0..1 je Ecke, in der Reihenfolge, in der das Spiel mischt. Namen: bauch (helle Unterseite),
    dunkel, hell (z. B. Spiegel am Hinterteil) mischen zur Farbe gleichen Namens; ao dunkelt am Ende ab."""
    os.makedirs(AUS, exist_ok=True)
    mask = np.stack(list(masken.values()), 1)
    data = {'n': int(len(P)), 'tris': int(len(T)), 'pos': np.round(P, 5).flatten().tolist(), 'idx': T.flatten().tolist(),
            'bi': bi.flatten().tolist(), 'bw': bw8.flatten().tolist(), 'mask': np.round(mask, 3).flatten().tolist(),
            'kanaele': list(masken.keys())}
    with open(os.path.join(AUS, name + '.json'), 'w') as f:
        json.dump(data, f)
    b0, b1 = P.min(0), P.max(0)
    print('%s: %d Dreiecke, %d Ecken | Hülle x %.3f..%.3f y %.3f..%.3f z %.3f..%.3f' % (name, len(T), len(P), b0[0], b1[0], b0[1], b1[1], b0[2], b1[2]))
