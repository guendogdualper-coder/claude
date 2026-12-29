# Köpfe der Bosse (seit 16.78): Riesenkopf mit echtem Gesicht und Totenschädel, je ein Netz aus einem Stück.
# Bis 16.77 waren die Köpfe aus Kugeln und Kästchen gesteckt (Kugelnase, Kugelohren, Kasten als Kiefer). Vorbild ist die
# Anatomie: Stirnbein mit Überaugenwulst, Augenhöhlen mit Lidern, Nasenrücken mit Flügeln, Jochbein, Lippen über einem
# offenen Mundspalt (der Kiefer kann sich öffnen), Kinn, Kaumuskel, Ohrmuschel. Der Schädel hat Höhlen, Nasenloch, Jochbogen,
# einzelne Zähne und einen eigenen Unterkiefer. Dazu ein Affenkopf (Yetis), ein Stierkopf (Minotauren) und ein
# Frauenkopf (Zauberinnen, Dämoninnen, Harpyien, Nagas).
# Kopfmaß: halbe Breite etwa 1, Kinn bei y = -1, Scheitel +1, Nase nach +z. Gerechnet wird mit dem Faktor 0,2 (wie der
# Körper huene.py). Nur die linke Hälfte wird gespeichert. js/bosse3d-koerper.js (bkoKopf3) verformt das Gesicht je Boss
# (Nase, Ohren, Kiefer, Stirn) mit weichen Reglern – so wird aus einem Netz ein Troll, ein Riese oder ein Ghul.
# Aufruf: python tools/blender/koepfe.py, danach BLENDER_ERGAENZEN=1 python3 tools/blender/nach-js.py
import os, sys, json, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import huene
from huene import Koerperfeld, masken, ablegen, ton1
from grossdrache import halbnetz, senke_halb, feldnormalen, A_
from gemeinsam import sstep

S = 0.2
FEIN = float(os.environ.get('FEIN', '0.0034'))


class Kopffeld(Koerperfeld):
    def e(self, c, r, k=0.0, w=(0, 0, 0), weg=False):
        """Ellipsoid in Kopfmaßen, w = Drehung in Grad um x, y, z."""
        a, b, g = np.radians(w)
        X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
        Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]])
        Z = np.array([[np.cos(g), -np.sin(g), 0], [np.sin(g), np.cos(g), 0], [0, 0, 1]])
        self.ellipsoid(A_(*c) * S, A_(*r) * S, k * S, Z @ Y @ X if any(w) else None, weg)

    def z(self, P, R, k=0.0, weg=False, k2=None):
        """Zug aus Kegeln durch die Punkte P mit den Radien R."""
        for i in range(len(P) - 1):
            self.kegel(A_(*P[i]) * S, A_(*P[i + 1]) * S, R[i] * S, R[i + 1] * S, (k if i == 0 or k2 is None else k2) * S, weg=weg)


