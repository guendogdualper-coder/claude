# Hüne (seit 16.78): ein Körper aus einem Stück für die zweibeinigen Bosse (Riesen, Orks, Dämonen, Trolle, Minotauren).
# Bis 16.77 waren sie aus Röhren und Kugeln zusammengesteckt: glatte Schläuche als Arme und Beine, zwei Ellipsoide als
# Brust, Kästchen als Bauch, Kugelfäuste. Vorbild ist die Anatomie eines schweren Kraftmenschen: Schlüsselbein,
# Brustmuskel mit Kante, dreiteiliger Deltamuskel, Bizeps und Trizeps, Unterarm mit Speichenmuskel, gerader Bauch mit
# Sehnenfurchen, schräge Bauchmuskeln, Sägemuskel, Kapuzenmuskel, breiter Rücken, Rückenstrecker, Gesäß, Schenkel mit
# Kniescheibe, zweiköpfige Wade, Achillessehne.
# Nur die linke Hälfte (x >= 0) wird gespeichert, das Spiel spiegelt sie. Hände (Faust um einen Griff, offene Hand) und der
# nackte Fuß sind eigene Netze, die über Handgelenk und Knöchel greifen.
# Das Spiel (bsKoerper3, js/bosse3d-koerper.js) rechnet den Körper auf die Gelenke, Leibbreiten und Glieddicken jedes
# Bosses um. Dafür stehen im Modell die Maße der Vorlage (extra.mass).
# Aufruf: python tools/blender/huene.py, danach BLENDER_ERGAENZEN=1 python3 tools/blender/nach-js.py. FEIN=0.01 = Entwurf.
import os, sys, json, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemeinsam import smin, _rundkegel, achsen, ao, sstep  # lädt bpy
import grossdrache
from grossdrache import Drachenfeld, halbnetz, senke_halb, feldnormalen, kurve, glaetten, waerme, e_, A_

T0 = time.time()
FEIN = float(os.environ.get('FEIN', '0.0065'))

# --- Gerüst (linke Seite x > 0, Blick nach +z, Boden y = 0). Der Arm steht leicht ab, damit Achsel und Flanke frei bleiben ---
G = {
    'becken': (0, 1.02, 0.0), 'taille': (0, 1.26, 0.045), 'brust': (0, 1.54, 0.09), 'hals': (0, 1.93, 0.14), 'kopf': (0, 2.03, 0.18),
    'schulter': (0.52, 1.79, 0.07), 'ellbogen': (0.715, 1.315, 0.035), 'handgelenk': (0.83, 0.885, 0.1), 'handende': (0.885, 0.68, 0.13),
    'huefte': (0.2, 0.98, 0.0), 'knie': (0.235, 0.56, 0.02), 'knoechel': (0.24, 0.125, -0.02), 'zehen': (0.265, 0.03, 0.25),
}
g = {k: A_(*v) for k, v in G.items()}

# Leib: [y, Mitte z, halbe Breite, vorn, hinten]
LEIB = [
    [0.84, 0.0, 0.2, 0.15, 0.17], [0.92, 0.0, 0.275, 0.19, 0.225], [1.02, 0.01, 0.315, 0.215, 0.235], [1.13, 0.03, 0.31, 0.225, 0.2],
    [1.26, 0.05, 0.298, 0.222, 0.182], [1.4, 0.075, 0.345, 0.238, 0.2], [1.54, 0.095, 0.42, 0.25, 0.232], [1.68, 0.11, 0.455, 0.235, 0.25],
    [1.79, 0.11, 0.4, 0.19, 0.24], [1.88, 0.12, 0.27, 0.15, 0.205], [1.96, 0.14, 0.168, 0.138, 0.16], [2.06, 0.165, 0.142, 0.132, 0.13], [2.16, 0.185, 0.13, 0.12, 0.115],
]


class Koerperfeld(Drachenfeld):
    def leib(self, st, k=0.0, e=2.35):
        """Leib aus stehenden Querschnitten (Superellipse, e > 2 = etwas kantiger als eine Ellipse)."""
        S = np.array(st, float)
        n = len(S)
        rows = []
        for i in range(n - 1):
            A, B, C, D = S[max(0, i - 1)], S[i], S[i + 1], S[min(n - 1, i + 2)]
            for t in np.linspace(0, 1, 30, endpoint=False):
                rows.append(0.5 * (2 * B + (-A + C) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (-A + 3 * B - 3 * C + D) * t ** 3))
        rows.append(S[-1])
        Q = np.array(rows)
        y0, y1 = Q[0, 0], Q[-1, 0]

        def f(X, Y, Z):
            yy = np.clip(Y[0, :, 0], y0, y1)
            cz, hw, fr, bk = (np.interp(yy, Q[:, 0], Q[:, c])[None, :, None] for c in (1, 2, 3, 4))
            dz = Z - cz
            t = np.where(dz >= 0, fr, bk)
            F = (np.abs(X / hw) ** e + np.abs(dz / t) ** e) ** (1 / e) - 1
            d = F * np.minimum(hw, t)
            aus = np.maximum(np.maximum(y0 - Y, Y - y1), 0)
            return np.sqrt(np.maximum(d, 0) ** 2 + aus ** 2) + np.minimum(d, 0)
        self._teil(f, (0, y0, (Q[:, 1] - Q[:, 4]).min()), (Q[:, 2].max(), y1, (Q[:, 1] + Q[:, 3]).max()), k, sym=True)

    def strang(self, weg, radien, k=0.02, flach=None):
        """Muskelstrang entlang einer Kurve: runde Kegel hart vereint, erst das Ganze verschmilzt weich mit dem Körper
        (sonst entstünde an jedem Stützpunkt eine Beule). flach = (Richtung, Faktor)."""
        K, S = kurve(weg, 8)
        K, S = K[::2], S[::2]
        R = np.interp(np.linspace(0, 1, len(K)), np.linspace(0, 1, len(weg)), radien)
        if flach is not None:
            fn = e_(flach[0])
            ff = 1 / flach[1] - 1

        def f(X, Y, Z):
            d = None
            for i in range(len(K) - 1):
                a, b = K[i], K[i + 1]
                if flach is None:
                    q = _rundkegel(X, Y, Z, a, b, R[i], R[i + 1])
                else:
                    t = ((X - a[0]) * fn[0] + (Y - a[1]) * fn[1] + (Z - a[2]) * fn[2]) * ff
                    q = _rundkegel(X + t * fn[0], Y + t * fn[1], Z + t * fn[2], a, b, R[i], R[i + 1]) * min(1.0, flach[1])
                d = q if d is None else np.minimum(d, q)
            return d
        m = float(np.max(R))
        self._teil(f, K.min(0) - m, K.max(0) + m, k)


