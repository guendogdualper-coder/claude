// Menschen unter den gewöhnlichen Monstern (seit 16.90): Räuber und Schützen, Wachen, Ritter, Hexen, Seherinnen, Priester.
// Vorher saßen große Köpfe auf Kegelgewändern, die Waffen waren aus wenigen Klötzen. Jetzt haben sie natürliche Maße
// (gut sieben Köpfe hoch), einen Leib aus einem Stück und darüber echte Kleidung in Lagen: Hemd, Wams mit Schößen, Gürtel,
// Tasche, Stulpen, Stiefel. Bogen und Armbrust sind richtige Waffen: Die Sehne wird gespannt, der Pfeil liegt auf, beide
// Hände sitzen dort, wo sie hingehören (Arme mit gerechneten Gelenken, mnsArm3).
// Aufbau und Haken: docs/mobs-koerper.md

// ------------------------------------------------------------------ Körperbau
// rows: [Höhe, Mitte z, halbe Breite, vorn, hinten]
const MNS_F3 = {
  // schlanker Mann (Räuber, Schützen)
  mann: {
    H: 2.27, hand: 0.072, head: [0, 2.105, 0.085], hs: 0.143, bulk: 0.8,
    J: { hipY: 1.12, hipX: 0.122, kneeY: 0.6, ankleY: 0.1, footL: 0.2, waistY: 1.31, chestY: 1.53, shY: 1.82, shX: 0.285, neckY: 1.91, headY: 1.98, headZ: 0.055, hunch: 0.05, upper: 0.43, fore: 0.39, hand: 0.155, armOut: 0.07, jaw: [-0.02, 0.04], cape: [[0, 1.82, -0.17], [0, 1.02, -0.25]] },
    rows: [[0.95, 0, 0.16, 0.12, 0.138], [1.1, 0, 0.182, 0.13, 0.145], [1.24, 0.01, 0.17, 0.12, 0.122], [1.39, 0.025, 0.187, 0.137, 0.126], [1.54, 0.04, 0.218, 0.157, 0.142], [1.69, 0.045, 0.246, 0.152, 0.152], [1.79, 0.045, 0.205, 0.118, 0.132], [1.85, 0.047, 0.118, 0.088, 0.096], [1.9, 0.051, 0.072, 0.069, 0.07], [1.97, 0.057, 0.06, 0.06, 0.057]],
    arm: [0.08, 0.07, 0.056, 0.057, 0.045], leg: [0.116, 0.1, 0.077, 0.069, 0.053]
  },
  // kräftiger Mann (Wache, Hüter)
  wache: {
    H: 2.3, hand: 0.082, head: [0, 2.115, 0.105], hs: 0.147, bulk: 0.94,
    J: { hipY: 1.1, hipX: 0.14, kneeY: 0.58, ankleY: 0.1, footL: 0.21, waistY: 1.3, chestY: 1.53, shY: 1.83, shX: 0.335, neckY: 1.92, headY: 1.99, headZ: 0.07, hunch: 0.07, upper: 0.43, fore: 0.39, hand: 0.165, armOut: 0.085, jaw: [-0.02, 0.04], cape: [[0, 1.84, -0.21], [0, 1.02, -0.3]] },
    rows: [[0.94, 0, 0.19, 0.145, 0.155], [1.09, 0.005, 0.212, 0.168, 0.16], [1.23, 0.02, 0.212, 0.172, 0.146], [1.39, 0.035, 0.224, 0.172, 0.148], [1.55, 0.05, 0.256, 0.18, 0.162], [1.7, 0.055, 0.286, 0.172, 0.17], [1.81, 0.055, 0.24, 0.134, 0.15], [1.87, 0.058, 0.142, 0.1, 0.108], [1.92, 0.062, 0.088, 0.082, 0.082], [1.98, 0.067, 0.074, 0.072, 0.068]],
    arm: [0.102, 0.09, 0.07, 0.072, 0.055], leg: [0.138, 0.12, 0.09, 0.082, 0.062]
  },
  // Ritter: groß und gerade, breite Schultern
  ritter: {
    H: 2.42, hand: 0.082, head: [0, 2.24, 0.075], hs: 0.146, bulk: 0.94,
    J: { hipY: 1.17, hipX: 0.138, kneeY: 0.62, ankleY: 0.1, footL: 0.21, waistY: 1.38, chestY: 1.62, shY: 1.94, shX: 0.35, neckY: 2.03, headY: 2.11, headZ: 0.05, hunch: 0.03, upper: 0.45, fore: 0.41, hand: 0.165, armOut: 0.09, jaw: [-0.02, 0.04], cape: [[0, 1.95, -0.22], [0, 1.08, -0.31]] },
    rows: [[1.0, 0, 0.18, 0.138, 0.148], [1.16, 0, 0.202, 0.148, 0.152], [1.3, 0.01, 0.192, 0.14, 0.132], [1.46, 0.02, 0.214, 0.158, 0.138], [1.63, 0.03, 0.25, 0.176, 0.155], [1.8, 0.03, 0.285, 0.166, 0.165], [1.93, 0.03, 0.242, 0.13, 0.148], [2.01, 0.035, 0.115, 0.088, 0.092], [2.1, 0.045, 0.074, 0.07, 0.066]],
    arm: [0.098, 0.086, 0.068, 0.068, 0.053], leg: [0.132, 0.116, 0.086, 0.078, 0.06]
  },
  // Frau im Gewand
  frau: {
    H: 2.3, hand: 0.056, head: [0, 2.075, 0.06], hs: 0.127, bulk: 0.7,
    J: { hipY: 1.05, hipX: 0.13, kneeY: 0.58, ankleY: 0.1, footL: 0.18, waistY: 1.3, chestY: 1.52, shY: 1.79, shX: 0.235, neckY: 1.87, headY: 1.955, headZ: 0.05, hunch: 0.03, upper: 0.42, fore: 0.38, hand: 0.13, armOut: 0.07, jaw: [-0.04, 0.05], cape: [[0, 1.86, -0.2], [0, 0.9, -0.38]] },
    rows: [[0.95, 0, 0.19, 0.15, 0.16], [1.08, 0, 0.2, 0.15, 0.16], [1.2, 0.01, 0.17, 0.122, 0.126], [1.29, 0.015, 0.144, 0.104, 0.108], [1.4, 0.02, 0.154, 0.12, 0.112], [1.55, 0.03, 0.186, 0.142, 0.124], [1.68, 0.03, 0.208, 0.13, 0.13], [1.77, 0.03, 0.2, 0.098, 0.114], [1.83, 0.035, 0.125, 0.078, 0.088], [1.87, 0.038, 0.078, 0.066, 0.07], [1.93, 0.045, 0.068, 0.06, 0.062]],
    rock: [[-0.25, 0, 0.47, 0.4, 0.47], [0.0, 0, 0.415, 0.355, 0.415], [0.2, 0, 0.37, 0.32, 0.365], [0.42, 0, 0.318, 0.275, 0.308], [0.65, 0, 0.273, 0.234, 0.256], [0.88, 0, 0.235, 0.194, 0.208], [1.06, 0, 0.21, 0.161, 0.173], [1.2, 0.01, 0.177, 0.129, 0.134], [1.29, 0.015, 0.15, 0.11, 0.114]],
    arm: [0.075, 0.065, 0.05, 0.05, 0.036], leg: [0.12, 0.1, 0.075, 0.066, 0.048]
  },
  // alte, gebeugte Frau (Hexen): Rücken rund, Kopf vor
  alte: {
    H: 2.2, hand: 0.058, head: [0, 1.985, 0.2], hs: 0.13, bulk: 0.72,
    J: { hipY: 1.02, hipX: 0.13, kneeY: 0.56, ankleY: 0.1, footL: 0.18, waistY: 1.26, chestY: 1.47, shY: 1.74, shX: 0.24, neckY: 1.81, headY: 1.875, headZ: 0.17, hunch: 0.13, upper: 0.42, fore: 0.39, hand: 0.135, armOut: 0.08, jaw: [-0.04, 0.05], cape: [[0, 1.78, -0.16], [0, 0.88, -0.34]] },
    rows: [[0.93, 0, 0.19, 0.15, 0.165], [1.06, 0.005, 0.2, 0.155, 0.165], [1.17, 0.015, 0.178, 0.135, 0.135], [1.26, 0.025, 0.16, 0.122, 0.12], [1.36, 0.04, 0.166, 0.128, 0.13], [1.5, 0.06, 0.192, 0.138, 0.158], [1.63, 0.085, 0.212, 0.126, 0.178], [1.72, 0.1, 0.204, 0.1, 0.165], [1.78, 0.115, 0.13, 0.08, 0.12], [1.82, 0.13, 0.082, 0.068, 0.085], [1.88, 0.15, 0.07, 0.062, 0.066]],
    rock: [[-0.25, 0, 0.49, 0.42, 0.5], [0.0, 0, 0.43, 0.37, 0.435], [0.2, 0, 0.38, 0.33, 0.38], [0.42, 0, 0.325, 0.282, 0.318], [0.65, 0, 0.278, 0.24, 0.262], [0.86, 0, 0.238, 0.2, 0.213], [1.03, 0, 0.212, 0.168, 0.178], [1.17, 0.015, 0.185, 0.142, 0.142], [1.26, 0.025, 0.167, 0.13, 0.127]],
    arm: [0.075, 0.065, 0.05, 0.05, 0.036], leg: [0.12, 0.1, 0.075, 0.066, 0.048]
  },
  // Mann im Gewand (Priester, Hexer)
  gewand: {
    H: 2.32, hand: 0.066, head: [0, 2.105, 0.07], hs: 0.138, bulk: 0.8,
    J: { hipY: 1.08, hipX: 0.13, kneeY: 0.6, ankleY: 0.1, footL: 0.2, waistY: 1.31, chestY: 1.53, shY: 1.82, shX: 0.275, neckY: 1.9, headY: 1.98, headZ: 0.055, hunch: 0.04, upper: 0.43, fore: 0.39, hand: 0.145, armOut: 0.075, jaw: [-0.03, 0.045], cape: [[0, 1.86, -0.2], [0, 0.92, -0.36]] },
    rows: [[0.95, 0, 0.18, 0.14, 0.15], [1.1, 0, 0.19, 0.142, 0.15], [1.22, 0.01, 0.182, 0.132, 0.132], [1.31, 0.02, 0.18, 0.132, 0.128], [1.42, 0.03, 0.194, 0.142, 0.134], [1.57, 0.04, 0.222, 0.15, 0.146], [1.7, 0.04, 0.24, 0.142, 0.15], [1.8, 0.04, 0.218, 0.108, 0.132], [1.86, 0.045, 0.14, 0.086, 0.098], [1.9, 0.048, 0.088, 0.076, 0.08], [1.97, 0.055, 0.076, 0.07, 0.07]],
    rock: [[-0.25, 0, 0.44, 0.38, 0.44], [0.0, 0, 0.39, 0.338, 0.39], [0.2, 0, 0.348, 0.305, 0.345], [0.42, 0, 0.305, 0.265, 0.295], [0.65, 0, 0.265, 0.23, 0.25], [0.88, 0, 0.23, 0.192, 0.205], [1.08, 0, 0.206, 0.16, 0.168], [1.2, 0.01, 0.194, 0.144, 0.144], [1.31, 0.02, 0.189, 0.14, 0.136]],
    arm: [0.08, 0.07, 0.055, 0.055, 0.042], leg: [0.12, 0.102, 0.078, 0.07, 0.052]
  }
};
for (const k in MNS_F3) {
  const F = MNS_F3[k];
  F.P = bsBipJ3(F.J);
  GMO_F3['mns_' + k] = F;
}
// Stoff: feine Fasern statt Muskeln
GMO_HAUT3.tuch = { hautArt: 'stoff', hautMass: 3.4, hautKraft: 0.36, muskel: 0.12, glatt: 0.92, glanz: 0.03, hautStd: 0.7 };
GMO_HAUT3.ketten = { hautArt: 'ketten', hautMass: 2.9, hautKraft: 0.7, muskel: 0.35, glatt: 0.75, glanz: 0.5, hautStd: 0.9 };