def riese(F):
    F.e((0, 0.34, -0.14), (0.8, 0.72, 0.93))
    F.e((0, 0.05, 0.08), (0.8, 0.55, 0.72), k=0.12)
    F.e((0, -0.22, 0.24), (0.62, 0.72, 0.66), k=0.15)
    F.e((0, 0.52, 0.42), (0.6, 0.34, 0.45), k=0.2)
    # Kiefer mit Winkel, Kinn, Kaumuskel, Mundboden
    F.z([(0.6, -0.22, 0.08), (0.52, -0.66, 0.36), (0.2, -0.86, 0.72), (0, -0.88, 0.78)], [0.17, 0.17, 0.17, 0.17], k=0.14)
    F.e((0, -0.6, 0.36), (0.5, 0.34, 0.5), k=0.15)
    F.e((0.63, -0.36, 0.22), (0.14, 0.3, 0.22), k=0.1, w=(-18, 0, 6))
    F.e((0.1, -0.88, 0.86), (0.15, 0.14, 0.13), k=0.09)
    # Wangen, Jochbein, Schläfe
    F.e((0.38, -0.34, 0.58), (0.26, 0.32, 0.25), k=0.12)
    F.e((0.5, -0.06, 0.58), (0.27, 0.12, 0.23), k=0.14, w=(0, 38, -16))
    F.e((0.92, 0.32, 0.38), (0.15, 0.24, 0.27), k=0.16, weg=True)
    # Überaugenwulst, Nasenwurzel
    F.z([(0.04, 0.27, 0.9), (0.28, 0.31, 0.88), (0.54, 0.35, 0.7), (0.72, 0.24, 0.44)], [0.1, 0.125, 0.115, 0.07], k=0.17)
    F.e((0, 0.36, 0.72), (0.5, 0.2, 0.24), k=0.12)
    # Augenhöhlen
    F.e((0.36, 0.09, 0.98), (0.23, 0.15, 0.22), k=0.09, weg=True)
    F.e((0.2, 0.03, 1.02), (0.1, 0.11, 0.13), k=0.09, weg=True)
    # Lider über dem Augapfel, Tränensack
    F.z([(0.18, 0.09, 0.83), (0.26, 0.185, 0.87), (0.4, 0.205, 0.86), (0.55, 0.1, 0.74)], [0.025, 0.04, 0.045, 0.03], k=0.05)
    F.z([(0.18, 0.07, 0.83), (0.29, -0.015, 0.85), (0.42, -0.015, 0.82), (0.55, 0.08, 0.74)], [0.025, 0.035, 0.035, 0.03], k=0.05)
    F.z([(0.22, -0.11, 0.86), (0.36, -0.13, 0.83), (0.48, -0.05, 0.74)], [0.03, 0.045, 0.03], k=0.09)
    # Nase: Rücken mit Höcker, Kuppe, Flügel, Löcher
    F.z([(0, 0.24, 0.94), (0, 0.06, 1.06), (0, -0.12, 1.16)], [0.09, 0.105, 0.12], k=0.09)
    F.e((0, -0.15, 1.2), (0.16, 0.13, 0.14), k=0.06)
    F.e((0.155, -0.18, 1.07), (0.105, 0.095, 0.13), k=0.05, w=(0, 20, 0))
    F.e((0.085, -0.275, 1.12), (0.05, 0.05, 0.085), k=0.03, w=(0, 12, 0), weg=True)
    # Mund: Wölbung über den Zähnen, Lippen, Spalt bis tief in den Kopf
    F.e((0, -0.44, 0.74), (0.44, 0.3, 0.3), k=0.14)
    F.e((0, -0.68, 0.76), (0.3, 0.18, 0.24), k=0.12)
    F.z([(0, -0.415, 1.02), (0.12, -0.41, 1.01), (0.26, -0.455, 0.94), (0.37, -0.505, 0.83)], [0.045, 0.052, 0.045, 0.03], k=0.07)
    F.z([(0, -0.6, 1.0), (0.14, -0.595, 0.985), (0.27, -0.56, 0.915), (0.37, -0.515, 0.82)], [0.062, 0.062, 0.045, 0.03], k=0.07)
    F.e((0, -0.505, 0.78), (0.36, 0.03, 0.42), k=0.012, weg=True)
    # Falten: Nase zum Mundwinkel, Stirn, Zornfalte, Kinnfurche, Hals
    F.z([(0.24, -0.17, 1.02), (0.37, -0.34, 0.93), (0.47, -0.58, 0.77)], [0.022, 0.026, 0.022], k=0.07, weg=True)
    F.z([(0, 0.53, 0.98), (0.2, 0.56, 0.945), (0.4, 0.53, 0.86)], [0.02, 0.02, 0.01], k=0.1, weg=True)
    F.z([(0.07, 0.44, 1.02), (0.055, 0.24, 1.04)], [0.022, 0.028], k=0.06, weg=True)
    F.z([(0, -0.73, 0.98), (0.2, -0.71, 0.9)], [0.04, 0.03], k=0.07, weg=True)
    # Ohr: Muschel mit Rand, Höhlung, Läppchen, Knorpel davor
    F.e((0.87, 0.02, -0.12), (0.055, 0.25, 0.16), k=0.05, w=(-8, -28, 0))
    F.z([(0.85, 0.1, 0.02), (0.93, 0.25, -0.1), (0.97, 0.16, -0.26), (0.94, -0.05, -0.24), (0.87, -0.22, -0.1)], [0.035, 0.045, 0.045, 0.04, 0.05], k=0.03)
    F.e((0.955, 0.03, -0.1), (0.055, 0.13, 0.085), k=0.03, w=(-8, -28, 0), weg=True)
    F.e((0.84, -0.02, 0.03), (0.045, 0.055, 0.035), k=0.03)
    # Halsansatz
    F.z([(0, -0.35, -0.2), (0, -0.98, -0.12)], [0.6, 0.5], k=0.2)


