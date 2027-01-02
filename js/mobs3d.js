// ============================================================================================================
// Gewöhnliche Monster in 3D (seit 16.80): Körper aus einem Stück und die weiche Bewegung der Bosse
//
// Bisher bestanden Oger, Yetis, Trolle und Golems aus Kugeln und Röhren; jede Bewegung lief als fester Ablauf und
// sprang von einer Haltung in die nächste. Jetzt stehen sie auf demselben Muskelmodell wie die Bosse
// (bosse3d-koerper.js: Leib, Hände, Füße und Köpfe aus Blender) und bewegen sich mit derselben Federung
// (bosse3d.js: Gewicht, Trägheit, Atem, Blick, Ausholen und Ausschwingen) – nur schlanker gebaut, weil viele von
// ihnen zugleich im Bild sind.
//
// GMO3[id] = Plan: gestalt (GMO_F3: Gelenke, Leib, Maße), kopf (GMO_KOPF3), haut (haut, fell, fels), Farben, Schalter
// für Zubehör, zusatz(Q) für das Besondere der Art, def (GMO_DEF3: Bewegung und Angriffe), h (Höhe in der Welt).
// Einbau: buildMonster3 (drei-figuren.js) fragt gmoPlan3 zuerst, syncMonster3 bewegt mit gmoAnim3, syncCorpse3 mit
// gmoCorpse3. Kopien einer Art (Rissmonster, rlCloneType) finden ihren Plan über MONSTER_TYPES[id].vorlage.
// Doku: docs/mobs-koerper.md
// ============================================================================================================
const GMO3 = {};
// aus > 0: die früheren Körper bauen (die Zuschauer im Turm sind fertige Bilder davon, tribuene-bild.js)
const GMO_SCHALTER3 = { aus: 0 };
function gmoPlan3(id) {
  if (GMO_SCHALTER3.aus) return null;
  if (GMO3[id]) return GMO3[id];
  const t = MONSTER_TYPES[id];
  return (t && t.vorlage && GMO3[t.vorlage]) || null;
}

// --- Gestalten ------------------------------------------------------------------------------------------------
// J Gelenke (bsBipJ3), rows Leib (Höhe, Mitte z, halbe Breite, vorn, hinten), arm und leg Halbmesser von der Schulter bis
// zum Handgelenk bzw. von der Hüfte bis zum Knöchel, hand Größe der Hand, head Mitte des Kopfs, hs seine Größe, H Höhe
const GMO_F3 = {
  // Oger: riesiger Bauch auf kurzen Beinen, dicke Arme, der kleine Kopf sitzt tief zwischen den Schultern
  oger: {
    J: { hipY: 0.86, hipX: 0.26, kneeY: 0.48, ankleY: 0.12, footL: 0.28, waistY: 1.12, chestY: 1.44, shY: 1.7, shX: 0.55, neckY: 1.81, headY: 1.89, headZ: 0.38, hunch: 0.2, upper: 0.54, fore: 0.5, hand: 0.22, armOut: 0.17, jaw: [0.03, -0.01] },
    H: 2.28, hand: 0.15, head: [0, 2.05, 0.46], hs: 0.19, bulk: 1.3, bauch: [0.92, 1.42, 0.95],
    rows: [[0.72, 0, 0.3, 0.22, 0.24], [0.84, 0.01, 0.38, 0.32, 0.29], [0.91, 0.03, 0.46, 0.46, 0.32], [1.0, 0.06, 0.55, 0.57, 0.34], [1.12, 0.08, 0.6, 0.62, 0.35], [1.26, 0.1, 0.59, 0.58, 0.35], [1.4, 0.12, 0.55, 0.47, 0.34], [1.54, 0.14, 0.53, 0.36, 0.34], [1.68, 0.17, 0.52, 0.29, 0.35], [1.8, 0.21, 0.39, 0.2, 0.3], [1.9, 0.25, 0.2, 0.13, 0.16]],
    arm: [0.2, 0.2, 0.165, 0.185, 0.14], leg: [0.27, 0.23, 0.18, 0.18, 0.15]
  },
  // Yeti: breite, runde Schultern, Arme bis zu den Knien, krumme kurze Beine, kaum Hals
  yeti: {
    J: { hipY: 0.86, hipX: 0.24, kneeY: 0.47, ankleY: 0.12, footL: 0.3, waistY: 1.1, chestY: 1.42, shY: 1.73, shX: 0.58, neckY: 1.86, headY: 1.94, headZ: 0.38, hunch: 0.28, upper: 0.6, fore: 0.56, hand: 0.24, armOut: 0.12, jaw: [0.03, -0.01] },
    H: 2.32, hand: 0.16, head: [0, 2.1, 0.5], hs: 0.19, bulk: 1.3,
    rows: [[0.72, 0, 0.27, 0.2, 0.22], [0.86, 0.02, 0.35, 0.28, 0.26], [1.02, 0.06, 0.39, 0.33, 0.28], [1.2, 0.11, 0.44, 0.34, 0.31], [1.4, 0.17, 0.53, 0.34, 0.35], [1.6, 0.22, 0.61, 0.31, 0.38], [1.78, 0.26, 0.58, 0.25, 0.38], [1.91, 0.3, 0.37, 0.17, 0.28], [1.99, 0.33, 0.21, 0.12, 0.16]],
    arm: [0.215, 0.21, 0.175, 0.2, 0.15], leg: [0.25, 0.22, 0.17, 0.17, 0.14]
  },
  // Ghul: hager und tief gebeugt, der Kopf hängt weit vor, lange dünne Arme mit Krallen
  ghul: {
    J: { hipY: 0.98, hipX: 0.17, kneeY: 0.54, ankleY: 0.12, footL: 0.3, waistY: 1.2, chestY: 1.44, shY: 1.67, shX: 0.41, neckY: 1.8, headY: 1.85, headZ: 0.46, hunch: 0.32, upper: 0.57, fore: 0.6, hand: 0.26, armOut: 0.1, jaw: [0.03, -0.01] },
    H: 2.14, hand: 0.125, head: [0, 1.97, 0.58], hs: 0.17, bulk: 0.9,
    rows: [[0.84, 0, 0.2, 0.15, 0.17], [0.98, 0, 0.24, 0.17, 0.18], [1.12, 0.03, 0.21, 0.14, 0.16], [1.26, 0.08, 0.23, 0.15, 0.18], [1.42, 0.16, 0.32, 0.21, 0.25], [1.58, 0.23, 0.39, 0.21, 0.28], [1.72, 0.28, 0.36, 0.17, 0.26], [1.82, 0.34, 0.2, 0.12, 0.16], [1.9, 0.4, 0.13, 0.1, 0.11]],
    arm: [0.12, 0.11, 0.085, 0.09, 0.065], leg: [0.16, 0.14, 0.095, 0.09, 0.07]
  },
  // Troll: lang und schlaksig, Hängebauch, runder Rücken
  troll: {
    J: { hipY: 1.02, hipX: 0.2, kneeY: 0.56, ankleY: 0.12, footL: 0.32, waistY: 1.24, chestY: 1.5, shY: 1.75, shX: 0.48, neckY: 1.88, headY: 1.95, headZ: 0.36, hunch: 0.27, upper: 0.58, fore: 0.56, hand: 0.24, armOut: 0.1, jaw: [0.03, -0.01] },
    H: 2.3, hand: 0.145, head: [0, 2.1, 0.47], hs: 0.175, bulk: 1.05,
    rows: [[0.88, 0, 0.25, 0.19, 0.2], [1.02, 0.02, 0.32, 0.28, 0.22], [1.16, 0.06, 0.35, 0.35, 0.23], [1.32, 0.11, 0.37, 0.32, 0.26], [1.5, 0.18, 0.46, 0.29, 0.31], [1.66, 0.23, 0.51, 0.27, 0.33], [1.81, 0.27, 0.45, 0.21, 0.31], [1.92, 0.31, 0.21, 0.14, 0.17], [2.0, 0.35, 0.14, 0.11, 0.11]],
    arm: [0.165, 0.165, 0.125, 0.14, 0.1], leg: [0.2, 0.18, 0.13, 0.125, 0.095]
  },
  // Stier: mächtige Brust und Nacken, schmale Hüfte, Beine auf Hufen
  stier: {
    J: { hipY: 1.04, hipX: 0.2, kneeY: 0.58, ankleY: 0.16, footL: 0.2, waistY: 1.28, chestY: 1.52, shY: 1.81, shX: 0.55, neckY: 1.95, headY: 2.02, headZ: 0.34, hunch: 0.22, upper: 0.52, fore: 0.48, hand: 0.22, armOut: 0.12, jaw: [0.03, -0.01] },
    H: 2.42, hand: 0.13, head: [0, 2.13, 0.5], hs: 0.175, bulk: 1.15,
    rows: [[0.9, 0, 0.24, 0.18, 0.19], [1.04, 0, 0.3, 0.22, 0.21], [1.2, 0.03, 0.31, 0.24, 0.21], [1.36, 0.07, 0.38, 0.28, 0.24], [1.54, 0.13, 0.51, 0.33, 0.3], [1.72, 0.18, 0.61, 0.32, 0.35], [1.88, 0.22, 0.54, 0.26, 0.36], [2.0, 0.26, 0.34, 0.2, 0.3], [2.1, 0.3, 0.22, 0.16, 0.2]],
    arm: [0.195, 0.195, 0.145, 0.165, 0.12], leg: [0.24, 0.2, 0.14, 0.13, 0.1]
  },
  // Riese: aufrecht und muskulös, breite Brust, langer Bart
  riese: {
    J: { hipY: 1.08, hipX: 0.21, kneeY: 0.6, ankleY: 0.13, footL: 0.28, waistY: 1.34, chestY: 1.6, shY: 1.89, shX: 0.52, neckY: 2.03, headY: 2.12, headZ: 0.18, hunch: 0.12, upper: 0.54, fore: 0.5, hand: 0.21, armOut: 0.1, jaw: [0.03, -0.01] },
    H: 2.5, hand: 0.13, head: [0, 2.26, 0.24], hs: 0.17, bulk: 1.1,
    rows: [[0.94, 0, 0.25, 0.19, 0.2], [1.08, 0, 0.32, 0.24, 0.23], [1.26, 0.02, 0.33, 0.25, 0.21], [1.44, 0.04, 0.38, 0.27, 0.23], [1.62, 0.08, 0.5, 0.3, 0.27], [1.8, 0.1, 0.57, 0.28, 0.29], [1.95, 0.11, 0.47, 0.22, 0.28], [2.06, 0.13, 0.2, 0.14, 0.16], [2.15, 0.15, 0.14, 0.11, 0.11]],
    arm: [0.185, 0.19, 0.14, 0.155, 0.115], leg: [0.22, 0.2, 0.14, 0.135, 0.1]
  },
  // Fels: Golem mit wuchtigen Schultern, Fäusten bis zu den Knien und kurzen Säulenbeinen, der Kopf sitzt tief dazwischen
  fels: {
    J: { hipY: 0.8, hipX: 0.28, kneeY: 0.45, ankleY: 0.13, footL: 0.28, waistY: 1.04, chestY: 1.36, shY: 1.69, shX: 0.68, neckY: 1.82, headY: 1.88, headZ: 0.34, hunch: 0.24, upper: 0.56, fore: 0.56, hand: 0.27, armOut: 0.12, jaw: [0.03, -0.01] },
    H: 2.2, hand: 0.19, head: [0, 1.99, 0.42], hs: 0.18, bulk: 1.45,
    rows: [[0.66, 0, 0.33, 0.25, 0.25], [0.82, 0, 0.42, 0.32, 0.3], [0.98, 0.03, 0.46, 0.37, 0.32], [1.14, 0.07, 0.5, 0.4, 0.33], [1.32, 0.13, 0.59, 0.41, 0.37], [1.52, 0.18, 0.67, 0.38, 0.41], [1.7, 0.22, 0.64, 0.3, 0.4], [1.84, 0.27, 0.4, 0.2, 0.3], [1.93, 0.3, 0.23, 0.14, 0.18]],
    arm: [0.235, 0.225, 0.19, 0.255, 0.2], leg: [0.3, 0.27, 0.21, 0.23, 0.19]
  },
  // Standbild: Golem wie ein aufrechter Wächter gebaut (Tempel, Sonnenkoloss)
  standbild: {
    J: { hipY: 1.02, hipX: 0.23, kneeY: 0.57, ankleY: 0.14, footL: 0.28, waistY: 1.27, chestY: 1.54, shY: 1.85, shX: 0.57, neckY: 1.99, headY: 2.07, headZ: 0.16, hunch: 0.1, upper: 0.54, fore: 0.52, hand: 0.24, armOut: 0.11, jaw: [0.03, -0.01] },
    H: 2.44, hand: 0.155, head: [0, 2.2, 0.2], hs: 0.17, bulk: 1.2,
    rows: [[0.88, 0, 0.27, 0.21, 0.21], [1.02, 0, 0.34, 0.26, 0.24], [1.2, 0.02, 0.35, 0.27, 0.23], [1.38, 0.04, 0.42, 0.3, 0.26], [1.56, 0.08, 0.54, 0.33, 0.3], [1.74, 0.1, 0.61, 0.31, 0.32], [1.9, 0.11, 0.53, 0.24, 0.31], [2.01, 0.12, 0.26, 0.16, 0.19], [2.1, 0.14, 0.17, 0.12, 0.13]],
    arm: [0.2, 0.195, 0.155, 0.185, 0.145], leg: [0.25, 0.22, 0.165, 0.17, 0.135]
  }
};
for (const k in GMO_F3) GMO_F3[k].P = bsBipJ3(GMO_F3[k].J);