// ------------------------------------------------------------------ Köpfe
// Regler je Gesicht: [Mitte, Reichweite, Streckung, Verschiebung] (bkoKopf3)
const MNS_GESICHT3 = {
  hager: [[0.46, -0.34, 0.6, 0.26, 0.24, 0.3, 0.88, 1, 0.92, -0.04, 0, -0.05], [0, -0.14, 1.02, 0.18, 0.24, 0.28, 0.98, 1.12, 1.25, 0, -0.03, 0.05]],
  derb: [[0, -0.14, 1.02, 0.22, 0.24, 0.28, 1.25, 1, 1.12, 0, 0, 0.03], [0, 0.3, 0.86, 0.7, 0.16, 0.3, 1.04, 1.15, 1.06, 0, -0.02, 0.04]],
  jung: [[0, -0.14, 1.02, 0.2, 0.22, 0.26, 0.9, 0.95, 0.92, 0, 0.02, -0.02], [0, -0.8, 0.7, 0.4, 0.24, 0.35, 0.94, 0.95, 0.95, 0, 0.02, -0.02]],
  // Hexe: lange Hakennase, eingefallene Wangen, spitzes Kinn
  hexe: [[0, -0.14, 1.02, 0.2, 0.26, 0.3, 1.12, 1.5, 2.0, 0, -0.16, 0.2], [0.46, -0.32, 0.6, 0.24, 0.24, 0.3, 0.86, 1, 0.9, -0.05, 0, -0.08], [0, -0.82, 0.78, 0.24, 0.2, 0.3, 0.9, 1.2, 1.2, 0, -0.1, 0.18], [0.35, 0.3, 0.78, 0.4, 0.14, 0.24, 1, 1, 1.1, 0, -0.04, 0.08]]
};
// Menschenaugen: Augapfel, Iris, Pupille mit Licht, dunkle Höhle; alle Teile blinzeln zusammen (gleicher Punkt, ein Knochen)
function mnsAugen3(Q, ort, o = {}) {
  const { AH, C, fern } = Q, s = o.s || 0.13, p = o.p || [0.365, 0.09, 0.8], hb = BB3.head;
  const teil = (key, z, r, t) => geo3('mns:auge:' + key + (fern ? 'f' : ''), () => { const g = new THREE.SphereGeometry(r, fern ? 6 : 10, fern ? 5 : 8); g.scale(1, 1, t); g.translate(0, 0, z); return g; });
  for (const sx of [-1, 1]) {
    const q = ort(sx * p[0], p[1], p[2]), w = [q[0], q[1], q[2] + 0.015], a = { eye: 1, bone: hb, p: w, r: [0, sx * 0.14, sx * (o.wut == null ? 0.1 : o.wut)], s: [s, s * 0.68, s * 0.62], mat: 'face', noShadow: true, haut: 0 };
    AH(ball(8), o.dunkel || darker(C.skin, 0.62), { bone: hb, p: [q[0], q[1] + 0.01, q[2] - 0.05], s: [s * 1.42, s * 1.0, s * 0.85], mat: 'face', noShadow: true, haut: 0 });
    AH(teil('weiss', 0, 1, 1), o.weiss || '#d8d0c0', Object.assign({ shine: 0.5 }, a));
    AH(teil('iris', 0.62, 0.62, 0.72), C.eye, a);
    if (!fern) AH(teil('pupille', 0.86, 0.32, 0.72), '#0a0806', a);
    // Oberlid: bedeckt den oberen Rand der Iris, außen etwas tiefer (müde) oder innen (zornig)
    AH(geo3('mns:auge:lid' + (fern ? 'f' : ''), () => { const g = new THREE.SphereGeometry(1.13, fern ? 7 : 12, fern ? 3 : 5, 0, Math.PI * 2, 0, 1.3); g.scale(1, 1, 1.02); return g; }), o.lid || mixColor(C.skin, C.skinD || darker(C.skin, 0.4), 0.3), { bone: hb, p: w, r: [-0.12 + (o.lidX || 0), sx * 0.14, sx * (o.wut == null ? 0.16 : o.wut + 0.08)], s: [s, s * 0.68, s * 0.62], mat: 'face', noShadow: true, haut: 0, top: C.skin });
    if (!fern) AH(geo3('mns:auge:licht', () => { const g = new THREE.SphereGeometry(0.15, 5, 4); g.translate(-0.24, 0.34, 1.0); return g; }), '#ffffff', a);
  }
}
// Augenbrauen als weicher Bogen
function mnsBrauen3(Q, ort, col, o = {}) {
  if (Q.fern) return;
  const d = o.dick || 1, w = o.wut || 0;
  for (const sx of [-1, 1]) Q.AH(geo3('mns:braue:' + Q.id + sx, () => tubeProfile3([ort(sx * 0.13, 0.27 - w, 0.98), ort(sx * 0.34, 0.35, 0.87), ort(sx * 0.58, 0.28, 0.66)].map((p) => [p[0], p[1], p[2] + 0.02]), [0.04 * d, 0.05 * d, 0.012], 7, 5)), col, { bone: BB3.head, noShadow: true, haut: 0, mat: 'face' });
}
// lange Feder am Hut: Kiel mit leicht gebogener Fahne
function mnsHutfeder3(Q, key, pts, br, col, top) {
  const K = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), P = new THREE.Vector3(), T = new THREE.Vector3(), q = new THREE.Vector3(), n = new THREE.Vector3();
  Q.AH(bsSheet3(Q.id + key, 6, 16, (u, v) => {
    K.getPointAt(Math.min(1, v), P);
    K.getTangentAt(Math.min(1, v), T);
    q.set(0.62, 0.72, 0.3).addScaledVector(T, -q.dot(T)).normalize();
    n.crossVectors(T, q);
    const s = 2 * u - 1, kerbe = 1 - 0.3 * Math.max(0, Math.sin(v * 41 + (s > 0 ? 1.6 : 0))) * Math.abs(s), w = br * Math.pow(Math.sin(Math.PI * Math.min(1, 0.09 + v * 0.9)), 0.7) * kerbe * (s > 0 ? 1 : 0.72);
    // die Fahne sitzt schräg am Kiel, beide Hälften leicht nach hinten gefaltet
    P.addScaledVector(q, s * w).addScaledVector(n, 0.18 * w * Math.abs(s)).addScaledVector(T, br * 0.7 * Math.abs(s) * (1 - v));
    return [P.x, P.y, P.z];
  }, () => [[BB3.head, 1]], (u, v) => { const k = Math.abs(2 * u - 1); return k < 0.12 ? lighter(top, 0.35) : mixColor(col, top, 0.2 + 0.5 * v + 0.22 * Math.sin(v * 60 + k * 5)); }, 0.02), null, { bone: BB3.head, noShadow: true, haut: 0, mat: 'face' });
}
// Hexenhut: breite, wellige Krempe, geknickte Spitze mit Falten, Band mit Schnalle
function mnsHexenhut3(Q, o) {
  const { AH, id, fern } = Q, hb = BB3.head, W = [[hb, 1]], T = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.neig == null ? -0.2 : o.neig, 0, 0.05)), v3 = new THREE.Vector3(), B = o.krempe || 1.15;
  const dreh = (x, y, z) => { v3.set(x, y, z).applyMatrix4(T); return [v3.x, v3.y + 0.5, v3.z - 0.05]; };
  AH(bsSheet3(id + 'hexkrempe', 32, 6, (u, v) => {
    const a = u * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), r = 0.9 + v * (B + 0.1 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5));
    return dreh(s * r, 0.1 * v - 0.34 * v * v + 0.09 * v * v * Math.sin(a * 3 + 0.6) + 0.05 * v * Math.sin(a * 7 + 2) + 0.1 * v * v * Math.max(0, c), c * r);
  }, () => W, (u, v, s) => { const f = 0.5 + 0.5 * Math.sin(u * 44 + v * 5); return s > 0 ? mixColor(darker(o.hat, 0.12), o.hatTop, 0.12 + 0.5 * v * f + 0.25 * v) : darker(o.hat, 0.3 + 0.15 * v); }, 0.035), null, { mat: 'face', shade: 0, bone: hb });
  bkoZug3(AH, id + ':hexspitze', (o.spitze || [[0, -0.05, 0], [0, 0.55, -0.02], [0.03, 1.15, -0.12], [0.1, 1.65, -0.42], [0.1, 1.92, -0.95], [-0.06, 1.8, -1.45], [-0.2, 1.42, -1.62]]).map((p) => dreh(p[0], p[1], p[2])), (v) => (0.98 * Math.pow(1 - v, 0.86) + 0.05) * (1 + 0.07 * Math.sin(v * 30) * (1 - v) + 0.03 * Math.sin(v * 53)), 24, 12, {
    col: (v, a) => mixColor(o.hat, o.hatTop, 0.25 + 0.35 * Math.sin(v * 30 + 1.2) + 0.25 * Math.cos(a - 0.6)), gew: () => W, haut: 0.5, zu: 1
  });
  AH(torus3(1.0, 0.11, Math.PI * 2, 5, fern ? 14 : 26), o.band, { bone: hb, p: dreh(0, 0.12, 0), r: [Math.PI / 2 + (o.neig == null ? -0.2 : o.neig), 0.05, 0], s: [1.0, 1.0, 1.7], top: lighter(o.band, 0.22), haut: 0.3, noShadow: true });
  if (o.schnalle && !fern) AH(roundBox(0.36, 0.34, 0.08, 0.04), o.schnalle, { bone: hb, p: dreh(0.06, 0.13, 1.06), r: [-0.3, 0, 0.05], shine: 1, noShadow: true, haut: 0 });
  return dreh;
}
// Bart aus vielen feinen Strähnen: Kinn und Wangen in Reihen, die unteren am längsten, dazu der Schnurrbart
const mnsBartfeld3 = (x, y, z) => hautStufe3(0.05, 0.3, z + 0.35 * x) * Math.max(hautStufe3(0.02, -0.12, y + 0.62 - 0.72 * hautStufe3(0.3, 0.8, x)), 0.9 * hautStufe3(0.44, 0.34, x) * hautStufe3(0.07, 0.03, Math.abs(y + 0.36)));
function mnsBart3(Q, ort, lang, o = {}) {
  const { A, K0, KS, C, fern, rows, J } = Q, L = lang * KS, T = [], reihen = fern ? 3 : 6;
  const W = (q) => [K0[0] + q[0] * KS, K0[1] + q[1] * KS, K0[2] + q[2] * KS];
  let k = 0;
  for (let r = 0; r < reihen; r++) for (let i = 0, n = fern ? 6 : 13 - (r % 2); i < n; i++) {
    // a: Winkel ums Kinn (0 vorn), von Ohr zu Ohr; h: 0 Unterlippe bzw. Koteletten, 1 Kieferrand
    const a = ((i + 0.5) / n - 0.5) * 2.75, s = Math.sin(a), m = Math.abs(a) / 1.375, h = (r + 0.3) / reihen, z1 = bkoZufall3(++k), z2 = bkoZufall3(k + 70);
    const y = (-0.6 + 0.62 * hautStufe3(0.35, 1, m)) * (1 - h) + (-1.02 + 0.5 * Math.pow(m, 1.5)) * h, q = ort(s * 0.86, y, 0.05 + 0.93 * Math.cos(a) * (1 - 0.12 * h));
    T.push({ p: W(q), d: [s * (0.5 - 0.2 * h) + (z1 - 0.5) * 0.3, -0.75 - 0.3 * h, 0.5 * Math.cos(a) + 0.1 + (z2 - 0.5) * 0.2], l: L * (0.42 + 0.58 * h) * (1 - 0.66 * m * m) * (0.88 + 0.24 * z1), b: (fern ? 0.16 : 0.105) * KS * (0.85 + 0.35 * z2), bone: BB3.jaw, ton: 0.8 * z1, w: 0.06 });
  }
  // Schnurrbart: aus der Mitte über die Lippe nach außen
  if (o.schnurr !== false) for (const sx of [-1, 1]) for (let i = 0, n = fern ? 4 : 9; i < n; i++) {
    const t = i / (n - 1), z1 = bkoZufall3(++k);
    T.push({ p: W(ort(sx * (0.04 + 0.27 * t), -0.3 - 0.03 * t - 0.03 * (i % 2), 1.1 - 0.35 * t)), d: [sx * (1.0 + 0.1 * t), -0.2 - 0.3 * t, 0.5 - 0.42 * t], l: Math.min(L, 1.3 * KS) * (0.4 - 0.1 * t) * (0.85 + 0.3 * z1), b: (fern ? 0.13 : 0.088) * KS, bone: BB3.head, ton: z1, w: 0.02 });
  }
  bkoStraehnen3(A, T, { col: C.beard || C.hair, hell: C.beardTop || lighter(C.beard || C.hair, 0.3), schwer: 0.3, spitz: 1, weich: 0.55, wurzel: 0.72, mitte: [K0[0], K0[1] - 0.62 * KS, K0[2] - 0.3 * KS], aus: bkoAus3(rows, null, KS, J.shY), mat: 'face' });
}
// Haare aus feinen Strähnen: Bögen von Ohr zu Ohr, vom Haaransatz über den Scheitel bis in den Nacken
function mnsHaar3(Q, lang, o = {}) {
  const { A, K0, KS, C, fern, rows, J } = Q, T = [], reihen = fern ? 5 : 9;
  let k = 400;
  // Unter dem Kopftuch schaut nur der Haarkranz im Nacken und an den Schläfen heraus (Tuchrand siehe gmoKopftuch3)
  const tuch = !!(C.haupt || {}).kopftuch, m = fern ? 9 : 17;
  if (tuch) for (let r = 0; r < 2; r++) for (let i = 0; i < m; i++) {
    const a = ((i + 0.3 + 0.4 * r) / m - 0.5) * 3.5, sa = Math.sin(a), ca = Math.cos(a), z1 = bkoZufall3(++k), z2 = bkoZufall3(k + 90), z = -0.1 - ca * 1.08;
    const q = [sa * 0.98, 0.1 + 0.2 * z - 0.16 * r, z];
    T.push({ p: [K0[0] + q[0] * KS, K0[1] + q[1] * KS, K0[2] + q[2] * KS], n: [sa, 0.05, -ca], d: [sa * 0.22 + (z1 - 0.5) * 0.25, -1, -ca * 0.25 + (z2 - 0.5) * 0.2], l: lang * KS * (0.6 + 0.45 * z1) * (0.55 + 0.45 * Math.max(0, ca)), b: (fern ? 0.22 : 0.14) * KS * (0.85 + 0.35 * z2), bone: BB3.head, spitze: [BB3.neck, 0.45], ton: z1, w: 0.1 });
  }
  else for (let r = 0; r < reihen; r++) {
    const w = 0.42 - (r / (reihen - 1)) * 2.05, n = Math.round((fern ? 6 : 12) * (0.75 + 0.25 * Math.cos(w + 0.6)));
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.25 + 0.5 * (r % 2)) / n - 0.5) * 3.0, sa = Math.sin(a), h = Math.cos(a), z1 = bkoZufall3(++k), z2 = bkoZufall3(k + 90);
      const q = [sa * 0.99, h * Math.cos(w) * 1.05 + 0.02, h * Math.sin(w) * 1.12 - 0.1], unten = hautStufe3(-0.4, -1.5, w);
      T.push({ p: [K0[0] + q[0] * KS, K0[1] + q[1] * KS, K0[2] + q[2] * KS], n: [q[0], q[1] * 0.9 + 0.1, q[2] + 0.1], d: [sa * 0.75 + (z1 - 0.5) * 0.35, -0.3 - 0.75 * Math.abs(sa) - 0.8 * unten, -0.75 * h * (1 - 0.6 * unten) + (z2 - 0.5) * 0.3 + (o.vor || 0)], l: lang * KS * (0.62 + 0.5 * z1) * (1 - 0.3 * unten), b: (fern ? 0.2 : 0.125) * KS * (0.85 + 0.35 * z2), bone: BB3.head, spitze: [BB3.neck, 0.45], ton: z1, w: 0.07 });
    }
  }
  bkoStraehnen3(A, T, { col: C.hair, hell: C.hairTop || lighter(C.hair, 0.28), schwer: 0.55, spitz: 1, weich: 0.6, wurzel: 0.7, mitte: K0, aus: bkoAus3(rows, K0, KS * 1.03, J.shY + 0.04), mat: 'face' });
}
// lange Haare aus feinen Strähnen, die links und rechts vom Gesicht über Schultern und Brust fallen (unter Hut und Kapuze)
function mnsLanghaar3(Q, lang, o = {}) {
  const { A, K0, KS, C, fern, rows, J } = Q, T = [], n = fern ? 5 : 13, G = [[BB3.head, 1], [BB3.chest, 0]];
  let k = 600;
  const gew = (v) => { const t = 0.92 * hautStufe3(0.1, 0.5, v); G[0][1] = 1 - t; G[1][1] = t; return G; };
  for (const sx of [-1, 1]) for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, a = (o.innen ? 0.78 : 0.7) + (o.innen ? 0.55 : 1.0) * t, z1 = bkoZufall3(++k), z2 = bkoZufall3(k + 120), r = o.innen ? 0.92 : 1.03;
    T.push({ p: [K0[0] + sx * Math.sin(a) * r * KS, K0[1] + ((o.innen ? 0.5 : 0.62) - 0.12 * z1) * KS, K0[2] + (Math.cos(a) * r + (o.innen ? 0.1 : -0.06)) * KS], n: [sx * Math.sin(a), 0.1, Math.cos(a) + 0.2], d: [sx * (0.3 + 0.12 * z2) * (o.innen ? 0.3 : 1), -1, (0.2 + 0.1 * z1) * Math.cos(a) + (o.innen ? 0.2 : 0)], l: lang * (0.82 + 0.3 * z2), b: (fern ? 0.23 : 0.15) * KS * (0.85 + 0.35 * z1), gew, ton: z2, w: 0.1 });
  }
  bkoStraehnen3(A, T, { col: C.hair, hell: C.hairTop || lighter(C.hair, 0.3), schwer: 0.5, weich: 0.5, wurzel: 0.72, mitte: [K0[0], K0[1] - 0.2, K0[2] - 0.05], aus: bkoAus3(rows, K0, KS * 1.03, J.shY + 0.04), mat: 'face' });
}
// Kopf eines Menschen nach C.haupt: Haar, Bart, Mundtuch, Kopftuch, Kapuze, Hut, Stirnband, Narbe
GMO_KOPF3.mensch = (Q) => {
  const { A, AH, b, C, K0, KS, J, rows, id, fern } = Q, H = C.haupt || {}, hb = BB3.head, W = () => [[hb, 1]], frau = H.art === 'frau';
  const ort = bkoKopf3(A, frau ? 'frau' : 'mann', K0, KS, C, { haar: H.glatze ? null : C.hair, haut: 0, muskel: H.muskel == null ? 0.5 : H.muskel, glanz: 0.12, regler: H.regler ? MNS_GESICHT3[H.regler] : null, lippe: H.lippe, stoppel: H.bart || H.stoppel ? [mixColor(C.beard || C.hair, C.skin, H.bart ? 0.15 : 0.45), (x, y, z) => (H.bart ? 0.85 : H.stoppel) * mnsBartfeld3(x, y, z)] : null });
  if (H.glut) bkoAugen3(AH, ort, C.eye, { s: 0.105, wut: H.wut == null ? 0.2 : H.wut, p: frau ? BKO_AUGEN.frau : undefined, dunkel: '#0c0808' });
  else mnsAugen3(Q, ort, { wut: H.wut, p: frau ? BKO_AUGEN.frau : undefined, s: frau ? 0.125 : 0.128, weiss: H.weiss });
  if (C.hair || C.beard) mnsBrauen3(Q, ort, mixColor(darker(C.hair || C.beard, 0.25), C.skin, 0.15), { dick: frau ? 0.7 : 1, wut: H.regler === 'hexe' ? 0.04 : 0.02 });
  if (H.warzen && !fern) for (const [x, y, z, r] of [[0.42, -0.3, 0.75, 0.055], [-0.2, -0.7, 0.92, 0.05], [0.09, -0.2, 1.3, 0.04]]) AH(ball(6), darker(C.skin, 0.2), { bone: y < -0.4 ? BB3.jaw : hb, p: ort(x, y, z, y < -0.4 ? 1 : 0), s: r, noShadow: true });
  if (H.narbe && !fern) AH(geo3('mns:narbe:' + id, () => tubeProfile3([ort(0.5, 0.42, 0.72), ort(0.47, 0.2, 0.83), ort(0.5, -0.1, 0.78), ort(0.44, -0.34, 0.74)].map((p) => [p[0], p[1], p[2] + 0.01]), [0.012, 0.03, 0.03, 0.01], 9, 4)), mixColor(C.skin, '#c87a6a', 0.55), { bone: hb, noShadow: true, haut: 0, mat: 'face' });
  if (H.haar) mnsHaar3(Q, H.haar);
  if (H.bart) mnsBart3(Q, ort, H.bart);
  if (H.tuch) bkoTuch3(A, id, K0, KS, { mask: H.tuch[0], maskTop: H.tuch[1] || lighter(H.tuch[0], 0.25), maskY: -0.1, maskZ: 0.13 });
  if (H.kopftuch) gmoKopftuch3(Q, H.kopftuch[0], H.kopftuch[1] || lighter(H.kopftuch[0], 0.22));
  if (H.stirnband) AH(torus3(1.02, 0.1, Math.PI * 2, 5, fern ? 12 : 24), H.stirnband, { bone: hb, p: [0, 0.4, -0.08], r: [Math.PI / 2 - 0.12, 0, 0], s: [0.93, 1.1, 1.6], top: lighter(H.stirnband, 0.2), haut: 0.4, noShadow: true });
  if (H.kapuze) bgwKapuze3(A, id, K0, KS, J, { col: H.kapuze[0], kamm: H.kapuze[1] || lighter(H.kapuze[0], 0.2), tal: darker(H.kapuze[0], 0.45), rand: H.kapuze[2] || lighter(H.kapuze[0], 0.12), vor: H.vor == null ? 0.16 : H.vor, gugelL: H.gugel || 0.2, schulter: 0.115, fetzen: H.fetzen });
  if (H.hut) {
    // Futter im Hut: sonst schaut man an den Schläfen zwischen Kopf und Krempe hindurch
    AH(ball(10), darker(H.hut[0], 0.55), { bone: hb, p: [0, 0.56, -0.05], s: [0.96, 0.24, 1.02], haut: 0, noShadow: true, mat: 'face' });
    bkoHut3(b, AH, id, { hat: H.hut[0], hatTop: H.hut[1], band: H.hut[2] });
    if (H.feder) mnsHutfeder3(Q, 'feder', [[0.95, 0.72, 0.1], [1.2, 1.12, -0.45], [1.28, 1.36, -1.15], [1.12, 1.18, -1.85], [0.9, 0.75, -2.3]], 0.26, H.feder[0], H.feder[1]);
  }
  if (H.hexenhut) Q.hut = mnsHexenhut3(Q, H.hexenhut);
  if (H.locken) mnsLanghaar3(Q, H.locken, { innen: !!H.kapuze });
  if (H.schopf) bgwHaar3(A, id, K0, KS, C, { lang: H.schopf, weit: H.schopfWeit || 0.19, tief1: H.schopfTief || 0.21 });
  return ort;
};