def affe(F):
    """Yeti: fliehende Stirn mit Scheitelkamm, dicker Brauenbalken, breite flache Nase, vorgewölbte Schnauze, breites Maul."""
    F.e((0, 0.3, -0.18), (0.82, 0.74, 0.92))
    F.e((0, 0.78, -0.22), (0.26, 0.3, 0.6), k=0.24)
    F.e((0, 0.05, 0.1), (0.8, 0.6, 0.66), k=0.14)
    F.e((0, -0.32, 0.26), (0.7, 0.66, 0.62), k=0.16)
    # Brauenbalken, Schläfe, Jochbein
    F.z([(0, 0.29, 0.86), (0.3, 0.33, 0.86), (0.58, 0.3, 0.68), (0.76, 0.14, 0.4)], [0.13, 0.15, 0.14, 0.08], k=0.15)
    F.e((0.94, 0.36, 0.34), (0.15, 0.24, 0.27), k=0.16, weg=True)
    F.e((0.52, -0.08, 0.6), (0.27, 0.15, 0.22), k=0.13, w=(0, 34, -18))
    # Augenhöhlen mit Lidern
    F.e((0.32, 0.07, 0.99), (0.21, 0.14, 0.23), k=0.08, weg=True)
    F.z([(0.16, 0.08, 0.82), (0.25, 0.17, 0.86), (0.38, 0.18, 0.84), (0.51, 0.08, 0.73)], [0.025, 0.04, 0.045, 0.03], k=0.05)
    F.z([(0.16, 0.05, 0.82), (0.27, -0.03, 0.85), (0.39, -0.03, 0.82), (0.51, 0.06, 0.73)], [0.025, 0.038, 0.038, 0.03], k=0.05)
    F.z([(0.2, -0.13, 0.86), (0.34, -0.15, 0.83), (0.47, -0.08, 0.74)], [0.035, 0.05, 0.035], k=0.09)
    # Schnauze: breite Wölbung über den Zähnen
    F.e((0, -0.44, 0.78), (0.54, 0.4, 0.46), k=0.16)
    F.e((0, -0.4, 1.0), (0.4, 0.24, 0.24), k=0.14)
    # Nase: flacher Rücken, breite Flügel, große Löcher
    F.z([(0, 0.2, 0.9), (0, 0.0, 0.99)], [0.1, 0.1], k=0.1)
    F.e((0, -0.1, 1.1), (0.19, 0.1, 0.14), k=0.08)
    F.e((0.18, -0.13, 1.1), (0.13, 0.1, 0.13), k=0.05, w=(0, 24, -14))
    F.e((0.12, -0.15, 1.24), (0.075, 0.06, 0.1), k=0.03, w=(0, 10, -16), weg=True)
    F.z([(0, -0.24, 1.26), (0, -0.44, 1.26)], [0.02, 0.02], k=0.08, weg=True)
    # Kiefer
    F.z([(0.62, -0.26, 0.06), (0.56, -0.72, 0.34), (0.26, -0.94, 0.74), (0, -0.96, 0.84)], [0.19, 0.19, 0.19, 0.19], k=0.15)
    F.e((0, -0.76, 0.66), (0.46, 0.26, 0.42), k=0.14)
    F.e((0.64, -0.38, 0.2), (0.15, 0.32, 0.24), k=0.1, w=(-18, 0, 6))
    # Lippen, Spalt von Wange zu Wange
    F.z([(0, -0.53, 1.18), (0.16, -0.525, 1.15), (0.34, -0.56, 1.0), (0.47, -0.59, 0.8)], [0.05, 0.055, 0.05, 0.03], k=0.07)
    F.z([(0, -0.68, 1.12), (0.17, -0.675, 1.09), (0.34, -0.645, 0.95), (0.47, -0.6, 0.79)], [0.07, 0.07, 0.05, 0.03], k=0.07)
    F.e((0, -0.6, 0.86), (0.47, 0.032, 0.44), k=0.012, weg=True)
    # Falten
    F.z([(0.26, -0.12, 1.02), (0.44, -0.32, 0.9), (0.58, -0.6, 0.7)], [0.024, 0.03, 0.026], k=0.08, weg=True)
    F.z([(0.07, 0.4, 1.0), (0.05, 0.2, 1.02)], [0.024, 0.03], k=0.07, weg=True)
    F.z([(0, 0.12, 1.06), (0.14, 0.06, 1.02)], [0.016, 0.012], k=0.06, weg=True)
    # Ohr klein und rund
    F.e((0.87, 0.04, -0.12), (0.05, 0.17, 0.12), k=0.05, w=(-8, -28, 0))
    F.z([(0.86, 0.1, -0.02), (0.92, 0.19, -0.1), (0.94, 0.08, -0.22), (0.88, -0.08, -0.14)], [0.03, 0.04, 0.04, 0.04], k=0.03)
    F.e((0.94, 0.05, -0.1), (0.05, 0.09, 0.06), k=0.03, w=(-8, -28, 0), weg=True)
    F.z([(0, -0.35, -0.2), (0, -0.98, -0.12)], [0.66, 0.6], k=0.2)