// --- Köpfe ----------------------------------------------------------------------------------------------------
// Q = { b, A, AH (Kopfrahmen), id, C (Plan), K0 (Mitte), KS (Größe), F, J, P, rows, fern }; Rückgabe ort(x, y, z, kiefer)
const GMO_REGLER3 = {
  // Oger: flache Stirn, schwere Brauen, Knollennase, breiter Unterkiefer mit Unterbiss, kleine Fledermausohren
  oger: [
    [0, 0.8, 0, 1, 0.5, 1, 0.88, 0.75, 0.95, 0, -0.1, -0.02], [0, 0.32, 0.85, 0.9, 0.22, 0.38, 1.12, 1.25, 1.12, 0, -0.05, 0.08], [0, -0.12, 1.12, 0.32, 0.32, 0.36, 1.45, 0.85, 0.75, 0, 0.03, -0.06],
    [0, -0.7, 0.65, 0.95, 0.42, 0.6, 1.24, 1.1, 1.12, 0, -0.02, 0.12], [0, -0.5, 1, 0.5, 0.18, 0.25, 1.35, 1.1, 1, 0, 0, 0.04], [0.95, 0.12, -0.12, 0.2, 0.32, 0.3, 1.1, 1.1, 1.1, 0.16, 0.12, -0.08]
  ],
  // Ghul: eingefallene Wangen, keine Nase, vorgeschobener schmaler Kiefer mit breitem Maul, lange Ohren
  ghul: [
    [0, -0.12, 1.12, 0.3, 0.34, 0.36, 0.85, 0.7, 0.2, 0, 0.1, -0.24], [0.55, -0.24, 0.62, 0.3, 0.34, 0.36, 0.95, 1, 0.9, -0.16, 0, -0.07], [0, -0.72, 0.7, 0.6, 0.4, 0.5, 0.9, 1.15, 1.12, 0, -0.06, 0.14],
    [0, -0.5, 1, 0.5, 0.18, 0.3, 1.55, 1.25, 1.05, 0, 0, 0.05], [0, 0.32, 0.85, 0.85, 0.2, 0.35, 1.02, 1.3, 1.12, 0, 0, 0.05], [0.9, 0.05, -0.1, 0.2, 0.36, 0.32, 1.1, 1.3, 1.3, 0.1, 0.1, -0.06],
    [1.0, 0.3, -0.16, 0.2, 0.22, 0.22, 1, 1.1, 1, 0.42, 0.42, -0.3], [0, 0.62, -0.35, 1, 0.6, 0.8, 0.94, 1.04, 1.08, 0, 0.02, -0.06]
  ],
  // Golem: breiter Kiefer, schwere Brauen, platte Nase, flacher Schädel ohne Ohren
  golem: [
    [0, 0.85, 0, 1.2, 0.5, 1.2, 1.12, 0.62, 1.06, 0, -0.14, 0], [0, 0.33, 0.85, 0.95, 0.22, 0.38, 1.18, 1.35, 1.2, 0, -0.03, 0.1], [0, -0.12, 1.12, 0.34, 0.34, 0.36, 1.35, 0.75, 0.5, 0, 0.04, -0.12],
    [0, -0.68, 0.55, 1.1, 0.42, 0.75, 1.34, 1.08, 1.16, 0, -0.02, 0.12], [0.95, 0, -0.12, 0.24, 0.5, 0.4, 0.5, 0.4, 0.45, -0.2, 0, 0], [0.62, -0.1, 0.6, 0.35, 0.3, 0.4, 1.12, 1, 1.05, 0.04, 0, 0.02]
  ],
  // Riese: hohe Stirn, gerade Nase, schmalere Wangen – ein altes, ernstes Gesicht
  riese: [[0, 0.7, 0.2, 1, 0.5, 0.9, 0.96, 1.06, 1, 0, 0.04, 0], [0.62, -0.5, 0.3, 0.4, 0.4, 0.5, 0.95, 1, 1, -0.05, 0, 0], [0, -0.12, 1.12, 0.26, 0.32, 0.3, 0.88, 1.1, 0.95, 0, 0, -0.02]]
};
// Horn in Bögen, mit Rillen und dunkler Spitze. pts im Maß des Rahmens AH
function gmoHorn3(AH, key, pts, r, C, o = {}) {
  bkoZug3(AH, key, pts, (v) => r * (1 - v * 0.95) * (1 + 0.06 * Math.sin(v * 44) * (1 - v)), o.seg || 14, o.rad || 8, {
    col: (v) => mixColor(mixColor(C.horn, C.hornTip || lighter(C.horn, 0.2), Math.min(1, v * 1.4)), '#1c130c', 0.6 * hautStufe3(0.8, 1, v)),
    gew: () => [[o.bone == null ? BB3.head : o.bone, 1]], haut: 0, shine: 0.35, noShadow: o.noShadow, zu: 1
  });
}
const GMO_KOPF3 = {
  oger(Q) {
    const { A, AH, C, K0, KS, id } = Q, ort = bkoKopf3(A, 'riese', K0, KS, C, { regler: GMO_REGLER3.oger });
    bkoAugen3(AH, ort, C.eye, { s: 0.1 });
    bkoZaehne3(AH, ort, C.tooth || '#d8ccaa', { n: 5 });
    bkoHauer3(AH, ort, C.tusk || '#e4d8b8', { l: 0.62, x: 0.34, r: 0.11 });
    const h = ort(0, 0.6, 0.72);
    gmoHorn3(AH, id + ':horn', [[0, h[1] - 0.1, h[2] - 0.12], [0, h[1] + 0.22, h[2] + 0.3], [0.02, h[1] + 0.66, h[2] + 0.52], [0.04, h[1] + 1.12, h[2] + 0.46]], 0.22, C);
    return ort;
  },
  affe(Q) {
    // Affengesicht mit Fell ringsum (wie die Yeti-Bosse), Eckzähne, Stirnschopf
    const { A, AH, C, K0, KS } = Q, hb = BB3.head, jb = BB3.jaw;
    const ort = bkoKopf3(A, 'affe', K0, KS * 1.02, Object.assign({}, C, { skin: C.face, skinTop: C.faceTop || lighter(C.face, 0.2), skinD: darker(C.face, 0.5), skinF: darker(C.face, 0.15), skinB: null }), {
      haar: C.fur, lippe: darker(C.face, 0.4), haut: 0.25,
      kappe: (x, y, z) => { const e = Math.hypot(x / 0.74, (y + 0.16) / (y > -0.16 ? 0.6 : 0.78)); return Math.max(hautStufe3(0.9, 1.06, e), hautStufe3(0.36, 0.2, z)) * (x > 0.86 && Math.abs(y - 0.05) < 0.2 ? 0 : 1); }
    });
    bkoAugen3(AH, ort, C.eye, { s: 0.105, p: [0.325, 0.07, 0.82] });
    bkoZaehne3(AH, (x, y, z, k) => ort(x, y - 0.1, z + 0.12, k), C.tusk, { breit: 0.62, n: 5 });
    for (const sx of [-1, 1]) {
      const a = ort(sx * 0.3, -0.72, 0.98), z = ort(sx * 0.33, -0.36, 1.1);
      AH(tube3([a, [z[0] * 1.04, (a[1] + z[1]) / 2, z[2] + 0.03], z], 0.075, 0.008, 6, 5), C.tusk, { bone: jb, top: lighter(C.tusk, 0.2), shine: 0.5, noShadow: true });
    }
    // Schopf rings um das Gesicht, Backenbart
    const T = [], n = Q.fern ? 7 : 12;
    for (let k = 0; k < n; k++) {
      const a = (k / (n - 1) - 0.5) * 3.5;
      T.push([[Math.sin(a) * 0.86, 0.3 + Math.cos(a) * 0.52, Math.cos(a) * 0.28 - 0.06], [Math.sin(a) * 0.9, 0.55, -0.55], [Math.sin(a), 0.5, 0.25], 0.62, 0.15, hb]);
      if (k % 2) T.push([[Math.sin(a) * 0.7, 0.44 + Math.cos(a) * 0.46, -0.3], [Math.sin(a) * 0.6, 0.35, -0.9], [Math.sin(a), 0.7, -0.2], 0.62, 0.16, hb]);
    }
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) T.push([[sx * (0.78 - 0.1 * k), -0.2 - k * 0.27, 0.4 - k * 0.02], [sx * 0.55, -1, 0.05], [sx, 0.1, 0.5], 0.5, 0.13, k ? jb : hb]);
    gmoLocken3(AH, T, C.fur, C.furTop, { schwer: 0.2, welle: 0.1 });
    return ort;
  },
  ghul(Q) {
    const { A, AH, C, K0, KS } = Q, hb = BB3.head, jb = BB3.jaw, ort = bkoKopf3(A, 'riese', K0, KS, C, { regler: GMO_REGLER3.ghul, offen: 0.12, lippe: darker(C.skin, 0.5) });
    bkoAugen3(AH, ort, C.eye, { s: 0.105, dunkel: '#120c08', wut: 0.1 });
    // Nasenschlitze, dann ein Maul voller schiefer Zähne
    for (const sx of [-1, 1]) AH(ball(6), '#1a110c', { bone: hb, p: ort(sx * 0.09, -0.06, 0.95), s: [0.045, 0.09, 0.05], r: [0, 0, sx * 0.3], mat: 'face', noShadow: true });
    if (!Q.fern) for (let k = 0; k < 7; k++) {
      const x = (k - 3) * 0.1, z = 0.94 - 1.0 * x * x, g = 1 + 0.5 * bkoZufall3(k + 3);
      bsSpike3(AH, 0.17 * g, 0.05, C.tooth, ort(x, -0.45, z), [0.06 * Math.sin(k * 4), -1, 0.08], { bone: hb, seg: 4, noShadow: true });
      bsSpike3(AH, 0.16 * g, 0.048, C.tooth, ort(x * 0.96, -0.56, z - 0.02, 1), [0.08 * Math.sin(k * 3), 1, 0.2], { bone: jb, seg: 4, noShadow: true });
    }
    return ort;
  },
  troll(Q) {
    const { A, AH, C, K0, KS } = Q, hb = BB3.head, ort = bkoKopf3(A, 'troll', K0, KS, C);
    bkoAugen3(AH, ort, C.eye);
    bkoZaehne3(AH, ort, C.tusk, { n: 5 });
    bkoHauer3(AH, ort, C.tusk, { l: 0.56, x: 0.3, r: 0.1 });
    const e = ort(0.93, -0.2, -0.12);
    AH(torus3(0.14, 0.035, Math.PI * 2, 4, 9), C.gold || '#c8962a', { bone: hb, p: [e[0] + 0.03, e[1] - 0.06, e[2]], r: [0, Math.PI / 2, 0], shine: 1, noShadow: true });
    for (const [x, y, z, s] of [[0.5, 0.6, 0.62, 0.07], [-0.46, -0.24, 0.8, 0.06]]) AH(ball(6), darker(C.skin, 0.15), { bone: hb, p: ort(x, y, z), s, noShadow: true });
    // Haarkamm von der Stirn bis in den Nacken
    const L = [];
    for (let k = 0; k < (C.glatze ? 0 : 13); k++) {
      const t = k / 12, a = -0.75 + 2.5 * t, x = 0.1 * Math.sin(k * 2.3);
      L.push({ p: [K0[0] + x * KS, K0[1] + (0.12 + 0.9 * Math.cos(a)) * KS, K0[2] + (-0.12 - 0.9 * Math.sin(a)) * KS], d: [x * 2, 0.9 - 0.7 * t, -0.35 - 0.5 * t], l: (0.95 - 0.25 * Math.abs(t - 0.4)) * KS, b: 0.2 * KS, bone: hb, ton: bkoZufall3(k + 4), w: 0.35 });
    }
    if (L.length) bkoStraehnen3(A, L, { col: C.hair, hell: C.hairTop || lighter(C.hair, 0.25), schwer: 0.5, mitte: K0 });
    return ort;
  },
  stier(Q) {
    const { A, AH, C, K0, KS, id } = Q, hb = BB3.head, ort = bkoKopf3(A, 'stier', K0, KS, C, { lippe: C.snout, glanz: 0.12 });
    bkoAugen3(AH, ort, C.eye, { s: 0.092, p: [0.575, 0.255, 0.6], wut: 0.1 });
    if (C.ring) AH(torus3(0.2, 0.045, Math.PI * 2, 4, 14), C.ring, { bone: hb, p: [0, -0.5, 1.62], r: [0.2, 0, 0], shine: 1, noShadow: true });
    for (const sx of [-1, 1]) gmoHorn3(AH, id + ':horn' + sx, [[sx * 0.62, 0.7, -0.02], [sx * 1.15, 0.8, 0.0], [sx * 1.68, 0.98, 0.24], [sx * 1.92, 1.42, 0.62], [sx * 1.84, 1.84, 0.9]].slice(0, C.hornAb === sx ? 4 : 5), 0.26, C, { seg: 14, rad: 8 });
    const L = [];
    for (let k = 0; k < 9; k++) {
      const x = ((k % 3) - 1) * 0.26 + 0.05 * Math.sin(k * 2.1), z = 0.34 - Math.floor(k / 3) * 0.26, w = ort(x, 0.86 - 0.2 * x * x, z);
      L.push({ p: [K0[0] + w[0] * KS, K0[1] + w[1] * KS, K0[2] + w[2] * KS], d: [x * 1.4, 0.35, 1], l: 0.62 * KS, b: 0.15 * KS, bone: hb, ton: bkoZufall3(k), w: 0.5 });
    }
    bkoStraehnen3(A, L, { col: C.hair, hell: C.hairTop || lighter(C.hair, 0.25), schwer: 0.55, mitte: K0 });
    return ort;
  },
  riese(Q) {
    const { A, AH, C, K0, KS, J, rows } = Q, ort = bkoKopf3(A, 'riese', K0, KS, C, { regler: GMO_REGLER3.riese, haar: C.hair || C.beard });
    bkoMaehne3(A, ort, K0, KS, { hair: C.hair || C.beard, hairTop: C.hairTop || C.beard2 }, { lang: C.haarLang || 2.2, rows, yS: J.shY + 0.08 });
    bkoBrauen3(A, ort, K0, KS, C.beard, C.beard2, 0.4);
    bkoAugen3(AH, ort, C.eye);
    bkoBart3(A, ort, K0, KS, { beard: C.beard, beard2: C.beard2 }, { lang: C.bartLang || 2.9, rows, yS: J.shY + 0.06, schnurr: true });
    return ort;
  },
  golem(Q) {
    const { A, AH, C, K0, KS } = Q, ort = bkoKopf3(A, 'golem', K0, KS * 1.04, Object.assign(bkoSteinC3(C), { risse: C.risse == null ? 0.6 : C.risse }), C.gestalt === 'fels' ? { regler: GMO_REGLER3.golem } : undefined);
    bkoAugen3(AH, ort, C.eye, { s: 0.14, dunkel: darker(C.stone, 0.6), wut: 0.3 });
    if (C.mund !== false) AH(ball(8), C.vein || C.eye, { bone: BB3.jaw, p: ort(0, -0.52, 0.6), s: [0.42, 0.09, 0.34], mat: 'glow', noShadow: true });
    return ort;
  }
};