// ------------------------------------------------------------------ Kleidung
// Abstand des Leibs (oder des Wamses darüber, Q.dick) bei Höhe y in Richtung w (0 vorn, + links), ab = Luft davor
function mnsAuf3(Q, y, w, ab = 0) {
  const k = Q.dick || 1, sa = Math.sin(w), ca = Math.cos(w), zc = bkoStuetz3(Q.rows, y, 1), g = gmoHaut3(Q, y, w, 0);
  const e = 1 / Math.hypot(sa / (bkoStuetz3(Q.rows, y, 2) * k), ca / (bkoStuetz3(Q.rows, y, ca > 0 ? 3 : 4) * k)), d = Math.max(Math.hypot(g[0], g[2] - zc), e) + ab;
  return [sa * d, y, zc + ca * d];
}
// geschlossener Reif in dieser Entfernung (Gürtel, Kordel), Beginn hinten
function mnsReif3(Q, hoehe, ab, n = 22) {
  const P = [];
  for (let k = 0; k < n; k++) { const w = Math.PI + (k / n) * Math.PI * 2; P.push(mnsAuf3(Q, hoehe(w), w, ab)); }
  const R = P.map((p, k) => { const a = P[(k + n - 1) % n], c = P[(k + 1) % n]; return [(a[0] + 2 * p[0] + c[0]) / 4 * 1.012, p[1], (a[2] + 2 * p[2] + c[2]) / 4 * 1.004]; });
  R.push(R[0].slice());
  return R;
}
const mnsLederton3 = (col, s = 0) => (v, a) => mixColor(darker(col, 0.22), lighter(col, 0.2), 0.5 + 0.4 * Math.sin(a + 0.6) + 0.1 * Math.sin(v * 70 + s));
// Gürtel mit Schnalle; das lose Ende hängt daneben herunter
function mnsGuertel3(Q, o) {
  const { A, id, fern, J } = Q, y = o.y || J.hipY + 0.06, bone = o.bone || BB3.pelvis, um = () => [[bone, 1]], r = o.r || 0.036, key = o.key || 'gurt';
  bkoZug3(A, id + ':' + key, mnsReif3(Q, o.schief ? (w) => y + o.schief * Math.sin(w) : () => y, 0.012), () => r, fern ? 24 : 30, 6, { platt: 0.42, col: mnsLederton3(o.col), gew: um, haut: 0.15, shine: 0.25, noShadow: true });
  const v = mnsAuf3(Q, y, 0, 0.03);
  if (o.schnalle) {
    A(geo3('mns:schnalle', () => { const g = new THREE.TorusGeometry(1, 0.2, 5, 4, Math.PI * 2); g.rotateZ(Math.PI / 4); return g; }), o.schnalle, { bone, p: v, s: [r * 1.35, r * 1.5, r * 1.1], shine: 1, noShadow: true, haut: 0 });
    if (!fern) A(roundBox(0.012, 0.05, 0.012, 0.005), lighter(o.schnalle, 0.3), { bone, p: [v[0], v[1], v[2] + 0.008], shine: 1, noShadow: true, haut: 0 });
  }
  if (o.ende && !fern) bkoZug3(A, id + ':' + key + 'ende', [[v[0] - 0.04, y, v[2] + 0.002], [v[0] - 0.085, y - 0.012, v[2] + 0.004], [v[0] - 0.1, y - 0.08, v[2] + 0.006], [v[0] - 0.092, y - 0.17, v[2] + 0.004]], () => r * 0.62, 9, 5, { platt: 0.3, col: mnsLederton3(o.col, 2), gew: um, haut: 0.15, shine: 0.2, noShadow: true });
}
// Gurt quer über Brust und Rücken; sx = Seite, an der er oben über die Schulter läuft
function mnsSchulterriemen3(Q, key, sx, col, o = {}) {
  const { A, J, id, fern } = Q, n = fern ? 24 : 20, pts = [], ab = o.ab || 0.016;
  for (let i = 0; i <= n; i++) {
    const w = (i / n) * Math.PI * 2, y = J.chestY + 0.02 + (J.shY - 0.01 - J.chestY) * Math.cos(w) * 1.1 - (o.tief || 0.12) * (1 - Math.cos(w)) * 0.5;
    pts.push(mnsAuf3(Q, y, sx * (Math.PI / 2 - w), ab));
  }
  bkoZug3(A, id + ':' + key, pts, () => o.r || 0.03, n + 6, 5, { platt: 0.34, col: mnsLederton3(col), gew: (v, p) => { const k = hautStufe3(J.waistY, J.chestY, p.y); return [[BB3.chest, k], [BB3.spine, 1 - k]]; }, haut: 0, shine: 0.2, noShadow: true });
  if (o.schnalle && !fern) { const p = mnsAuf3(Q, J.chestY + 0.05, sx * 0.12, 0.034); A(roundBox(0.06, 0.055, 0.02, 0.01), o.schnalle, { bone: BB3.chest, p, r: [0, sx * 0.12, sx * 0.75], shine: 1, noShadow: true, haut: 0 }); }
}
// Beutel am Gürtel: weicher Sack mit Klappe und Knopf
function mnsBeutel3(Q, w, s, col, o = {}) {
  const { A, J, fern } = Q, y = (o.y || J.hipY + 0.05) - 0.055 * s, p = mnsAuf3(Q, y + 0.03, w, 0.045 * s), bone = BB3.pelvis;
  A(lathe3('mns:beutel', [[0, -1], [0.55, -0.96], [0.92, -0.62], [1, -0.2], [0.86, 0.25], [0.74, 0.6], [0.8, 0.8], [0, 0.82]], fern ? 7 : 12), col, { bone, p: [p[0], y - 0.01, p[2]], r: [0, w, 0], s: [0.066 * s, 0.075 * s, 0.045 * s], top: lighter(col, 0.2), haut: 0.4, noShadow: true });
  if (fern) return;
  A(roundBox(0.11, 0.06, 0.075, 0.025), darker(col, 0.15), { bone, p: [p[0], y + 0.045 * s, p[2]], r: [0, w, 0], s, top: lighter(col, 0.12), haut: 0.4, noShadow: true });
  A(ball(6), o.knopf || '#b08a4a', { bone, p: [p[0] + Math.sin(w) * 0.044 * s, y + 0.026 * s, p[2] + Math.cos(w) * 0.044 * s], s: 0.012 * s, shine: 1, noShadow: true, haut: 0 });
}
// Wams aus Leder oder Stoff: vorn offen am Hals, mit Schößen über den Hüften
function mnsWams3(Q, w) {
  const { A, J, F, rows, id, fern } = Q, wg = gmoRumpfGew3(J), k = w.k || 1.13;
  bkoPanzer3(A, id + ':wams', rows, wg, { von: J.hipY + 0.015, bis: J.shY + (w.hoch || 0.0), k, hals: w.hals || 0.17, spitz: 0, brust: 0.012, tuch: 1, col: w.col, kamm: w.top || lighter(w.col, 0.2), tief: w.tief || darker(w.col, 0.4), kante: w.kante || darker(w.col, 0.3), kanteR: 0.009 });
  Q.dick = k + 0.015;
  // Hemdkragen am Ausschnitt
  if (Q.C.ausschnitt && !fern) {
    const [y0, tief] = Q.C.ausschnitt, R = [], xe = 0.34 * tief + 0.04, um = [];
    for (let i = 0; i <= 8; i++) um.push(Math.PI + (i / 8) * (Math.PI - 0.95));
    for (const a of um) R.push(gmoHaut3(Q, y0, a - 2 * Math.PI, 0.004));
    for (const f of [0.62, 0.3, 0, 0.3, 0.62]) { const s = R.length > 11 ? 1 : -1, y = y0 - tief * (1 - f), g = gmoHaut3(Q, y, 0, 0.005); R.push([s * f * xe, y, g[2] - 0.6 * (f * xe) ** 2 / 0.1]); }
    for (const a of um.slice().reverse()) R.push(gmoHaut3(Q, y0, 2 * Math.PI - a, 0.004));
    bkoZug3(A, id + ':kragen', R, 0.0125, 44, 5, { platt: 0.8, col: (v, a) => mixColor(darker(Q.C.torso, 0.15), lighter(Q.C.torso, 0.3), 0.5 + 0.5 * Math.sin(a)), gew: (v, p) => { const h = hautStufe3(J.shY, J.neckY + 0.03, p.y); return [[BB3.chest, 1 - h], [BB3.neck, h]]; }, haut: 0.4, noShadow: true });
  }
  if (w.lang !== 0) bkoSchurz3(A, id + ':schoss', J, rows, F.leg, { y: J.hipY + 0.07, lang: w.lang || 0.3, offen: w.offen == null ? 0.26 : w.offen, falten: w.falten || 8, tief: 0.06, saum: w.saum || 0.1, col: w.col, kamm: w.top || lighter(w.col, 0.16), rand: w.kante || darker(w.col, 0.3), randB: 0.09, nu: 32, nv: 5, haut: 0.4, sat: 1.4 });
  // Schnürung vorn
  if (w.schnur && !fern) for (let i = 0; i < 4; i++) {
    const y = J.chestY - 0.13 + i * 0.062, a = 0.1 + 0.018 * i;
    for (const s of [-1, 1]) A(tube3([mnsAuf3(Q, y, -s * a, 0.004), mnsAuf3(Q, y + 0.03, 0, 0.012), mnsAuf3(Q, y + 0.06, s * a, 0.004)], 0.0065, 0.0065, 5, 4), w.schnur, { bone: BB3.chest, noShadow: true, haut: 0, mat: 'face' });
  }
  // Nieten auf dem Leder
  if (w.nieten && !fern) for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
    const s = i < 3 ? -1 : 1, a = s * (0.42 + (i % 3) * 0.42 + (r % 2) * 0.2), y = J.waistY + 0.03 + r * 0.115, p = mnsAuf3(Q, y, a, 0.006);
    A(ball(5), w.nieten, { bone: Q.kn(y), p, s: 0.0125, shine: 1, noShadow: true, haut: 0 });
  }
}
// Halstuch: weicher Ring um den Hals, vorn ein Zipfel
function mnsHalstuch3(Q, col, top = lighter(col, 0.25)) {
  const { A, J, id, fern, F } = Q, y = J.neckY - 0.02, zc = bkoStuetz3(Q.rows, J.neckY, 1), r = F.hs * 0.86;
  for (const [nr, dy, dr, d, s] of [['a', 0.018, -0.012, 0.033, 0], ['b', -0.026, 0.014, 0.038, 2.2]]) {
    const R = [];
    for (let k = 0; k <= 14; k++) { const a = Math.PI + (k / 14) * Math.PI * 2, c = Math.cos(a), q = r + dr + 0.006 * Math.sin(a * 3 + s); R.push([Math.sin(a) * q * 1.04, y + dy - 0.05 * Math.max(0, c) + 0.028 * Math.max(0, -c) + 0.006 * Math.sin(a * 5 + s), zc + c * q * (c > 0 ? 1.0 : 0.88)]); }
    bkoZug3(A, id + ':halstuch' + nr, R, (v) => d + 0.006 * Math.sin(v * 31 + s), fern ? 16 : 30, 7, { platt: 0.8, col: (v, a) => mixColor(darker(col, 0.32), top, 0.48 + 0.4 * Math.sin(a * 2 + v * 25 + s) + 0.12 * Math.sin(v * 90)), gew: () => [[BB3.chest, 0.6], [BB3.neck, 0.4]], haut: 0.6, noShadow: true });
  }
  const z0 = zc + r * 0.98 + 0.02;
  A(bsSheet3(id + 'halszipfel', 6, 5, (u, v) => { const x = (u - 0.5) * 0.17 * (1 - 0.92 * v), yy = y - 0.03 - v * 0.17 * (1 - 0.12 * Math.abs(2 * u - 1)); return [x, yy, Math.max(z0 - 0.02 * v, bkoStuetz3(Q.rows, yy, 1) + bkoStuetz3(Q.rows, yy, 3) * (Q.dick || 1.05) + 0.022) + 0.012 * Math.cos(u * 9)]; }, () => [[BB3.chest, 1]], (u, v, s) => mixColor(col, s > 0 ? top : darker(col, 0.4), 0.3 + 0.3 * Math.sin(u * 14 + v * 3)), 0.006), null, { noShadow: true, bone: BB3.chest });
}
// Köcher auf dem Rücken, Öffnung hinter der rechten Schulter, Pfeile mit Befiederung
function mnsKoecher3(Q, o) {
  const { A, J, fern } = Q, bone = BB3.chest, u = [0.085, J.waistY - 0.06, -0.235], q = [-0.15, J.shY + 0.02, -0.225], d = [q[0] - u[0], q[1] - u[1], q[2] - u[2]], l = Math.hypot(...d), n = d.map((x) => x / l);
  pointAt3(A, lathe3('mns:koecher', [[0, -0.02], [0.66, 0], [0.8, 0.05], [0.9, 0.5], [1, 0.9], [1.1, 0.915], [1.12, 0.96], [1.06, 1], [0.86, 1], [0.8, 0.86], [0, 0.84]], fern ? 8 : 16), o.col, u, n, { bone, s: [0.068, l, 0.058], top: lighter(o.col, 0.18), haut: 0.4, shine: 0.1 });
  for (const t of [0.22, 0.78]) pointAt3(A, geo3('mns:koecherband', () => { const g = new THREE.TorusGeometry(1, 0.09, 4, 16); g.rotateX(Math.PI / 2); return g; }), darker(o.col, 0.45), u.map((x, i) => x + d[i] * t), n, { bone, s: [0.066, 0.09, 0.057], noShadow: true, haut: 0 });
  const N = fern ? 4 : 7;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, x = [Math.cos(a) * 0.036 * (i ? 1 : 0.2), 0, Math.sin(a) * 0.03], h = 0.1 + 0.05 * bkoZufall3(i + 3), p = [q[0] + x[0], q[1] + x[1], q[2] + x[2]], k = [n[0] + (bkoZufall3(i) - 0.5) * 0.14, n[1], n[2] + (bkoZufall3(i + 9) - 0.5) * 0.14];
    pointAt3(A, cyl3(1, 1, 1, 4), o.schaft || '#b89a68', p.map((c, j) => c + k[j] * h * 0.5), k, { bone, s: [0.0075, h, 0.0075], noShadow: true, haut: 0, mat: 'face' });
    const fp = p.map((c, j) => c + k[j] * (h + 0.045));
    for (const w of fern ? [0] : [0, Math.PI / 2]) pointAt3(A, geo3('mns:fahne' + (w ? 'b' : 'a'), () => { const g = new THREE.BoxGeometry(1, 1, 0.12); g.translate(0, 0, 0); g.rotateY(w); return g; }), i % 3 ? o.feder : o.feder2 || o.feder, fp, k, { bone, s: [fern ? 0.05 : 0.036, 0.1, fern ? 0.05 : 0.036], noShadow: true, haut: 0, mat: 'face' });
  }
}
// leere Scheide an der linken Hüfte
function mnsScheide3(Q, col, spitze) {
  const { A, J, id } = Q, p = mnsAuf3(Q, J.hipY + 0.04, 1.35, 0.035), W = (v) => [[BB3.pelvis, 1 - 0.55 * v], [BB3.thL, 0.55 * v]];
  bkoZug3(A, id + ':scheide', [[p[0], p[1] + 0.05, p[2] + 0.06], [p[0] + 0.03, p[1] - 0.16, p[2] - 0.05], [p[0] + 0.055, p[1] - 0.4, p[2] - 0.17], [p[0] + 0.07, p[1] - 0.6, p[2] - 0.28]], (v) => 0.036 * (1 - 0.35 * v), 9, 7, { platt: 0.5, col: (v, a) => (v < 0.07 || v > 0.92 ? spitze : mnsLederton3(col)(v, a)), gew: W, haut: 0.2, shine: 0.25, zu: 1, noShadow: true });
}
// Schlüsselring am Gürtel
function mnsSchluessel3(Q, w, col) {
  const { A, J, fern } = Q, y = J.hipY - 0.03, p = mnsAuf3(Q, y, w, 0.035), bone = BB3.pelvis;
  A(torus3(1, 0.12, Math.PI * 2, 4, fern ? 8 : 16), col, { bone, p, r: [0, w, 0], s: 0.05, shine: 1, noShadow: true, haut: 0 });
  for (let i = 0; i < (fern ? 2 : 4); i++) {
    const a = -0.5 + i * 0.36, q = [p[0] + Math.cos(w) * a * 0.09, y - 0.1 - 0.018 * (i % 2), p[2] - Math.sin(w) * a * 0.09 + 0.01], c = i % 2 ? col : lighter(col, 0.25);
    A(roundBox(0.014, 0.13, 0.014, 0.005), c, { bone, p: q, r: [0, w, a * 0.4], shine: 1, noShadow: true, haut: 0 });
    if (!fern) A(roundBox(0.04, 0.02, 0.012, 0.004), c, { bone, p: [q[0] + 0.02, q[1] - 0.05, q[2]], r: [0, w, a * 0.4], shine: 1, noShadow: true, haut: 0 });
  }
}

// ------------------------------------------------------------------ Waffen
// Hauer: einschneidiges Haumesser, zur Spitze hin breiter; lang: gerades Schwert; breit: kurzes breites Schwert
Object.assign(GMO_KLINGE3, {
  hauer: [[0.08, 0.02], [0.3, 0.024], [0.55, 0.034], [0.72, 0.058], [0.82, 0.03], [0.86, -0.03], [0.82, -0.084], [0.72, -0.108], [0.56, -0.096], [0.36, -0.064], [0.2, -0.046], [0.08, -0.042]],
  lang: [[0.08, 0.036], [0.5, 0.033], [0.92, 0.027], [1.05, 0], [0.92, -0.027], [0.5, -0.033], [0.08, -0.036]],
  breit: [[0.08, 0.046], [0.45, 0.044], [0.76, 0.036], [0.9, 0], [0.76, -0.036], [0.45, -0.044], [0.08, -0.046]]
});
// Knochen der Sehne und des Pfeils (hinter den 30 Knochen der Zweibeiner)
const MNS_SEHNE = 30, MNS_PFEIL = 31;
// Bogen: L halbe Länge, sp Abstand der Sehne vom Griff, zug Auszug, pf Länge des Pfeils. In Ruhe zeigt der Rücken des Bogens
// nach unten (−y), die Arme liegen vor und hinter der Hand (±z): Mit nach vorn gehobenem Arm steht er senkrecht
const MNS_BOGEN = { L: 0.66, sp: 0.15, zug: 0.52, pf: 0.8 };
const mnsBogenY3 = (t) => 0.2 * Math.pow(t, 1.9) - 0.05 * hautStufe3(0.78, 1, t);
function mnsBogen3(Q, o) {
  const { A, id, fern } = Q, G = gmoGriff3(Q, 1), h = BB3.haL, { L, sp, pf } = MNS_BOGEN, pts = [], holz = o.holz, hell = o.hell || lighter(holz, 0.28), leder = o.leder || '#3a281a';
  for (let k = -8; k <= 8; k++) pts.push([G[0], G[1] + mnsBogenY3(Math.abs(k) / 8), G[2] + (k / 8) * L]);
  const T = [[h, 1], [MNS_SEHNE, 0]], gew = (k) => { T[0][1] = 1 - k; T[1][1] = k; return T; };
  bkoZug3(A, id + ':bogen', pts, (v) => { const t = Math.abs(2 * v - 1); return t < 0.12 ? 0.026 : 0.0235 * (1 - 0.55 * t) + (t > 0.97 ? 0.004 : 0); }, 36, 7, {
    platt: 0.72, col: (v, a) => { const t = Math.abs(2 * v - 1); return t < 0.12 ? mixColor(leder, '#120a06', 0.35 + 0.35 * Math.sin(v * 420)) : t > 0.955 ? o.horn || '#cdbf98' : mixColor(darker(holz, 0.25), hell, 0.45 + 0.35 * Math.sin(a) + 0.2 * Math.sin(v * 60 + a * 2)); },
    gew: (v, p) => { const t = Math.min(1, Math.abs(p.z - G[2]) / L); return gew(0.16 * t * t); }, haut: 0, shine: 0.25, zu: 1
  });
  if (o.reif && !fern) for (const s of [-1, 1]) for (const t of [0.3, 0.6]) A(torus3(1, 0.24, Math.PI * 2, 4, 10), o.reif, { bone: h, p: [G[0], G[1] + mnsBogenY3(t), G[2] + s * t * L], s: 0.021 - 0.005 * t, shine: 1, noShadow: true, haut: 0 });
  // Sehne: gerade von Ende zu Ende; ihre Mitte trägt der Knochen der Sehne
  bkoZug3(A, id + ':sehne', [[G[0], G[1] + sp, G[2] - L * 0.985], [G[0], G[1] + sp, G[2]], [G[0], G[1] + sp, G[2] + L * 0.985]], () => (fern ? 0.008 : 0.0055), 8, 4, { col: () => o.sehne || '#d8d0b4', gew: (v, p) => gew(1 - 0.84 * Math.min(1, Math.abs(p.z - G[2]) / L)), haut: 0, noShadow: true, mat: 'face' });
  mnsPfeil3(Q, [G[0] + 0.024, G[1] + sp, G[2]], [0, -1, 0], pf, o);
  Q.zusatzKnochen = [{ pos: [G[0], G[1] + sp, G[2]], parent: h }, { pos: [G[0], G[1] + sp, G[2]], parent: MNS_SEHNE }];
}
// Pfeil oder Bolzen am Pfeilknochen: p Kerbe, d Richtung, l Länge
function mnsPfeil3(Q, p, d, l, o) {
  const { A, fern } = Q, bone = MNS_PFEIL, at = (t) => [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t], r = o.dick || 0.0085;
  pointAt3(A, cyl3(1, 1, 1, 5), o.schaft || '#b89a68', at(l * 0.5), d, { bone, s: [r, l, r], noShadow: true, haut: 0, mat: 'face' });
  pointAt3(A, lathe3('mns:spitze', [[0, 1], [0.5, 0.42], [1, 0.1], [0.55, 0], [0.3, -0.16], [0, -0.16]], 5), o.spitze || '#8a929a', at(l), d, { bone, s: [r * 2.6, 0.085, r * 1.7], shine: 1, noShadow: true, haut: 0, mat: 'face' });
  for (let k = 0; k < (fern ? 2 : 3); k++) {
    const g = geo3('mns:pfeilfahne' + k + (fern ? 'f' : ''), () => { const q = new THREE.BoxGeometry(1, 1, 0.1, 1, 1, 1); q.translate(0.55, 0, 0); q.rotateY((k / (fern ? 2 : 3)) * Math.PI * 2 + 0.5); return q; });
    pointAt3(A, g, k ? o.feder : o.feder2 || o.feder, at(0.07), d, { bone, s: [0.028, 0.1, 0.028], noShadow: true, haut: 0, mat: 'face' });
  }
}
// Armbrust: Schaft längs −y (mit waagerechtem Unterarm nach vorn), Rinne oben (+z), Bügel quer (±x), Griff in der Faust
const MNS_ARMBRUST = { L: 0.34, vorn: 0.4, sehne: 0.3, nuss: 0.12, oben: 0.075, stuetz: 0.25 };
function mnsArmbrust3(Q, o) {
  const { A, id, fern } = Q, G = gmoGriff3(Q, -1), h = BB3.haR, M = MNS_ARMBRUST, W = (f, u, s = 0) => [G[0] + s, G[1] - f, G[2] + u], um = () => [[h, 1]], holz = o.holz, hell = o.hell || lighter(holz, 0.25), eisen = o.eisen || '#7a828c', eisenT = lighter(eisen, 0.3);
  bkoZug3(A, id + ':schaft', [W(-0.36, -0.005), W(-0.27, 0.022), W(-0.12, 0.045), W(0.02, 0.05), W(0.2, 0.048), W(0.44, 0.048)], (v) => 0.03 + 0.024 * Math.exp(-v * 7) - 0.006 * Math.exp(-(((v - 0.4) / 0.12) ** 2)), 20, 8, { platt: 1.18, col: (v, a) => mixColor(darker(holz, 0.28), hell, 0.45 + 0.35 * Math.sin(a) + 0.2 * Math.sin(v * 34 + a * 2)), gew: um, haut: 0, shine: 0.2, zu: 1 });
  // Griff, Abzug, Steigbügel, Rinne, Nuss
  bkoZug3(A, id + ':griff', [W(0.0, 0.05), W(-0.012, 0.0), W(-0.03, -0.075)], (v) => 0.026 - 0.004 * v, 5, 7, { col: () => darker(holz, 0.18), gew: um, haut: 0, zu: 1, noShadow: true });
  if (!fern) bkoZug3(A, id + ':abzug', [W(0.05, 0.03), W(0.06, -0.01), W(0.03, -0.045), W(-0.03, -0.055)], () => 0.008, 7, 5, { col: () => eisen, gew: um, haut: 0, shine: 1, noShadow: true });
  A(torus3(1, 0.17, Math.PI * 2, 4, fern ? 8 : 14), eisen, { bone: h, p: W(0.5, 0.05), s: [0.05, 0.062, 0.05], shine: 1, noShadow: true, haut: 0 });
  A(roundBox(0.022, 0.44, 0.012, 0.005), darker(holz, 0.4), { bone: h, p: W(0.2, 0.083), noShadow: true, haut: 0, mat: 'face' });
  A(cyl3(0.024, 0.024, 0.034, 8), eisenT, { bone: h, p: W(M.nuss - 0.012, 0.078), r: [0, 0, Math.PI / 2], shine: 1, noShadow: true, haut: 0 });
  // Bügel
  const T = [[h, 1], [MNS_SEHNE, 0]], gew = (k) => { T[0][1] = 1 - k; T[1][1] = k; return T; }, f = (t) => M.vorn - (M.vorn - M.sehne) * Math.pow(t, 1.8), pts = [];
  for (let k = -6; k <= 6; k++) pts.push(W(f(Math.abs(k) / 6), 0.062, (k / 6) * M.L));
  bkoZug3(A, id + ':buegel', pts, (v) => 0.021 * (1 - 0.5 * Math.abs(2 * v - 1)), 24, 6, { platt: 1.3, col: (v, a) => mixColor(o.buegel || eisen, o.buegelTop || eisenT, 0.4 + 0.4 * Math.sin(a + 0.5)), gew: (v, p) => { const t = Math.min(1, Math.abs(p.x - G[0]) / M.L); return gew(0.22 * t * t); }, haut: 0, shine: 0.8, zu: 1 });
  A(roundBox(0.07, 0.06, 0.08, 0.02), darker(holz, 0.1), { bone: h, p: W(M.vorn - 0.005, 0.055), shine: 0.2, noShadow: true, haut: 0 });
  bkoZug3(A, id + ':sehne', [W(M.sehne, M.oben, -M.L * 0.985), W(M.sehne, M.oben, 0), W(M.sehne, M.oben, M.L * 0.985)], () => (fern ? 0.008 : 0.006), 8, 4, { col: () => '#d8d0b4', gew: (v, p) => gew(1 - 0.78 * Math.min(1, Math.abs(p.x - G[0]) / M.L)), haut: 0, noShadow: true, mat: 'face' });
  mnsPfeil3(Q, W(M.nuss + 0.01, M.oben + 0.022), [0, -1, 0], 0.4, Object.assign({ dick: 0.011 }, o));
  Q.zusatzKnochen = [{ pos: W(M.sehne, M.oben), parent: h }, { pos: W(M.nuss, M.oben), parent: h }];
}