def stier(F):
    """Stierkopf: breites Stirnbein zwischen den Hornzapfen, langer Nasenrücken, seitliche Augen, feuchtes Maul mit Nüstern."""
    F.e((0, 0.3, -0.12), (0.74, 0.64, 0.8))
    F.e((0, 0.66, 0.06), (0.62, 0.26, 0.36), k=0.18)
    F.z([(0.42, 0.68, 0.0), (0.76, 0.72, -0.02)], [0.24, 0.2], k=0.12)
    # Gesicht nach vorn unten
    F.z([(0, 0.34, 0.42), (0, 0.06, 0.82), (0, -0.24, 1.18)], [0.5, 0.41, 0.33], k=0.2)
    F.z([(0, 0.56, 0.5), (0, 0.22, 0.98), (0, -0.1, 1.36)], [0.24, 0.17, 0.15], k=0.14)
    F.e((0.3, 0.42, 0.52), (0.26, 0.26, 0.24), k=0.16)
    # Tränenrinne und Wangenleiste
    F.z([(0.58, 0.04, 0.5), (0.42, -0.14, 0.9), (0.33, -0.26, 1.1)], [0.1, 0.07, 0.05], k=0.15)
    # Kaumuskel, Unterkiefer, Kehle
    F.e((0.4, -0.2, 0.3), (0.26, 0.5, 0.42), k=0.16, w=(-28, 0, 6))
    F.z([(0.44, -0.5, 0.22), (0.32, -0.68, 0.62), (0.14, -0.72, 1.04), (0, -0.71, 1.18)], [0.17, 0.13, 0.12, 0.13], k=0.12)
    F.e((0, -0.5, 0.42), (0.36, 0.3, 0.5), k=0.16)
    F.e((0.14, -0.4, 0.86), (0.27, 0.26, 0.46), k=0.16)
    # Augen seitlich, darüber der Brauenbogen
    F.z([(0.34, 0.5, 0.72), (0.56, 0.5, 0.64), (0.72, 0.32, 0.42)], [0.09, 0.115, 0.08], k=0.1)
    F.e((0.64, 0.25, 0.72), (0.16, 0.13, 0.17), k=0.07, w=(0, 40, 0), weg=True)
    F.z([(0.46, 0.27, 0.76), (0.55, 0.355, 0.72), (0.66, 0.33, 0.6), (0.7, 0.25, 0.5)], [0.025, 0.045, 0.045, 0.03], k=0.05)
    F.z([(0.46, 0.24, 0.76), (0.57, 0.15, 0.7), (0.67, 0.16, 0.58), (0.7, 0.23, 0.5)], [0.025, 0.04, 0.04, 0.03], k=0.05)
    # Maul: breiter Nasenspiegel, Nüstern mit dickem Rand
    F.e((0, -0.34, 1.32), (0.39, 0.27, 0.26), k=0.14)
    F.e((0, -0.28, 1.5), (0.27, 0.17, 0.1), k=0.08)
    F.e((0.25, -0.24, 1.42), (0.16, 0.14, 0.14), k=0.07, w=(0, 26, -24))
    F.e((0.25, -0.235, 1.56), (0.1, 0.07, 0.12), k=0.035, w=(0, 26, -28), weg=True)
    F.z([(0, -0.36, 1.64), (0, -0.52, 1.6)], [0.022, 0.02], k=0.06, weg=True)
    # Lippen, Spalt, Kinn
    F.z([(0, -0.51, 1.5), (0.18, -0.5, 1.45), (0.33, -0.51, 1.25), (0.38, -0.51, 1.0)], [0.06, 0.06, 0.05, 0.03], k=0.07)
    F.z([(0, -0.65, 1.4), (0.16, -0.645, 1.36), (0.3, -0.6, 1.18), (0.37, -0.54, 0.98)], [0.085, 0.08, 0.055, 0.03], k=0.08)
    F.e((0, -0.572, 1.22), (0.42, 0.028, 0.42), k=0.012, weg=True)
    F.e((0, -0.76, 1.2), (0.17, 0.1, 0.16), k=0.08)
    # Falten über der Nase und am Auge
    for t in (0.0, 0.1, 0.2):
        F.z([(0, 0.06 - t * 1.1, 1.24 + t), (0.16, 0.02 - t * 1.1, 1.18 + t), (0.27, -0.08 - t * 0.9, 1.06 + t)], [0.014, 0.016, 0.01], k=0.05, weg=True)
    F.z([(0.14, 0.5, 0.86), (0.1, 0.22, 1.08)], [0.03, 0.02], k=0.09, weg=True)
    # Ohr: Blatt, waagerecht unter dem Horn, vorn ausgehöhlt
    F.z([(0.68, 0.4, -0.16), (0.94, 0.38, -0.2), (1.2, 0.28, -0.22), (1.42, 0.16, -0.2)], [0.1, 0.15, 0.13, 0.03], k=0.08)
    F.e((1.1, 0.29, -0.06), (0.24, 0.085, 0.1), k=0.05, w=(0, 0, -22), weg=True)
    F.z([(0, -0.2, -0.28), (0, -0.95, -0.24)], [0.64, 0.6], k=0.22)