// --- Zubehör --------------------------------------------------------------------------------------------------
// Baumkeule: krummer Stamm mit Rinde und Aststümpfen, unten mit Leder umwickelt. G = Griffpunkt der rechten Hand
function gmoKeule3(A, id, G, k, C) {
  const bn = BB3.haR, W = (x, y, z) => [G[0] + x * k, G[1] + y * k, G[2] + z * k], holz = C.keule || '#6a4a2e';
  const dick = (v) => (0.048 + 0.115 * hautStufe3(0.22, 0.9, v) + 0.012 * Math.sin(v * 17) * v) * k * Math.sqrt(Math.max(0.02, Math.min(1, (1 - v) / 0.05))) * Math.sqrt(Math.max(0.02, Math.min(1, v / 0.03)));
  bkoZug3(A, id + ':keule', [W(0, 0, -0.3), W(0.012, 0.012, 0.06), W(-0.02, 0.025, 0.42), W(0.02, -0.015, 0.8), W(0, 0.02, 1.12)], dick, 15, 9, {
    col: (v, a) => { const m = gdrRausch3(Math.cos(a) * 3 + 5, Math.sin(a) * 3, v * 9); return v < 0.3 ? mixColor(C.leder || '#3a281a', '#1c120a', 0.5 + 0.5 * Math.sin(v * 95)) : mixColor(darker(holz, 0.42), lighter(holz, 0.16), Math.min(1, m * 1.1) * (v > 0.95 ? 0.4 : 1)); },
    gew: () => [[bn, 1]], haut: 0, shine: 0.06, zu: 1
  });
  for (const [z, a, l, r] of [[0.5, 0.6, 0.15, 0.05], [0.68, 2.6, 0.17, 0.055], [0.82, 4.4, 0.16, 0.055], [0.95, 1.6, 0.14, 0.045]]) {
    const d = [Math.cos(a), Math.sin(a), 0.35], p = W(0, 0, z), q = dick((z + 0.3) / 1.42) * 0.7;
    bsSpike3(A, l * k, r * k, C.stachel || darker(holz, 0.2), [p[0] + d[0] * q, p[1] + d[1] * q, p[2]], d, { bone: bn, seg: 5, shine: C.stachel ? 0.7 : 0.05, noShadow: true });
  }
}
// Behauener Felsbrocken in der Feinheit der gewöhnlichen Monster
const gmoFels3 = (i) => bkoFels3(i, GEO3_LOD < 1 ? 0 : 1);
// Kristall (sechsseitig, bqoKristall3) und Druse: p Fuß, d Richtung, l Länge, r Dicke
function gmoKristall3(A, p, d, l, r, C, bone, i) {
  const n = Math.hypot(d[0], d[1], d[2]) || 1;
  bqoKristall3(A, p, [d[0] / n, d[1] / n, d[2] / n], l, r, C, bone, i);
}
// Punkt genau auf der Haut (seit 16.81): in der Höhe y vom Innern des Leibs in Richtung w (0 vorn, π hinten) bis zur Haut,
// dazu ab Abstand. Ohne Treffer oder am Arm gilt die glatte Form der rows
function gmoHaut3(Q, y, w, ab = 0.012) {
  const g = Q.leib, p = g.attributes.position.array, ix = g.index.array, zc = bkoStuetz3(Q.rows, y, 1), dx = Math.sin(w), dz = Math.cos(w), r = bsTorsoAt3(Q.rows, y, w, 1), glatt = Math.hypot(r[0], r[2] - zc);
  let best = 1e9;
  for (let k = 0; k < ix.length; k += 3) {
    const a = ix[k] * 3, b = ix[k + 1] * 3, c = ix[k + 2] * 3, ya = p[a + 1] > y, yb = p[b + 1] > y, yc = p[c + 1] > y;
    if (ya === yb && yb === yc) continue;
    // Schnitt des Dreiecks mit der Höhe y: eine Strecke; wo trifft der Strahl sie?
    const e = ya === yb ? c : ya === yc ? b : a, f = e === a ? b : a, h = e === c ? b : c, s = (y - p[e + 1]) / (p[f + 1] - p[e + 1]), t = (y - p[e + 1]) / (p[h + 1] - p[e + 1]);
    const x0 = p[e] + (p[f] - p[e]) * s, z0 = p[e + 2] + (p[f + 2] - p[e + 2]) * s - zc, x1 = p[e] + (p[h] - p[e]) * t, z1 = p[e + 2] + (p[h + 2] - p[e + 2]) * t - zc;
    const q0 = x0 * dz - z0 * dx, q1 = x1 * dz - z1 * dx;
    if (q0 * q1 > 0 || q0 === q1) continue;
    const m = q0 / (q0 - q1), l = (x0 + (x1 - x0) * m) * dx + (z0 + (z1 - z0) * m) * dz;
    if (l > 0.02 && l < best) best = l;
  }
  if (best > glatt * 1.3) best = glatt * 1.05;
  return [dx * (best + ab), y, zc + dz * (best + ab)];
}
// Erster Treffer eines Strahls (Anfang o, Richtung d) auf dem Leib, null ohne Treffer
function gmoStrahl3(Q, o, d) {
  const g = Q.leib, p = g.attributes.position.array, ix = g.index.array;
  let best = 1e9;
  for (let k = 0; k < ix.length; k += 3) {
    const a = ix[k] * 3, b = ix[k + 1] * 3, c = ix[k + 2] * 3;
    const e1x = p[b] - p[a], e1y = p[b + 1] - p[a + 1], e1z = p[b + 2] - p[a + 2], e2x = p[c] - p[a], e2y = p[c + 1] - p[a + 1], e2z = p[c + 2] - p[a + 2];
    const hx = d[1] * e2z - d[2] * e2y, hy = d[2] * e2x - d[0] * e2z, hz = d[0] * e2y - d[1] * e2x, q = e1x * hx + e1y * hy + e1z * hz;
    if (q > -1e-12 && q < 1e-12) continue;
    const sx = o[0] - p[a], sy = o[1] - p[a + 1], sz = o[2] - p[a + 2], u = (sx * hx + sy * hy + sz * hz) / q;
    if (u < 0 || u > 1) continue;
    const wx = sy * e1z - sz * e1y, wy = sz * e1x - sx * e1z, wz = sx * e1y - sy * e1x, v = (d[0] * wx + d[1] * wy + d[2] * wz) / q;
    if (v < 0 || u + v > 1) continue;
    const t = (e2x * wx + e2y * wy + e2z * wz) / q;
    if (t > 0.01 && t < best) best = t;
  }
  return best > 1e8 ? null : [o[0] + d[0] * best, o[1] + d[1] * best, o[2] + d[2] * best];
}
// Schlinge um den Hals (Kette, Schnur): über den Trapezmuskel, hinten im Nacken, vorn bis zur Höhe tief; weit halbe Breite
function gmoSchlinge3(Q, weit, tief, n, ab = 0.012) {
  const { J, rows } = Q, z0 = bkoStuetz3(rows, J.shY + 0.08, 1), P = [], T = gmoStrahl3(Q, [weit, 2.6, z0], [0, -1, 0]) || [weit, J.neckY, z0];
  for (let k = 0; k <= n; k++) {
    const w = Math.PI + (k / n) * Math.PI * 2, c = Math.cos(w), x = weit * Math.sin(w), y = T[1] - (c > 0 ? (T[1] - tief) * Math.pow(c, 1.25) : 0.05 * c * c), h = Math.abs(c) < 0.12 ? null : gmoStrahl3(Q, [x, y, bkoStuetz3(rows, y, 1)], [0, 0, c > 0 ? 1 : -1]);
    P.push(h ? [h[0], h[1] + ab * 0.5, h[2] + (c > 0 ? ab : -ab)] : [x, T[1] + ab, z0 + c * 0.1]);
  }
  return P;
}
// Reif um den Leib in der Höhe y(w): liegt auf der Haut und spannt sich gerade über Mulden
function gmoReif3(Q, hoehe, n, ab, sp = 3) {
  const P = [];
  for (let k = 0; k < n; k++) { const w = Math.PI + (k / n) * Math.PI * 2; P.push(gmoHaut3(Q, hoehe(w), w, ab)); }
  for (let i = 0; i < sp; i++) {
    const O = P.map((p) => p.slice());
    for (let k = 0; k < n; k++) {
      const a = O[(k + n - 1) % n], b = O[(k + 1) % n], zc = bkoStuetz3(Q.rows, O[k][1], 1), r = Math.hypot(O[k][0], O[k][2] - zc), x = (a[0] + b[0]) / 2, z = (a[2] + b[2]) / 2 - zc, q = Math.hypot(x, z);
      if (q > r) { P[k][0] *= q / r; P[k][2] = zc + (O[k][2] - zc) * (q / r); }
    }
  }
  P.push(P[0].slice());
  return P;
}
// Gurt schräg über Brust und Rücken
function gmoGurt3(A, key, J, rows, sx, col, o = {}) {
  const fern = GEO3_LOD < 1, n = fern ? 26 : 18, pts = [];
  for (let i = 0; i <= n; i++) {
    const w = (i / n) * Math.PI * 2, y = J.chestY + 0.02 + (J.shY - 0.03 - J.chestY) * Math.cos(w) * 1.1 - (o.tief || 0) * (1 - Math.cos(w)) * 0.5;
    pts.push(bsTorsoAt3(rows, y, sx * (Math.PI / 2 - w), fern ? 1.08 : 1.06));
  }
  bkoZug3(A, key, pts, () => o.r || 0.045, n, 5, { platt: 0.4, col: (v, a) => mixColor(col, lighter(col, 0.25), 0.5 + 0.5 * Math.sin(a)), gew: (v, p) => { const k = hautStufe3(J.waistY, J.chestY, p.y); return [[BB3.chest, k], [BB3.spine, 1 - k]]; }, haut: 0, shine: 0.15, noShadow: true });
}