// ------------------------------------------------------------------ Bauer
// Spielart einmischen (C.fassung[v]); eigene Schlüssel je Spielart, weil Farben mit in die Formen gebacken sind
function mnsFassung3(C, v) {
  return C.fassung && C.fassung[v] ? Object.assign({}, C, C.fassung[v]) : C;
}
const mnsKey3 = (id, v) => (v ? id + ':' + v : id);
// Zusatzknochen (Sehne, Pfeil) hinter die Knochen des Zweibeiners hängen
function mnsKnochen3(res, Q) {
  if (Q) res.mnsKopf = [Q.K0, Q.KS];
  if (!Q || !Q.zusatzKnochen) return res;
  res.rig = res.rig.slice();
  for (const k of Q.zusatzKnochen) res.rig.push(k);
  return res;
}
// Räuber, Schützen, Wachen, Ritter: Leib aus einem Stück, darüber die Kleidung aus C.kleid(Q)
function mnsMensch3(b, id, C0, v) {
  let q = null;
  const C = Object.assign({}, mnsFassung3(C0, v)), z = C.zusatz, J = GMO_F3[C.gestalt].J;
  if (C.haut === 'tuch') C.ausschnitt = C.ausschnitt || [J.neckY - 0.022, 0.11];
  C.torsoTop = C.torsoTop || lighter(C.torso, 0.22);
  if (!C.handCol) C.handHaut = 0;
  C.handStumpf = 1;
  C.stulpeK = C.stulpeK || 1.26;
  if ((C.haupt || {}).kapuze) C.frei = (x, y) => x > 0.085 && x < J.shX - 0.01 && y > J.shY - 0.06;
  C.zusatz = (Q) => { q = Q; if (z) z(Q); };
  return mnsKnochen3(gmoHuene3(b, mnsKey3(id, v), C), q);
}
// Gewandträger: Mieder, Rock bis über die Schuhe, weite Ärmel, darüber je Art Kapuze, Hut, Stola, Umhang
function mnsGewand3(b, id0, C0, v) {
  const C = mnsFassung3(C0, v), id = mnsKey3(id0, v), A = adder(b, null), F = GMO_F3[C.gestalt], { J, P, rows } = F, { rig } = bsBipRig3(J), fern = GEO3_LOD < 1, T = F.rock, G = C.gewand || {};
  const tal = darker(C.robe, 0.5), riss = G.fetzen || 0, taille = J.waistY - 0.02;
  bkoHaut3(b, { C, hautArt: 'stoff', hautMass: 3.4, hautStd: 0.6, hautKraft: 0.36 });
  const K0 = F.head, KS = F.hs, AH = bsLocal3(b, K0, 0, 0, 0, KS);
  let leib = null;
  const Q = { b, A, AH, id, C, K0, KS, F, J, P, rows, fern, B: F.bulk, HA: {}, leib: null, ort: null, an: (y, a, k = 1) => bsTorsoAt3(rows, y, a, k), kn: (y) => (y > J.chestY - 0.1 ? BB3.chest : y > J.waistY - 0.1 ? BB3.spine : BB3.pelvis) };
  bgwMieder3(Object.assign((g, c, o) => { leib = leib || g; A(g, c, o); }, { b }), id, rows, { y1: J.neckY + 0.035, y0: taille - 0.04, H: bkoHalb3(J), sX: J.shX, col: C.robe, kamm: C.robeTop, tal, ton: (u, w, f, c) => c.multiplyScalar(1.08 - 0.18 * hautStufe3(0.55, 0.95, w)), borte: G.kragen === 0 ? null : { col: C.trim, r: 0.009, unten: 0, oben: 1 } });
  Q.leib = leib;
  bgwHals3(A, id, K0, KS, J, C);
  // Unterrock, vorn offener Oberrock
  const unter = G.unter || C.robe;
  bgwRock3(A, id + ':kleid', T, { y1: taille, y0: G.saum == null ? 0.07 : G.saum, n: 8, tief: (u, w) => 0.045 * (0.12 + 0.88 * w * w), schleppe: G.schleppe == null ? 0.05 : G.schleppe, col: unter, kamm: G.unterTop || lighter(unter, 0.18), tal: darker(unter, 0.5), ende: G.ende || null, endeV: 0.7, endeK: 0.55, fetzen: riss, innen: darker(unter, 0.55), borte: riss ? null : { col: C.trim, r: 0.013 } });
  if (G.ober) bgwRock3(A, id + ':oberrock', T, { y1: taille - 0.004, y0: G.oberY || 0.2, k: 1.04, plus: 0.028, n: 6, sat: 1.4, tief: 0.04, spalt: (w) => (G.spalt || 0.3) + 0.5 * w * w, schleppe: G.schleppe == null ? 0.08 : G.schleppe * 1.4, nu: 44, nv: 10, col: G.ober, kamm: G.oberTop || lighter(G.ober, 0.2), tal: darker(G.ober, 0.5), ende: G.ende || null, endeK: 0.5, innen: darker(G.ober, 0.4), fetzen: riss * 1.4, borte: riss ? null : { col: C.trim, r: 0.013, seiten: 1 } });
  // Stola oder Schärpe vorn
  for (const s of G.stola ? (G.stola.paar ? [-1, 1] : [0]) : []) {
    const w = G.stola;
    bgwStoff3(A, id + ':stola' + s, (u, q) => { const x = s * (w.weit || 0.085) * (1 + 0.35 * q) + (u - 0.5) * ((w.breit || 0.1) + 0.03 * q), y = taille + 0.005 - (w.lang || 0.72) * q; return [x, y, bkoStuetz3(T, y, 1) + Math.sqrt(Math.max(0.05, 1 - (x / bkoStuetz3(T, y, 2)) ** 2)) * bkoStuetz3(T, y, 3) * 1.04 + (G.ober ? 0.04 : 0.022) + 0.02 * q]; }, {
      nu: 6, nv: 10, falte: (u, q) => Math.sin(q * 9 + 1 + s) * 0.35 * q, tief: 0.01, hin: [0, 0.8, 0], col: w.col, kamm: w.top || lighter(w.col, 0.2), tal: darker(w.col, 0.35), innen: darker(w.col, 0.4), ende: w.ende, endeV: 0.75, endeK: 0.8, fetzen: riss, borte: riss ? null : { col: C.trim, r: 0.009, seiten: 1 }, schatten: 0,
      gew: (u, q) => { const t = 0.34 * q, l = s ? (s > 0 ? 1.7 : 0.3) : 1; return [[BB3.pelvis, 1 - 2 * t], [BB3.thL, t * l], [BB3.thR, t * (2 - l)]]; }
    });
  }
  if (G.gurt) bgwGurt3(A, id, rows, taille + 0.0, { h: G.gurtH || 0.07, k: 1.07, plus: 0.024, col: G.gurt, kamm: lighter(G.gurt, 0.28), glanz: 0.35, borte: G.gurtBorte ? { col: G.gurtBorte, r: 0.007, oben: 1 } : null });
  // Ärmel, Hände, Schuhe
  for (const sx of [-1, 1]) {
    bgwAermel3(A, id, sx, P, J, { r: G.aermel || [0.086, 0.074, 0.115], puff: 0.012, kuppe: (C.haupt || {}).kapuze ? 0.55 : 0.95, weit: G.weit == null ? 1.3 : G.weit, col: G.aermelCol || C.robe, kamm: C.robeTop, tal, ende: G.ende || null, endeV: 0.7, innen: darker(G.aermelCol || C.robe, 0.45), fetzen: riss * 0.7, sat: sx, borte: riss ? null : { col: C.trim, r: 0.01 } });
    bgwUnterarm3(A, id, sx, P, G.unterarm ? { skin: G.unterarm, skinTop: lighter(G.unterarm, 0.2) } : C, F.arm[3] * 0.92, F.arm[4] * 0.92);
    bsHand3(A, sx, P, F.hand, C.skin, { neu: 1, haut: 0, stumpf: 1, art: sx < 0 ? 'faust' : 'hand', C, top: C.skinTop, claw: fern ? null : C.krallen || null, clawL: C.krallenL || 0.035 });
    bkoStiefel3(A, sx, P[sx].K, P[sx].A, F.leg[4] * 0.95, C.stiefel || '#2a2018', { hoch: 0.26, stulpe: 0 });
  }
  Q.ort = GMO_KOPF3.mensch(Q);
  if (C.umhang) bgwUmhang3(A, id, { T, kleidSchleppe: 0.1, sX: J.shX + 0.01, y1: J.shY + 0.06, y0: G.umhangY || 0.16, zS: rows[7][1] - rows[7][4] - 0.02, weit: 0.5, col: C.umhang, kamm: C.umhangTop || lighter(C.umhang, 0.2), tal: darker(C.umhang, 0.45), innen: darker(C.umhang, 0.3), ende: G.ende, fetzen: riss * 1.6, borte: riss ? null : { col: C.trim, r: 0.012, seiten: 1 } });
  if (C.zusatz) C.zusatz(Q);
  return { rig, J, height: F.H, mnsKopf: [K0, KS] };
}