def frau(F):
    """Frauenkopf: glatte Stirn, weiche Wangen, mandelförmige Augen, schmale Nase, volle Lippen, kleines Kinn."""
    F.e((0, 0.35, -0.12), (0.76, 0.69, 0.88))
    F.e((0, 0.06, 0.1), (0.7, 0.56, 0.67), k=0.15)
    F.e((0, 0.42, 0.42), (0.6, 0.44, 0.44), k=0.24)
    F.e((0, -0.22, 0.34), (0.52, 0.56, 0.54), k=0.18)
    # Kiefer schmal und weich, kleines Kinn
    F.z([(0.5, -0.16, 0.1), (0.36, -0.52, 0.36), (0.14, -0.74, 0.66), (0, -0.76, 0.71)], [0.13, 0.12, 0.11, 0.11], k=0.18)
    F.e((0, -0.52, 0.4), (0.38, 0.3, 0.46), k=0.18)
    F.e((0, -0.775, 0.765), (0.115, 0.09, 0.09), k=0.12)
    # Wangen voll, Jochbein weich, Schläfe
    F.e((0.34, -0.22, 0.58), (0.25, 0.28, 0.24), k=0.17)
    F.e((0.44, -0.28, 0.36), (0.2, 0.3, 0.28), k=0.18)
    F.e((0.45, -0.02, 0.56), (0.22, 0.13, 0.19), k=0.17, w=(0, 38, -14))
    F.e((0.93, 0.38, 0.42), (0.12, 0.24, 0.26), k=0.2, weg=True)
    # flacher Brauenbogen, Augenhöhlen, Lider mit höherem äußerem Winkel
    F.z([(0.14, 0.285, 0.79), (0.3, 0.325, 0.77), (0.48, 0.29, 0.64)], [0.05, 0.055, 0.04], k=0.18)
    F.e((0.35, 0.085, 0.95), (0.21, 0.12, 0.175), k=0.1, weg=True)
    F.z([(0.165, 0.045, 0.795), (0.25, 0.155, 0.835), (0.39, 0.185, 0.815), (0.56, 0.125, 0.69)], [0.018, 0.03, 0.034, 0.026], k=0.05)
    F.z([(0.165, 0.035, 0.795), (0.28, -0.028, 0.82), (0.42, -0.006, 0.785), (0.56, 0.11, 0.69)], [0.018, 0.024, 0.024, 0.022], k=0.055)
    # Nase
    F.z([(0, 0.25, 0.83), (0, 0.06, 0.915), (0, -0.1, 1.02)], [0.06, 0.056, 0.062], k=0.1)
    F.e((0, -0.13, 1.045), (0.084, 0.072, 0.082), k=0.05)
    F.e((0.08, -0.165, 0.975), (0.05, 0.046, 0.07), k=0.04, w=(0, 20, 0))
    F.e((0.044, -0.21, 1.0), (0.026, 0.024, 0.045), k=0.02, w=(0, 12, 0), weg=True)
    # Mund: volle Lippen mit Amorbogen, Spalt
    F.e((0, -0.41, 0.72), (0.32, 0.27, 0.25), k=0.16)
    F.z([(0, -0.375, 0.965), (0.07, -0.357, 0.96), (0.165, -0.39, 0.91), (0.25, -0.432, 0.825)], [0.034, 0.044, 0.034, 0.016], k=0.045)
    F.z([(0, -0.515, 0.945), (0.1, -0.51, 0.927), (0.185, -0.477, 0.878), (0.25, -0.442, 0.815)], [0.058, 0.053, 0.036, 0.016], k=0.045)
    F.e((0, -0.443, 0.77), (0.25, 0.019, 0.35), k=0.01, weg=True)
    F.z([(0, -0.235, 1.0), (0, -0.32, 0.985)], [0.012, 0.016], k=0.05, weg=True)
    F.z([(0, -0.635, 0.925), (0.1, -0.625, 0.885)], [0.018, 0.012], k=0.1, weg=True)
    # Ohr klein und fein
    F.e((0.775, 0.04, -0.1), (0.045, 0.19, 0.12), k=0.05, w=(-8, -28, 0))
    F.z([(0.755, 0.1, 0.0), (0.82, 0.2, -0.08), (0.85, 0.12, -0.2), (0.83, -0.04, -0.18), (0.775, -0.15, -0.08)], [0.028, 0.034, 0.034, 0.03, 0.036], k=0.03)
    F.e((0.84, 0.05, -0.08), (0.045, 0.1, 0.07), k=0.03, w=(-8, -28, 0), weg=True)
    F.z([(0, -0.35, -0.2), (0, -0.98, -0.12)], [0.44, 0.35], k=0.2)