// --- Bauer ----------------------------------------------------------------------------------------------------
const GMO_HAUT3 = {
  haut: {},
  fell: { hautArt: 'fell', hautMass: 2.5, hautKraft: 0.5, hautHoch: 1, muskel: 0.75, hautStd: 0.8 },
  fels: { hautArt: 'fels', hautMass: 1.6, hautKraft: 1.1, hautStd: 0.8 },
  eis: { hautArt: 'fels', hautMass: 1.5, hautKraft: 0.9, glanz: 0.6, hautStd: 0.7 }
};
function gmoHuene3(b, id, C) {
  const A = adder(b, null), F = GMO_F3[C.gestalt], { J, P, rows } = F, { rig } = bsBipRig3(J), fern = GEO3_LOD < 1, B = F.bulk;
  const HA = Object.assign({}, GMO_HAUT3[C.haut || 'haut']), stein = HA.hautArt === 'fels', fell = HA.hautArt === 'fell';
  if (C.risse) HA.risse = C.risse;
  if (C.muskel != null) HA.muskel = C.muskel;
  if (F.bauch) HA.bauch = F.bauch;
  let leib = null;
  bsBipBody3(id, Object.assign((g, c, o) => { leib = leib || g; A(g, c, o); }, { b }), J, P, Object.assign({
    neu: 1, kuppe: 0.8, rock: fell || stein || !C.schurz ? 0 : [J.hipY + 0.05, J.hipY - 0.26 * B], hand: F.hand, fuss: C.hufe ? 0 : F.leg[4] * 9.4, C, rows, arm: F.arm, leg: F.leg,
    torsoCol: C.torso, skinTop: C.torsoTop || C.skinTop, armCol: C.armCol || C.skin, legCol: C.legCol || C.skin, shade: 0.3
  }, HA));
  const KS = F.hs * (C.kopfK || 1), K0 = F.head, AH = bsLocal3(b, K0, 0, 0, 0, KS);
  const Q = { b, A, AH, id, C, K0, KS, F, J, P, rows, fern, B, HA, leib, ort: null, an: (y, a, k = 1) => bsTorsoAt3(rows, y, a, k), kn: (y) => (y > J.chestY - 0.1 ? BB3.chest : y > J.waistY - 0.1 ? BB3.spine : BB3.pelvis) };
  Q.ort = GMO_KOPF3[C.kopf](Q);
  // Gürtel und Schurz (Fell oder Leder), dazu Stoffbahnen vorn und hinten
  if (C.belt) {
    const y = J.hipY + 0.05, v = gmoHaut3(Q, y, 0, 0.02 * B), G = gmoReif3(Q, () => y, 20, 0.014 * B, 4);
    bkoZug3(A, id + ':guertel', G, () => 0.05 * B, 24, 6, { platt: 0.5, col: (u, a) => mixColor(C.belt, lighter(C.belt, 0.22), 0.5 + 0.5 * Math.sin(a + 0.6)), gew: () => [[BB3.pelvis, 1]], haut: 0.2, shine: 0.25, noShadow: true });
    if (C.schnalle) {
      A(cyl3(0.058, 0.066, 0.035, 10), darker(C.schnalle, 0.35), { bone: BB3.pelvis, p: [0, y, v[2] + 0.05], r: [Math.PI / 2, 0, 0], shine: 0.8, noShadow: true, haut: 0 });
      A(torus3(0.066, 0.017, Math.PI * 2, 4, fern ? 8 : 14), C.schnalle, { bone: BB3.pelvis, p: [0, y, v[2] + 0.062], shine: 1, noShadow: true, haut: 0 });
    }
    if (C.schurz) bkoSchurz3(A, id, J, rows, F.leg, { y, lang: (C.schurzL || 0.32) * B, col: C.schurz, kamm: C.schurzTop || lighter(C.schurz, 0.16), saum: 0.5, falten: 9, nu: 30, nv: 4, haut: C.schurzFell ? 1 : 0.3, sat: J.hipX * 9 });
    if (C.bahn) for (const hinten of [0, 1]) bkoBahn3(A, id + ':bahn', J, rows, F.leg, { y, hinten, lang: (C.bahnL || 0.46) * B, breit: 0.44, nu: 10, nv: 6, col: C.bahn, rand: C.bahnRand || darker(C.bahn, 0.35), sat: 2 + hinten });
  }
  // Hände und Füße
  for (const sx of [-1, 1]) {
    bsHand3(A, sx, P, F.hand * (C.handK || 1), C.handCol || C.skin, { neu: 1, haut: C.handHaut, stumpf: C.handStumpf, art: C.handArt ? C.handArt[sx > 0 ? 0 : 1] : C.faust ? 'faust' : C.keule || C.waffe ? (sx < 0 || C.waffeL ? 'faust' : 'hand') : 'hand', C: C.handCol ? Object.assign({}, C, HA, { skin: C.handCol, skinTop: lighter(C.handCol, 0.15), skinD: null, skinF: null }) : Object.assign({}, C, HA), top: C.skinTop, claw: fern ? null : C.krallen || null, clawL: C.krallenL });
    if (C.stulpe && (C.stulpe !== 'links' || sx > 0)) {
      const [, fb] = bsArmB3(sx), S = P[sx];
      bkoStulpe3(A, fb, bsLerp3(S.E, S.W, 0.36), bsLerp3(S.E, S.W, 0.92), F.arm[3] * 1.0, F.arm[4] * (C.stulpeK || 1.14), { col: C.band, top: C.bandTop || lighter(C.band, 0.25), shine: C.bandGlanz || 0.3, haut: 0.3, kante: C.bandKante });
    }
    if (C.hufe) bkoHuf3(A, sx, P[sx].A, F.leg[4] * 1.1, C);
    else if (C.stiefel) bkoStiefel3(A, sx, P[sx].K, P[sx].A, F.leg[4] * 0.98, C.stiefel, { hoch: J.kneeY * 0.62, stulpe: C.stulpen ? 0 : 1 });
    else bkoFuss3(A, sx, P, J, C.fussCol ? { skin: C.fussCol, skinTop: C.skinTop } : C, { s: F.leg[4] * 9.4, breit: C.fussB || 1.25, claw: fern ? null : C.krallen || null });
  }
  // die Faust ist um einen Griff geschlossen: ohne Waffe die Öffnung füllen
  if (C.faust) {
    const g = lathe3('gmo:griff', [[0, -1], [0.62, -0.94], [0.92, -0.76], [1, -0.4], [1, 0.4], [0.92, 0.76], [0.62, 0.94], [0, 1]], fern ? 6 : 10), h = F.hand;
    for (const sx of [-1, 1]) A(g, C.skinF || C.skin, { bone: bsArmB3(sx)[2], p: bsLerp3(P[sx].W, P[sx].Hd, 0.5), r: [Math.PI / 2, 0, 0], s: [h * 0.4, h * 0.7, h * 0.4], top: C.skin, shade: 0.3, haut: 0.6, noShadow: true });
  }
  if (C.zusatz) C.zusatz(Q);
  // Waffe ohne die Struktur der Haut
  if (C.keule) {
    if (!stein) b.hautStd = 0;
    gmoKeule3(A, id, bsLerp3(P[-1].W, P[-1].Hd, 0.5), C.keuleK || 1, C);
  }
  return { rig, J, height: F.H };
}
// Punkte, auf denen ein Gefallener liegt (bsAuflage3): Vorderseite des Leibs, Hände, Kopf
function gmoAuflage3(F) {
  const { J, P } = F;
  return F.auflage || (F.auflage = {
    p: F.rows.filter((r) => r[0] > J.hipY - 0.12 && r[0] < J.neckY).map((r) => [r[0] > J.chestY - 0.1 ? BB3.chest : r[0] > J.waistY - 0.1 ? BB3.spine : BB3.pelvis, [0, r[0], r[1] + r[3] * 0.97]]),
    arm: F.arm[2] * 0.9, hand: F.hand * 0.55, handP: [1, -1].map((sx) => bsLerp3(P[sx].W, P[sx].Hd, 0.6)), kopf: F.hs * 0.95, kopfP: F.head
  });
}
// Aufruf aus buildMonster3: Modell mit Bewegung, Haut und Größe
function gmoBaue3(b, id, G, v) {
  const t = MONSTER_TYPES[id] || {}, res = (G.bau || gmoHuene3)(b, G.id, G, v);
  Object.assign(res, { family: 'gmo', def3: G.def, mob3: G.id, noFlair: true, durch: true, auflage: G.gestalt ? gmoAuflage3(GMO_F3[G.gestalt]) : null });
  if (b.haut3) { const h = b.haut3; res.hautArt = h.art; res.litMat = () => hautMat3(h); }
  // (Drachen haben eigene Lider und Augenknochen)
  if (!res.gd) bsEyeBones3(b, res);
  res.style = attackStyle(id);
  res.scale = (G.h / res.height) * (t.lookScale || 1);
  return res;
}