// ------------------------------------------------------------------ Stäbe und Zubehör der Zauberer
// Schaft in der rechten Hand (längs z, vorn = oben), Kopf je Art; gibt die Stelle am oberen Ende zurück
function mnsStab3(Q, art, o = {}) {
  const { A, b, C, id, fern } = Q, bone = BB3.haR, G = gmoGriff3(Q, -1), W = (x, y, z) => [G[0] + x, G[1] + y, G[2] + z], um = () => [[bone, 1]], holz = C.holz || '#5a3f28', eben = o.eben;
  const rinde = eben ? (v, a) => mixColor(darker(holz, 0.2), C.holzTop || lighter(holz, 0.25), 0.45 + 0.35 * Math.sin(a * 2 + v * 40)) : (v, a) => mixColor(darker(holz, 0.4), lighter(holz, 0.2), 0.5 + 0.3 * Math.sin(a * 3 + v * 17) + 0.2 * Math.sin(v * 60));
  const oben = o.oben || 0.88;
  bkoZug3(A, id + ':stab', eben ? [W(0, 0, -0.84), W(0, 0, -0.2), W(0, 0, 0.4), W(0, 0, oben)] : [W(0, 0, -0.84), W(0.02, 0.012, -0.4), W(0, 0, 0), W(-0.022, 0.012, 0.42), W(0.01, -0.012, oben)], (v) => (eben ? 0.0215 : 0.028 * (1 + 0.16 * Math.sin(v * 29) * Math.sin(v * 13))), 24, 7, { col: rinde, gew: um, haut: 0, shine: eben ? 0.4 : 0.06, zu: 1 });
  if (eben) for (const z of [-0.82, -0.13, 0.13, oben - 0.03]) A(cyl3(1, 1, 1, fern ? 6 : 12), C.trim, { bone, p: W(0, 0, z), r: [Math.PI / 2, 0, 0], s: [0.03, 0.028, 0.03], shine: 1, noShadow: true, haut: 0 });
  const p = W(0, 0, oben);
  if (art === 'wurzel') {
    // Wurzel krallt sich um eine leuchtende Kugel, Perlen und Federn hängen daran
    for (let k = 0; k < (fern ? 3 : 4); k++) {
      const a = (k / (fern ? 3 : 4)) * Math.PI * 2 + 0.5, x = Math.cos(a), y = Math.sin(a), dr = 0.7;
      bkoZug3(A, id + ':kralle' + k, [W(x * 0.012, y * 0.012, oben - 0.1), W(x * 0.075, y * 0.075, oben + 0.02), W(Math.cos(a + dr) * 0.1, Math.sin(a + dr) * 0.1, oben + 0.14), W(Math.cos(a + 2 * dr) * 0.055, Math.sin(a + 2 * dr) * 0.055, oben + 0.255)], (v) => 0.02 * (1 - 0.75 * v) * (1 + 0.15 * Math.sin(v * 23)), 11, 6, { col: rinde, gew: um, haut: 0, zu: 1, noShadow: true });
    }
    A(ball(fern ? 8 : 12), C.gem, { bone, p: W(0, 0, oben + 0.105), s: 0.068, top: C.gemTop, topK: 0.6, shine: 1, haut: 0, mat: 'face' });
    A(ball(8), C.glow, { bone, p: W(0, 0, oben + 0.105), s: 0.074, mat: 'aura', noShadow: true });
  } else if (art === 'laterne') {
    // Haken mit Laterne an einer Kette
    bkoZug3(A, id + ':haken', [W(0.01, -0.012, oben - 0.06), W(0.02, 0.03, oben + 0.1), W(0.0, 0.13, oben + 0.2), W(-0.01, 0.25, oben + 0.17), W(-0.01, 0.29, oben + 0.05), W(-0.01, 0.24, oben - 0.01)], (v) => 0.026 * (1 - 0.62 * v) * (1 + 0.16 * Math.sin(v * 31)), 20, 7, { col: rinde, gew: um, haut: 0, zu: 1 });
    const L = [G[0] - 0.01, G[1] + 0.265, G[2] + oben - 0.2];
    A(tube3([[L[0], L[1], L[2] + 0.21], [L[0], L[1], L[2] + 0.09]], 0.007, 0.007, 3, 4), C.iron, { bone, noShadow: true, haut: 0, shine: 0.8 });
    A(cyl3(0.02, 0.066, 0.05, 6), C.iron, { bone, p: [L[0], L[1], L[2] + 0.08], r: [Math.PI / 2, 0, 0], top: C.ironTop, shine: 0.8, noShadow: true, haut: 0 });
    A(cyl3(0.058, 0.05, 0.024, 6), C.iron, { bone, p: [L[0], L[1], L[2] - 0.07], r: [Math.PI / 2, 0, 0], top: C.ironTop, shine: 0.8, noShadow: true, haut: 0 });
    A(ball(8), C.gem, { bone, p: L, s: [0.045, 0.045, 0.062], top: C.gemTop, shine: 1, mat: 'face', noShadow: true, haut: 0 });
    A(ball(8), C.glow, { bone, p: L, s: 0.085, mat: 'aura', noShadow: true });
    if (!fern) for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; A(cyl3(0.006, 0.006, 0.13, 4), C.iron, { bone, p: [L[0] + Math.cos(a) * 0.053, L[1] + Math.sin(a) * 0.053, L[2]], r: [Math.PI / 2, 0, 0], noShadow: true, haut: 0, shine: 0.8 }); }
  } else if (art === 'kristall') {
    // schwebender Kristall in zwei Sicheln
    bqoKristall3(A, W(0, 0, oben + 0.05), [0, 0, 1], 0.32, 0.055, C, bone, 0);
    bqoKristall3(A, W(0, 0, oben + 0.09), [0, 0, -1], 0.1, 0.05, C, bone, 1);
    for (const s of [-1, 1]) bkoZug3(A, id + ':sichel' + s, [W(0, 0, oben - 0.02), W(s * 0.1, 0, oben + 0.05), W(s * 0.135, 0, oben + 0.19), W(s * 0.07, 0, oben + 0.36)], (v) => 0.019 * Math.pow(1 - v * 0.94, 0.7), 13, 6, { col: (v) => mixColor(C.trim, lighter(C.trim, 0.35), v), gew: um, haut: 0, shine: 1, noShadow: true });
    A(ball(8), C.glow, { bone, p: W(0, 0, oben + 0.2), s: [0.09, 0.09, 0.15], mat: 'aura', noShadow: true });
  } else if (art === 'sonne') {
    // Sonnenscheibe mit Strahlen
    const m = W(0, 0, oben + 0.14);
    A(torus3(1, 0.13, Math.PI * 2, 5, fern ? 14 : 26), C.trim, { bone, p: m, r: [Math.PI / 2, 0, 0], s: 0.105, shine: 1, haut: 0 });
    A(ball(12), C.gem, { bone, p: m, s: [0.082, 0.034, 0.082], top: C.gemTop, topK: 0.6, shine: 1, haut: 0, mat: 'face' });
    for (let k = 0; k < (fern ? 8 : 12); k++) { const n = fern ? 8 : 12, a = (k / n) * Math.PI * 2, l = k % 2 ? 0.07 : 0.115; bsSpike3(A, l, 0.017, C.trim, [m[0] + Math.sin(a) * 0.11, m[1], m[2] + Math.cos(a) * 0.11], [Math.sin(a), 0, Math.cos(a)], { bone, seg: 4, shine: 1, haut: 0, noShadow: true }); }
    A(ball(8), C.glow, { bone, p: m, s: [0.13, 0.06, 0.13], mat: 'aura', noShadow: true });
  } else if (art === 'dornen') {
    // verdorrte Gabel, zwischen den Dornen eine kalte Flamme
    for (const s of [-1, 1]) {
      bkoZug3(A, id + ':gabel' + s, [W(0.01, -0.012, oben - 0.08), W(s * 0.08, 0.02, oben + 0.03), W(s * 0.135, 0.03, oben + 0.18), W(s * 0.075, 0.01, oben + 0.36)], (v) => 0.025 * (1 - 0.8 * v), 12, 6, { col: rinde, gew: um, haut: 0, zu: 1 });
      if (!fern) for (const t of [0.05, 0.16]) bsSpike3(A, 0.085, 0.013, holz, W(s * (0.095 + t * 0.25), 0.025, oben + t), [s, 0.25, 0.55], { bone, seg: 4, haut: 0, noShadow: true });
    }
    A(lathe3('mns:flamme', [[0, -0.5], [0.62, -0.3], [0.8, 0], [0.55, 0.42], [0.22, 0.85], [0, 1.15]], fern ? 7 : 10), C.gem, { bone, p: W(0, 0.01, oben + 0.14), r: [Math.PI / 2, 0, 0], s: 0.075, top: C.gemTop, topK: 0.7, haut: 0, mat: 'face', noShadow: true });
    A(ball(8), C.glow, { bone, p: W(0, 0.01, oben + 0.16), s: [0.1, 0.1, 0.14], mat: 'aura', noShadow: true });
  }
  if (o.perlen) {
    // Schnüre mit Perlen, Knochen und Federn unter dem Kopf des Stabs
    A(cyl3(0.036, 0.036, 0.07, 8), C.leder || '#3a281a', { bone, p: W(0.005, -0.006, oben - 0.13), r: [Math.PI / 2, 0, 0], haut: 0, noShadow: true });
    for (let k = 0; k < (fern ? 2 : 4); k++) {
      const a = 0.4 + k * 1.5, x = Math.cos(a), y = Math.sin(a), l = 0.13 + 0.05 * (k % 3), q = (t) => W(x * (0.036 + 0.02 * t), y * (0.036 + 0.02 * t) + 0.0, oben - 0.14 - l * t);
      A(tube3([q(0), q(0.5), q(1)], 0.005, 0.005, 4, 3), C.leder || '#3a281a', { bone, noShadow: true, haut: 0, mat: 'face' });
      for (let i = 0; i < 3; i++) A(ball(6), o.perlen[(i + k) % o.perlen.length], { bone, p: q(0.25 + i * 0.3), s: 0.0165, shine: 0.7, noShadow: true, haut: 0 });
    }
    const L = [];
    for (let k = 0; k < (fern ? 3 : 5); k++) { const a = 1.1 + k * 1.25; L.push({ p: W(Math.cos(a) * 0.034, Math.sin(a) * 0.034, oben - 0.15), d: [Math.cos(a) * 0.55, Math.sin(a) * 0.55, -0.85], n: [Math.cos(a), Math.sin(a), 0.6], l: 0.2 + 0.04 * (k % 3), b: 0.026, bone, ton: k % 2, farbe: new THREE.Color(k % 2 ? o.feder2 || '#d8d0bc' : o.feder || '#3a4a3a').toArray() }); }
    bkoStraehnen3(A, L, { col: '#3a4a3a', hell: '#e8e4d8', schwer: 0, spitz: 1, mitte: G, mat: 'face' });
  }
  return p;
}
// Fläschchen am Gürtel: Glas mit Korken
function mnsFlasche3(Q, w, y, s, col, hell) {
  const { A, fern } = Q, p = mnsAuf3(Q, y, w, 0.042 * s), bone = BB3.pelvis;
  A(lathe3('mns:flasche', [[0, -1], [0.8, -0.96], [1, -0.7], [1, -0.1], [0.72, 0.25], [0.36, 0.42], [0.34, 0.8], [0.46, 0.84], [0.46, 0.94], [0, 0.94]], fern ? 6 : 10), col, { bone, p, s: [0.034 * s, 0.062 * s, 0.034 * s], top: hell, topK: 0.6, shine: 1, noShadow: true, haut: 0, mat: 'face' });
  if (!fern) A(cyl3(0.4, 0.34, 0.5, 6), '#8a6a44', { bone, p: [p[0], p[1] + 0.066 * s, p[2]], s: 0.034 * s, noShadow: true, haut: 0 });
}
// Kordel um die Hüfte, vorn geknotet, zwei Enden mit Quasten
function mnsKordel3(Q, y, col, top) {
  const { A, id, fern, J } = Q, um = (v, p) => { const k = hautStufe3(J.hipY, J.waistY, p.y); return [[BB3.spine, k], [BB3.pelvis, 1 - k]]; }, dreh = (v, a) => mixColor(darker(col, 0.3), top, 0.5 + 0.5 * Math.sin(a + v * 190));
  bkoZug3(A, id + ':kordel', mnsReif3(Q, (w) => y - 0.02 * Math.cos(w), 0.03), () => 0.0165, fern ? 22 : 34, 6, { col: dreh, gew: um, haut: 0, noShadow: true });
  const v = mnsAuf3(Q, y - 0.02, 0.1, 0.045);
  A(ball(8), col, { bone: BB3.pelvis, p: v, s: 0.028, top, noShadow: true, haut: 0 });
  for (const s of [-1, 1]) {
    const T = Q.F.rock || Q.rows, z = (q) => bkoStuetz3(T, q, 1) + bkoStuetz3(T, q, 3) * 1.05 + 0.035, l = 0.3 + 0.06 * s;
    bkoZug3(A, id + ':kordelende' + s, [v, [v[0] + s * 0.03, y - 0.1, z(y - 0.1)], [v[0] + s * 0.045, y - l, z(y - l)]], (q) => (q > 0.82 ? 0.026 : 0.0135), 10, 6, { col: dreh, gew: (q) => [[BB3.pelvis, 1 - 0.3 * q], [s > 0 ? BB3.thL : BB3.thR, 0.3 * q]], haut: 0, noShadow: true, zu: 1 });
  }
}