# Mundspalt je Kopf: Höhe, Tiefe (z), ab der die Ebene zum Kiefergelenk ansteigt, Steigung, halbe Breite
SPALT = {'riese': (-0.505, 0.82, 0.42, 0.36), 'affe': (-0.6, 0.86, 0.44, 0.46), 'stier': (-0.572, 1.0, 0.46, 0.4), 'frau': (-0.443, 0.79, 0.42, 0.25)}


def kiefer(P, name):
    """Anteil des Unterkiefers: unter der Ebene vom Kiefergelenk durch den Mundspalt; an den Lippen scharf, an der Wange weich."""
    Q = P / S
    y0, z0, st, _ = SPALT[name]
    h = (y0 + st * (z0 - Q[:, 2]).clip(0, 2)) - Q[:, 1]
    weich = 0.03 + 0.26 * sstep(0.3, 0.55, np.abs(Q[:, 0])) + 0.2 * sstep(0.45, 0.0, Q[:, 2])
    w = sstep(-weich, weich, h)
    return w * sstep(-0.35, 0.12, Q[:, 2])


def schaedel(F):
    """Schädel ohne Unterkiefer."""
    F.e((0, 0.36, -0.12), (0.8, 0.72, 0.97))
    F.e((0, 0.5, 0.38), (0.58, 0.36, 0.5), k=0.15)
    F.e((0, -0.24, 0.42), (0.42, 0.4, 0.46), k=0.1)
    F.e((0.62, -0.12, -0.2), (0.16, 0.24, 0.24), k=0.1)
    F.z([(0.05, 0.22, 0.88), (0.3, 0.29, 0.86), (0.56, 0.2, 0.68), (0.62, 0.02, 0.6)], [0.09, 0.1, 0.09, 0.075], k=0.08)
    F.z([(0.62, 0.02, 0.6), (0.5, -0.17, 0.7), (0.3, -0.25, 0.78)], [0.075, 0.1, 0.1], k=0.05)
    F.z([(0.6, -0.1, 0.56), (0.76, -0.1, 0.3), (0.74, -0.06, -0.02)], [0.075, 0.055, 0.06], k=0.05)
    F.e((0.8, 0.2, 0.36), (0.13, 0.26, 0.26), k=0.08, weg=True)
    F.e((0.34, 0.04, 0.86), (0.215, 0.19, 0.42), k=0.05, w=(0, 8, -8), weg=True)
    F.z([(0, 0.16, 0.9), (0, -0.02, 0.98)], [0.07, 0.05], k=0.04)
    F.e((0.055, -0.17, 0.95), (0.075, 0.15, 0.3), k=0.025, w=(0, 0, 16), weg=True)
    F.e((0.52, -0.42, 0.46), (0.14, 0.16, 0.24), k=0.06, weg=True)
    F.z([(0, -0.42, 0.8), (0.24, -0.42, 0.76), (0.42, -0.42, 0.56), (0.47, -0.4, 0.34)], [0.1, 0.1, 0.095, 0.09], k=0.05)
    for i in range(6):
        x = 0.052 + i * 0.094 - 0.008 * i * i * (i > 2)
        z = 0.87 - 1.05 * x * x - 0.075 * max(0, i - 2)
        r = (0.05, 0.047, 0.05, 0.052, 0.056, 0.056)[i]
        F.z([(x * 0.94, -0.45, z - 0.03), (x * 0.96, (-0.68, -0.665, -0.69, -0.65, -0.63, -0.61)[i], z)], [r * 0.9, r * 0.86], k=0.022 if i else 0.012)
        F.z([(x + 0.05, -0.36, z + 0.03), (x + 0.05, -0.5, z + 0.05)], [0.02, 0.02], k=0.03, weg=True)
    F.z([(0.25, 0.86, 0.35), (0.31, 0.7, 0.56), (0.24, 0.6, 0.72), (0.33, 0.46, 0.82)], [0.016, 0.02, 0.018, 0.014], k=0.03, weg=True)
    F.z([(0, 1.06, -0.1), (0, 0.98, 0.25)], [0.012, 0.012], k=0.03, weg=True)
    F.z([(0.1, 1.0, -0.18), (0.45, 0.86, -0.2), (0.72, 0.5, -0.16)], [0.013, 0.013, 0.013], k=0.03, weg=True)


