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
        return senken(obj, ziel, glatt)


def smin(a, b, k):
    """Weiches Minimum zweier Abstandsfelder: Vereinigung mit einer Kehle der Breite k (k = 0: harte Kante)."""
    if k <= 0:
        return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25


def _rundkegel(X, Y, Z, a, b, r1, r2):
    # Abstand zu einem runden Kegel (Kugeln mit r1 bei a und r2 bei b, dazwischen der berührende Kegel); nach I. Quilez
    ba = b - a
    l2 = float(ba @ ba)
    rr = r1 - r2
    a2 = l2 - rr * rr
    il2 = 1.0 / l2
    px, py, pz = X - a[0], Y - a[1], Z - a[2]
    y = px * ba[0] + py * ba[1] + pz * ba[2]
    z = y - l2
    x2 = (px * l2 - ba[0] * y) ** 2 + (py * l2 - ba[1] * y) ** 2 + (pz * l2 - ba[2] * y) ** 2
    y2 = y * y * l2
    z2 = z * z * l2
    k = np.sign(rr) * rr * rr * x2
    d1 = np.sqrt(x2 + z2) * il2 - r2
    d2 = np.sqrt(x2 + y2) * il2 - r1
    d3 = (np.sqrt(np.maximum(x2 * a2 * il2, 0)) + y * rr) * il2 - r1
    return np.where(np.sign(z) * a2 * z2 > k, d1, np.where(np.sign(y) * a2 * y2 < k, d2, d3))


def achsen(p, q, quer=(1, 0, 0)):
    """Drehmatrix (Spalten = örtliche Achsen x, y, z in der Welt) für eine Form längs p -> q: örtlich y zeigt von p
    nach q, örtlich x möglichst in Richtung quer (sonst seitlich), z steht senkrecht auf beiden."""
    y = np.array(q, float) - np.array(p, float)
    y /= np.linalg.norm(y)
    x = np.array(quer, float) - y * (y @ np.array(quer, float))
    x /= np.linalg.norm(x)
    return np.stack([x, y, np.cross(x, y)], 1)