// --- Besonderheiten der Arten (zusatz) ------------------------------------------------------------------------
// Fell aus spitzen, weich beleuchteten Locken (bkoStraehnen3). list: [p Wurzel, d Richtung, n Flächennormale, Länge, halbe Breite, Knochen];
// jede Stelle bekommt ein kleines Büschel. o: bund (Locken je Büschel), col, hell, schwer, haut
function gmoLocken3(A, list, col, hell, o = {}) {
  // tief: Wurzel in der Haut; das ferne Netz des Leibs ist gröber, dort beginnen sie auf der Haut
  const fern = GEO3_LOD < 1, tief = fern ? 0.014 : -0.012, bund = fern ? Math.min(2, o.bund || 3) : o.bund || 3, L = [], N = new THREE.Vector3(), D = new THREE.Vector3(), X = new THREE.Vector3();
  list.forEach(([p, d, n, l, br, bone], k) => {
    N.set(n[0], n[1], n[2]).normalize();
    D.set(d[0], d[1], d[2]).normalize();
    X.crossVectors(N, D).normalize();
    for (let e = 0; e < bund; e++) {
      const v = bund > 1 ? e / (bund - 1) - 0.5 : 0, z = (q) => bkoZufall3(k * 7 + e + q), s = v * br * 1.9;
      L.push({
        p: [p[0] + N.x * tief + X.x * s, p[1] + N.y * tief + X.y * s, p[2] + N.z * tief + X.z * s], n: [N.x, N.y, N.z], d: [D.x + X.x * v * 0.5 + (z(3) - 0.5) * 0.2, D.y, D.z + X.z * v * 0.5 + (z(5) - 0.5) * 0.2],
        l: l * (1 - 0.3 * Math.abs(v) - 0.22 * z(1)), b: br * (0.8 + 0.4 * z(2)), bone, ton: z(4), w: o.welle == null ? 0.14 : o.welle
      });
    }
  });
  bkoStraehnen3(A, L, { col, hell, schwer: o.schwer == null ? 0.3 : o.schwer, haut: o.haut == null ? 0.5 : o.haut, spitz: 1, weich: 0.8, wurzel: 0.72, mat: 'face', mitte: [0, 0, 0] });
}
// Fellkleid der Yetis: lange Zotteln über Schultern, Rücken, Hüften, Unterarmen und Waden, vorn kürzer
function gmoFellkleid3(Q) {
  const { A, C, F, J, P, rows, fern } = Q, T = [], pi = Math.PI;
  const reihe = (y, n, l, von, bis, k, br = 0.042) => {
    if (fern) n = Math.ceil(n * 0.6);
    for (let i = 0; i < n; i++) {
      // Höhe leicht versetzt, damit keine gerade Kante entsteht
      const w = von + ((i + (k % 2) * 0.5) / Math.max(1, n - 0.5)) * (bis - von), h = y + (bkoZufall3(i * 5 + k * 11) - 0.5) * 0.13, q = bsTorsoAt3(rows, h, w, 0.97), q2 = bsTorsoAt3(rows, h - 0.14, w, 0.97), v = Math.max(0, Math.cos(w));
      // Richtung: an der Haut entlang nach unten, die Spitze ein wenig ab
      T.push([q, [(q2[0] - q[0]) / 0.14 + Math.sin(w) * 0.16, -1, (q2[2] - q[2]) / 0.14 + Math.cos(w) * 0.16], [Math.sin(w), 0.15, Math.cos(w)], l * (1 - 0.3 * v) * (0.7 + 0.6 * bkoZufall3(i * 3 + k)), fern ? br * 1.4 : br, y > J.chestY - 0.05 ? BB3.chest : y > J.waistY ? BB3.spine : BB3.pelvis]);
    }
  };
  // Rücken: Reihe über Reihe wie Schindeln
  reihe(J.neckY + 0.04, 6, 0.3, pi - 1.3, pi + 1.3, 0, 0.055);
  [[0.06, 9, 1.9], [-0.06, 9, 1.95], [-0.18, 9, 1.95], [-0.3, 8, 1.9], [-0.42, 8, 1.9], [-0.54, 7, 1.9], [-0.66, 7, 2.0]].forEach(([y, n, w], k) => reihe(J.shY + y, n, 0.32, pi - w, pi + w, k + 1, 0.055));
  reihe(J.hipY + 0.1, 12, 0.32, 1.0, 2 * pi - 1.0, 4, 0.045);
  for (const sx of [-1, 1]) {
    const Z = P[sx], [ub, fb] = bsArmB3(sx), [tb, sb] = bsLegB3(sx);
    const glied = (a, b, r, bone, n, l, von, bis, u0, du, hin) => {
      if (fern) n = Math.ceil(n * 0.6);
      for (let k = 0; k < n; k++) {
        const w = von + (k / Math.max(1, n - 1)) * (bis - von), q = bsLerp3(a, b, u0 + du * (k % 2)), m = [sx * Math.cos(w), 0.12, Math.sin(w)];
        T.push([[q[0] + m[0] * r, q[1], q[2] + m[2] * r], [(b[0] - a[0]) / (a[1] - b[1]) + m[0] * 0.2, -1, (b[2] - a[2]) / (a[1] - b[1]) + m[2] * 0.2 + hin], m, l * (0.85 + 0.3 * bkoZufall3(k + sx * 5)), fern ? 0.056 : 0.042, bone]);
      }
    };
    glied(Z.S, Z.E, F.arm[0] * 0.93, ub, 6, 0.27, -1.8, 1.5, 0.08, 0.26, 0);
    glied(Z.S, Z.E, F.arm[1] * 0.9, ub, 5, 0.24, -1.9, 1.2, 0.6, 0.18, -0.1);
    glied(Z.E, Z.W, F.arm[3] * 0.9, fb, 6, 0.27, -2.4, 1.1, 0.28, 0.26, -0.25);
    glied(Z.K, Z.A, F.leg[3] * 0.9, sb, 5, 0.2, -2.6, 0.7, 0.26, 0.22, 0);
  }
  gmoLocken3(A, T, mixColor(C.skin, C.fur, 0.5), C.furTop, { bund: 2 });
}
// Felsbrocken auf Schultern, Unterarmen und Rücken – aus dem Körper gewachsen, halb in der Haut
function gmoBrockenwuchs3(Q) {
  gmoHueftplatten3(Q);
  const { A, C, F, J, P, rows, fern } = Q, st = (bone, i, p, s, r) => A(gmoFels3(i), C.stone, { bone, p, s, r, top: C.stoneTop, topK: 0.55, shade: 0.3, haut: 0.8 });
  for (const sx of [-1, 1]) {
    const S = P[sx], [ub, fb] = bsArmB3(sx), r = F.arm[0];
    st(ub, sx > 0 ? 0 : 1, [S.S[0] + sx * r * 0.34, S.S[1] + r * 0.62, S.S[2] - 0.02], [r * 1.02, r * 0.62, r * 0.98], [0.1, sx * 0.4, -sx * 0.45]);
    if (!fern) st(ub, 2, [S.S[0] + sx * r * 0.86, S.S[1] + r * 0.05, S.S[2] + 0.03], [r * 0.5, r * 0.62, r * 0.66], [0.3, sx, -sx * 0.2]);
    const q = bsLerp3(S.E, S.W, 0.42);
    st(fb, sx > 0 ? 2 : 0, [q[0] + sx * F.arm[3] * 0.62, q[1], q[2] - 0.02], [F.arm[3] * 0.55, F.arm[3] * 1.05, F.arm[3] * 0.78], [0, sx * 0.3, sx * 0.08]);
  }
  for (const [y, a, s, i] of [[J.shY - 0.04, 2.55, 0.2, 1], [J.shY - 0.1, -2.6, 0.23, 2], [J.chestY + 0.02, Math.PI, 0.22, 0]]) {
    const p = bsTorsoAt3(rows, y, a, 0.92);
    st(BB3.chest, i, p, [s, s * 0.9, s * 0.62], [0, a, 0.3 * i]);
  }
}
// Gürtel aus Felsbrocken rings um die Hüfte
function gmoHueftplatten3(Q, col = Q.C.stone, top = Q.C.stoneTop) {
  const { A, F, J, rows, fern } = Q, n = fern ? 7 : 11;
  for (let k = 0; k < n; k++) {
    const w = (k / n) * Math.PI * 2, y = J.hipY + 0.12 + 0.02 * Math.sin(k * 4.1), p = bsTorsoAt3(rows, y, w, 0.95), z = 0.85 + 0.4 * bkoZufall3(k + 3);
    A(gmoFels3(k), col, { bone: BB3.pelvis, p, r: [0.15 * Math.sin(k * 2), w, 0.25 * Math.sin(k * 5)], s: [(fern ? 0.23 : 0.155) * z, 0.1 * z, 0.085], top, topK: 0.55, shade: 0.35, haut: 0.8 });
  }
}
// Kristalle: Drusen auf den Schultern, ein Kamm über dem Rücken, einzelne am Unterarm
function gmoKristallwuchs3(Q, k = 1.12) {
  const { A, AH, C, F, J, P, rows, fern } = Q;
  gmoHueftplatten3(Q);
  // Zacken auf dem Schädel
  for (let i = 0; i < (fern ? 3 : 5); i++) gmoKristall3(AH, [(i - (fern ? 1 : 2)) * (fern ? 0.5 : 0.3), 0.5 - 0.07 * Math.abs(i - 2), -0.12 - 0.12 * (i % 2)], [(i - (fern ? 1 : 2)) * 0.34, 1, -0.35], 0.95 - 0.16 * Math.abs(i - (fern ? 1 : 2)), 0.2, C, BB3.head, i);
  for (const sx of [-1, 1]) {
    const S = P[sx], [ub, fb] = bsArmB3(sx), r = F.arm[0];
    [[0.1, 0.75, -0.05, 0.25, 1, -0.15, 0.44, 0.1], [0.62, 0.5, 0.05, 0.9, 0.8, 0.1, 0.31, 0.075], [0.2, 0.6, -0.55, 0.3, 0.7, -0.7, 0.33, 0.08], [0.45, 0.55, 0.5, 0.6, 0.7, 0.6, 0.22, 0.06]].slice(0, fern ? 2 : 4)
      .forEach(([x, y, z, dx, dy, dz, l, d], i) => gmoKristall3(A, [S.S[0] + sx * x * r, S.S[1] + y * r, S.S[2] + z * r], [sx * dx, dy, dz], l * k, d * k, C, ub, i + (sx > 0 ? 0 : 5)));
    const q = bsLerp3(S.E, S.W, 0.35);
    for (let i = 0; i < (fern ? 1 : 2); i++) gmoKristall3(A, [q[0] + sx * F.arm[3] * 0.75, q[1] - i * 0.13, q[2] - 0.05], [sx, 0.75 - i * 0.2, -0.35], (0.24 - i * 0.06) * k, 0.06 * k, C, fb, i + 2);
  }
  for (let i = 0; i < (fern ? 3 : 5); i++) {
    const p = bsTorsoAt3(rows, J.shY + 0.02 - i * 0.13, Math.PI + 0.25 * Math.sin(i * 2.4), 0.92);
    gmoKristall3(A, p, [0.35 * Math.sin(i * 2.4), 0.85 - i * 0.12, -0.9], (0.38 - i * 0.045) * k, (0.085 - i * 0.007) * k, C, i < 3 ? BB3.chest : BB3.spine, i + 3);
  }
}

// --- Bewegung -------------------------------------------------------------------------------------------------
// Dieselbe Bewegung wie bei den Bossen (bosse3d.js). mob: 1 → kein Begrüßungsbrüllen mit Effekten, nur manchmal ein kurzes;
// tod: aufbäumen bis a, auf die Knie bis at, dann in dur Sekunden vornüber; melee: Reihenfolge der Schläge
const GMO_TOD3 = { a: 0.2, at: 0.46, dur: 0.42 };
const GMO_DEF3 = {
  keule: { melee: ['chop', 'sweep', 'chop', 'slam2'], blob: 1.35, gait: 0.78, base: { aRx: -0.35, aRe: -1.15, aRz: 0.16, aLx: -0.06, aLz: 0.14, aLe: -0.35, lean: 0.06 } },
  faust: { melee: ['slam2', 'punch', 'sweep', 'stomp'], blob: 1.35, gait: 0.8, base: { aRx: -0.2, aRe: -0.45, aRz: 0.26, aLx: -0.15, aLz: 0.26, aLe: -0.45, lean: 0.12 } },
  affe: { melee: ['slam2', 'claw', 'sweep', 'punch'], blob: 1.35, gait: 0.84, base: { aRx: -0.24, aRe: -0.3, aRz: 0.1, aLx: -0.24, aLz: 0.1, aLe: -0.3, lean: 0.2, headUp: 0.14 } },
  kralle: { melee: ['claw', 'sweep', 'claw', 'punch'], blob: 1.1, gait: 0.95, base: { aRx: -0.25, aRe: -0.6, aRz: 0.08, aLx: -0.2, aLz: 0.08, aLe: -0.55, lean: 0.16, headUp: 0.12 } },
  stier: { melee: ['horn', 'punch', 'sweep', 'horn'], blob: 1.25, gait: 0.86, base: { aRx: -0.12, aRe: -0.55, aRz: 0.14, aLx: -0.12, aLz: 0.14, aLe: -0.55, lean: 0.12 } },
  werfer: { melee: ['wurf', 'wurf', 'cast'], blob: 1.3, gait: 0.85, base: { aRx: -0.14, aRe: -0.5, aRz: 0.08, aLx: -0.06, aLz: 0.08, aLe: -0.32, lean: 0.03 } },
  fels: { melee: ['slam2', 'punch', 'sweep', 'stomp'], blob: 1.45, gait: 0.72, base: { aRx: -0.12, aRe: -0.3, aRz: 0.12, aLx: -0.12, aLz: 0.12, aLe: -0.3, lean: 0.1 } }
};
// Art eintragen: C = Plan (siehe oben), bew = Name aus GMO_DEF3
function gmoReg3(id, bew, C, D) {
  const F = GMO_F3[C.gestalt], P = F.P, G = bsLerp3(P[-1].W, P[-1].Hd, 0.5);
  C.id = id;
  C.def = Object.assign({ kind: 'biped', mob: 1, tod: GMO_TOD3 }, GMO_DEF3[bew], { belly: !!F.bauch, cape: !!(C.umhang || C.rueckenfell), zweiWaffen: !!C.waffeL, schild: !!C.schild, pts: C.keule || C.waffe ? { weapon: [BB3.haR, [G[0], G[1], G[2] + (C.waffe ? 0.9 : 1.1 * (C.keuleK || 1))]] } : {} }, D);
  GMO3[id] = C;
}

// --- Brocken --------------------------------------------------------------------------------------------------
const GMO_OGER3 = {
  gestalt: 'oger', kopf: 'oger', h: 2.52, skin: '#8d8068', skinTop: '#b8aa8a', skinD: '#463b2c', skinF: '#6f6450', skinB: '#b7a988', eye: '#ffb84a', tusk: '#e6dabc', tooth: '#d2c4a0', horn: '#cfc2a0', hornTip: '#f0e8d0',
  belt: '#3b2919', schnalle: '#c9bd9c', schurz: '#5b4630', schurzTop: '#8a7050', schurzFell: 1, schurzL: 0.3, bahn: '#4a3422', bahnRand: '#2c1d12', stulpe: 1, band: '#46301e', bandTop: '#7a5a3a', bandGlanz: 0.15,
  keule: '#6d4c30', leder: '#3a281a', nagel: '#3a2f22',
  zusatz(Q) {
    const { A, C, rows } = Q;
    gmoGurt3(A, Q.id + ':gurt', Q.J, rows, 1, C.band, { r: 0.05, tief: 0.3 });
    // Bauchnabel
    const n = bsTorsoAt3(rows, 1.03, 0, 1);
    A(ball(8), darker(C.skin, 0.55), { bone: BB3.spine, p: [0, n[1], n[2] - 0.006], s: [0.022, 0.034, 0.014], mat: 'face', noShadow: true });
  }
};
gmoReg3('oger', 'keule', GMO_OGER3);
gmoReg3('blutoger', 'keule', Object.assign({}, GMO_OGER3, {
  skin: '#6e3f36', skinTop: '#9c6050', skinD: '#2c1210', skinF: '#542a26', skinB: '#8a5a4a', eye: '#ff4a3a', horn: '#3a1a18', hornTip: '#7a3a34', schurz: '#3a2220', schurzTop: '#6a4038', bahn: '#6a1a1c', bahnRand: '#2a0a0a',
  rune: '#ff3a4a', furchenGlut: 0.5, keule: '#4a342a', stachel: '#a8a4a0', band: '#3a1c18', bandTop: '#6a3a30', schnalle: '#a8a4a0'
}));