def schaedel_kiefer(F):
    F.z([(0.6, -0.16, 0.08), (0.57, -0.56, 0.08), (0.46, -0.9, 0.34), (0.2, -1.02, 0.68), (0, -1.03, 0.76)], [0.065, 0.095, 0.1, 0.105, 0.115], k=0.05)
    F.e((0.08, -1.05, 0.8), (0.14, 0.09, 0.09), k=0.05)
    F.z([(0, -0.93, 0.76), (0.24, -0.92, 0.7), (0.42, -0.88, 0.5), (0.48, -0.82, 0.28)], [0.085, 0.085, 0.085, 0.085], k=0.05)
    for i in range(6):
        x = 0.048 + i * 0.09 - 0.007 * i * i * (i > 2)
        z = 0.82 - 1.05 * x * x - 0.07 * max(0, i - 2)
        F.z([(x * 0.96, (-0.74, -0.74, -0.745, -0.73, -0.71, -0.69)[i], z), (x * 0.96, -0.9, z - 0.02)], [0.042, 0.05], k=0.02 if i else 0.012)


def bauen(name, fn, nah, fern, lo, hi):
    F = Kopffeld(A_(*lo) * S, A_(*hi) * S, h=FEIN)
    fn(F)
    K = None
    if name == 'schaedel':
        K = Kopffeld(A_(*lo) * S, A_(*hi) * S, h=FEIN)
        schaedel_kiefer(K)
        oben = F.d.copy()
        F.d = np.minimum(F.d, K.d)
        F2 = Kopffeld(A_(*lo) * S, A_(*hi) * S, h=FEIN)
        F2.d = oben
    # nur die äußere Fläche (Lufteinschlüsse weg)
    obj = halbnetz(F, 0, glatt=1)
    netze = []
    for z, art in ((nah, ''), (fern, '_fern')):
        P, T = senke_halb(obj, z)
        N = feldnormalen(F, P, eps=None if not art else 0.012)
        if K is None:
            w = kiefer(P, name)
        else:
            w = (K.wert(P) < F2.wert(P)) * 1.0
        a, fa, gr = masken(F, P, T, N, dist=0.09, strahlen=64)
        Q = P / S
        lippe = np.zeros(len(P))
        if K is None:
            y0, z0, _, bx = SPALT[name]
            d = np.abs(Q[:, 1] - y0)
            lippe = sstep(0.15, 0.07, d) * sstep(bx, bx - 0.08, Q[:, 0]) * sstep(z0 - 0.02, z0 + 0.08, Q[:, 2])
            if name == 'stier':
                # Nasenspiegel und Lippen feucht und dunkel
                lippe = np.maximum(lippe, sstep(1.34, 1.46, Q[:, 2] + 0.25 * (Q[:, 1] + 0.3)))
        b8 = np.zeros((len(P), 4), int)
        b8[:, 1] = np.round(w * 255)
        b8[:, 0] = 255 - b8[:, 1]
        bi = np.zeros((len(P), 4), int)
        bi[:, 0], bi[:, 1] = 5, 6
        bi[b8 == 0] = 0
        bi[:, 0] = np.where(b8[:, 0] > 0, 5, 0)
        ablegen('kopf_' + name + art, P / S, T, N, bi, b8, [a, fa, gr, lippe], ['ao', 'falte', 'grat', 'lippe'])
        if not art:
            grund = A_(0.72, 0.56, 0.47) if K is None else A_(0.86, 0.82, 0.7)
            C = np.outer((0.35 + 0.7 * a) * (1 - 0.6 * fa) * (1 + 0.3 * gr) * (1 + 0.2 * N[:, 1]), grund)
            C = C * (1 - lippe[:, None] * A_(0.1, 0.35, 0.3))
            if os.environ.get('GEWICHT'):
                C = np.stack([0.2 + 0.8 * w, 0.4 * a, 1 - w], 1)
            netze.append(ton1(np.concatenate([P, P * A_(-1, 1, 1)]), np.concatenate([T, T[:, ::-1] + len(P)]), np.concatenate([N, N * A_(-1, 1, 1)]), C=np.concatenate([C, C])))
    return netze


if __name__ == '__main__':
    t0 = time.time()
    WAS = os.environ.get('WAS', 'riese,schaedel,affe,stier,frau').split(',')
    alle = []
    for name, fn, nah, fern in (('riese', riese, 1300, 280), ('schaedel', schaedel, 1400, 300), ('affe', affe, 1150, 260), ('stier', stier, 1150, 260), ('frau', frau, 1150, 260)):
        if name in WAS:
            n = bauen(name, fn, int(os.environ.get('ZIEL', nah)), fern, (0, -1.25, -1.2), (1.55 if name == 'stier' else 1.2, 1.25, 1.75 if name == 'stier' else 1.45))
            alle.append((name, n))
        print(name, round(time.time() - t0, 1))
    if os.environ.get('TON'):
        for name, n in alle:
            json.dump({'netze': n}, open(os.environ['TON'] + '-' + name + '.json', 'w'))