class Feld:
    """Körper als Abstandsfeld (seit 16.23, zuerst beim Wolf): ein Gerüst aus Knochenpunkten, darum runde Kegel
    (Knochen von Gelenk zu Gelenk), Spanten für den Rumpf (je Stelle längs z: Rücken, Bauch, halbe Breite, Kiel),
    Ellipsoide als Muskeln und spitze Kegel als Fellbüschel. Jedes Teil verschmilzt mit dem Bisherigen über seine eigene
    Kehle k (weiches Minimum), Mulden werden weich abgezogen. Anders als bei Metaballs bleibt jede Form so groß wie
    angegeben, und wie weich ein Übergang ist, steht am Teil. Das Gitter (Abstand h) deckt nur x >= 0 ab und wird am
    Ende gespiegelt: Teile mit x > 0 gibt es also immer links und rechts. Marching Cubes (scikit-image) macht daraus
    ein feines Netz, senken() glättet es leicht und senkt es auf das Dreiecksbudget."""

    def __init__(self, lo, hi, h=0.004):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.h = h
        self.lo = np.array([0.0, lo[1], lo[2]], float)
        self.n = [int(np.ceil((hi[i] - self.lo[i]) / h)) + 1 for i in range(3)]
        self.ax = [self.lo[i] + h * np.arange(self.n[i]) for i in range(3)]
        self.d = np.full(self.n, 1.0, np.float32)

    def _teil(self, f, lo, hi, k, weg=False, sym=False):
        # f(X, Y, Z) -> Abstand; lo/hi: Hülle der Form. Ausgewertet wird nur im Kasten um die Form (plus Kehle).
        rand = 1.5 * k + 4 * self.h
        i0 = [max(0, int(np.floor((lo[i] - rand - self.lo[i]) / self.h))) for i in range(3)]
        i1 = [min(self.n[i], int(np.ceil((hi[i] + rand - self.lo[i]) / self.h)) + 1) for i in range(3)]
        if any(i1[i] <= i0[i] for i in range(3)):
            return
        sl = tuple(slice(i0[i], i1[i]) for i in range(3))
        X = self.ax[0][sl[0]][:, None, None]
        Y = self.ax[1][sl[1]][None, :, None]
        Z = self.ax[2][sl[2]][None, None, :]
        d = f(X, Y, Z)
        if not sym and lo[0] - rand < 0:
            # reicht über die Mitte: das Gegenstück der anderen Seite gehört hier mit hinein
            d = smin(d, f(-X, Y, Z), k)
        d = np.broadcast_to(d, self.d[sl].shape)
        alt = self.d[sl]
        self.d[sl] = (-smin(-alt, d, k) if weg else smin(alt, d, k)).astype(np.float32)

    def kegel(self, a, b, ra, rb, k=0.0, fx=1.0, weg=False, flach=None):
        """Runder Kegel von a nach b (Radius ra bzw. rb), quer (x) um den Faktor fx breiter oder schmaler; flach =
        (Richtung, Faktor) drückt ihn in dieser Richtung flach (z. B. ein Fellbüschel, das am Körper anliegt)."""
        a, b = np.array(a, float), np.array(b, float)
        cx = (a[0] + b[0]) / 2
        e = max(ra, rb) * np.array([max(1.0, fx), 1, 1])
        if flach is not None:
            fn = np.array(flach[0], float)
            fn /= np.linalg.norm(fn)
            ff = float(flach[1])

        def f(X, Y, Z):
            Xs = cx + (X - cx) / fx if fx != 1 else X
            if flach is None:
                return _rundkegel(Xs, Y, Z, a, b, ra, rb) * min(1.0, fx)
            s = ((Xs - a[0]) * fn[0] + (Y - a[1]) * fn[1] + (Z - a[2]) * fn[2]) * (1 / ff - 1)
            return _rundkegel(Xs + s * fn[0], Y + s * fn[1], Z + s * fn[2], a, b, ra, rb) * min(1.0, fx, ff)
        self._teil(f, np.minimum(a, b) - e, np.maximum(a, b) + e, k, weg, sym=abs(a[0]) < 1e-9 and abs(b[0]) < 1e-9)

    def ellipsoid(self, c, r, k=0.0, R=None, weg=False):
        """Ellipsoid um c mit Halbachsen r (örtlich x, y, z), gedreht mit R (Spalten = örtliche Achsen)."""
        c, r = np.array(c, float), np.array(r, float)
        R = np.eye(3) if R is None else np.array(R, float)
        e = np.abs(R) @ r

        def f(X, Y, Z):
            dx, dy, dz = X - c[0], Y - c[1], Z - c[2]
            l = [R[0, i] * dx + R[1, i] * dy + R[2, i] * dz for i in range(3)]
            k0 = np.sqrt(sum((l[i] / r[i]) ** 2 for i in range(3)))
            k1 = np.sqrt(sum((l[i] / r[i] ** 2) ** 2 for i in range(3)))
            return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
        sym = abs(c[0]) < 1e-9 and abs(R[0, 1]) < 1e-9 and abs(R[0, 2]) < 1e-9
        self._teil(f, c - e, c + e, k, weg, sym)

    def muskel(self, p, q, breite, tiefe, k=0.0, quer=(1, 0, 0), weg=False):
        """Ellipsoid längs p -> q (halbe Länge = halber Abstand), quer breite (Richtung quer) und tiefe."""
        p, q = np.array(p, float), np.array(q, float)
        self.ellipsoid((p + q) / 2, (breite, np.linalg.norm(q - p) / 2, tiefe), k, achsen(p, q, quer), weg)

    def spanten(self, st, k=0.0):
        """Rumpf aus Spanten: st = [[z, oben, unten, halbe Breite, Kiel], ...] mit wachsendem z, dazwischen
        Catmull-Rom. Querschnitt eine Ellipse, nach unten um den Kiel-Faktor schmaler (tiefe, schmale Brust)."""
        S = np.array(st, float)
        n = len(S)
        rows = []
        for i in range(n - 1):
            A, B, C, D = S[max(0, i - 1)], S[i], S[i + 1], S[min(n - 1, i + 2)]
            for t in np.linspace(0, 1, 40, endpoint=False):
                rows.append(0.5 * (2 * B + (-A + C) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (-A + 3 * B - 3 * C + D) * t ** 3))
        rows.append(S[-1])
        Q = np.array(rows)
        z0, z1 = Q[0, 0], Q[-1, 0]

        def f(X, Y, Z):
            zz = Z[0, 0, :]
            top, bot, w, kl = (np.interp(zz, Q[:, 0], Q[:, c])[None, None, :] for c in (1, 2, 3, 4))
            cy = (top + bot) / 2
            hh = np.maximum((top - bot) / 2, 1e-3)
            v = (Y - cy) / hh
            wv = np.maximum(w * (1 - (1 - kl) * sstep(0, -1, v)), 1e-3)
            F = (X / wv) ** 2 + v ** 2 - 1
            d = F / (2 * np.sqrt((X / wv ** 2) ** 2 + (v / hh) ** 2) + 1e-6)
            return np.where(((zz < z0) | (zz > z1))[None, None, :], 1.0, d)
        self._teil(f, (0, Q[:, 2].min(), z0), (Q[:, 3].max(), Q[:, 1].max(), z1), k, sym=True)

    def bueschel(self, p, richtung, laenge, r, normale, k=0.02, haengen=0.2, flach=0.45):
        """Fellbüschel: eine weiche, flache Strähne ab p in richtung, die am Körper anliegt (flach in Richtung der
        normale) und zur Spitze hin etwas nach unten hängt."""
        p = np.array(p, float)
        d = np.array(richtung, float)
        d /= np.linalg.norm(d)
        m = p + d * laenge * 0.5 - np.array([0, haengen * 0.25 * laenge, 0])
        e = p + d * laenge - np.array([0, haengen * laenge, 0])
        self.kegel(p, m, r, r * 0.65, k, flach=(normale, flach))
        self.kegel(m, e, r * 0.65, 0.004, k * 0.4, flach=(normale, flach))

    def netz(self, ziel=3000, glatt=2, weitere=()):
        """Nullfläche des Felds als Dreiecksnetz mit etwa ziel Dreiecken (P, T, N). Mit weitere (Dreieckszahlen) kommen
        zusätzlich gröbere Fassungen desselben Netzes zurück (z. B. ein Schattenmodell): dann eine Liste [(P, T, N), …]."""
        from skimage.measure import marching_cubes
        D = np.concatenate([self.d[:0:-1], self.d], 0)
        v, f, _, _ = marching_cubes(D, 0.0, spacing=(self.h,) * 3)
        v = v + np.array([-self.ax[0][-1], self.lo[1], self.lo[2]])
        vol = np.einsum('ij,ij->i', v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])).sum() / 6
        if vol < 0:
            f = f[:, ::-1]
        me = bpy.data.meshes.new('leib')
        me.from_pydata(v.tolist(), [], f.tolist())
        me.update()
        obj = bpy.data.objects.new('leib', me)
        bpy.context.scene.collection.objects.link(obj)
        kopien = []
        for z in weitere:
            k = obj.copy()
            k.data = obj.data.copy()
            bpy.context.scene.collection.objects.link(k)
            kopien.append((k, z))
        haupt = senken(obj, ziel, glatt)
        if not weitere:
            return haupt
        out = [haupt]
        for k, z in kopien:
            for o in bpy.context.selected_objects:
                o.select_set(False)
            out.append(senken(k, z, glatt))
        return out