def furche(P, a, b, breit, tief):
    """Tiefe einer Furche längs a -> b (Kapsel) an den Punkten P."""
    a, b = A_(*a), A_(*b)
    u = np.clip(((P - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
    d = np.linalg.norm(P - (a + (b - a) * u[:, None]), axis=1)
    return -tief * np.exp(-(d / breit) ** 2)


def bau_leib(F, M=1.0):
    """Rumpf mit Muskeln; M = Muskelmasse (1 = Hüne)."""
    F.leib(LEIB)
    # Schritt: rund zwischen den Beinen
    F.ellipsoid((0, 0.9, 0.0), (0.12, 0.1, 0.13), k=0.05)
    # Kapuzenmuskel: vom Hinterkopf zum Schulterdach, darunter breit über das Schulterblatt zum Rückgrat
    F.strang([(0.055, 2.14, 0.09), (0.12, 2.015, 0.055), (0.26, 1.915, 0.02), (0.45, 1.86, 0.015)], [0.075, 0.1, 0.1, 0.06], k=0.08)
    F.muskel((0.07, 1.98, -0.02), (0.36, 1.85, -0.045), 0.09, 0.085, k=0.07, quer=(0, 1, 0))
    F.muskel((0.09, 1.92, -0.05), (0.08, 1.45, -0.1), 0.15, 0.055, k=0.07)
    # Hals: Kopfwender zum Brustbein
    F.strang([(0.11, 2.13, 0.14), (0.085, 1.99, 0.225), (0.03, 1.87, 0.262)], [0.04, 0.042, 0.03], k=0.04)
    # Schlüsselbein: liegt in der Haut, tritt nur wenig hervor
    F.strang([(0.03, 1.838, 0.258), (0.17, 1.855, 0.236), (0.31, 1.868, 0.158), (0.44, 1.87, 0.07)], [0.03, 0.026, 0.028, 0.034], k=0.045)
    # Großer Brustmuskel: Schlüsselbeinteil, Mitte, unterer Rand als Wulst
    F.muskel((0.03, 1.785, 0.25), (0.5, 1.75, 0.12), 0.085, 0.075, k=0.05, quer=(0, 1, 0))
    F.ellipsoid((0.2, 1.655, 0.255), (0.21, 0.13, 0.105), k=0.045, R=achsen((0, 0, 0), (0, 1, -0.25), (1, 0.18, -0.36)))
    F.muskel((0.045, 1.6, 0.318), (0.45, 1.665, 0.18), 0.06, 0.05, k=0.035, quer=(0, 1, 0))
    # Breiter Rückenmuskel: Flanke von der Achsel zur Taille
    F.muskel((0.46, 1.7, -0.02), (0.22, 1.14, -0.06), 0.16, 0.08, k=0.09, quer=(0, 0, 1))
    F.muskel((0.4, 1.66, -0.1), (0.12, 1.2, -0.105), 0.15, 0.06, k=0.07, quer=(1, 0.8, 0))
    # Schulterblatt: Untergrätenmuskel und runder Muskel
    F.muskel((0.13, 1.7, -0.115), (0.47, 1.775, -0.06), 0.1, 0.065, k=0.06, quer=(0, 1, 0))
    F.muskel((0.2, 1.6, -0.125), (0.5, 1.7, -0.02), 0.06, 0.055, k=0.045, quer=(0, 1, 0))
    # Rückenstrecker neben der Wirbelsäule
    F.muskel((0.078, 0.98, -0.165), (0.078, 1.5, -0.095), 0.062, 0.062, k=0.05)
    # Sägemuskel: drei Finger über den Rippen
    for x, y, z in ((0.4, 1.55, 0.16), (0.378, 1.475, 0.178), (0.35, 1.4, 0.186)):
        F.muskel((x + 0.045, y + 0.055, z - 0.11), (x - 0.05, y - 0.025, z + 0.02), 0.032, 0.032, k=0.034, quer=(0, 1, 0))
    # Gerader Bauchmuskel: drei Paar Kissen und ein langes unten
    for y, h, z, b in ((1.497, 0.058, 0.272, 0.082), (1.39, 0.058, 0.258, 0.084), (1.283, 0.06, 0.24, 0.08)):
        F.ellipsoid((0.08, y, z), (b, h, 0.055), k=0.028)
    F.muskel((0.078, 1.25, 0.215), (0.055, 0.96, 0.165), 0.08, 0.055, k=0.03)
    # Schräge Bauchmuskeln: Wulst über dem Beckenkamm
    F.muskel((0.32, 1.46, 0.1), (0.235, 1.1, 0.11), 0.1, 0.085, k=0.07, quer=(0, 0, 1))
    F.strang([(0.2, 1.13, -0.12), (0.29, 1.15, -0.01), (0.24, 1.1, 0.12)], [0.06, 0.066, 0.05], k=0.08)
    # Gesäß
    F.ellipsoid((0.15, 0.965, -0.125), (0.155, 0.15, 0.13), k=0.08)


def bau_arm(F):
    s, e, w = g['schulter'], g['ellbogen'], g['handgelenk']
    u = e_(e - s)
    # Oberarmknochen
    F.kegel(s, e, 0.105, 0.08, k=0.06)
    # Deltamuskel: vorderer, seitlicher, hinterer Kopf, unten gemeinsamer Ansatz
    an = s + (e - s) * 0.52 + A_(0.055, 0, 0.0)
    F.muskel((0.4, 1.885, 0.14), an + A_(-0.03, 0.03, 0.055), 0.08, 0.09, k=0.05, quer=(1, 0, 0.6))
    F.muskel((0.5, 1.93, 0.03), an + A_(0.0, -0.01, 0.0), 0.1, 0.098, k=0.035, quer=(0, 0, 1))
    F.muskel((0.4, 1.875, -0.075), an + A_(-0.025, 0.04, -0.045), 0.082, 0.09, k=0.045, quer=(1, 0, -0.6))
    # Bizeps (zwei Köpfe, innen dicker), Oberarmspeichenmuskel an der Außenseite
    F.muskel(s + u * 0.13 + A_(0.02, 0, 0.075), e + u * -0.02 + A_(-0.012, 0.03, 0.062), 0.066, 0.068, k=0.028, quer=(1, 0.4, 0))
    F.muskel(s + u * 0.16 + A_(-0.03, 0, 0.055), e + A_(-0.035, 0.06, 0.045), 0.05, 0.058, k=0.025, quer=(1, 0.4, 0))
    F.muskel(s + u * 0.27 + A_(0.045, 0, 0.015), e + A_(0.03, 0.02, 0.03), 0.036, 0.045, k=0.022, quer=(0, 0, 1))
    # Trizeps: langer Kopf innen hinten, seitlicher Kopf außen, Sehne zum Ellbogen
    F.muskel(s + u * 0.05 + A_(-0.03, 0, -0.06), e + A_(-0.03, 0.09, -0.045), 0.066, 0.064, k=0.03, quer=(1, 0.4, 0))
    F.muskel(s + u * 0.1 + A_(0.045, 0, -0.045), e + A_(0.02, 0.13, -0.045), 0.05, 0.055, k=0.024, quer=(1, 0.4, 0))
    F.kegel(e + A_(-0.005, 0.12, -0.075), e + A_(0, 0.0, -0.062), 0.035, 0.034, k=0.03)
    # Unterarm: Knochen, Speichenmuskel, Beuger innen, Strecker außen hinten
    v = e_(w - e)
    F.kegel(e, w, 0.074, 0.05, k=0.04)
    F.muskel(e + A_(0.035, 0.1, 0.035), e + v * 0.27 + A_(0.02, 0, 0.055), 0.052, 0.056, k=0.028, quer=(1, 0.3, 0.3))
    F.muskel(e + A_(-0.03, -0.01, 0.03), e + v * 0.3 + A_(-0.025, 0, 0.03), 0.058, 0.066, k=0.03, quer=(0, 0, 1))
    F.muskel(e + A_(0.025, 0.02, -0.03), e + v * 0.34 + A_(0.025, 0, -0.012), 0.05, 0.056, k=0.026, quer=(0, 0, 1))
    # Handgelenk: oval, Ellenkopf
    F.ellipsoid(w + v * -0.015, (0.05, 0.05, 0.062), k=0.03, R=achsen((0, 0, 0), v, (1, 0, 0)))
    F.ellipsoid(w + v * -0.03 + A_(0.02, 0, -0.042), (0.024, 0.03, 0.022), k=0.02)
    F.kegel(w, w + v * 0.05, 0.05, 0.046, k=0.02)


def bau_bein(F):
    h, kn, kk = g['huefte'], g['knie'], g['knoechel']
    F.kegel(h + A_(0.0, -0.02, 0), kn + A_(0, 0.03, 0), 0.175, 0.1, k=0.07)
    # Schenkelstrecker: gerader, äußerer, innerer (Tropfen über dem Knie)
    F.muskel(h + A_(0.0, 0.0, 0.09), kn + A_(-0.004, 0.08, 0.065), 0.09, 0.092, k=0.045)
    F.muskel(h + A_(0.08, 0.0, 0.02), kn + A_(0.05, 0.06, 0.03), 0.1, 0.085, k=0.04, quer=(0, 0, 1))
    F.muskel(h + A_(-0.03, -0.16, 0.08), kn + A_(-0.05, 0.015, 0.045), 0.064, 0.066, k=0.03, quer=(1, 0, 0.5))
    # Anzieher innen, Beuger hinten
    F.muskel((0.075, 0.95, 0.03), kn + A_(-0.055, 0.16, 0.0), 0.085, 0.075, k=0.04, quer=(0, 0, 1))
    F.muskel((0.16, 0.92, -0.1), kn + A_(-0.03, 0.03, -0.06), 0.085, 0.08, k=0.04)
    F.muskel((0.24, 0.9, -0.085), kn + A_(0.045, 0.02, -0.055), 0.06, 0.07, k=0.026)
    # Knie: Scheibe, Sehne, Kniekehle bleibt flach
    F.kegel(kn + A_(0, 0.05, 0), kn + A_(0, -0.05, 0), 0.084, 0.078, k=0.04)
    F.ellipsoid(kn + A_(0, 0.012, 0.075), (0.045, 0.052, 0.03), k=0.02)
    F.kegel(kn + A_(0, -0.03, 0.07), kn + A_(0, -0.1, 0.062), 0.022, 0.024, k=0.02)
    # Unterschenkel: Schienbein vorn, zwei Wadenköpfe, Achillessehne
    F.kegel(kn + A_(0, -0.03, 0.01), kk + A_(0, 0.03, 0.005), 0.076, 0.05, k=0.03)
    F.kegel(kn + A_(-0.008, -0.08, 0.052), kk + A_(-0.004, 0.06, 0.03), 0.03, 0.026, k=0.025)
    F.muskel(kn + A_(-0.036, 0.03, -0.055), kn + A_(-0.032, -0.28, -0.05), 0.07, 0.08, k=0.03)
    F.muskel(kn + A_(0.044, 0.02, -0.05), kn + A_(0.038, -0.25, -0.045), 0.066, 0.076, k=0.024)
    F.muskel(kn + A_(0.06, -0.01, 0.015), kn + A_(0.048, -0.31, 0.01), 0.046, 0.056, k=0.03, quer=(0, 0, 1))
    F.kegel(kn + A_(0, -0.24, -0.075), kk + A_(0, -0.01, -0.058), 0.034, 0.026, k=0.03)
    # Knöchel und Stumpf im Fuß
    F.ellipsoid(kk + A_(0.045, 0.0, -0.006), (0.024, 0.03, 0.028), k=0.02)
    F.ellipsoid(kk + A_(-0.045, 0.012, 0.0), (0.024, 0.03, 0.028), k=0.02)
    F.kegel(kk, kk + A_(0, -0.05, 0.02), 0.056, 0.054, k=0.02)


def bau_furchen(F):
    """Feine Furchen: Brustbein, weiße Linie, Leiste, Rückgrat, Brustkante, Schlüsselbeingrube."""
    def f(P):
        d = np.zeros(len(P))
        d += furche(P, (0, 1.8, 0.3), (0, 1.5, 0.36), 0.028, 0.02)
        d += furche(P, (0, 1.52, 0.33), (0, 1.02, 0.24), 0.02, 0.014)
        d += furche(P, (0, 1.95, -0.1), (0, 1.66, -0.15), 0.035, 0.014)
        d += furche(P, (0, 1.66, -0.15), (0, 1.04, -0.2), 0.034, 0.02)
        d += furche(P, (0.29, 1.12, 0.14), (0.09, 0.95, 0.2), 0.03, 0.012)
        d += furche(P, (0.158, 1.5, 0.31), (0.15, 1.12, 0.24), 0.026, 0.009)
        return d
    F.versatz((0, 0.85, -0.45), (0.5, 2.0, 0.5), f, nah=0.05)


# ------------------------------------------------------------------------------------------------------------------------
# Hände und Fuß: eigene Netze um x = VX (das Feld kennt nur x > 0). Griffmitte der Hand = Ursprung, Handgelenk bei
# y = +0.105, Finger nach unten, Daumen vorn (+z), Handrücken außen (+x). Der Fuß steht unter dem Knöchel (0, 0.125, 0).
# ------------------------------------------------------------------------------------------------------------------------
VX = 0.3
NAEGEL = {'faust': [], 'hand': [], 'fuss': []}
SPITZEN = {'faust': [], 'hand': [], 'fuss': []}
v3 = lambda x, y, z: A_(x + VX, y, z)
FZ = (0.0515, 0.0172, -0.0172, -0.049)
FD = (1.0, 1.05, 0.99, 0.86)


def bogen(w, r):
    w = np.radians(w)
    return r * np.cos(w), -r * np.sin(w)


def bau_handwurzel(F):
    F.kegel(v3(0.0, 0.2, 0), v3(0.004, 0.095, 0), 0.05, 0.046, k=0.0, flach=((1, 0, 0), 0.82))
    F.ellipsoid(v3(0.012, 0.075, 0.0), (0.034, 0.045, 0.052), k=0.03)


def nagel(F, art, spitze, richtung, normale, r):
    NAEGEL[art].append((spitze, richtung, normale, r))


def finger(F, art, P, R, k=0.012):
    """Fingerglieder: Kegel zwischen den Gelenken, Gelenke leicht verdickt, Kuppe rund."""
    for i in range(len(P) - 1):
        F.kegel(P[i], P[i + 1], R[i], R[i + 1], k=k if i == 0 else 0.004)
    for i in range(1, len(P) - 1):
        F.ellipsoid(P[i], (R[i] * 1.12,) * 3, k=0.006)
    d = e_(P[-1] - P[-2])
    SPITZEN[art].append((P[-1] + d * R[-1] * 0.8, d))


def bau_faust(F):
    """Faust um einen Griff längs z (Griffradius etwa 0.027)."""
    bau_handwurzel(F)
    for i in range(4):
        z, d = FZ[i], FD[i]
        k0 = v3(*bogen(-6, 0.052 * d), z)
        F.kegel(v3(0.014, 0.085, z * 0.62), k0, 0.024, 0.0215 * d, k=0.02)
        F.ellipsoid(k0 + A_(0.004, 0.002, 0), (0.0225 * d, 0.023 * d, 0.0205 * d), k=0.01)
        P = [k0, v3(*bogen(74, 0.05 * d), z * 0.98), v3(*bogen(160, 0.046 * d), z * 0.95), v3(*bogen(216, 0.036), z * 0.93)]
        finger(F, 'faust', P, [0.0205 * d, 0.0195 * d, 0.0182 * d, 0.0158 * d], k=0.01)
    # Handteller, Daumenballen, Kleinfingerballen
    F.ellipsoid(v3(0.028, 0.045, 0.0), (0.024, 0.045, 0.055), k=0.025)
    F.ellipsoid(v3(0.0, 0.052, -0.04), (0.024, 0.042, 0.024), k=0.025)
    P = [v3(0.006, 0.08, 0.044), v3(-0.02, 0.04, 0.07), v3(-0.062, 0.004, 0.066), v3(-0.071, -0.03, 0.036)]
    F.muskel(P[0] + A_(0, 0.02, -0.01), P[1] + A_(0, -0.012, 0.004), 0.031, 0.03, k=0.02)
    finger(F, 'faust', P, [0.026, 0.0225, 0.0205, 0.017], k=0.014)
    d = e_(P[3] - P[2])
    nagel(F, 'faust', P[3], d, e_(A_(-0.8, -0.35, 0.35)), 0.017)


def bau_offen(F):
    """Offene Hand, Finger locker gekrümmt und leicht gespreizt."""
    bau_handwurzel(F)
    L = (0.056, 0.061, 0.057, 0.045)
    for i in range(4):
        z, d = FZ[i] * 1.12, FD[i]
        k0 = v3(0.03, 0.004 if i in (1, 2) else (-0.002 if i == 0 else 0.014), z)
        F.kegel(v3(0.012, 0.085, FZ[i] * 0.62), k0, 0.024, 0.0215 * d, k=0.02)
        F.ellipsoid(k0 + A_(0.005, 0, 0), (0.0215 * d, 0.022 * d, 0.0205 * d), k=0.01)
        sp = (0.2, 0.05, -0.08, -0.24)[i]
        P, w = [k0], np.radians((14, 40, 62))
        for j, l in enumerate((L[i], L[i] * 0.68, L[i] * 0.52)):
            P.append(P[-1] + e_(A_(-np.sin(w[j]), -np.cos(w[j]), sp * (1 - 0.35 * j))) * l)
        finger(F, 'hand', P, [0.0205 * d, 0.0188 * d, 0.0172 * d, 0.0148 * d], k=0.01)
        dd = e_(P[-1] - P[-2])
        nagel(F, 'hand', P[-1], dd, e_(A_(0.9, -0.4, 0) - dd * float(A_(0.9, -0.4, 0) @ dd)), 0.0148 * d)
    F.ellipsoid(v3(0.012, 0.045, 0.0), (0.026, 0.05, 0.056), k=0.025)
    F.ellipsoid(v3(-0.004, 0.05, -0.036), (0.022, 0.045, 0.026), k=0.025)
    P = [v3(0.004, 0.085, 0.042), v3(-0.016, 0.042, 0.082), v3(-0.036, -0.002, 0.1), v3(-0.052, -0.036, 0.1)]
    F.muskel(P[0] + A_(0, 0.02, -0.01), P[1] + A_(0, -0.012, 0.004), 0.031, 0.03, k=0.02)
    finger(F, 'hand', P, [0.026, 0.0225, 0.0205, 0.0165], k=0.014)
    dd = e_(P[-1] - P[-2])
    nagel(F, 'hand', P[-1], dd, e_(A_(0.35, -0.15, 0.9)), 0.0165)


def bau_fuss(F):
    """Nackter Fuß: Ferse, Rist, Ballen, fünf Zehen (große Zehe innen, x < 0)."""
    F.kegel(v3(0.0, 0.2, -0.002), v3(0.0, 0.085, 0.0), 0.052, 0.054, k=0.0)
    F.ellipsoid(v3(0.002, 0.047, -0.055), (0.05, 0.05, 0.058), k=0.03)
    F.kegel(v3(0, 0.15, -0.055), v3(0, 0.06, -0.085), 0.024, 0.032, k=0.03)
    F.muskel(v3(0.0, 0.125, 0.0), v3(0.0, 0.03, 0.2), 0.058, 0.036, k=0.03)
    F.ellipsoid(v3(0.006, 0.04, 0.06), (0.056, 0.036, 0.1), k=0.03)
    F.ellipsoid(v3(-0.04, 0.036, 0.155), (0.034, 0.034, 0.045), k=0.02)
    F.ellipsoid(v3(0.012, 0.034, 0.16), (0.036, 0.03, 0.04), k=0.02)
    F.ellipsoid(v3(0.05, 0.03, 0.115), (0.028, 0.028, 0.055), k=0.02)
    for x, z0, z1, ra in ((-0.045, 0.18, 0.238, 0.027), (-0.004, 0.185, 0.238, 0.0185), (0.025, 0.178, 0.226, 0.0178), (0.051, 0.162, 0.207, 0.017), (0.074, 0.14, 0.181, 0.0168)):
        a, b = v3(x, 0.034, z0), v3(x * 1.05, 0.0225 if ra < 0.02 else 0.028, z1)
        F.kegel(a, b, ra, ra * 0.92, k=0.012)
        F.ellipsoid(b, (ra * 1.02, ra * 0.95, ra * 1.12), k=0.006)
        SPITZEN['fuss'].append((b + A_(0, 0, ra), A_(0, -0.2, 1)))
        nagel(F, 'fuss', b, A_(0, 0, 1), A_(0, 1, 0), ra)


def vollnetz(F, art, ziel):
    """Fläche des Feldes ohne Spiegeln, auf ziel Dreiecke gesenkt, mit Normalen und Nagelmaske, Ursprung zurück auf x = 0."""
    import bpy
    from skimage.measure import marching_cubes
    v, f, _, _ = marching_cubes(F.d, 0.0, spacing=(F.h,) * 3)
    v = v + A_(0, F.lo[1], F.lo[2])
    vol = np.einsum('ij,ij->i', v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])).sum() / 6
    if vol < 0:
        f = f[:, ::-1]
    me = bpy.data.meshes.new(art)
    me.from_pydata(v.tolist(), [], f.tolist())
    me.update()
    ob = bpy.data.objects.new(art, me)
    bpy.context.scene.collection.objects.link(ob)
    P, T = senke_halb(ob, ziel)
    N = feldnormalen(F, P)
    nag = np.zeros(len(P))
    for q, d, n, ra in NAEGEL[art]:
        r_ = P - q
        l, h = r_ @ d, r_ @ n
        sei = np.linalg.norm(r_ - l[:, None] * d - h[:, None] * n, axis=1)
        nag = np.maximum(nag, ((l > -ra * 0.35) & (l < ra * 1.5) & (h > ra * 0.35) & (sei < ra * 0.85)) * 1.0)
    a = ao(P, T, N, dist=0.12, strahlen=48)
    P = P - A_(VX, 0, 0)
    return P.astype(np.float32), T, N, nag, a


def ton(name, P, T, N=None, farbe='#b9a58c'):
    """Spiegeln und für die Ton-Vorschau ablegen."""
    n = len(P)
    P2 = np.concatenate([P, P * A_(-1, 1, 1)])
    T2 = np.concatenate([T, T[:, ::-1] + n])
    d = {'p': np.round(P2, 4).ravel().tolist(), 't': T2.ravel().tolist(), 'farbe': farbe}
    if N is not None:
        d['n'] = np.round(np.concatenate([N, N * A_(-1, 1, 1)]), 3).ravel().tolist()
    return d


def ton1(P, T, N, farbe='#b9a58c', dx=0.0, C=None):
    """Einzelnes Netz (nicht gespiegelt) für die Ton-Vorschau."""
    d = {'p': np.round(P + A_(dx, 0, 0), 4).ravel().tolist(), 't': T.ravel().tolist(), 'farbe': farbe, 'n': np.round(N, 3).ravel().tolist()}
    if C is not None:
        d['c'] = np.round(C, 3).ravel().tolist()
        d['farbe'] = '#ffffff'
    return d


# ------------------------------------------------------------------------------------------------------------------------
# Skelett, Gewichte, Masken, Maße
# ------------------------------------------------------------------------------------------------------------------------
# Knochennummern der Zweibeiner-Bosse (BB3, js/bosse3d.js); 36 = halbe Schulter links: dreht sich halb so weit wie der
# Oberarm, sonst schnürt sich die Schulter ein, wenn der Arm über den Kopf geht
NR = {'pelvis': 1, 'spine': 2, 'chest': 3, 'neck': 4, 'head': 5, 'up': 7, 'fo': 8, 'ha': 9, 'th': 13, 'sh': 14, 'ft': 15, 'halb': 36}


def knochenliste():
    mitte = {
        'pelvis': ((0, 0.97, 0.0), (0, 1.22, 0.035)), 'spine': ((0, 1.26, 0.045), (0, 1.5, 0.08)), 'chest': ((0, 1.54, 0.09), (0, 1.88, 0.125)),
        'neck': ((0, 1.93, 0.14), (0, 2.02, 0.175)), 'head': ((0, 2.05, 0.18), (0, 2.17, 0.19)),
    }
    seite = {
        'rippe': ((0.2, 1.46, 0.09), (0.31, 1.72, 0.07)), 'klavi': ((0.07, 1.85, 0.14), (0.37, 1.85, 0.03)), 'lende': ((0.07, 1.0, 0.0), (0.2, 1.08, 0.0)),
        'up': (g['schulter'] + A_(0.02, -0.03, 0), g['ellbogen']), 'fo': (g['ellbogen'], g['handgelenk']), 'ha': (g['handgelenk'], g['handgelenk'] + (g['handende'] - g['handgelenk']) * 0.3),
        'th': (g['huefte'] + A_(0, -0.05, 0), g['knie']), 'sh': (g['knie'], g['knoechel']), 'ft': (g['knoechel'], g['knoechel'] + A_(0, -0.04, 0.015)),
    }
    out = dict(mitte)
    for k, (a, b) in seite.items():
        a, b = A_(*a), A_(*b)
        out[k + '_l'] = (a, b)
        out[k + '_r'] = (a * A_(-1, 1, 1), b * A_(-1, 1, 1))
    return out


grossdrache.knochenliste = knochenliste


def gewichte_leib(P, T):
    """Wärmegewichte, Hilfsknochen zusammengelegt, rechte Glieder dem Rumpf gegeben, halbe Schulter abgezweigt."""
    W, namen = waerme(P, T)
    W = W / np.maximum(W.sum(1), 1e-9)[:, None]
    wohin = {'rippe_l': 'chest', 'rippe_r': 'chest', 'klavi_l': 'chest', 'klavi_r': 'chest', 'lende_l': 'pelvis', 'lende_r': 'pelvis',
             'up_r': 'chest', 'fo_r': 'chest', 'ha_r': 'chest', 'th_r': 'pelvis', 'sh_r': 'pelvis', 'ft_r': 'pelvis'}
    K = ['pelvis', 'spine', 'chest', 'neck', 'head', 'up', 'fo', 'ha', 'th', 'sh', 'ft']
    V = np.zeros((len(P), len(K)))
    for i, n in enumerate(namen):
        z = wohin.get(n, n[:-2] if n.endswith('_l') else n)
        V[:, K.index(z)] += W[:, i]
    V = glaetten(V, P, T, 10, 0.5)
    # an der Mitte gehört nichts mehr einem Bein
    mi = sstep(0.0, 0.06, P[:, 0])
    for n in ('th', 'sh', 'ft'):
        j = K.index(n)
        V[:, 0] += V[:, j] * (1 - mi)
        V[:, j] *= mi
    V /= V.sum(1)[:, None]
    # Schulter: Anteil des Arms a -> Brust (1 - 2a), halbe Schulter, Oberarm (2a - 1)
    arm = V[:, 5] + V[:, 6] + V[:, 7]
    a = sstep(0.1, 0.9, arm)
    rest = V[:, [0, 1, 2, 3, 4, 8, 9, 10]]
    rest = rest / np.maximum(rest.sum(1), 1e-9)[:, None]
    am = V[:, 5:8] / np.maximum(arm, 1e-9)[:, None]
    wr, wh, wa = np.maximum(0, 1 - 2 * a), 1 - np.abs(2 * a - 1), np.maximum(0, 2 * a - 1)
    # nur die Schulter teilt sich: am Unterarm bleibt alles beim Arm
    U = {n: rest[:, c] * wr for c, n in enumerate(['pelvis', 'spine', 'chest', 'neck', 'head', 'th', 'sh', 'ft'])}
    U['halb'] = wh
    for c, n in enumerate(('up', 'fo', 'ha')):
        U[n] = am[:, c] * wa
    return U


def packe(U):
    n = len(next(iter(U.values())))
    namen = list(U)
    M = np.stack([U[k] for k in namen], 1)
    o = np.argsort(-M, 1)[:, :4]
    bw = np.take_along_axis(M, o, 1)
    bw = bw / np.maximum(bw.sum(1), 1e-9)[:, None]
    bi = np.array([NR[k] for k in namen])[o]
    b8 = np.round(bw * 255).astype(int)
    b8[:, 0] += 255 - b8.sum(1)
    bi[b8 <= 0] = 0
    return bi, np.maximum(b8, 0)


def masse(P, U):
    """Maße der Vorlage: mittlere Radien an Arm und Bein (5 Stellen) und Rumpfbreiten an den Gelenkhöhen."""
    m = {k: list(v) for k, v in G.items()}
    for name, a, b, c, w1, w2 in (('arm', 'schulter', 'ellbogen', 'handgelenk', 'up', 'fo'), ('bein', 'huefte', 'knie', 'knoechel', 'th', 'sh')):
        rad = []
        for (p, q, w), stellen in (((g[a], g[b], w1), (0.12, 0.5)), ((g[b], g[c], w2), (0.0, 0.42, 0.96))):
            l = np.linalg.norm(q - p)
            t = (q - p) / l
            u = (P - p) @ t / l
            d = np.linalg.norm(P - p - (u * l)[:, None] * t, axis=1)
            ok = (U['up'] + U['fo'] + U['ha'] + 0.5 * U['halb'] if name == 'arm' else U['th'] + U['sh'] + U['ft']) > 0.55
            for st in stellen:
                s_ = ok & (np.abs(u - st) < 0.05)
                rad.append(float(np.median(d[s_])) if s_.any() else 0.0)
        m['r' + name] = [round(v, 4) for v in rad]
    zeilen = []
    arm = U['up'] + U['fo'] + U['ha'] + 0.5 * U['halb']
    bein = U['th'] + U['sh'] + U['ft']
    for y in (0.93, 1.02, 1.14, 1.26, 1.4, 1.54, 1.68, 1.79, 1.86, 1.93, 2.03, 2.12):
        s_ = (np.abs(P[:, 1] - y) < 0.022) & (arm < 0.35) & (bein < 0.75)
        Q = P[s_]
        cz = float(np.interp(y, [q[0] for q in LEIB], [q[1] for q in LEIB]))
        zeilen.append([y, round(cz, 4), round(float(Q[:, 0].max()), 4), round(float(Q[:, 2].max()) - cz, 4), round(cz - float(Q[:, 2].min()), 4)])
    m['leib'] = zeilen
    return m


def masken(F, P, T, N, dist=0.26, strahlen=64):
    P2, T2, z = grossdrache.spiegeln(P, T)
    N2 = np.concatenate([N, N[P[:, 0] != 0] * A_(-1, 1, 1)])
    a = ao(P2, T2, N2, dist=dist, strahlen=strahlen)[:len(P)]
    # Furchen und Grate in drei Größen aus dem Abstandsfeld: das Licht im Spiel ist weich gestuft, die Muskeln zeichnen
    # sich dort erst durch gemalte Schatten zwischen und Lichter auf den Wülsten ab
    # (erst entlang der Flächennormalen weg, sonst fiele die eigene Rauheit ins Gewicht)
    falte, grat = np.zeros(len(P)), np.zeros(len(P))
    for d, w in ((0.018, 0.35), (0.04, 0.4), (0.08, 0.25)):
        falte += w * np.clip(1 - F.wert(P + N * d) / d, 0, 1)
        grat += w * np.clip(1 + F.wert(P - N * d) / d, 0, 1)
    return a, np.clip(falte * 2.1, 0, 1), np.clip(grat * 1.6, 0, 1)


def ablegen(name, P, T, N, bi, bw, M, kan, extra=None):
    from gemeinsam import AUS
    os.makedirs(AUS, exist_ok=True)
    d = {'n': int(len(P)), 'tris': int(len(T)), 'pos': np.round(P, 5).ravel().tolist(), 'idx': T.ravel().tolist(),
         'bi': np.asarray(bi).ravel().tolist(), 'bw': np.asarray(bw).ravel().tolist(), 'mask': np.round(np.stack(M, 1), 4).ravel().tolist(), 'kanaele': kan}
    if N is not None:
        d['nor'] = np.round(N, 4).ravel().tolist()
    if extra:
        d['extra'] = extra
    json.dump(d, open(os.path.join(AUS, name + '.json'), 'w'))
    print('%s: %d Ecken, %d Dreiecke' % (name, len(P), len(T)), P.min(0).round(3), P.max(0).round(3))


FARBEN = {'pelvis': (0.9, 0.3, 0.2), 'spine': (0.9, 0.8, 0.2), 'chest': (0.3, 0.8, 0.3), 'neck': (0.2, 0.8, 0.8), 'head': (0.9, 0.9, 0.9), 'halb': (1, 0, 1),
          'up': (0.2, 0.3, 1), 'fo': (0.9, 0.5, 0.1), 'ha': (0.5, 0.9, 0.1), 'th': (0.3, 0.6, 1), 'sh': (0.8, 0.3, 0.8), 'ft': (0.3, 0.3, 0.3)}


if __name__ == '__main__':
    TEIL = os.environ.get('TEIL', 'alles')
    TON = os.environ.get('TON')
    netze = []
    if TEIL in ('alles', 'hand'):
        FH = {}
        for art, fn, lo, hi in (('faust', bau_faust, (0, -0.12, -0.13), (0.62, 0.21, 0.16)), ('hand', bau_offen, (0, -0.2, -0.16), (0.62, 0.21, 0.18)), ('fuss', bau_fuss, (0, -0.03, -0.16), (0.62, 0.21, 0.3))):
            FH[art] = Koerperfeld(lo, hi, h=min(FEIN, 0.0035))
            fn(FH[art])
    if TEIL in ('alles', 'leib'):
        F = Koerperfeld((0, -0.02, -0.46), (1.02, 2.2, 0.52), h=FEIN)
        bau_leib(F)
        bau_arm(F)
        bau_bein(F)
        bau_furchen(F)
        print('Gitter', F.n, round(time.time() - T0, 1))
    if TEIL in ('alles', 'hand'):
        for k, (art, nah, fern) in enumerate((('faust', 760, 200), ('hand', 820, 220), ('fuss', 480, 140))):
            for name, z in ((art, nah), (art + '_fern', fern)):
                z = int(os.environ.get('ZIELH', z)) if name == art else z
                P, T, N, nag, a = vollnetz(FH[art], art, z)
                M = [nag, a]
                x = {'spitzen': [[*(q - A_(VX, 0, 0)).round(4).tolist(), *d.round(3).tolist()] for q, d in SPITZEN[art]]} if name == art else None
                null = np.zeros((len(P), 4), int)
                null[:, 0] = 0
                bw = np.zeros((len(P), 4), int)
                bw[:, 0] = 255
                ablegen('huene_' + name, P, T, N, null, bw, M, ['nagel', 'ao'], x)
                if name == art:
                    netze.append(ton1(P, T, N, dx=(k - 1) * 0.42, C=np.stack([a * (0.72 - 0.4 * nag), a * (0.62 - 0.4 * nag), a * (0.52 - 0.35 * nag)], 1)))
    if TEIL in ('alles', 'leib'):
        obj = halbnetz(F, 0)
        P, T = senke_halb(obj, int(os.environ.get('ZIEL', '2500')))
        N = feldnormalen(F, P)
        U = gewichte_leib(P, T)
        bi, bw = packe(U)
        a, fa, gr = masken(F, P, T, N)
        PF, TF = senke_halb(obj, 14000)
        from scipy.spatial import cKDTree
        baum = cKDTree(P)

        def uebertragen(Q):
            d, j = baum.query(Q, k=4)
            w = 1 / np.maximum(d, 1e-5) ** 2
            w /= w.sum(1)[:, None]
            return {k: (v[j] * w).sum(1) for k, v in U.items()}, lambda v: (v[j] * w).sum(1)
        m = masse(PF, uebertragen(PF)[0])
        print('Maße Arm', m['rarm'], 'Bein', m['rbein'])
        for z in m['leib']:
            print('  ', z)
        ablegen('huene', P, T, N, bi, bw, [a, fa, gr], ['ao', 'falte', 'grat'], {'mass': m})
        for name, z in (('huene_fern', 760), ('huene_schatten', 300)):
            Q, TQ = senke_halb(obj, z)
            UQ, um = uebertragen(Q)
            b1, b2 = packe(UQ)
            NQ = feldnormalen(F, Q, eps=0.02)
            ablegen(name, Q, TQ, NQ if name.endswith('fern') else None, b1, b2, [um(a), um(fa) * 0.6, um(gr) * 0.6], ['ao', 'falte', 'grat'])
        if TON:
            C = sum(np.outer(U[k], FARBEN[k]) for k in U) if os.environ.get('GEWICHT') else np.outer((0.45 + 0.6 * a) * (1 - 0.6 * fa) * (1 + 0.35 * gr) * (1 + 0.2 * N[:, 1]), (0.66, 0.56, 0.47))
            netze.append(ton1(np.concatenate([P, P * A_(-1, 1, 1)]), np.concatenate([T, T[:, ::-1] + len(P)]), np.concatenate([N, N * A_(-1, 1, 1)]), C=np.concatenate([C, C])))
        print('fertig', round(time.time() - T0, 1))
    if TON:
        json.dump({'netze': netze}, open(TON, 'w'))