// ------------------------------------------------------------------ Bewegung
// Ziele der linken Hand: kopf in Kopfmaßen ab Kopfmitte, brust in Modellmaßen ab der Schulterhöhe; x und y: Achsen der Hand
// dort (−y Finger, −x Handfläche; ohne: sie folgt dem Unterarm); pol: wohin der Ellbogen zeigt
const MNS_HAND3 = {
  stirn: { kopf: () => [0.3, 0.6, 1.62], x: [0, 1, 0], y: [0.94, -0.22, -0.25], pol: [0.9, -0.3, 0.2] },
  mund: { kopf: (u) => [0.2, -0.86 + 0.05 * Math.sin(u * 40), 1.55], x: [0, 0, 1], y: [0.9, -0.44, 0], pol: [0.7, -0.7, 0.05] },
  bart: { kopf: (u) => { const s = 0.5 - 0.5 * Math.cos(u * Math.PI * 6); return [0.15, -1.05 - 0.95 * s, 1.5 - 0.15 * s]; }, x: [0.2, 0, 0.98], y: [0.85, -0.5, -0.17], pol: [0.75, -0.66, 0] },
  nacken: { kopf: (u) => [0.72 + 0.05 * Math.sin(u * 60), -0.3 + 0.16 * Math.sin(u * 60 + 1), -0.95], pol: [0.86, 0.45, 0.2] },
  schale: { brust: (u) => [0.17 + 0.02 * Math.sin(u * 6), -0.24 + 0.015 * Math.sin(u * 9), 0.42], x: [0, -1, 0], y: [0.4, 0, -0.92], pol: [0.7, -0.7, -0.2] },
  herz: { brust: () => [0.0, -0.12, 0.27], x: [0, 0, 1], y: [0.93, -0.36, 0], pol: [0.8, -0.6, -0.1] }
};
// Gesten in der Ruhe [Dauer, (T, k 0…1…0, u 0…1, s ±1), Ziel der linken Hand]: Menschen sehen sich um, spähen, kratzen sich,
// gähnen, streichen den Bart
const MNS_GESTE3 = {
  umsehen: [3.2, (T, k, u, s) => { const q = Math.sin(u * Math.PI * 2) * s * k; T.kopfG += 0.8 * q; T.twist += 0.18 * q; T.gew += 0.5 * q; T.headUp += 0.05 * k; }],
  spaehen: [3.4, (T, k, u) => { T.lean += 0.12 * k; T.kopfG += 0.42 * Math.sin(u * 5.2 - 1.2) * k; T.twist += 0.1 * k; T.headUp += 0.04 * k; T.gew += 0.4 * Math.sin(u * 5.2 - 1.4) * k; }, MNS_HAND3.stirn],
  schultern: [2.0, (T, k, u) => { const r = Math.sin(u * Math.PI * 4) * k; T.aLz += 0.1 * k; T.aRz += 0.1 * k; T.aLx += 0.16 * r; T.aRx -= 0.16 * r; T.side += 0.05 * r; T.headUp += 0.1 * k; T.kopfZ += 0.12 * r; }],
  klinge: [3.0, (T, k, u) => { T.aRx -= 0.72 * k; T.aRe -= 0.6 * k; T.aRz += 0.02 * k; T.kopfG -= 0.4 * k; T.headUp -= 0.32 * k; T.twist -= 0.14 * k; T.aLx -= 0.75 * k; T.aLe -= (0.95 + 0.25 * Math.sin(u * 9)) * k; T.aLz -= 0.12 * k; }],
  kratzen: [2.4, (T, k) => { T.kopfZ += 0.16 * k; T.headUp -= 0.16 * k; T.kopfG -= 0.14 * k; }, MNS_HAND3.nacken],
  bart: [3.4, (T, k, u) => { T.headUp -= 0.08 * k; T.kopfG += 0.18 * Math.sin(u * 4) * k; T.gew += 0.5 * k; T.kopfZ += 0.06 * k; }, MNS_HAND3.bart],
  gaehnen: [2.8, (T, k) => { const g = Math.min(1, k * 1.2); T.jaw += 0.85 * g; T.headUp += 0.3 * g; T.lean -= 0.1 * g; T.aRz += 0.1 * g; }, MNS_HAND3.mund],
  stampfen: [1.9, (T, k, u) => { T.stompL += 0.16 * Math.max(0, Math.sin(u * Math.PI * 4)) * k; T.gew -= 0.7 * k; T.headUp -= 0.06 * k; }],
  kichern: [2.4, (T, k, u) => { const z = 0.5 + 0.5 * Math.sin(u * 58); T.jaw += (0.18 + 0.32 * z) * k; T.lean += (0.1 + 0.03 * z) * k; T.headUp += (0.1 + 0.05 * z) * k; T.kopfZ += 0.2 * k; }, MNS_HAND3.mund],
  hand: [3.6, (T, k, u) => { T.kopfG += 0.2 * k; T.headUp -= 0.28 * k; T.glow += 0.6 * k; T.twist += 0.06 * Math.sin(u * 6) * k; }, MNS_HAND3.schale],
  segen: [3.4, (T, k) => { T.headUp -= 0.36 * k; T.lean += 0.12 * k; }, MNS_HAND3.herz],
  strecken: [2.6, (T, k) => { T.headUp += 0.3 * k; T.lean -= 0.14 * k; T.aLz += 0.42 * k; T.aRz += 0.3 * k; T.aLe -= 0.35 * k; T.back += 0.35 * k; }]
};
const mnsGesten3 = (...n) => n.map((k) => MNS_GESTE3[k]);
// Bogen: seitlich zum Ziel stehen, spannen, loslassen; Arme rechnet mnsBogenArme3
BS_BIP_HIEB3.bogen = {
  A: { twist: -1.0, kopfG: 0.92, lean: -0.05, crouch: 0.12, stance: 0.95, gew: -0.22, fL: 0.13, fR: -0.15, headUp: 0.0, kopfZ: -0.06 },
  B: { twist: -1.06, kopfG: 0.96, lean: -0.07, crouch: 0.12, stance: 0.95, gew: -0.18, fL: 0.13, fR: -0.15, headUp: 0.02, kopfZ: -0.04 }
};
BS_BIP_HIEB3.armbrust = {
  A: { twist: -0.42, kopfG: 0.38, lean: 0.1, crouch: 0.2, stance: 0.9, gew: 0.15, fL: 0.17, fR: -0.13, kopfZ: -0.14, headUp: -0.1 },
  B: { twist: -0.46, kopfG: 0.4, lean: -0.02, crouch: 0.2, stance: 0.9, gew: -0.25, fL: 0.17, fR: -0.13, kopfZ: -0.1, headUp: -0.02 }
};
// Zauber fliegen aus der freien, ausgestreckten Hand (links), nicht aus der Stabhand an der Hüfte
const MNS_FREI3 = [BB3.haL, 0, -0.15, 0.03];
Object.assign(GMO_DEF3, {
  raeuber: { melee: ['chop', 'sweep', 'thrust', 'sweep'], blob: 1.05, base: { jaw: -0.04, aRx: -0.3, aRe: -0.85, aRz: 0.18, aLx: -0.12, aLz: 0.16, aLe: -0.5, lean: 0.08, headUp: 0.06 }, gesten: mnsGesten3('umsehen', 'klinge', 'spaehen', 'kratzen', 'schultern', 'gaehnen'), anim: mnsHandzeichen3 },
  wache: { melee: ['chop', 'sweep', 'chop', 'stomp'], blob: 1.1, gait: 0.94, base: { jaw: -0.04, aRx: -0.3, aRe: -0.8, aRz: 0.2, aLx: -0.1, aLz: 0.2, aLe: -0.45, lean: 0.05, headUp: 0.04 }, gesten: mnsGesten3('umsehen', 'stampfen', 'bart', 'gaehnen', 'schultern', 'strecken'), anim: mnsHandzeichen3 },
  ritter: { melee: ['chop', 'sweep', 'thrust', 'chop'], blob: 1.1, gait: 0.93, base: { jaw: -0.04, aRx: -0.3, aRe: -0.8, aRz: 0.2, aLx: -0.12, aLz: 0.2, aLe: -0.5, lean: 0.03, headUp: 0.02 }, gesten: mnsGesten3('umsehen', 'klinge', 'schultern', 'stampfen') },
  schildritter: { melee: ['chop', 'punch', 'sweep', 'thrust'], blob: 1.1, gait: 0.93, base: { jaw: -0.04, aRx: -0.3, aRe: -0.8, aRz: 0.2, aLx: -0.42, aLz: 0.18, aLe: -1.15, lean: 0.04, headUp: 0.03, twist: 0.1 }, gesten: mnsGesten3('umsehen', 'schultern', 'stampfen') },
  bogen: { melee: ['bogen'], blob: 1.05, base: { jaw: -0.04, aRx: -0.04, aRe: -0.36, aRz: 0.13, aLx: -0.1, aLz: 0.2, aLe: -0.3, lean: 0.05, headUp: 0.05 }, gesten: mnsGesten3('umsehen', 'schultern', 'strecken', 'umsehen'), anim: mnsBogenArme3, mund: [BB3.haL, 0, -0.42, 0] },
  armbrust: { melee: ['armbrust'], blob: 1.05, base: { jaw: -0.04, aRx: -0.4, aRe: -0.9, aRz: 0.16, aLx: -0.6, aLz: 0.05, aLe: -0.8, lean: 0.06, headUp: 0.04 }, gesten: mnsGesten3('umsehen', 'umsehen', 'stampfen'), anim: mnsArmbrustArme3, mund: [BB3.haR, 0, -0.62, 0.07] },
  hexe: { melee: ['stab', 'stab', 'cast'], mund: MNS_FREI3, blob: 1.05, base: { jaw: -0.04, aRx: -0.38, aRe: -1.12, aRz: 0.24, aLx: -0.25, aLz: 0.14, aLe: -0.85, lean: 0.12, headUp: 0.12 }, gesten: mnsGesten3('kichern', 'umsehen', 'hand', 'kratzen'), anim: mnsHandzeichen3 },
  seher: { melee: ['stab', 'cast', 'stab'], mund: MNS_FREI3, blob: 1.05, base: { jaw: -0.04, aRx: -0.36, aRe: -1.16, aRz: 0.2, aLx: -0.22, aLz: 0.12, aLe: -0.7, lean: 0.03, headUp: 0.05 }, gesten: mnsGesten3('hand', 'umsehen', 'segen'), anim: mnsHandzeichen3 },
  priester: { melee: ['stab', 'cast', 'stab'], mund: MNS_FREI3, blob: 1.05, base: { jaw: -0.04, aRx: -0.36, aRe: -1.16, aRz: 0.22, aLx: -0.24, aLz: 0.12, aLe: -0.75, lean: 0.03, headUp: 0.04 }, gesten: mnsGesten3('segen', 'umsehen', 'hand', 'gaehnen'), anim: mnsHandzeichen3 }
});
// ----- Arme mit gerechneten Gelenken -----
const _mnsV = Array.from({ length: 12 }, () => new THREE.Vector3()), _mnsQ = Array.from({ length: 8 }, () => new THREE.Quaternion()), _mnsM = new THREE.Matrix4(), _mnsM2 = new THREE.Matrix4(), _mnsE = new THREE.Euler();
const mnsBasis3 = (q, x, y, z) => q.setFromRotationMatrix(_mnsM.makeBasis(x, y, z.crossVectors(x, y)));
// Maße der Arme in Ruhe: Längen, Griffmitte, Umkehr der Grundstellung (je Figur einmal)
function mnsArmMass3(a) {
  const R = a.model.rig, D = {};
  for (const sx of [1, -1]) {
    const [u, f, h] = bsArmB3(sx), J = a.model.J, P = bsBipJ3(J)[sx], S = R[u].pos, E = R[f].pos, W = R[h].pos, G = bsLerp3(P.W, P.Hd, 0.5);
    const teil = (p, q) => { const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), l = d.length(); d.divideScalar(-l); const x = new THREE.Vector3(1, 0, 0).addScaledVector(d, -d.x).normalize(); return { l, q: mnsBasis3(new THREE.Quaternion(), x, d, new THREE.Vector3()).invert() }; };
    D[sx] = { ob: teil(S, E), un: teil(E, W), bis: teil(E, G), g: new THREE.Vector3(G[0] - W[0], G[1] - W[1], G[2] - W[2]) };
  }
  return D;
}
// Lage der Brust in der Figur (ohne die Wurzel, die nur im Sturz kippt)
function mnsBrust3(B, M) {
  M.identity();
  for (const i of [BB3.pelvis, BB3.spine, BB3.chest]) M.multiply(_mnsM.compose(B[i].position, B[i].quaternion, B[i].scale));
  return M;
}
// Arm sx so stellen, dass die Griffmitte der Hand auf z liegt (Raum der Brust). qh: Drehung der Hand dort (null: sie folgt
// dem Unterarm), pol: Richtung, in die der Ellbogen zeigt, w: Gewicht gegen die übliche Haltung
function mnsArm3(B, D, sx, z, qh, pol, w) {
  if (w < 0.002) return;
  const [ub, fb, hb] = bsArmB3(sx), M = D[sx], un = qh ? M.un : M.bis, n = _mnsV[0].copy(z).sub(B[ub].position), p = _mnsV[1], e = _mnsV[2], v = _mnsV[3], x = _mnsV[4], y = _mnsV[5], t = _mnsV[6];
  if (qh) n.sub(t.copy(M.g).applyQuaternion(qh));
  const l1 = M.ob.l, l2 = un.l, d = Math.min(l1 + l2 - 0.003, Math.max(Math.abs(l1 - l2) + 0.03, n.length()));
  n.normalize();
  p.copy(pol).addScaledVector(n, -pol.dot(n)).normalize();
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  e.copy(n).multiplyScalar(k).addScaledVector(p, h);
  v.copy(n).multiplyScalar(d).sub(e).divideScalar(-l2);
  e.divideScalar(-l1);
  x.crossVectors(n, p).normalize();
  const qU = mnsBasis3(_mnsQ[0], x, e, y).multiply(M.ob.q), qF = mnsBasis3(_mnsQ[1], x, v, y).multiply(un.q), q = _mnsQ[2];
  B[hb].quaternion.slerp(qh ? q.copy(qF).invert().multiply(qh) : q.identity(), w);
  B[fb].quaternion.slerp(q.copy(qU).invert().multiply(qF), w);
  B[ub].quaternion.slerp(qU, w);
}
// Gesten mit der linken Hand (MNS_HAND3): Ziel im Kopf- oder Brustraum, weich hinein und hinaus
function mnsHandzeichen3(T, c, e, wann, B, a) {
  if (wann !== 'post') return;
  const S = c.S, G = S.geste, an = !!(G && G.g[2]) && !c.corpse && !c.moving && !c.foe && !c.stagger && !c.shield && !(c.roar < 1.95) && !(c.sl && c.sl.w);
  if (!S.mnsG && !an) return;
  const Z = S.mnsG || (S.mnsG = { f: mnsFeder3(), g: null });
  if (an) Z.g = G;
  if (!Z.g) return;
  const u = bwKlemm((c.now - Z.g.t0) / Z.g.g[0], 0, 1), H = Z.g.g[2], R = a.model.rig;
  if (c.dt > 0) bwZieh(Z.f, an ? bwStufe(0, 0.24, u) * (1 - bwStufe(0.74, 1, u)) : 0, bwFeder(10, 1).takt(c.dt));
  const w = bwKlemm(Z.f.x, 0, 1);
  if (w < 0.003) { if (!an) Z.g = null; return; }
  const p = (H.kopf || H.brust)(u), z = _mnsV[8], q = _mnsQ[4], [K0, KS] = a.model.mnsKopf;
  if (H.x) mnsBasis3(q, _mnsV[9].fromArray(H.x), _mnsV[10].fromArray(H.y).addScaledVector(_mnsV[9], -_mnsV[10].dot(_mnsV[9])).normalize(), _mnsV[11]);
  if (H.kopf) {
    const O = R[BB3.head].pos, M = _mnsM2.identity();
    for (const i of [BB3.neck, BB3.head]) M.multiply(_mnsM.compose(B[i].position, B[i].quaternion, B[i].scale));
    z.set(K0[0] + p[0] * KS - O[0], K0[1] + p[1] * KS - O[1], K0[2] + p[2] * KS - O[2]).applyMatrix4(M);
    if (H.x) q.premultiply(_mnsQ[5].copy(B[BB3.neck].quaternion).multiply(B[BB3.head].quaternion));
  } else { const O = R[BB3.chest].pos; z.set(p[0] - O[0], a.model.J.shY + p[1] - O[1], p[2] - O[2]); }
  mnsArm3(B, a.mnsMass || (a.mnsMass = mnsArmMass3(a)), 1, z, H.x ? q : null, _mnsV[9].fromArray(H.pol), w);
}
// Haltung einer Schusswaffe: Neigung p (+ hoch), Gier g (+ nach links), Kippen k um die Schussrichtung. −y der Hand zeigt
// nach vorn, +z nach oben
const mnsZielQ3 = (q, p, g, k) => q.setFromEuler(_mnsE.set(-Math.PI / 2 - p, g, k, 'ZYX'));
const mnsFeder3 = () => ({ x: 0, v: 0 });
// Bogenschütze: bereit (Pfeil aufgelegt, Bogen gesenkt), spannen, loslassen, neuen Pfeil aus dem Köcher ziehen
function mnsBogenArme3(T, c, e, wann, B, a) {
  const S = c.S, L = c.sl, Z = S.mns || (S.mns = { halt: mnsFeder3(), ziel: mnsFeder3(), zug: 0, los: new THREE.Vector3(), hat: 0 }), u = L ? c.now - L.t1 : 99, anl = !!L && (L.w === 1 || L.w === 3);
  if (wann === 'pre') {
    const hm = Z.halt.x * (1 - Z.ziel.x);
    T.twist -= 0.5 * hm; T.kopfG += 0.46 * hm; T.stance += 0.35 * hm; T.fL += 0.08 * hm; T.fR -= 0.08 * hm;
    return;
  }
  const ziel = !c.corpse && (anl || (u >= 0 && u < 0.34)) ? 1 : 0, bereit = !c.corpse && (ziel || (!c.moving && !c.stagger && !(c.roar < 1.95) && !c.shield && (c.foe || u < 1.7))) ? 1 : 0;
  if (c.dt > 0) {
    bwZieh(Z.halt, bereit, bwFeder(ziel ? 18 : 7.5, 0.95).takt(c.dt));
    bwZieh(Z.ziel, ziel, bwFeder(ziel ? 18 : 7, 0.92).takt(c.dt));
    if (anl) { Z.zug = Math.max(Z.zug, L.w === 3 ? L.hieb : L.hol); Z.hat = 1; } else Z.zug = 0;
  }
  const h = bwKlemm(Z.halt.x, 0, 1), z = bwKlemm(Z.ziel.x, 0, 1.05), sehne = B[MNS_SEHNE], pfeil = B[MNS_PFEIL], M = MNS_BOGEN;
  // Sehne: Auszug, nach dem Loslassen kurz nachschwingend
  const zug = anl ? Z.zug * bwStufe(0.35, 0.85, h) : u >= 0 && u < 0.5 ? -0.07 * Math.exp(-13 * u) * Math.sin(58 * u) : 0;
  sehne.position.y += zug * M.zug;
  // Pfeil liegt auf, solange er bereit ist oder zielt; nach dem Schuss erst, wenn die Hand den nächsten bringt
  const da = anl || !Z.hat ? 1 : bwStufe(0.92, 1.02, u);
  pfeil.scale.setScalar(Math.max(0.001, c.corpse ? 0 : da * bwStufe(0.3, 0.65, h)));
  if (h < 0.003) return;
  const D = a.mnsMass || (a.mnsMass = mnsArmMass3(a)), J = a.model.J, br = mnsBrust3(B, _mnsM2), qi = _mnsQ[3].setFromRotationMatrix(br).invert(), inv = _mnsV[7], g = _mnsV[8], pol = _mnsV[9], r = _mnsV[10];
  const zurueck = (v) => { inv.setFromMatrixPosition(br); return v.sub(inv).applyQuaternion(qi); };
  // Bogenhand: gesenkt vor der Hüfte oder gestreckt zum Ziel (etwas nach innen, damit der Pfeil unter dem Kinn entlangläuft)
  r.copy(B[BB3.upL].position).applyMatrix4(br);
  const lang = D[1].ob.l + D[1].bis.l, w = 1.6 * bwWehen(c.zt * 0.9, 5) * 0.012;
  g.set(r.x * 0.9 + (r.x * -0.62 - 0.03) * z, r.y - 0.6 * (1 - z) + 0.015 * z + w, 0).setZ(r.z + 0.36 + (lang * 0.965 - 0.36) * z);
  const qB = mnsZielQ3(_mnsQ[4], -0.72, -0.3, 0.5).slerp(mnsZielQ3(_mnsQ[5], 0.015, 0, 0.1), Math.min(1, z)), N = _mnsV[11].set(0, M.sp + zug * M.zug + 0.012, 0).applyQuaternion(qB).add(g);
  zurueck(g);
  qB.premultiply(qi);
  mnsArm3(B, D, 1, g, qB, pol.set(0.6, -0.75, -0.15).applyQuaternion(qi), h);
  // rechte Hand: an der Sehne; nach dem Schuss zurück, zum Köcher, mit dem neuen Pfeil wieder an die Sehne
  zurueck(N);
  pol.set(-0.78, -0.55 + 0.8 * z, -0.55);
  if (anl) Z.los.copy(N);
  else if (u >= 0 && u < 1.02 && Z.hat) {
    const k1 = bwStufe(0, 0.13, u), k2 = bwStufe(0.13, 0.44, u), k3 = bwStufe(0.6, 1.0, u), bogen = Math.sin(Math.PI * k2) + Math.sin(Math.PI * k3), O = a.model.rig[BB3.chest].pos;
    r.copy(Z.los);
    r.x -= 0.09 * k1; r.y -= 0.02 * k1; r.z -= 0.1 * k1;
    r.lerp(g.set(-0.17 - O[0], J.shY + 0.17 - O[1], -0.2 - O[2]), k2).lerp(N, k3);
    r.x -= 0.1 * bogen; r.y += 0.06 * bogen;
    N.copy(r);
    pol.lerp(_mnsV[7].set(-0.75, 0.75, 0.25), k2 * (1 - k3));
  }
  mnsArm3(B, D, -1, N, null, pol.applyQuaternion(qi), h);
}
// Armbrust: immer in beiden Händen. gesenkt gehen, bereit, zielen, Rückstoß, nachladen (Sehne zurückziehen, Bolzen einlegen)
function mnsArmbrustArme3(T, c, e, wann, B, a) {
  const S = c.S, L = c.sl, Z = S.mns || (S.mns = { halt: mnsFeder3(), ziel: mnsFeder3(), hat: 0 }), u = L ? c.now - L.t1 : 99, anl = !!L && (L.w === 1 || L.w === 3);
  const lad = Z.hat && !anl && u >= 0 ? bwStufe(0.22, 0.42, u) * (1 - bwStufe(1.25, 1.5, u)) : 0;
  if (wann === 'pre') {
    const h = Z.halt.x * (1 - Z.ziel.x);
    T.twist -= 0.24 * h; T.kopfG += 0.22 * h; T.stance += 0.3 * h; T.fL += 0.07 * h; T.fR -= 0.07 * h;
    T.headUp -= 0.34 * lad; T.lean += 0.08 * lad;
    return;
  }
  const ziel = !c.corpse && (anl || (u >= 0 && u < 0.24)) ? 1 : 0, bereit = !c.corpse && (ziel || (!c.moving && !c.stagger && (c.foe || u < 1.7))) ? 1 : 0;
  if (c.dt > 0) {
    bwZieh(Z.halt, bereit, bwFeder(ziel ? 16 : 7, 0.95).takt(c.dt));
    bwZieh(Z.ziel, ziel, bwFeder(ziel ? 17 : 7.5, 0.92).takt(c.dt));
    if (anl) Z.hat = 1;
  }
  const h = bwKlemm(Z.halt.x, 0, 1), z = bwKlemm(Z.ziel.x, 0, 1.05), M = MNS_ARMBRUST, sehne = B[MNS_SEHNE], bolzen = B[MNS_PFEIL], nach = Z.hat && !anl && u >= 0;
  // Sehne: gespannt hinter der Nuss; nach dem Schuss vorn, beim Nachladen zieht die linke Hand sie zurück
  const spann = nach ? bwStufe(0.52, 0.8, u) + (u < 0.4 ? -0.1 * Math.exp(-15 * u) * Math.sin(60 * u) : 0) : 1;
  sehne.position.y += spann * (M.sehne - M.nuss);
  bolzen.scale.setScalar(Math.max(0.001, c.corpse ? 0 : nach ? bwStufe(1.05, 1.15, u) : 1));
  const fest = c.corpse ? 1 - bwStufe(0, 0.35, c.now - (e.start || c.now)) : 1;
  if (fest < 0.003) return;
  const D = a.mnsMass || (a.mnsMass = mnsArmMass3(a)), br = mnsBrust3(B, _mnsM2), qi = _mnsQ[3].setFromRotationMatrix(br).invert(), inv = _mnsV[7], g = _mnsV[8], pol = _mnsV[9], r = _mnsV[10];
  const zurueck = (v) => { inv.setFromMatrixPosition(br); return v.sub(inv).applyQuaternion(qi); };
  r.copy(B[BB3.upR].position).applyMatrix4(br);
  // Lage der Griffhand vor der rechten Schulter: gesenkt → bereit → im Anschlag, beim Laden vor dem Bauch
  const stoss = nach ? Math.exp(-9 * u) * Math.min(1, u * 40) : 0, m = (ruhe, bereit, an, lade) => { const q = ruhe + (bereit - ruhe) * h; return q + (an - q) * z + (lade - q) * lad * (1 - z); };
  g.set(r.x + m(0.1, 0.07, 0.05, 0.13), r.y + m(-0.55, -0.32, -0.11, -0.46) + 0.012 * bwWehen(c.zt * 0.8, 3), r.z + m(0.27, 0.33, 0.42, 0.33) - 0.07 * stoss);
  const qA = mnsZielQ3(_mnsQ[4], m(-0.62, -0.26, 0, -0.62) + 0.16 * stoss, m(0.5, 0.12, 0, 0.36), m(0.12, 0.06, 0, 0.1)), N = _mnsV[11];
  // linke Hand: am Vorderschaft; beim Laden an der Sehne, zum Beutel, mit dem Bolzen zurück
  N.set(0, -M.stuetz, 0.01);
  if (lad > 0) {
    const k1 = bwStufe(0.3, 0.5, u), k2 = bwStufe(0.52, 0.8, u), k3 = bwStufe(0.82, 0.96, u), k4 = bwStufe(0.98, 1.12, u), k5 = bwStufe(1.18, 1.36, u), st = _mnsV[0];
    N.lerp(st.set(0.02, -M.sehne + (M.sehne - M.nuss) * k2, M.oben + 0.03), k1).lerp(st.set(0.24, 0.06, -0.1), k3).lerp(st.set(0.02, -0.2, M.oben + 0.05), k4).lerp(st.set(0, -M.stuetz, 0.01), k5);
  }
  N.applyQuaternion(qA).add(g);
  zurueck(g);
  zurueck(N);
  qA.premultiply(qi);
  mnsArm3(B, D, -1, g, qA, pol.set(-0.62, -0.72, -0.25).applyQuaternion(qi), fest);
  mnsArm3(B, D, 1, N, null, pol.set(0.7, -0.7, -0.1).applyQuaternion(qi), fest);
}