def senken(obj, ziel, glatt):
    """Feines Netz (Objekt) leicht glätten, auf etwa ziel Dreiecke senken; gibt (P, T, N) als numpy zurück."""
    me = obj.data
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


def speichern(name, P, T, bi, bw8, masken, extra=None):
    """masken: Name -> Array 0..1 je Ecke, in der Reihenfolge, in der das Spiel mischt. Namen: bauch (helle Unterseite),
    dunkel, hell (z. B. Spiegel am Hinterteil) mischen zur Farbe gleichen Namens; ao dunkelt am Ende ab."""
    os.makedirs(AUS, exist_ok=True)
    mask = np.stack(list(masken.values()), 1)
    data = {'n': int(len(P)), 'tris': int(len(T)), 'pos': np.round(P, 5).flatten().tolist(), 'idx': T.flatten().tolist(),
            'bi': bi.flatten().tolist(), 'bw': bw8.flatten().tolist(), 'mask': np.round(mask, 3).flatten().tolist(),
            'kanaele': list(masken.keys())}
    if extra:
        data['extra'] = extra
    with open(os.path.join(AUS, name + '.json'), 'w') as f:
        json.dump(data, f)
    b0, b1 = P.min(0), P.max(0)
    print('%s: %d Dreiecke, %d Ecken | Hülle x %.3f..%.3f y %.3f..%.3f z %.3f..%.3f' % (name, len(T), len(P), b0[0], b1[0], b0[1], b1[1], b0[2], b1[2]))