// Yetis: dichtes Fell, Affengesicht, lange Arme
const GMO_YETI3 = {
  gestalt: 'yeti', kopf: 'affe', haut: 'fell', h: 2.61, skin: '#d6e0ea', skinTop: '#ffffff', skinD: '#7f95ad', skinF: '#b4c4d4', fur: '#dbe5ee', furTop: '#ffffff', face: '#7f9bb8', faceTop: '#b4cde2', eye: '#5ad8ff', tusk: '#f0ead6',
  handCol: '#8fa6bd', fussCol: '#9db2c6', krallen: '#38465a', krallenL: 0.06, nagel: '#38465a', zusatz: gmoFellkleid3
};
gmoReg3('yeti', 'affe', GMO_YETI3);
gmoReg3('dunkelyeti', 'affe', Object.assign({}, GMO_YETI3, {
  skin: '#5f6880', skinTop: '#98a4c0', skinD: '#262c3c', skinF: '#4a5268', fur: '#667089', furTop: '#a4b0cc', face: '#3d4458', faceTop: '#6a7490', eye: '#9ab0ff', handCol: '#444c62', fussCol: '#4c546a', krallen: '#1c202c', nagel: '#1c202c',
  rune: '#9ab0ff', furchenGlut: 0.35
}));
// Firnyeti: vereist, mit Eiszapfen auf den Schultern
gmoReg3('i_firnyeti', 'affe', Object.assign({}, GMO_YETI3, {
  skin: '#c2d8ec', skinD: '#5f86ac', skinF: '#9fc0de', fur: '#c8def0', furTop: '#f4fbff', face: '#5f8ab4', faceTop: '#9cc4e4', eye: '#7af0ff', handCol: '#7298bc', fussCol: '#82a6c8', gem: '#8fc8ec', gemTop: '#eefaff', glow: '#bff0ff',
  zusatz(Q) {
    gmoFellkleid3(Q);
    for (const sx of [-1, 1]) {
      const s = Q.P[sx].S, r = Q.F.arm[0], ub = bsArmB3(sx)[0];
      [[0.25, 0.78, -0.2, 0.42, 1, -0.4, 0.4, 0.075], [0.62, 0.55, 0.12, 0.95, 0.75, 0.1, 0.3, 0.06], [0.05, 0.7, 0.35, 0.15, 1, 0.5, 0.24, 0.05]].slice(0, Q.fern ? 2 : 3)
        .forEach(([x, y, z, dx, dy, dz, l, d], i) => gmoKristall3(Q.A, [s[0] + sx * x * r, s[1] + y * r, s[2] + z * r], [sx * dx, dy, dz], l, d, Q.C, ub, i + (sx > 0 ? 0 : 3)));
    }
  }
}));

// Ghule: grau und ausgezehrt, Lumpen um die Hüfte, Rippen und Wirbel treten hervor
function gmoRippen3(Q) {
  const { A, C, J, rows, fern, id } = Q, col = mixColor(C.skinTop, '#e0d8bc', 0.35);
  if (!fern) for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) {
    const y = J.chestY + 0.15 - k * 0.085, pts = [0.3, 0.75, 1.2, 1.7].map((a, i) => bsTorsoAt3(rows, y + 0.045 * i - 0.02 * k, sx * a, 0.955));
    bkoZug3(A, id + ':rippe' + sx + k, pts, (v) => 0.021 * Math.sin(Math.PI * (0.12 + 0.76 * v)), 7, 5, { col: (v, a) => mixColor(C.skin, col, 0.12 + 0.3 * Math.max(0, Math.sin(a))), gew: () => [[BB3.chest, 0.75], [BB3.spine, 0.25]], haut: 0.45, noShadow: true, mat: 'face' });
  }
  for (let k = 0; k < (fern ? 4 : 7); k++) {
    const y = J.shY + 0.1 - k * (fern ? 0.17 : 0.1), p = bsTorsoAt3(rows, y, Math.PI, 0.99);
    bsSpike3(A, 0.075 - 0.004 * k, 0.034, col, p, [0, 0.55, -1], { bone: y > J.chestY - 0.05 ? BB3.chest : BB3.spine, seg: 5, noShadow: true, haut: 0.3 });
  }
}
const GMO_GHUL3 = {
  gestalt: 'ghul', kopf: 'ghul', h: 2.35, skin: '#69775a', skinTop: '#98a583', skinD: '#2c3424', skinF: '#535f46', skinB: '#8a967a', eye: '#ffd23a', tooth: '#d8ceaa', krallen: '#2b261a', krallenL: 0.06, nagel: '#2b261a',
  belt: '#2e251a', schurz: '#40382a', schurzTop: '#62563e', schurzL: 0.5, zusatz: gmoRippen3
};
gmoReg3('ghul', 'kralle', GMO_GHUL3);
// Moorghul: von Moos und Wurzeln überwachsen
gmoReg3('i_moorghul', 'kralle', Object.assign({}, GMO_GHUL3, {
  skin: '#59683a', skinTop: '#8a9a58', skinD: '#1f2a12', skinF: '#3f5026', skinB: '#7a8752', eye: '#c8ff5a', schurz: '#2f3a20', schurzTop: '#5a6a38', belt: '#3a2f1c', moss: '#4a6a2a', moss2: '#8aa84a',
  zusatz(Q) {
    gmoRippen3(Q);
    const { A, C, F, J, P, rows } = Q, T = [];
    for (let k = 0; k < 18; k++) {
      const a = Math.PI + (k / 17 - 0.5) * 3.3, p = bsTorsoAt3(rows, J.shY + 0.05 - 0.07 * (k % 3), a, 0.98);
      T.push([p, [Math.sin(a) * 0.5, -0.8, Math.cos(a) * 0.5], [Math.sin(a), 0.5, Math.cos(a)], 0.24 + 0.1 * bkoZufall3(k), 0.034, BB3.chest]);
    }
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) {
      const q = bsLerp3(P[sx].E, P[sx].W, 0.2 + k * 0.25);
      T.push([[q[0] + sx * F.arm[3] * 0.8, q[1], q[2] - 0.03], [sx * 0.3, -1, -0.2], [sx, 0, -0.3], 0.24, 0.03, bsArmB3(sx)[1]]);
    }
    gmoLocken3(A, T, C.moss, C.moss2, { schwer: 0.55, haut: 0.2 });
  }
}));
// Eisenkette über den Leib: Glieder entlang der Punkte, jedes zweite quer gestellt
function gmoKette3(Q, pts, r, col, bone) {
  const { A, fern } = Q, K = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]))), n = Math.max(3, Math.round(K.getLength() / (r * (fern ? 3.6 : 2.3))));
  const x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), g = torus3(1, 0.3, Math.PI * 2, 4, fern ? 6 : 8);
  for (let i = 0; i < n; i++) {
    const p = K.getPointAt((i + 0.5) / n);
    K.getTangentAt((i + 0.5) / n, y);
    z.set(p.x, 0, p.z - 0.15).addScaledVector(y, -y.dot(z)).normalize();
    x.crossVectors(y, z);
    const k = fern ? 2.1 : 1.55, m = i % 2 ? new THREE.Matrix4().makeBasis(z, y, x.clone().negate()) : new THREE.Matrix4().makeBasis(x, y, z);
    A(g, col, { bone: bone || Q.kn(p.y), m: m.scale(new THREE.Vector3(r, r * k, r)).setPosition(p.x, p.y, p.z), shine: 0.8, noShadow: true });
  }
}
// Schlächter des Turms: verbrannt, Glut in den Rissen, Lederschürze, Eisenkette quer über der Brust
gmoReg3('turm_schlaechter', 'kralle', Object.assign({}, GMO_GHUL3, {
  h: 2.43, skin: '#6e5c58', skinTop: '#a08c84', skinD: '#2a1a18', skinF: '#54403c', skinB: '#8a746c', eye: '#ff8a3a', schurz: '#2c1a18', schurzTop: '#54382f', belt: '#1e1614', krallen: '#17100e', nagel: '#17100e', vein: '#ff6a2a', risse: 0.75, kette: '#8a8480',
  zusatz(Q) {
    const { A, C, F, J, rows, id } = Q, y = J.hipY + 0.05, W = [];
    bkoSchuerze3(A, id, J, rows, F.leg, { y, oben: J.chestY - 0.03 - y, lang: J.chestY - 0.03 - y + 0.42, breit: 0.8, col: '#4a2a20', niete: '#8a8480' });
    for (const [w, h, k] of [[-1.25, 0.24, 1.12], [-0.6, 0.12, 1.1], [0, -0.02, 1.12], [0.6, -0.14, 1.14], [1.3, -0.26, 1.12], [2.1, -0.24, 1.06], [Math.PI, 0.0, 1.05], [4.0, 0.2, 1.08], [4.7, 0.3, 1.14]]) W.push(bsTorsoAt3(rows, J.chestY + h, w, k));
    gmoKette3(Q, W, 0.034, C.kette);
  }
}));

// Trolle: langgliedrig, lange Nase, Haarkamm, Knochenkette
function gmoKnochenkette3(Q) {
  const { A, C, J, fern, id } = Q, n = 32, pts = gmoSchlinge3(Q, 0.42 * J.shX, J.chestY + 0.36 * (J.neckY - J.chestY), n);
  // Punkt der Schlinge beim Winkel w (0 vorn)
  const K = (w) => { const q = (w / (Math.PI * 2) + 0.5) * n, i = Math.floor(q); return bsLerp3(pts[i], pts[i + 1], q - i); };
  bkoZug3(A, id + ':schnur', pts, () => 0.012, fern ? 20 : 44, 4, { col: () => C.leder || '#3a281a', gew: () => [[BB3.chest, 1]], haut: 0, noShadow: true });
  for (let k = 0; k < (fern ? 3 : 7); k++) {
    const w = (k - (fern ? 1 : 3)) * (fern ? 0.44 : 0.27), p = K(w);
    bsSpike3(A, 0.13 + 0.03 * Math.cos(w * 5), 0.03, C.knochen || '#d8cca8', p, [Math.sin(w) * 0.3, -1, 0.25], { bone: BB3.chest, seg: 5, shine: 0.3, noShadow: true });
  }
}
const GMO_TROLL3 = {
  gestalt: 'troll', kopf: 'troll', h: 2.52, skin: '#548a68', skinTop: '#86ba92', skinD: '#1e4032', skinF: '#3f7056', skinB: '#8ab890', eye: '#ffe06a', tusk: '#e8dcb8', hair: '#a8402a', hairTop: '#e07a4a', krallen: '#2c3426', krallenL: 0.06, nagel: '#2c3426',
  belt: '#3a2a1a', schnalle: '#c8b890', schurz: '#5a4428', schurzTop: '#8a6c44', schurzFell: 1, schurzL: 0.42, bahn: '#6a3a24', bahnRand: '#2f1a10', stulpe: 'links', band: '#4a3220', bandTop: '#7a5836', bandGlanz: 0.12, zusatz: gmoKnochenkette3
};
gmoReg3('trollkrieger', 'kralle', Object.assign({}, GMO_TROLL3));
// Schmiedetroll: Lederschürze, Hammer
gmoReg3('i_schmiedetroll', 'keule', Object.assign({}, GMO_TROLL3, {
  skin: '#46786a', skinTop: '#78ac98', skinD: '#17342e', skinF: '#336054', skinB: '#76a894', hair: '#2a2622', hairTop: '#5a5048', glatze: 1, schurz: '#3a2a1c', schurzTop: '#5a4430', schurzFell: 0, bahn: null, stulpe: 1, band: '#4c4a50', bandTop: '#8a8a94', bandGlanz: 0.7, waffe: 'hammer', krallen: null,
  zusatz(Q) {
    const { A, C, J, F, rows, id, P } = Q;
    const y = J.hipY + 0.05, oben = J.chestY + 0.02 - y;
    bkoSchuerze3(A, id, J, rows, F.leg, { y, oben, lang: oben + 0.5, breit: 0.85, col: '#6a4630', niete: '#c8962a' });
    // Schmiedehammer
    const G = bsLerp3(P[-1].W, P[-1].Hd, 0.5), hb = BB3.haR;
    Q.b.hautStd = 0;
    A(tube3([[G[0], G[1], G[2] - 0.32], [G[0], G[1], G[2] + 0.3], [G[0], G[1], G[2] + 0.86]], 0.04, 0.045, 8, 7), '#5a3f28', { bone: hb, top: '#86603c', shade: 0.2 });
    A(roundBox(0.24, 0.46, 0.22, 0.04), '#4a4a52', { bone: hb, p: [G[0], G[1], G[2] + 0.84], top: '#9a9aa6', shine: 0.8 });
    for (const y of [-1, 1]) A(roundBox(0.27, 0.07, 0.25, 0.02), '#8a6a34', { bone: hb, p: [G[0], G[1] + y * 0.17, G[2] + 0.84], top: '#d0a04a', shine: 1, noShadow: true });
  }
}));