// ------------------------------------------------------------------ Räuber und Schützen
const MNS_HELL3 = { skin: '#b4835c', skinTop: '#d4a67c', skinD: '#6a432d', skinF: '#a86e4a' };
const MNS_BRAUN3 = { skin: '#8f6040', skinTop: '#b4825a', skinD: '#4c2e1e', skinF: '#82502f' };
const MNS_STAHL3 = { klinge: '#8d959c', klingeTop: '#dde3e6', iron: '#5e656c', ironTop: '#a4adb4', leder: '#33241a' };
// Räuber: Hemd, Lederwams, eine Schulterplatte am Schwertarm, Haumesser, kurzer Umhang
function mnsRaeuber3(Q) {
  const { A, C, P } = Q, S = P[-1];
  mnsWams3(Q, C.wams);
  mnsGuertel3(Q, { col: C.guertel, schnalle: C.messing || '#a8803e', ende: 1 });
  mnsSchulterriemen3(Q, 'riemen', 1, C.guertel, { schnalle: C.messing || '#a8803e', r: 0.028 });
  mnsBeutel3(Q, -0.95, 1.05, C.beutel || '#7a5a38');
  mnsBeutel3(Q, 2.3, 0.85, darker(C.beutel || '#7a5a38', 0.2));
  if (C.schulter) bkoSchulter3(A, -1, S.S, S.E, 0.098, C, { col: C.schulter, top: lighter(C.schulter, 0.25), kante: C.schulterKante || darker(C.schulter, 0.35), shine: 0.25 });
  mnsScheide3(Q, C.guertel, C.messing || '#a8803e');
  gmoSchwert3(Q, -1, C.waffeK || 0.92, C.schneide || 'hauer');
  if (C.umhang && C.umhang !== 'x') gmoUmhang3(Q, { ruest: 1, breit: 1.1, y0: C.umhangY || 0.62, weit: 0.42, fetzen: 0.24 });
}
// Bogenschütze: Köcher auf dem Rücken, Fingerschutz, kurzes Wams
function mnsSchuetze3(Q) {
  const { A, C, J } = Q;
  mnsWams3(Q, C.wams);
  mnsGuertel3(Q, { col: C.guertel, schnalle: C.messing || '#a8803e', ende: 1 });
  mnsBeutel3(Q, 0.95, 0.95, C.beutel || '#7a5a38');
  if (C.halstuch) mnsHalstuch3(Q, C.halstuch);
  mnsKoecher3(Q, { col: C.koecher, feder: C.feder, feder2: C.feder2, schaft: C.schaft });
  mnsSchulterriemen3(Q, 'koecherriemen', -1, C.guertel, { schnalle: C.messing || '#a8803e', r: 0.026 });
  mnsBogen3(Q, { holz: C.bogen, hell: C.bogenTop, horn: C.horn, reif: C.reif, leder: C.leder, feder: C.feder, feder2: C.feder2, schaft: C.schaft, spitze: C.spitze });
}
gmoReg3('bandit', 'raeuber', Object.assign({}, MNS_HELL3, MNS_STAHL3, {
  gestalt: 'mns_mann', kopf: 'mensch', haut: 'tuch', bau: mnsMensch3, arten: 3, h: 1.74, eye: '#4a3a22', waffe: 1, hair: '#6a4226', hairTop: '#94623a',
  torso: '#8d7a58', armCol: '#7d6b4b', legCol: '#3d3228', stiefel: '#31241a', stulpe: 1, band: '#4c3422', guertel: '#33241a', beutel: '#7a5a38', schulter: '#5a3d28', umhang: '#6a211b', umhangTop: '#943626',
  wams: { col: '#54402a', top: '#7a6040', kante: '#2f2117', schnur: '#c8b48a', lang: 0.3 },
  haupt: { kopftuch: ['#7e251e', '#b0452f'], tuch: ['#232126', '#45414a'], regler: 'hager', narbe: 1, haar: 1.1 },
  fassung: [null,
    { hair: '#2a1c14', hairTop: '#4a3424', torso: '#77705e', armCol: '#6a6351', legCol: '#33302c', wams: { col: '#46372a', top: '#6b5540', kante: '#271c14', nieten: '#8a7a58', lang: 0.34 }, umhang: '#4a3a28', umhangTop: '#6e5a40', haupt: { kapuze: ['#4c3826', '#6e5238', '#8a6a44'], tuch: ['#7c2520', '#a83e30'], regler: 'derb' } },
    Object.assign({}, MNS_BRAUN3, { hair: '#1c1410', hairTop: '#3a2a20', beard: '#1c1410', beardTop: '#3a2a20', torso: '#9a8a6c', armCol: '#8a7a5c', legCol: '#4a3a2c', wams: { col: '#5e3f28', top: '#865f3e', kante: '#331f14', schnur: '#d0bc92', lang: 0.26 }, umhang: '#5a1d1a', umhangTop: '#83302a', haupt: { stirnband: '#8a2a22', bart: 1.15, haar: 1.5, regler: 'derb', narbe: 1 } })],
  zusatz: mnsRaeuber3
}));
gmoReg3('aschenraeuber', 'raeuber', Object.assign({}, MNS_STAHL3, {
  skin: '#7e5a44', skinTop: '#a27a5e', skinD: '#3a261c', skinF: '#6a4632',
  gestalt: 'mns_mann', kopf: 'mensch', haut: 'tuch', bau: mnsMensch3, arten: 2, h: 1.74, eye: '#d08a3a', waffe: 1, hair: '#1c1614', hairTop: '#3a302c',
  torso: '#847a70', armCol: '#7a7066', legCol: '#403934', stiefel: '#2a2320', stulpe: 1, band: '#2e2724', guertel: '#a8501c', messing: '#c8a060', beutel: '#4a3a30', schulter: '#4c443f', schulterKante: '#c86424', umhang: '#54281a', umhangTop: '#8a4a2c', klinge: '#6e6a68', klingeTop: '#d0c4b8',
  wams: { col: '#3f3834', top: '#6e625a', kante: '#8a441c', schnur: '#d07a34', lang: 0.34 },
  haupt: { kapuze: ['#3e3530', '#6c5d54', '#c86424'], tuch: ['#a84a1a', '#d8742e'], regler: 'hager' },
  fassung: [null, { haupt: { kopftuch: ['#a84a1a', '#d8742e'], tuch: ['#241f1d', '#443a35'], regler: 'derb', haar: 1.1 }, wams: { col: '#4a4038', top: '#76675a', kante: '#2a2320', nieten: '#d8b070', lang: 0.3 } }],
  zusatz: mnsRaeuber3
}));
gmoReg3('banditschuetze', 'bogen', Object.assign({}, MNS_HELL3, MNS_STAHL3, {
  gestalt: 'mns_mann', kopf: 'mensch', haut: 'tuch', bau: mnsMensch3, arten: 3, h: 1.72, eye: '#3f5a34', waffe: 1, waffeL: 1, handArt: ['faust', 'hand'], hair: '#4a2e1a', hairTop: '#6e4a2c',
  torso: '#a8966f', armCol: '#a08e68', legCol: '#5c4a34', stiefel: '#33261b', stulpe: 'links', band: '#543a26', guertel: '#33241a', beutel: '#7a5a38', koecher: '#5e3f28', feder: '#c8bfa8', feder2: '#8a2a22', bogen: '#6a4426', bogenTop: '#a4733f', schaft: '#b0915c',
  wams: { col: '#4a6032', top: '#7a9450', kante: '#4a3422', schnur: '#d8c69c', lang: 0.32 }, halstuch: '#a02e26',
  haupt: { kapuze: ['#3f5a30', '#6c8a4a', '#8a6238'], tuch: ['#a02e26', '#c8503e'], regler: 'jung' },
  fassung: [null,
    { hair: '#8a5a2a', hairTop: '#b8834a', eye: '#4a6a8a', haupt: { kopftuch: ['#4a6636', '#76945a'], regler: 'hager', haar: 1.3 }, wams: { col: '#4e4a30', top: '#746e4a', kante: '#33291a', schnur: '#c8b48a', lang: 0.3 } },
    Object.assign({}, MNS_BRAUN3, { hair: '#2a1c14', hairTop: '#4a3424', beard: '#2a1c14', beardTop: '#4a3424', eye: '#5a3e22', haupt: { hut: ['#4a5432', '#6a7648', '#3a281a'], feder: ['#a83a2a', '#e08a5a'], bart: 0.6, regler: 'derb', narbe: 1 }, wams: { col: '#55432c', top: '#7c6544', kante: '#2f2418', schnur: '#c8b48a', lang: 0.34 } })],
  zusatz: mnsSchuetze3
}));
gmoReg3('russschuetze', 'bogen', Object.assign({}, MNS_STAHL3, {
  skin: '#76543f', skinTop: '#9a7258', skinD: '#36241b', skinF: '#62402d',
  gestalt: 'mns_mann', kopf: 'mensch', haut: 'tuch', bau: mnsMensch3, arten: 2, h: 1.72, eye: '#d08a3a', waffe: 1, waffeL: 1, handArt: ['faust', 'hand'], hair: '#1a1614', hairTop: '#38302c',
  torso: '#7a7266', armCol: '#716a5e', legCol: '#3c3832', stiefel: '#2a2520', stulpe: 'links', band: '#3a2c22', guertel: '#2a201a', messing: '#b0864a', beutel: '#44342a', koecher: '#352820', feder: '#c8582a', feder2: '#3a3632', bogen: '#2f2620', bogenTop: '#5e4e40', horn: '#c8582a', schaft: '#6a5a48', spitze: '#ff9a4a',
  wams: { col: '#3a3730', top: '#676155', kante: '#8a4420', schnur: '#e07038', lang: 0.34 }, halstuch: '#a8431f',
  haupt: { kapuze: ['#34302a', '#5e574c', '#a04a22'], tuch: ['#a8431f', '#d86c38'], regler: 'hager' },
  fassung: [null, { haupt: { kopftuch: ['#3a362f', '#645d51'], tuch: ['#a8431f', '#d86c38'], haar: 1.2 } }],
  zusatz: mnsSchuetze3
}));
// ------------------------------------------------------------------ Armbrustschützen (Keller, Turm)
function mnsArmbruster3(Q) {
  const { A, C, P } = Q;
  mnsWams3(Q, C.wams);
  mnsGuertel3(Q, { col: C.guertel, schnalle: C.messing || '#a8803e', ende: 1 });
  mnsSchulterriemen3(Q, 'riemen', 1, C.guertel, { schnalle: C.messing || '#a8803e', r: 0.03 });
  // Bolzentasche an der linken Hüfte
  mnsBeutel3(Q, 1.25, 1.25, C.beutel);
  if (!Q.fern) { const p = mnsAuf3(Q, Q.J.hipY + 0.075, 1.25, 0.055); for (let i = 0; i < 5; i++) A(cyl3(1, 1, 1, 4), i % 2 ? C.feder : C.schaft || '#b0915c', { bone: BB3.pelvis, p: [p[0] - 0.01 + 0.012 * (i % 2), p[1] + 0.03, p[2] - 0.035 + i * 0.018], r: [0.1 * (i - 2), 0, -0.12], s: [0.009, 0.12, 0.009], noShadow: true, haut: 0, mat: 'face' }); }
  mnsBeutel3(Q, -1.3, 0.95, darker(C.beutel, 0.2));
  if (C.halstuch) mnsHalstuch3(Q, C.halstuch);
  for (const sx of [-1, 1]) if (C.schulter) bkoSchulter3(A, sx, P[sx].S, P[sx].E, 0.09, C, { col: C.schulter, top: lighter(C.schulter, 0.25), kante: C.schulterKante || darker(C.schulter, 0.3), shine: 0.3 });
  if (C.umhang) gmoUmhang3(Q, { ruest: 1, breit: 1.15, y0: 0.6, weit: 0.42, fetzen: C.riss || 0.1 });
  mnsArmbrust3(Q, { holz: C.schaftHolz || '#5e4028', hell: '#8e683f', eisen: C.iron, buegel: C.buegel, buegelTop: C.buegelTop, schaft: C.schaft, spitze: C.spitze, feder: C.feder, feder2: C.feder2 });
}
gmoReg3('armbrustschuetze', 'armbrust', Object.assign({}, MNS_HELL3, MNS_STAHL3, {
  gestalt: 'mns_mann', kopf: 'mensch', haut: 'tuch', bau: mnsMensch3, arten: 2, h: 1.76, eye: '#4a5a3a', handArt: ['hand', 'faust'], hair: '#3a2618', hairTop: '#5e4028',
  torso: '#a6946e', armCol: '#9c8a62', legCol: '#56462f', stiefel: '#2f231a', stulpe: 1, band: '#4c3422', guertel: '#33241a', beutel: '#6a4c30', feder: '#b8352a', feder2: '#d8cdb0', schulter: '#6a4c30', umhang: '#4a5a34', umhangTop: '#74884e',
  wams: { col: '#465a30', top: '#748c4c', kante: '#4a3422', nieten: '#a8925a', lang: 0.36 }, halstuch: '#8a2a24',
  haupt: { hut: ['#43321f', '#6c5434', '#241a12'], feder: ['#b03226', '#e87a54'], tuch: ['#8a2a24', '#b0483a'], regler: 'hager' },
  fassung: [null, { beard: '#3a2618', beardTop: '#5e4028', haupt: { hut: ['#3a3a2c', '#5e5e46', '#241a12'], feder: ['#c8a43a', '#f0dc8a'], bart: 0.75, regler: 'derb' } }],
  zusatz: mnsArmbruster3
}));
gmoReg3('turm_schuetze', 'armbrust', Object.assign({}, MNS_STAHL3, {
  skin: '#8a8474', skinTop: '#b0aa96', skinD: '#3c3832', skinF: '#6e685a',
  gestalt: 'mns_mann', kopf: 'mensch', haut: 'tuch', bau: mnsMensch3, h: 1.78, eye: '#ff7a2a', handArt: ['hand', 'faust'], hair: '#1c1816', hairTop: '#3a3430',
  torso: '#3a302e', armCol: '#302826', legCol: '#262020', stiefel: '#1a1414', stulpe: 1, band: '#2e2422', guertel: '#231a18', messing: '#8a6a3a', beutel: '#3a2c26', feder: '#8a3a22', feder2: '#4a4440', schulter: '#33302f', schulterKante: '#7a5a34', umhang: '#2c2224', umhangTop: '#4e3c3c', riss: 0.4,
  schaftHolz: '#3a2c24', buegel: '#4a4a4e', buegelTop: '#8a8a90', spitze: '#8fe36a', schaft: '#5a4c40',
  wams: { col: '#332927', top: '#574744', kante: '#1c1514', nieten: '#8a6a3a', lang: 0.42, saum: 0.45 }, halstuch: '#702e1c',
  haupt: { hut: ['#282022', '#46383a', '#702e1c'], feder: ['#7a2a1c', '#c05a34'], tuch: ['#702e1c', '#98482e'], glut: 1, regler: 'hager', falten: 0.7 },
  zusatz: mnsArmbruster3
}));
// ------------------------------------------------------------------ Kellerwache
gmoReg3('kellerwache', 'wache', Object.assign({}, MNS_HELL3, MNS_STAHL3, {
  gestalt: 'mns_wache', kopf: 'mensch', haut: 'tuch', bau: mnsMensch3, arten: 3, h: 1.86, eye: '#4a4234', waffe: 1, holz: '#5a3f28', hair: '#4a2e1c', hairTop: '#6e4a30', beard: '#5a3a22', beardTop: '#86593a',
  torso: '#6a5a40', armCol: '#5c4c34', legCol: '#3a2e20', stiefel: '#2a2018', stulpe: 1, band: '#5e656c', bandGlanz: 0.8, guertel: '#2f2218', handCol: '#3a2e20',
  wams: { col: '#54442d', top: '#7c6745', kante: '#2f2418', nieten: '#9aa0a6', lang: 0.4, offen: 0.16 },
  haupt: { bart: 2.0, regler: 'derb' },
  fassung: [null,
    { beard: '#7e7c74', beardTop: '#b4b2a8', hair: '#6a6862', haupt: { bart: 1.1, regler: 'hager', narbe: 1 }, wams: { col: '#4a4a44', top: '#6e6e66', kante: '#2a2a26', nieten: '#a8925a', lang: 0.4, offen: 0.16 } },
    Object.assign({}, MNS_BRAUN3, { beard: '#2a1a12', beardTop: '#4c3424', hair: '#2a1a12', haupt: { bart: 1.6, regler: 'breit' } })],
  zusatz(Q) {
    const { A, C, P } = Q;
    mnsWams3(Q, C.wams);
    mnsGuertel3(Q, { col: C.guertel, schnalle: '#8e959c', ende: 1, r: 0.044 });
    mnsSchulterriemen3(Q, 'riemen', 1, C.guertel, { schnalle: '#8e959c', r: 0.034 });
    mnsBeutel3(Q, 0.9, 1.1, '#5e4630');
    mnsSchluessel3(Q, -0.75, '#a8925a');
    for (const sx of [-1, 1]) bkoSchulter3(A, sx, P[sx].S, P[sx].E, 0.122, C, { col: C.iron, top: C.ironTop, kante: '#8e959c', shine: 0.8 });
    gmoKappe3(Q, { col: '#6a7078', top: '#a4adb4', kante: '#8e959c', klappen: 1 });
    gmoAxt3(Q, -1, 0.92);
  }
}));
// ------------------------------------------------------------------ Ritter
// Plattenharnisch über Kettenhemd: Bauchreifen, Brustplatte, Beintaschen, Schultern, Schienen, Kacheln, Eisenschuhe
function mnsPlatten3(Q, o = {}) {
  const { A, b, C, J, P, F, rows, id, fern } = Q, wg = gmoRumpfGew3(J), pl = { col: C.plate, kamm: C.plateTop, tief: C.plateD }, trim = C.trim, leg = F.leg, arm = F.arm;
  for (let k = 0; k < 3; k++) bkoPanzer3(A, id + ':reif' + k, rows, wg, Object.assign({ von: J.hipY + 0.06 + k * 0.085, bis: J.hipY + 0.2 + k * 0.085, k: 1.1 + k * 0.014, hals: 0, spitz: 0.03, brust: 0, reif: 1 }, pl));
  bkoPanzer3(A, id + ':brust', rows, wg, Object.assign({ von: J.chestY - 0.2, bis: J.shY + 0.02, k: 1.14, brust: 0.055, hals: 0.06, spitz: 0.07, kante: trim, kanteR: 0.011 }, pl));
  Q.dick = 1.15;
  if (o.wappen !== 0) {
    const z = bsTorsoAt3(rows, J.chestY + 0.13, 0, 1.14)[2] + 0.024;
    A(bsBlade3('mns-wappen', [[0, 0.085], [0.07, 0.06], [0.062, -0.028], [0, -0.095], [-0.062, -0.028], [-0.07, 0.06]], 0.018, 0.006), trim, { bone: BB3.chest, p: [0, J.chestY + 0.13, z], shine: 1, noShadow: true, haut: 0 });
    A(ball(8), C.gem, { bone: BB3.chest, p: [0, J.chestY + 0.13, z + 0.014], s: [0.032, 0.036, 0.016], top: C.gemTop, topK: 0.6, shine: 1, noShadow: true, haut: 0, mat: 'face' });
  }
  mnsGuertel3(Q, { col: C.guertel, schnalle: trim, r: 0.034 });
  bkoSchurz3(A, id + ':ketten', J, rows, leg, { y: J.hipY + 0.06, lang: 0.34, falten: 8, tief: 0.05, saum: 0.06, col: C.kette || C.plateD, kamm: C.plate, nu: 34, nv: 5, haut: 1, sat: 0.7 });
  if (C.bahn) for (const h of [0, 1]) bkoBahn3(A, id + ':bahn', J, rows, leg, { y: J.hipY + 0.05, hinten: h, lang: C.bahnL || 0.6, breit: 0.4, nu: 10, nv: 7, col: C.bahn, rand: trim, sat: 2 + h });
  bkoTaschen3(b, A, id, J, rows, leg, { y: J.hipY + 0.03, lang: 0.28, tief: C.plateD, kante: trim, col: C.plate, top: C.plateTop });
  for (const sx of [-1, 1]) {
    const { S, E, W, H, K, A: Ak } = P[sx], [, fb] = bsArmB3(sx), [tb, sb] = bsLegB3(sx);
    bkoSchulter3(A, sx, S, E, C.schulterR || 0.142, C, { col: C.plate, top: C.plateTop, kante: trim, dornen: C.dornen, dornCol: C.dornCol, shine: 0.9 });
    bkoStulpe3(A, fb, bsLerp3(E, W, 0.18), bsLerp3(E, W, 0.94), arm[3] * 1.2, arm[4] * 1.42, { col: C.plate, top: C.plateTop, shine: 1, haut: 0, riemen: [0.5], riemCol: C.guertel, kante: trim });
    pointAt3(A, lathe3('bko:kachel', [[1, -0.1], [1.06, 0], [0.98, 0.16], [0.7, 0.44], [0.3, 0.62], [0, 0.68]], fern ? 8 : 14), C.plate, E, [sx * 0.75, 0.1, -0.7], { bone: fb, s: arm[2] * 1.22, top: C.plateTop, shine: 1, haut: 0, noShadow: true });
    bkoStulpe3(A, tb, bsLerp3(H, K, 0.4), bsLerp3(H, K, 0.92), leg[1] * 1.1, leg[2] * 1.18, { col: C.plate, top: C.plateTop, shine: 1, haut: 0 });
    bkoStulpe3(A, sb, bsLerp3(K, Ak, 0.12), bsLerp3(K, Ak, 0.95), leg[3] * 1.18, leg[4] * 1.35, { col: C.plate, top: C.plateTop, shine: 1, haut: 0, riemen: [0.55], riemCol: C.guertel, kante: trim });
    A(ball(fern ? 8 : 12), C.plate, { bone: sb, p: [K[0], K[1] + 0.01, K[2] + 0.02], s: [leg[2] * 1.12, leg[2] * 1.22, leg[2] * 1.3], top: C.plateTop, shine: 1, haut: 0, noShadow: true });
    A(torus3(1, 0.14, Math.PI * 2, 4, fern ? 8 : 16), trim, { bone: sb, p: [K[0], K[1] + 0.01, K[2] + 0.06], s: [leg[2] * 0.95, leg[2] * 1.0, leg[2]], shine: 1, haut: 0, noShadow: true });
  }
  // Halsberge
  A(lathe3('bko:halsberge', [[1.32, -0.62], [1.3, -0.5], [1.02, -0.22], [0.86, 0.1], [0.84, 0.42], [0.92, 0.5], [0.8, 0.46], [0.76, 0.1]], fern ? 10 : 20), C.plate, { bone: BB3.chest, p: [0, J.neckY + 0.0, rows[7][1] + 0.005], s: [0.158, 0.13, 0.148], top: C.plateTop, shine: 1, haut: 0, noShadow: true });
}
GMO_KOPF3.ritter = (Q) => {
  const { A, C, K0, KS, id } = Q, H = C.haupt || {};
  Q.helm = bkoHelm3(A, id, K0, KS * 1.06, C, { art: H.helm || 'ritter' });
  // Hörner oder Helmkamm
  if (H.hoerner) for (const sx of [-1, 1]) {
    const p = Q.helm(sx * 1.35, 0.42, 1.0);
    bkoZug3(A, id + ':horn' + sx, [[p[0] - sx * 0.01, p[1], p[2]], [p[0] + sx * 0.075, p[1] + 0.03, p[2] - 0.02], [p[0] + sx * 0.12, p[1] + 0.12, p[2] - 0.03], [p[0] + sx * 0.105, p[1] + 0.215, p[2] + 0.0]], (v) => 0.034 * Math.pow(1 - v * 0.96, 0.8) * (1 + 0.08 * Math.sin(v * 40) * (1 - v)), 14, 7, { col: (v) => mixColor(H.hoerner[0], H.hoerner[1], Math.pow(v, 1.3)), gew: () => [[BB3.head, 1]], haut: 0, shine: 0.5, zu: 1 });
  }
  return null;
};
// Helmbusch: Kamm aus Haaren über den Scheitel
function mnsHelmbusch3(Q, col, top) {
  const { A, K0, KS, fern } = Q, L = [], n = fern ? 7 : 13, k = KS * 1.06;
  // aus der Ferne ein geschlossener Kamm, die Strähnen brechen nur noch den Rand auf
  if (fern) bkoZug3(A, 'mns:busch:' + Q.id, [0, 1, 2, 3, 4, 5].map((i) => { const w = -0.7 + i * 0.4; return [K0[0], K0[1] + 1.48 * k * Math.cos(w), K0[2] - 1.48 * k * Math.sin(w)]; }), (v) => 0.036 * Math.pow(Math.sin(Math.PI * (0.1 + 0.82 * v)), 0.55), 16, 6, { platt: 2.7, col: (v, a) => mixColor(darker(col, 0.2), top, 0.4 + 0.4 * Math.sin(v * 50)), gew: () => [[BB3.head, 1]], haut: 0, noShadow: true, mat: 'face', zu: 1 });
  for (let i = 0; i < n; i++) for (const s of fern ? [0] : [-1, 1]) {
    if (fern) break;
    const w = -0.75 + (i / (n - 1)) * 2.1, p = [K0[0] + s * 0.012, K0[1] + 1.22 * k * Math.cos(w), K0[2] - 1.22 * k * Math.sin(w)];
    L.push({ p, n: [s || 0.4, 0, 0], d: [s * 0.12, Math.cos(w) * 0.8 + 0.25, -Math.sin(w) * 0.8 - 0.35], l: 0.15 + 0.07 * Math.sin((i / (n - 1)) * Math.PI) + (i > n - 4 ? 0.06 : 0), b: 0.034, bone: BB3.head, ton: bkoZufall3(i * 3 + s), w: 0.05 });
  }
  bkoStraehnen3(A, L, { col, hell: top, schwer: 0.4, mitte: [K0[0], K0[1] - 0.1, K0[2]], haut: 0, mat: 'face' });
}
gmoReg3('leerenritter', 'ritter', Object.assign({}, MNS_STAHL3, {
  skin: '#5a5480', skinTop: '#7c76a4', skinD: '#1e1a34', skinF: '#48426c',
  gestalt: 'mns_ritter', kopf: 'ritter', haut: 'ketten', bau: mnsMensch3, h: 2.1, eye: '#c8b4ff', glow: '#b8a0ff', waffe: 1,
  torso: '#2a2540', armCol: '#2e2948', legCol: '#241f38', handCol: '#2a2444', stiefel: '#1c1730', plate: '#3d355e', plateTop: '#776bab', plateD: '#1c1730', trim: '#b08c3e', guertel: '#1c1626', gem: '#8a5cff', gemTop: '#e4d8ff', kette: '#2e2a44',
  umhang: '#34195e', umhangTop: '#5a3492', bahn: '#321a58', dornen: 1, dornCol: '#b08c3e', klinge: '#6e66a0', klingeTop: '#d8ccff', iron: '#5e4e8a', ironTop: '#9a88cc', leder: '#1e1830',
  haupt: { hoerner: ['#1e1a30', '#8a7ab8'] },
  zusatz(Q) {
    mnsPlatten3(Q);
    gmoUmhang3(Q, { ruest: 1, breit: 1.15, y0: 0.2, weit: 0.56, fetzen: 0.16, borte: null });
    gmoSchwert3(Q, -1, 1.02, 'lang');
  }
}));
gmoReg3('i_leerenwache', 'schildritter', Object.assign({}, MNS_STAHL3, {
  skin: '#4a4670', skinTop: '#6a6694', skinD: '#17142a', skinF: '#3a365c',
  gestalt: 'mns_ritter', kopf: 'ritter', haut: 'ketten', bau: mnsMensch3, h: 2.1, eye: '#9ad8ff', glow: '#8ac8ff', waffe: 1, schild: '#2a2444',
  torso: '#1c1a2c', armCol: '#201e32', legCol: '#191728', handCol: '#1c1a2c', stiefel: '#131120', plate: '#2a2840', plateTop: '#5e5c86', plateD: '#12101e', trim: '#7a86a8', guertel: '#131120', gem: '#4a7cff', gemTop: '#d0e4ff', kette: '#201e30',
  bahn: '#1e2448', bahnL: 0.66, umhang: '#1a1c3a', umhangTop: '#343a68', klinge: '#5e6a96', klingeTop: '#cfe0ff', iron: '#4a5478', ironTop: '#8a9ac0', leder: '#14121e',
  haupt: { helm: 'topf' },
  zusatz(Q) {
    mnsPlatten3(Q);
    gmoUmhang3(Q, { ruest: 1, breit: 1.1, y0: 0.45, weit: 0.5, fetzen: 0.2 });
    gmoSchwert3(Q, -1, 0.98, 'breit');
    gmoSchild3(Q, 0.31, { holz: '#262240', hell: '#3e3a62', bretter: 1, rand: '#7a86a8', randTop: '#c0cce8', dorn: 1 });
  }
}));
gmoReg3('eidwache', 'ritter', Object.assign({}, MNS_STAHL3, {
  skin: '#3a5a54', skinTop: '#5a8078', skinD: '#14241f', skinF: '#2e4a44',
  gestalt: 'mns_ritter', kopf: 'ritter', haut: 'ketten', bau: mnsMensch3, h: 2.08, eye: '#8ff4e2', glow: '#8ff4e2', waffe: 1,
  torso: '#4a4640', armCol: '#4e4a42', legCol: '#3a3832', handCol: '#5a4a2e', stiefel: '#4a3a22', plate: '#8a6a34', plateTop: '#d0ac62', plateD: '#46341a', trim: '#e0bc5c', guertel: '#2e2218', gem: '#2aa894', gemTop: '#c8fff4', kette: '#5a5a54',
  umhang: '#17544a', umhangTop: '#2f8c7c', bahn: '#1a5a50', bahnL: 0.66, klinge: '#a8b4b0', klingeTop: '#f0fffc', iron: '#a8803e', ironTop: '#e8c878', leder: '#2e2218',
  haupt: { helm: 'topf' },
  zusatz(Q) {
    mnsPlatten3(Q);
    mnsHelmbusch3(Q, '#17544a', '#49b8a4');
    gmoUmhang3(Q, { ruest: 1, breit: 1.15, y0: 0.2, weit: 0.56, fetzen: 0, borte: { col: '#c8a24c', r: 0.012, seiten: 1 } });
    gmoSchwert3(Q, -1, 1.02, 'lang');
  }
}));
// ------------------------------------------------------------------ Hexen, Seherin, Priester, Hexer
const MNS_BEIN3 = { bone: '#cfc4a4', boneTop: '#efe8d0', boneD: '#6a5c44' };
gmoReg3('sumpfhexe', 'hexe', Object.assign({}, MNS_BEIN3, {
  skin: '#6f8a55', skinTop: '#97b074', skinD: '#34452a', skinF: '#7e8a48',
  gestalt: 'mns_alte', bau: mnsGewand3, h: 1.74, eye: '#b8e05a', waffe: 1, hair: '#76766a', hairTop: '#b8b8a4', robe: '#4a3a58', robeTop: '#7c668e', trim: '#8a6a3a', krallen: '#2e2a1e', stiefel: '#2a2218',
  holz: '#5e4a32', leder: '#33261a', gem: '#7ac04a', gemTop: '#eaffc0', glow: '#a8f05a',
  gewand: { unter: '#5a6238', unterTop: '#868e58', ober: '#443452', oberTop: '#745e86', oberY: 0.3, spalt: 0.36, fetzen: 0.2, ende: '#3a4a2a', gurt: '#5a4028', weit: 1.5 },
  haupt: { art: 'frau', regler: 'hexe', falten: 0.75, muskel: 1, warzen: 1, glut: 1, wut: 0.28, hexenhut: { hat: '#33283e', hatTop: '#5e4c70', band: '#7a9a3a', schnalle: '#c89a4a' }, schopf: 0.55, schopfWeit: 0.19, schopfTief: 0.14, locken: 0.62 },
  zusatz(Q) {
    mnsStab3(Q, 'wurzel', { perlen: ['#c8503a', '#d8c890', '#4a8a7a'], feder: '#2e3a2e', feder2: '#c8bfa4' });
    gmoKnochenkette3(Q);
    mnsBeutel3(Q, 0.85, 1.05, '#5a4630', { y: Q.J.waistY + 0.0 });
    mnsFlasche3(Q, -0.6, Q.J.waistY - 0.1, 1.0, '#4a9a5a', '#c8ffb8');
    mnsFlasche3(Q, -0.92, Q.J.waistY - 0.1, 0.9, '#8a3a8a', '#ffc8ff');
  }
}), { cape: false });
gmoReg3('i_moorhexe', 'hexe', Object.assign({}, MNS_BEIN3, {
  skin: '#76856a', skinTop: '#9eac8c', skinD: '#363f30', skinF: '#6a7a4e',
  gestalt: 'mns_alte', bau: mnsGewand3, h: 1.74, eye: '#ffd86a', waffe: 1, hair: '#6e7a62', hairTop: '#a4b094', robe: '#3c3a2c', robeTop: '#625e48', trim: '#8a7a4a', krallen: '#2e2a1e', stiefel: '#2a2218',
  holz: '#5a4a34', leder: '#33261a', gem: '#ffb84a', gemTop: '#fff0c0', glow: '#ffc85a', iron: '#5a5a50', ironTop: '#8a8a7c',
  gewand: { unter: '#2e2c22', unterTop: '#4c4838', ober: '#45452f', oberTop: '#6e6e4c', oberY: 0.26, spalt: 0.32, fetzen: 0.24, ende: '#1f241a', gurt: '#4a3a26', weit: 1.7 },
  haupt: { art: 'frau', regler: 'hexe', falten: 0.8, muskel: 1, warzen: 1, glut: 1, wut: 0.22, hexenhut: { hat: '#37382a', hatTop: '#62644a', band: '#4a5a2c', krempe: 1.35, neig: -0.24, spitze: [[0, -0.05, 0], [0, 0.5, -0.02], [-0.04, 0.95, -0.14], [-0.14, 1.25, -0.46], [-0.16, 1.28, -0.92], [-0.02, 1.02, -1.3]] }, schopf: 0.62, schopfWeit: 0.21, schopfTief: 0.15, locken: 0.7 },
  zusatz(Q) {
    const { AH, b, C, hut, fern } = Q;
    mnsStab3(Q, 'laterne', { feder: '#5a6a4a', feder2: '#c8bfa4' });
    gmoKnochenkette3(Q);
    gmoTotenkopf3(Q, mnsAuf3(Q, Q.J.waistY - 0.07, -0.7, 0.06), 0.062, BB3.pelvis, -0.7);
    mnsFlasche3(Q, 0.7, Q.J.waistY - 0.1, 1.05, '#c88a2a', '#fff0b0');
    mnsBeutel3(Q, 1.15, 1.0, '#5e4c34', { y: Q.J.waistY });
    // Pilze und Moos auf der Krempe
    const G = { bone: '#d8ccaa', glow: '#c86a3a' };
    [[0.9, 1.5, 0.17], [1.25, 1.62, 0.12], [-0.75, 1.55, 0.14], [2.6, 1.5, 0.15], [-2.2, 1.55, 0.12]].forEach(([w, r, s], i) => { if (!fern || i % 2 === 0) bnaPilz3(AH, hut(Math.sin(w) * r, -0.02, Math.cos(w) * r), [Math.sin(w) * 0.25, 1, Math.cos(w) * 0.25], s, G, BB3.head); });
  }
}), { cape: false });
gmoReg3('leerenseherin', 'seher', Object.assign({}, MNS_BEIN3, {
  skin: '#9c92c2', skinTop: '#c8c0e4', skinD: '#4a4272', skinF: '#8a7cb8',
  gestalt: 'mns_frau', bau: mnsGewand3, h: 1.84, eye: '#e0d4ff', waffe: 1, hair: '#2a2444', hairTop: '#5c5490', robe: '#2b2152', robeTop: '#4c3e86', trim: '#b89a56', stiefel: '#1c1630',
  holz: '#3a3258', holzTop: '#6a5e98', gem: '#8a6cff', gemTop: '#f0e8ff', glow: '#b8a0ff', umhang: '#1e173e', umhangTop: '#3a2e6c',
  gewand: { unter: '#3a2f6a', unterTop: '#5e50a0', ober: '#251c48', oberTop: '#43367a', oberY: 0.17, spalt: 0.3, gurt: '#b89a56', gurtBorte: '#e8d49a', weit: 1.7, schleppe: 0.1, stola: { col: '#4a3a8a', top: '#7a68c8', ende: '#b89a56', breit: 0.11, lang: 0.86 } },
  haupt: { art: 'frau', glut: 1, wut: 0.1, lippe: '#5a3a7a', kapuze: ['#241b48', '#43367a', '#b89a56'], vor: 0.14, locken: 0.66 },
  zusatz(Q) {
    const { A, K0, KS, C, J } = Q;
    mnsStab3(Q, 'kristall', { eben: 1 });
    // Stirnreif mit Stein, Brosche am Umhang
    A(torus3(1, 0.05, Math.PI, 4, 14), C.trim, { bone: BB3.head, p: [K0[0], K0[1] + 0.42 * KS, K0[2] + 0.02 * KS], r: [Math.PI / 2 - 0.05, 0, 0], s: [0.9 * KS, 1.02 * KS, KS], shine: 1, noShadow: true, haut: 0 });
    bgwBrosche3(A, [K0[0], K0[1] + 0.44 * KS, K0[2] + 1.02 * KS], [0, 0.2, 1], 0.017, C, BB3.head);
    bgwBrosche3(A, mnsAuf3(Q, J.waistY - 0.03, 0, 0.055), [0, 0, 1], 0.032, C, BB3.spine);
  }
}));
gmoReg3('i_sonnenpriester', 'priester', Object.assign({}, MNS_HELL3, MNS_BEIN3, {
  gestalt: 'mns_gewand', bau: mnsGewand3, h: 1.86, eye: '#7a5a22', waffe: 1, hair: '#5a3a22', hairTop: '#8a5e3a', beard: '#5a3a22', beardTop: '#8a5e3a', robe: '#b8a888', robeTop: '#e4d8bc', trim: '#c0902e', stiefel: '#5a3f28',
  holz: '#6a4a2a', holzTop: '#a0763e', gem: '#ffb83a', gemTop: '#fff4c0', glow: '#ffd36a',
  gewand: { unter: '#a89878', unterTop: '#d8caac', ober: '#b4a482', oberTop: '#e6dabe', oberY: 0.16, spalt: 0.34, weit: 1.4, aermelCol: '#b4a482', stola: { paar: 1, col: '#a86a1e', top: '#d89a3a', ende: '#7a2a1c', breit: 0.085, weit: 0.075, lang: 0.84 } },
  haupt: { kapuze: ['#b4a482', '#e6dabe', '#c0902e'], vor: 0.08, bart: 0.8, regler: 'hager' },
  zusatz(Q) {
    const { A, C, J, rows } = Q;
    mnsStab3(Q, 'sonne', { eben: 1 });
    mnsKordel3(Q, J.waistY - 0.02, '#c0902e', '#f0d080');
    // Sonnenzeichen an einer Kette vor der Brust
    const p = mnsAuf3(Q, J.chestY + 0.04, 0, 0.04);
    A(torus3(1, 0.2, Math.PI * 2, 5, 18), C.trim, { bone: BB3.chest, p, s: 0.05, shine: 1, noShadow: true, haut: 0 });
    A(ball(8), C.gem, { bone: BB3.chest, p, s: [0.036, 0.036, 0.016], top: C.gemTop, shine: 1, noShadow: true, haut: 0, mat: 'face' });
    if (!Q.fern) for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; bsSpike3(A, 0.032, 0.0095, C.trim, [p[0] + Math.sin(a) * 0.055, p[1] + Math.cos(a) * 0.055, p[2]], [Math.sin(a), Math.cos(a), 0], { bone: BB3.chest, seg: 4, shine: 1, haut: 0, noShadow: true }); }
    for (const sx of [-1, 1]) A(tube3([[sx * 0.105, J.shY + 0.0, rows[6][1] + 0.115], mnsAuf3(Q, J.chestY + 0.18, sx * 0.4, 0.024), [p[0] + sx * 0.03, p[1] + 0.045, p[2]]], 0.0075, 0.0075, 7, 4), C.trim, { bone: BB3.chest, shine: 1, noShadow: true, haut: 0, mat: 'face' });
  }
}), { cape: false });
gmoReg3('turm_hexer', 'hexe', Object.assign({}, MNS_BEIN3, {
  skin: '#7e788a', skinTop: '#aaa4b2', skinD: '#38323e', skinF: '#686074',
  gestalt: 'mns_gewand', bau: mnsGewand3, h: 1.86, eye: '#9cff6a', waffe: 1, hair: '#1c1620', hairTop: '#443a4c', robe: '#281c2c', robeTop: '#4a3850', trim: '#5e8a3e', krallen: '#1a141c', stiefel: '#16101a',
  holz: '#2e2430', leder: '#1c1418', gem: '#6ad04a', gemTop: '#f0ffd8', glow: '#8fe36a', umhang: '#1a121e', umhangTop: '#382a3e',
  gewand: { unter: '#1f1622', unterTop: '#3a2c40', ober: '#2c2030', oberTop: '#4e3c56', oberY: 0.24, spalt: 0.34, fetzen: 0.3, ende: '#3a5a2c', gurt: '#1a1216', weit: 1.7, stola: { col: '#1c141f', top: '#33263a', ende: '#5e9a3e', breit: 0.13, lang: 0.7 } },
  haupt: { glut: 1, wut: 0.3, kapuze: ['#1f1523', '#3a2c40', '#3a5a2c'], vor: 0.24, fetzen: 1, falten: 0.8, muskel: 0.9, regler: 'hager', haar: 0 },
  zusatz(Q) {
    const { J } = Q;
    mnsStab3(Q, 'dornen');
    // Spange auf dem Kapuzenkragen
    bgwBrosche3(Q.A, [0, J.shY + 0.03, 0.245], [0, 0.45, 0.89], 0.036, Object.assign({ metall: Q.C.trim }, Q.C), BB3.chest);
    gmoTotenkopf3(Q, mnsAuf3(Q, J.waistY - 0.07, -0.75, 0.055), 0.06, BB3.pelvis, -0.75);
    mnsFlasche3(Q, 0.75, J.waistY - 0.1, 1.0, '#4a9a3a', '#d8ffb8');
  }
}));
// Rissmonster mit eigenem Eintrag finden ihren Plan über die Vorlage (gmoPlan3)