// Minotauren: mächtige Brust, dunkles Fell an Beinen und Nacken, Nasenring
function gmoStierfell3(Q) {
  const { A, C, F, J, P, rows, fern } = Q, T = [];
  [[J.neckY + 0.1, 7, 0.3, 2.0], [J.neckY + 0.0, 9, 0.34, 2.4], [J.shY + 0.05, 11, 0.36, 2.6], [J.shY - 0.06, 11, 0.36, 2.3], [J.shY - 0.18, 9, 0.32, 1.8], [J.shY - 0.31, 6, 0.28, 1.2]].forEach(([y, n, l, weit], i) => {
    if (fern) n = Math.ceil(n * 0.6);
    for (let k = 0; k < n; k++) {
      const a = Math.PI + ((k + (i % 2) * 0.5) / (n - 0.5) - 0.5) * weit, p = bsTorsoAt3(rows, y + 0.05 * (bkoZufall3(k * 3 + i) - 0.5), a, 0.97);
      T.push([p, [Math.sin(a) * 0.5, -1, Math.cos(a) * 0.45], [Math.sin(a), 0.3, Math.cos(a)], l * (0.8 + 0.4 * bkoZufall3(k + i * 7)), fern ? 0.065 : 0.05, BB3.chest]);
    }
  });
  // vom Hinterkopf in den Nacken
  const { K0, KS } = Q;
  for (let k = 0; k < (fern ? 6 : 12); k++) {
    const a = Math.PI + ((k % 4) - 1.5) * 0.42, y = 0.55 - 0.42 * Math.floor(k / 4), r = 0.8 - 0.1 * Math.floor(k / 4);
    T.push([[K0[0] + Math.sin(a) * r * KS, K0[1] + y * KS, K0[2] + (Math.cos(a) * r - 0.1) * KS], [Math.sin(a) * 0.25, -0.8, -0.6], [Math.sin(a), 0.2, Math.cos(a)], 1.7 * KS, 0.24 * KS, BB3.head]);
  }
  for (const sx of [-1, 1]) for (let k = 0; k < (fern ? 3 : 6); k++) {
    const w = -2.0 + k * (fern ? 1.1 : 0.5), q = bsLerp3(P[sx].E, P[sx].W, 0.22 + 0.12 * (k % 2)), r = F.arm[3] * 0.9, n = [sx * Math.cos(w), 0, Math.sin(w)];
    T.push([[q[0] + n[0] * r, q[1], q[2] + n[2] * r], [n[0] * 0.4, -1, n[2] * 0.4 - 0.2], n, 0.2, fern ? 0.05 : 0.034, bsArmB3(sx)[1]]);
  }
  gmoLocken3(A, T, C.hair, C.hairTop, { schwer: 0.35 });
}
const GMO_STIER3 = {
  gestalt: 'stier', kopf: 'stier', h: 2.78, skin: '#7b4c2c', skinTop: '#ac7446', skinD: '#331c0e', skinF: '#5e381e', legCol: '#553219', eye: '#ffb03a', snout: '#a87856', ring: '#d0a040', horn: '#d8caa4', hornTip: '#4a3c2a', hair: '#3a2010', hairTop: '#70462a',
  hufe: 1, hoof: '#241a12', fur: '#4a2b16', furTop: '#7c5230', nagel: '#2a1c12', belt: '#2e1e12', schnalle: '#c8a050', schurz: '#46301c', schurzTop: '#6e5030', schurzL: 0.34, bahn: '#7a2a1c', bahnRand: '#c8a050', stulpe: 1, band: '#46301c', bandTop: '#7a5634', bandGlanz: 0.2, zusatz: gmoStierfell3
};
gmoReg3('minotaurus', 'stier', GMO_STIER3);
// Klammstier: Fell in Schiefergrau, ein Horn abgebrochen, Donnerblau in den Augen
gmoReg3('i_klammstier', 'stier', Object.assign({}, GMO_STIER3, {
  h: 2.78, skin: '#5c5c68', skinTop: '#9494a4', skinD: '#24242e', skinF: '#44444e', legCol: '#3e3e4a', eye: '#8ad8ff', snout: '#8a7f86', hair: '#23232c', hairTop: '#5a5c70', fur: '#363642', furTop: '#6a6c80', hoof: '#16161c', schurz: '#33384a', schurzTop: '#5a6480', bahn: '#2f5a86', bahnRand: '#9fd0f0', band: '#33384a', bandTop: '#66708c', schnalle: '#b8c8d8', ring: '#b8c8d8', hornAb: 1
}));

// Riesen: Donnerriese mit leuchtendem Bart und Blitzen in den Adern, Wolkenriese mit weißem Bart
const GMO_RIESE3 = {
  gestalt: 'riese', kopf: 'riese', h: 3.39, skin: '#7588aa', skinTop: '#a9bcd8', skinD: '#2c3a56', skinF: '#5a6e92', eye: '#dff4ff', beard: '#7fc4ee', beard2: '#e4f8ff', hair: '#6fb0dc', hairTop: '#d4f0ff',
  vein: '#bfe8ff', risse: 0.5, belt: '#2c3348', schnalle: '#c8d8e8', schurz: '#38445e', schurzTop: '#5f7296', schurzL: 0.46, bahn: '#2f4a78', bahnRand: '#bfe0f4', bahnL: 0.62, stulpe: 1, band: '#4a566e', bandTop: '#8fa2c0', bandGlanz: 0.7, bandKante: '#c8d8e8', nagel: '#38445e',
  zusatz(Q) { gmoGurt3(Q.A, Q.id + ':gurt', Q.J, Q.rows, -1, Q.C.band, { r: 0.045, tief: 0.24 }); }
};
gmoReg3('donnerriese', 'werfer', GMO_RIESE3);
gmoReg3('i_wolkenriese', 'werfer', Object.assign({}, GMO_RIESE3, {
  h: 3.04, skin: '#c2cede', skinTop: '#f0f5fb', skinD: '#6a7c98', skinF: '#a4b4c8', eye: '#7ac8ff', beard: '#e2e8f0', beard2: '#ffffff', hair: '#d4dce8', hairTop: '#ffffff', risse: 0, vein: null, belt: '#8a6a34', schnalle: '#e8c060', schurz: '#4e5e7c', schurzTop: '#8296b8', bahn: '#e4eaf2', bahnRand: '#c8a050',
  band: '#a88440', bandTop: '#e8c878', bandKante: '#f4dc98', haarLang: 1.7, bartLang: 2.4, nagel: '#8a9ab4'
}));

// --- Golems ---------------------------------------------------------------------------------------------------
const gmoGolem3 = (o) => Object.assign({ gestalt: 'fels', kopf: 'golem', haut: 'fels', faust: 1, handK: 1.12, fussB: 1.3, zusatz: gmoBrockenwuchs3 }, o);
// Kruste: Lava- und Magmagolem
const GMO_LAVA3 = gmoGolem3({ h: 2.48, skin: '#3b2c27', skinTop: '#6c544a', skinD: '#140c0a', skinF: '#2a1e1a', stone: '#352722', stoneTop: '#6e574c', eye: '#ffd27a', vein: '#ff8a2a', lava: '#ff8a2a', risse: 1, nagel: '#1c1210' });
gmoReg3('lavagolem', 'fels', GMO_LAVA3);
gmoReg3('i_magmagolem', 'fels', Object.assign({}, GMO_LAVA3, {
  h: 2.48, skin: '#35221e', skinTop: '#64423a', skinF: '#4a1e14', stone: '#2c1b18', stoneTop: '#5c3f36', vein: '#ffb03a', lava: '#ff6a1a', eye: '#ffe49a', risse: 1,
  zusatz(Q) {
    gmoBrockenwuchs3(Q);
    // Schlote auf dem Rücken
    const { A, C, J, rows, fern } = Q;
    for (const [y, a, l] of [[J.shY + 0.02, 2.7, 0.3], [J.shY - 0.02, -2.75, 0.36], [J.shY - 0.2, 3.1, 0.26]]) {
      const p = bsTorsoAt3(rows, y, a, 0.9), d = [Math.sin(a) * 0.4, 1, Math.cos(a) * 0.55];
      pointAt3(A, geo3('gmo:schlot' + (fern ? 'f' : ''), () => smoothGeo(new THREE.CylinderGeometry(0.6, 1, 1, fern ? 6 : 9, 1, true).translate(0, 0.5, 0))), C.stone, p, d, { bone: BB3.chest, s: [0.13, l, 0.13], top: C.stoneTop, haut: 0.8, inner: 0.3 });
      A(ball(8), C.lava, { bone: BB3.chest, p: [p[0] + d[0] * l * 0.72, p[1] + l * 0.76, p[2] + d[2] * l * 0.72], s: [0.075, 0.05, 0.075], mat: 'glow', noShadow: true });
    }
  }
}));
// Steintitan: heller, verwitterter Fels mit Moos und warmem Licht in den Rissen
gmoReg3('steintitan', 'fels', gmoGolem3({
  h: 2.87, skin: '#877f70', skinTop: '#b4ac98', skinD: '#3f392e', skinF: '#6c6456', stone: '#7a7264', stoneTop: '#aca48e', eye: '#ffd98a', vein: '#ffb04a', risse: 0.55, moss: '#5a6e34', moss2: '#8ea050', nagel: '#4a4438',
  zusatz(Q) {
    gmoBrockenwuchs3(Q);
    const { A, C, F, J, P, rows } = Q, T = [];
    for (let k = 0; k < 16; k++) {
      const a = Math.PI + (k / 15 - 0.5) * 2.6, p = bsTorsoAt3(rows, J.shY + 0.08 - 0.1 * (k % 3), a, 0.99);
      T.push([p, [Math.sin(a) * 0.6, -0.6, Math.cos(a) * 0.6], [Math.sin(a), 0.6, Math.cos(a)], 0.15, 0.036, BB3.chest]);
    }
    for (const sx of [-1, 1]) for (let k = 0; k < 12; k++) {
      const w = k * 2.4, q = P[sx].S, r = F.arm[0], e = 0.95 * Math.sqrt(k / 12);
      T.push([[q[0] + sx * r * 0.34 + Math.cos(w) * r * e * 0.95, q[1] + r * (0.62 + 0.62 * Math.sqrt(Math.max(0, 1 - e * e))), q[2] - 0.02 + Math.sin(w) * r * e * 0.95], [Math.cos(w), -0.35, Math.sin(w)], [Math.cos(w) * e, 1, Math.sin(w) * e], 0.15, 0.036, bsArmB3(sx)[0]]);
    }
    gmoLocken3(A, T, C.moss, C.moss2, { schwer: 0.45, haut: 0.2 });
  }
}));
// Eis: klare Kristalle auf Schultern und Rücken
const GMO_EIS3 = gmoGolem3({
  h: 2.33, haut: 'eis', skin: '#9cc4e2', skinTop: '#dcf0fc', skinD: '#3f7098', skinF: '#7cacd2', stone: '#8ab8da', stoneTop: '#e0f4ff', eye: '#eafcff', vein: '#bff4ff', risse: 0.35, gem: '#7cc0ea', gemTop: '#f0fbff', glow: '#bff4ff', nagel: '#5a8cb4', zusatz: gmoKristallwuchs3
});
gmoReg3('eisgolem', 'fels', GMO_EIS3);
gmoReg3('i_frostgolem', 'fels', Object.assign({}, GMO_EIS3, { skin: '#7eaed6', skinTop: '#cfe6f8', skinD: '#2a5a88', skinF: '#5f95c4', stone: '#6fa4d0', gem: '#5aa8e0', glow: '#9fe8ff' }));
gmoReg3('kavernenwaechter', 'fels', Object.assign({}, GMO_EIS3, { h: 2.41, skin: '#4b5b99', skinTop: '#8494cc', skinD: '#1c2450', skinF: '#3a4880', stone: '#44538e', stoneTop: '#8a9ad4', eye: '#c8f4ff', vein: '#9fe8ff', risse: 0.6, gem: '#5f86d8', gemTop: '#d4f0ff', glow: '#9fe8ff', nagel: '#2a3668' }));
// Kristall: dunkler Fels, violette Drusen; Spiegelgolem heller, mit glatten Kristallen
gmoReg3('kristallgolem', 'fels', Object.assign({}, GMO_EIS3, { h: 2.48, skin: '#483d74', skinTop: '#7d70b0', skinD: '#1c1638', skinF: '#372e5c', stone: '#40366a', stoneTop: '#8274b8', eye: '#efe4ff', vein: '#c8b0ff', risse: 0.55, gem: '#8a62dc', gemTop: '#ecdcff', glow: '#c8b0ff', nagel: '#2c2450' }));
gmoReg3('i_spiegelgolem', 'fels', Object.assign({}, GMO_EIS3, { h: 2.48, skin: '#6574bf', skinTop: '#b4c2f2', skinD: '#26305e', skinF: '#4f5ca2', stone: '#6a7ac8', stoneTop: '#ccd8ff', eye: '#ffffff', vein: '#e0f4ff', risse: 0.4, gem: '#9ab4f4', gemTop: '#ffffff', glow: '#e0f4ff', nagel: '#3c488c' }));

// Muschelwächter: von Muscheln, Korallen und Seepocken bewachsen
function gmoMuschel3(A, p, d, s, C, bone, i) {
  // gerippte Schale: ein Fächer aus Rippen, gewölbt
  const g = geo3('gmo:muschel' + (GEO3_LOD < 1 ? 'f' : '') + C.schale + C.schaleTop, () => {
    const n = GEO3_LOD < 1 ? 7 : 14, m = GEO3_LOD < 1 ? 2 : 4, pos = [], cl = [], ix = [], c0 = new THREE.Color(C.schale), c1 = new THREE.Color(C.schaleTop), c = new THREE.Color();
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const a = (i / n - 0.5) * 2.5, r = j / m, rip = i % 2 ? 1 : 0.94;
      pos.push(Math.sin(a) * r * rip, Math.cos(a) * r * rip, 0.42 * Math.sin(r * Math.PI * 0.62) * Math.cos(a * 0.8) * (i % 2 ? 1 : 0.86));
      c.copy(c0).lerp(c1, (i % 2 ? 0.75 : 0.15) * (0.4 + 0.6 * r) + (j === m ? 0.2 : 0)).multiplyScalar(0.72 + 0.28 * r);
      cl.push(c.r, c.g, c.b);
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = i * (m + 1) + j; ix.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.setIndex(ix);
    G.computeVertexNormals();
    const N = G.attributes.normal;
    if (N.getZ(Math.floor(N.count / 2)) < 0) { for (let q = 0; q < ix.length; q += 3) { const t = ix[q]; ix[q] = ix[q + 1]; ix[q + 1] = t; } G.setIndex(ix); G.computeVertexNormals(); }
    G.userData.open = true;
    return G;
  });
  const D = new THREE.Vector3(...d).normalize(), U = new THREE.Vector3(Math.sin(i * 2.1) * 0.5, 1, 0).addScaledVector(D, -D.y).normalize(), X = new THREE.Vector3().crossVectors(U, D).normalize(), Y = new THREE.Vector3().crossVectors(D, X);
  const M = new THREE.Matrix4().makeBasis(X, Y, D).scale(new THREE.Vector3(s, s, s)).setPosition(p[0] - Y.x * s * 0.45, p[1] - Y.y * s * 0.45, p[2] - Y.z * s * 0.45);
  A(g, null, { bone, m: M, shine: 0.5, haut: 0, ao: 0 });
}
gmoReg3('i_muschelwaechter', 'fels', gmoGolem3({
  h: 2.41, skin: '#5a948e', skinTop: '#9accc2', skinD: '#1f4a48', skinF: '#457a76', stone: '#4f8680', stoneTop: '#a2d4c8', eye: '#f0fff8', vein: '#d8fff0', risse: 0.4, schale: '#e6b8a0', schaleTop: '#fff2e4', koralle: '#d8604e', koralleTop: '#ffa88c', nagel: '#2f5c58',
  zusatz(Q) {
    const { A, C, F, J, P, rows, fern, id } = Q;
    for (const sx of [-1, 1]) {
      const s = P[sx].S, r = F.arm[0], [ub, fb] = bsArmB3(sx);
      gmoMuschel3(A, [s[0] + sx * r * 0.5, s[1] + r * 0.66, s[2] + 0.06], [sx * 0.75, 0.75, 0.35], 0.3, C, ub, 1 + sx);
      gmoMuschel3(A, [s[0] + sx * r * 0.62, s[1] + r * 0.2, s[2] - 0.12], [sx * 0.9, 0.3, -0.5], 0.21, C, ub, 2);
      const q = bsLerp3(P[sx].E, P[sx].W, 0.42);
      gmoMuschel3(A, [q[0] + sx * F.arm[3] * 0.86, q[1], q[2]], [sx, 0.1, 0.1], 0.19, C, fb, 3);
    }
    // Korallenast auf dem Rücken
    for (const [y, a, k] of [[J.shY - 0.02, 2.75, 1], [J.shY - 0.1, -2.6, 0.8], [J.chestY + 0.06, 3.1, 0.7]]) {
      const p = bsTorsoAt3(rows, y, a, 0.92), z = [Math.sin(a), Math.cos(a)];
      for (const [dx, h, r] of fern ? [[0, 0.4, 0.04]] : [[0, 0.44, 0.042], [0.5, 0.32, 0.032], [-0.45, 0.3, 0.032]]) {
        const w = [z[0] + dx * z[1], z[1] - dx * z[0]];
        bkoZug3(A, id + ':koralle' + y + dx, [p, [p[0] + w[0] * 0.1 * k, p[1] + h * 0.4 * k, p[2] + w[1] * 0.1 * k], [p[0] + w[0] * 0.24 * k, p[1] + h * 0.7 * k, p[2] + w[1] * 0.24 * k], [p[0] + w[0] * 0.26 * k, p[1] + h * k, p[2] + w[1] * 0.26 * k]],
          (v) => r * k * (1 - 0.45 * v), 7, 6, { col: (v) => mixColor(C.koralle, C.koralleTop, v), gew: () => [[BB3.chest, 1]], haut: 0, shine: 0.3 });
      }
    }
  }
}));

// Standbilder: Tempelwächter aus hellem Marmor mit Gold, Sonnenkoloss mit Strahlenkranz
function gmoGoldwerk3(Q) {
  const { A, C, F, J, P, rows, fern, id } = Q, n = fern ? 12 : 24;
  // Halskragen aus drei Reifen, die vom Hals auf die Brust fallen
  [[0.045, 0.02, 0.09], [0.0, -0.03, 0.17], [-0.05, -0.08, 0.26]].forEach(([oben, hin, tief], i) => {
    const pts = [];
    for (let k = 0; k <= 14; k++) { const w = (k / 14) * Math.PI * 2, c = Math.cos(w); pts.push(bsTorsoAt3(rows, J.neckY + oben - (c > 0 ? tief * c * c : -hin * c * c), w, 1.06)); }
    bkoZug3(A, id + ':kragen' + i, pts, () => 0.032, n, 5, { platt: 0.6, col: (v, a) => mixColor(i === 1 ? C.kragen || '#2f6a9a' : C.gold, i === 1 ? '#7ac0e0' : C.goldTop, 0.5 + 0.5 * Math.sin(a) * Math.cos(v * 90)), gew: () => [[BB3.chest, 1]], haut: 0, shine: 0.9, noShadow: true });
  });
  const m = bsTorsoAt3(rows, J.neckY - 0.36, 0, 1.05);
  A(cyl3(0.1, 0.1, 0.04, fern ? 8 : 14), C.gold, { bone: BB3.chest, p: m, r: [Math.PI / 2 - 0.25, 0, 0], top: C.goldTop, shine: 1, haut: 0, noShadow: true });
  A(ball(8), C.vein, { bone: BB3.chest, p: [m[0], m[1], m[2] + 0.02], s: [0.055, 0.055, 0.03], mat: 'glow', noShadow: true });
  // Reifen an Oberarm und Unterarm
  for (const sx of [-1, 1]) {
    const [ub, fb] = bsArmB3(sx);
    for (const [bone, a, b, t, r] of [[ub, P[sx].S, P[sx].E, 0.66, F.arm[1] * 0.86], [fb, P[sx].E, P[sx].W, 0.84, F.arm[4] * 0.98]]) {
      const c = bsLerp3(a, b, t), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      pointAt3(A, geo3('gmo:reif' + (fern ? 'f' : ''), () => new THREE.TorusGeometry(1, 0.13, fern ? 4 : 6, fern ? 10 : 18).rotateX(Math.PI / 2).scale(1, 1.7, 1)), C.gold, c, d, { bone, s: [r, r, r], top: C.goldTop, shine: 1, haut: 0 });
    }
  }
}
const GMO_TEMPEL3 = gmoGolem3({
  gestalt: 'standbild', h: 2.48, skin: '#dcd4c2', skinTop: '#fbf6ea', skinD: '#8a7f68', skinF: '#c4baa4', stone: '#d4cbb6', stoneTop: '#fffaf0', eye: '#fff0b0', vein: '#ffc040', risse: 0.45, gold: '#b8862c', goldTop: '#ffe08a', nagel: '#a89c80',
  belt: '#b8862c', schnalle: '#ffe08a', schurz: '#8c2f2a', schurzTop: '#c85a48', schurzL: 0.5, bahn: '#f0e8d4', bahnRand: '#c8982e', bahnL: 0.66, faust: 0, keule: '#d8b860', leder: '#6a4a22', stachel: '#ffe08a',
  zusatz(Q) {
    gmoGoldwerk3(Q);
    // Stirnreif mit Kamm
    const { AH, C, fern } = Q;
    AH(torus3(0.86, 0.09, Math.PI * 2, 4, fern ? 10 : 18), C.gold, { bone: BB3.head, p: [0, 0.5, 0.02], r: [Math.PI / 2 - 0.12, 0, 0], s: [0.98, 1.04, 1.5], top: C.goldTop, shine: 1, haut: 0 });
    for (let k = 0; k < 5; k++) bsSpike3(AH, 0.62 - 0.1 * Math.abs(k - 2), 0.14, C.gold, [(k - 2) * 0.3, 0.58, 0.8 - 0.16 * Math.abs(k - 2)], [(k - 2) * 0.16, 1, 0.12], { bone: BB3.head, seg: 4, top: C.goldTop, shine: 1, haut: 0, mat: 'face' });
  }
});
gmoReg3('i_tempelwaechter', 'keule', GMO_TEMPEL3, { belly: false });
gmoReg3('sonnenkoloss', 'fels', Object.assign({}, GMO_TEMPEL3, {
  h: 2.64, skin: '#b0a792', skinTop: '#dcd4be', skinD: '#5e543e', skinF: '#978c74', stone: '#a49a84', stoneTop: '#dcd2b8', eye: '#fff4b8', vein: '#f0a820', risse: 0.6, nagel: '#7a6e54', schurz: '#8a6a2c', schurzTop: '#c8a04c', bahn: '#a8762a', bahnRand: '#ffe08a', faust: 1, keule: null,
  zusatz(Q) {
    gmoGoldwerk3(Q);
    // Sonnenscheibe hinter dem Kopf: Ring mit Strahlen
    const { A, C, K0, KS, fern } = Q, bn = BB3.neck, c = [0, K0[1] + 0.06, K0[2] - 1.25 * KS];
    A(torus3(1.42 * KS, 0.11 * KS, Math.PI * 2, 5, fern ? 14 : 28), C.gold, { bone: bn, p: c, top: C.goldTop, shine: 1, haut: 0 });
    for (let k = 0; k < (fern ? 8 : 14); k++) {
      const w = (k / (fern ? 8 : 14)) * Math.PI * 2, l = (k % 2 ? 0.55 : 0.9) * KS;
      bsSpike3(A, l, 0.17 * KS, C.gold, [c[0] + Math.sin(w) * 1.44 * KS, c[1] + Math.cos(w) * 1.44 * KS, c[2]], [Math.sin(w), Math.cos(w), 0], { bone: bn, seg: 4, top: C.goldTop, shine: 1, haut: 0, mat: 'face' });
    }
  }
}), { belly: false });
// Weltbosse im Freien: dieselben Körper, dreimal so groß (lookScale) und schwerer im Tritt
for (const [id, von, h] of [['wb_kristall', 'kristallgolem', 2.48], ['wb_sonne', 'sonnenkoloss', 2.64]]) {
  GMO3[id] = Object.assign({}, GMO3[von], { id, h, def: Object.assign({}, GMO3[von].def, { gait: 0.66, bruell: 1, tod: { a: 0.5, at: 1.1, dur: 0.5 } }) });
}

// --- Bewegen und Sterben --------------------------------------------------------------------------------------
// Wie ein Boss (bossAnim3), dazu das, was es nur bei gewöhnlichen Monstern gibt: Halten im Klingenbogen, Hochwerfen
function gmoAnim3(a, m, dt) {
  // Figur aus dem Vorrat: der Schwung des vorigen Monsters gehört nicht dazu
  if (a.gmoWer !== m) {
    a.gmoWer = m;
    a.bs = null;
    a.kbPosed = false;
    a.gmoF = null;
  }
  if (m.kbHitAt != null && typeof kbMonHold3 === 'function' && kbMonHold3(a, m, feetY(m))) return;
  bossAnim3(a, m, dt);
  if (m.lift) {
    const k = (game.time - m.lift.start) / m.lift.dur;
    if (k >= 1) m.lift = null;
    else if (k >= 0) {
      const s = Math.sin(k * Math.PI), y = s * m.lift.h * U3;
      a.lift += y;
      a.group.position.y += y;
      a.group.rotation.x = -0.45 * s * (m.lift.h > 12 ? 1 : 0.3);
      if (a.blob) a.blob.position.y -= y / a.model.scale;
      a.group.updateMatrixWorld(true);
    }
  }
  if (m.kbHitAt != null && typeof kbMonFx3 === 'function') kbMonFx3(a, m);
}
// Gefallen: aufbäumen, auf die Knie, vornüber; kurz liegen, dann versinken. Zeiten in def.tod, Sinken danach
const GMO_SINK3 = { nach: 0.75, dur: 0.7, tief: 0.34 };
function gmoCorpse3(a, e) {
  const def = a.model.def3, tod = def.tod, sinkAb = tod.at + tod.dur + GMO_SINK3.nach;
  a.heading = e.h3 || 0;
  if (!e.gmoDur) {
    e.gmoDur = true;
    e.dur = Math.max(e.dur || 0, sinkAb + GMO_SINK3.dur);
    // das Modell des lebenden Monsters fällt aus seiner letzten Haltung heraus
    if (a.gmoWer && a.gmoWer.typeId !== e.typeId) a.bs = null;
    a.gmoWer = null;
    a.bsT = null;
  }
  const dt = Math.min(0.1, Math.max(0, game.time - (a.bsT == null ? game.time : a.bsT)));
  a.bsT = game.time;
  bossAnim3(a, e, dt || 1 / 60, true);
  const u = game.time - e.start, k = bwStufe(0, 1, (u - sinkAb) / GMO_SINK3.dur);
  if (k > 0) {
    a.group.position.y -= k * GMO_SINK3.tief * a.model.height * a.model.scale;
    a.group.updateMatrixWorld(true);
  }
  if (a.blob) a.blob.scale.multiplyScalar(Math.max(0.01, 1 - k));
  if (a.mats.glow && u > 0.4) a.mats.glow.color.setScalar(Math.max(def.glutRest || 0.12, 0.95 - (u - 0.4) * 0.9));
  if (a.mats.lit) {
    const f = Math.max(0, 1 - u / 0.16) * 0.4;
    a.mats.lit.emissive.setRGB(f, f * 0.9, f * 0.8);
  }
}
