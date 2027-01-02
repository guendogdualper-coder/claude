// ============================================================================================================
// Gewöhnliche Monster in 3D, dritter Teil (seit 16.81): Skelette
//
// Vorher steckten die Knochen in denselben Röhren und Kugeln wie bei den Menschen. Jetzt besteht das Skelett aus
// einzelnen Knochen nach der Anatomie: Wirbelsäule mit Dornfortsätzen, Rippenpaare vom Wirbel bis zum Brustbein,
// Schulterblätter, Schlüsselbeine, Becken, Oberarm, Elle und Speiche, Oberschenkel, Kniescheibe, Schien- und
// Wadenbein, Fuß. Durch den Brustkorb sieht man hindurch.
// Baukasten, Bewegung und Regeln: mobs3d.js. Doku: docs/mobs-koerper.md
// ============================================================================================================

GMO_F3.skelett = {
  J: { hipY: 1.0, hipX: 0.125, kneeY: 0.54, ankleY: 0.1, footL: 0.2, waistY: 1.2, chestY: 1.42, shY: 1.71, shX: 0.285, neckY: 1.8, headY: 1.88, headZ: 0.14, hunch: 0.14, upper: 0.42, fore: 0.4, hand: 0.17, armOut: 0.065, jaw: [-0.02, 0.04], cape: [[0, 1.74, -0.1], [0, 1.0, -0.16]] },
  H: 2.17, hand: 0.075, head: [0, 2.0, 0.2], hs: 0.152, bulk: 0.74,
  rows: [[0.86, 0, 0.14, 0.1, 0.11], [0.98, 0, 0.17, 0.115, 0.125], [1.08, 0, 0.17, 0.11, 0.12], [1.22, 0.02, 0.13, 0.085, 0.09], [1.36, 0.05, 0.17, 0.125, 0.115], [1.5, 0.07, 0.195, 0.148, 0.13], [1.63, 0.08, 0.18, 0.13, 0.125], [1.73, 0.09, 0.13, 0.09, 0.105], [1.82, 0.12, 0.05, 0.045, 0.05]],
  arm: [0.062, 0.05, 0.045, 0.045, 0.04], leg: [0.1, 0.085, 0.06, 0.055, 0.045]
};
GMO_F3.skelett.P = bsBipJ3(GMO_F3.skelett.J);
// Hülle für Kleidung und Panzer: hängt vom Brustkorb gerade hinab, statt sich um die Lendenwirbel zu schnüren
const GMO_HEMD3 = [[0.86, 0, 0.215, 0.15, 0.165], [1.05, 0.01, 0.208, 0.15, 0.158], [1.25, 0.04, 0.2, 0.155, 0.148], [1.42, 0.06, 0.212, 0.168, 0.176], [1.55, 0.075, 0.214, 0.166, 0.202], [1.67, 0.085, 0.19, 0.138, 0.186], [1.76, 0.095, 0.125, 0.088, 0.128], [1.84, 0.12, 0.08, 0.07, 0.075]];
// Rippenpaare von oben nach unten: Höhe am Wirbel, halbe Breite, Tiefe vorn und hinten, Höhe vorn, Winkel des Endes
const GMO_RIPPEN3 = [[1.71, 0.095, 0.085, 0.09, 1.672, 0.14], [1.652, 0.145, 0.118, 0.112, 1.6, 0.1], [1.59, 0.176, 0.138, 0.124, 1.525, 0.09], [1.525, 0.192, 0.148, 0.13, 1.455, 0.09], [1.458, 0.192, 0.148, 0.13, 1.41, 0.17], [1.393, 0.174, 0.132, 0.12, 1.368, 0.8]];

// Gewichte im Rumpf nach der Höhe: Becken, Lende, Brust, Hals
function gmoRumpfGew3(J) {
  const T = [[BB3.pelvis, 0], [BB3.spine, 0], [BB3.chest, 0], [BB3.neck, 0]];
  return (y) => {
    const a = hautStufe3(J.hipY + 0.04, J.waistY, y), c = hautStufe3(J.waistY, J.chestY - 0.06, y), n = hautStufe3(J.shY, J.neckY + 0.05, y);
    T[0][1] = 1 - a; T[1][1] = a * (1 - c); T[2][1] = c * (1 - n); T[3][1] = c * n;
    return T;
  };
}

// --- Knochen --------------------------------------------------------------------------------------------------
function gmoKnochen3(Q) {
  const { b, A, C, id, J, P, rows, fern } = Q, K = (n) => id + ':kn:' + n, H = bkoHalb3(J), wg = gmoRumpfGew3(J), d = fern ? 1.3 : 1;
  const zc = (y) => bkoStuetz3(rows, y, 1), fest = (k) => () => [[k, 1]], tief = C.boneD || mixColor(darker(C.bone, 0.45), '#5a4426', 0.4);
  // Schaft hell, an den Gelenken dunkler und brauner
  const ton = (v, a) => mixColor(mixColor(C.bone, C.boneTop, 0.5 + 0.5 * Math.cos(a)), tief, 0.62 * Math.max(Math.exp(-((v / 0.1) ** 2)), Math.exp(-(((1 - v) / 0.1) ** 2))));
  const o = (gew, x) => Object.assign({ col: ton, gew, haut: C.glut ? 1 : 0.45, glut: C.glut || 0, shine: 0.16, noShadow: true, zu: 1 }, x);
  // Röhrenknochen: schlanker Schaft, dicke Gelenkenden
  const form = (r, a, e) => (v) => d * r * (1 + a * Math.exp(-((v / 0.09) ** 2)) + e * Math.exp(-(((1 - v) / 0.08) ** 2)));
  const kugel = (bone, p, s, top) => A(ball(fern ? 6 : 8), C.bone, { bone, p, s, top: top || C.boneTop, haut: 0.4, noShadow: true });

  // Wirbelsäule: Lende nach vorn, Brust nach hinten, Hals nach vorn geschwungen
  const W = [[0, 0.93, -0.075], [0, 1.03, -0.07], [0, 1.15, -0.035], [0, 1.27, -0.025], [0, 1.4, -0.055], [0, 1.54, -0.06], [0, 1.67, -0.025], [0, 1.78, 0.045], [0, 1.86, 0.11], [0, 1.94, 0.17]];
  bkoZug3(A, K('wirbel'), W, (v) => d * 0.038 * (1 - 0.3 * v) * (0.72 + 0.42 * Math.pow(Math.abs(Math.cos(v * 15 * Math.PI)), 0.7)), 46, 7, o((v, p) => wg(p.y), { col: (v, a) => mixColor(tief, mixColor(C.bone, C.boneTop, 0.5 + 0.5 * Math.cos(a)), Math.pow(Math.abs(Math.cos(v * 15 * Math.PI)), 0.8)) }));
  if (!fern && !C.panzer) {
    const KW = new THREE.CatmullRomCurve3(W.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), q = new THREE.Vector3();
    for (let k = 2; k < 14; k++) { KW.getPointAt(k / 15, q); bsSpike3(A, 0.075 - 0.02 * Math.abs(k - 8) / 6, 0.015, C.bone, [0, q.y, q.z - 0.018], [0, -0.55, -1], { bone: Q.kn(q.y), seg: 4, top: C.boneTop, haut: 0.3, noShadow: true }); }
  }
  // Rippen
  const n = C.panzer ? 0 : fern ? 4 : 6; // unter einem Brustpanzer sieht man sie nicht
  for (const sx of [-1, 1]) for (let i = 0; i < n; i++) {
    const f = (i / (n - 1)) * 5, i0 = Math.min(4, Math.floor(f)), R = GMO_RIPPEN3[i0].map((q, k) => q + (GMO_RIPPEN3[i0 + 1][k] - q) * (f - i0)), pts = [];
    for (let k = 0; k <= 7; k++) {
      const t = k / 7, a = Math.PI - 0.16 + (R[5] - Math.PI + 0.16) * t, c = Math.cos(a), y = R[0] + (R[4] - R[0]) * t - 0.042 * Math.sin(Math.PI * t) * (0.5 + 0.1 * f) + 0.012 * Math.sin(Math.PI * Math.min(1, t * 4));
      pts.push([sx * R[1] * Math.sin(a), y, zc(y) + c * (c > 0 ? R[2] : R[3])]);
    }
    bkoZug3(A, K('rippe' + sx + i), pts, (v) => d * 0.0195 * (1 - 0.2 * v), 13, 6, o(fest(BB3.chest), { zu: i === n - 1 ? 1 : 0, platt: 0.85, col: (v, a) => mixColor(mixColor(C.bone, C.boneTop, 0.5 + 0.5 * Math.cos(a)), tief, 0.6 * Math.exp(-((v / 0.12) ** 2)) + 0.4 * hautStufe3(0.72, 0.95, v)) }));
  }
  if (n) bkoZug3(A, K('brustbein'), [[0, 1.705, zc(1.7) + 0.088], [0, 1.61, zc(1.61) + 0.124], [0, 1.5, zc(1.5) + 0.15], [0, 1.4, zc(1.4) + 0.142]], (v) => d * (0.036 - 0.018 * v + 0.005 * Math.sin(v * 24)), 10, 6, o(fest(BB3.chest), { platt: 0.5 }));
  // Becken: Schaufeln, Kreuzbein, Sitz- und Schambein
  const kreuz = [[0, 1.07, -0.075], [0, 0.98, -0.098], [0, 0.9, -0.08], [0, 0.86, -0.05]];
  bkoZug3(A, K('kreuzbein'), kreuz, (v) => d * (0.062 * (1 - v) + 0.012), 7, 6, o(fest(BB3.pelvis), { platt: 0.45 }));
  const kamm = [[0.155, 1.045, 0.085], [0.187, 1.098, 0.045], [0.18, 1.12, -0.015], [0.13, 1.108, -0.072], [0.062, 1.058, -0.1]], rand = [[0.118, 0.97, 0.052], [0.132, 0.962, 0.022], [0.128, 0.96, -0.014], [0.092, 0.965, -0.056], [0.05, 0.985, -0.092]];
  const auf = (L, u) => { const x = u * 4, i = Math.min(3, Math.floor(x)); return bsLerp3(L[i], L[i + 1], x - i); };
  for (const sx of [-1, 1]) {
    const M = (p) => [sx * p[0], p[1], p[2]];
    A(bsSheet3(K('schaufel' + sx), 8, 3, (u, v) => { const p = bsLerp3(auf(kamm, u), auf(rand, u), v); return [sx * (p[0] + 0.012 * Math.sin(Math.PI * v)), p[1], p[2]]; }, () => [[BB3.pelvis, 1]], (u, v) => mixColor(C.boneTop, tief, 0.15 + 0.55 * v), 0.011), null, { ao: 0, haut: 0.4, noShadow: true });
    bkoZug3(A, K('kamm' + sx), kamm.map(M), (v) => d * 0.019 * (0.75 + 0.5 * Math.sin(v * Math.PI)), 9, 6, o(fest(BB3.pelvis)));
    bkoZug3(A, K('sitz' + sx), [[0.128, 0.955, 0.012], [0.07, 0.945, 0.07], [0.014, 0.91, 0.078], [0.045, 0.865, 0.03], [0.088, 0.85, -0.03], [0.128, 0.93, -0.02]].map(M), () => d * 0.02, 12, 5, o(fest(BB3.pelvis)));
    // Schulterblatt und Schlüsselbein gehen halb mit dem Arm
    const hb = H[sx > 0 ? 0 : 1], [ub, fb] = bsArmB3(sx), { S, E, W: Wr, K: Kn, A: Ak } = P[sx], TS = [[BB3.chest, 0.35], [hb, 0.65]];
    if (n) A(bsSheet3(K('blatt' + sx), 6, 5, (u, v) => { const p = bsLerp3([0.07 + 0.18 * u, 1.715 - 0.018 * Math.sin(Math.PI * u), -0.06 + 0.115 * u * u], [0.108 + 0.04 * u, 1.468 + 0.03 * u, -0.09], v), w = Math.sin(Math.PI * Math.min(1, u * 1.1)) * (0.4 + 0.6 * Math.sin(Math.PI * v)); return [sx * p[0], p[1], p[2] - 0.022 * w]; }, () => TS, (u, v) => mixColor(C.boneTop, tief, 0.12 + 0.45 * Math.abs(v - 0.4)), 0.01), null, { ao: 0, haut: 0.4, noShadow: true });
    if (n) bkoZug3(A, K('graete' + sx), [[0.078, 1.655, -0.088], [0.16, 1.69, -0.074], [0.24, 1.745, 0.0], [0.292, 1.762, 0.07]].map(M), (v) => d * (0.013 + 0.01 * v), 8, 5, o(() => TS));
    bkoZug3(A, K('schluessel' + sx), [[0.02, 1.71, zc(1.71) + 0.082], [0.1, 1.742, zc(1.74) + 0.078], [0.19, 1.758, 0.1], [0.285, 1.752, 0.088]].map(M), form(0.0165, 0.4, 0.3), 9, 6, o((v) => [[BB3.chest, 1 - 0.7 * v], [hb, 0.7 * v]]));
    // Arm
    const S1 = bsLerp3(S, E, 0.36), S2 = bsLerp3(S, E, 0.72);
    bkoZug3(A, K('oberarm' + sx), [[S[0] - sx * 0.014, S[1] + 0.012, S[2]], [S[0] + sx * 0.02, S[1] - 0.035, S[2]], [S1[0] + sx * 0.01, S1[1], S1[2] + 0.008], S2, [E[0], E[1] + 0.012, E[2]]], form(0.0235, 0.85, 0.55), 12, 7, o(fest(ub)));
    kugel(fb, [E[0], E[1] - 0.004, E[2] - 0.016], [0.034 * d, 0.036 * d, 0.036 * d], tief);
    bgwKnochenarm3(A, id, sx, P, Object.assign({}, C, { iron: C.nagel || tief }), C.waffe && sx < 0 || C.waffeL && sx > 0, 1.28);
    // Bein
    const [th, sh, ft] = bsLegB3(sx), x = Kn[0];
    bkoZug3(A, K('oberschenkel' + sx), [[sx * 0.075, 0.968, 0], [sx * 0.15, 0.965, 0], [x + sx * 0.022, 0.84, 0.014], [x + sx * 0.008, 0.68, 0.016], [x, 0.562, 0.002]], form(0.0275, 0.2, 0.62), 14, 7, o(fest(th)));
    kugel(sh, [x, Kn[1] + 0.008, 0.05], [0.031 * d, 0.037 * d, 0.02 * d]);
    bkoZug3(A, K('schienbein' + sx), [[x, 0.532, 0], [x - sx * 0.004, 0.4, 0.016], [x, 0.25, 0.01], [x, 0.102, -0.002]], form(0.0235, 0.85, 0.35), 11, 7, o(fest(sh)));
    bkoZug3(A, K('wadenbein' + sx), [[x + sx * 0.036, 0.5, -0.02], [x + sx * 0.043, 0.3, -0.014], [x + sx * 0.036, 0.098, -0.008]], form(0.0115, 0.5, 0.7), 8, 5, o(fest(sh)));
    if (!C.stiefel) {
      kugel(ft, [x, 0.044, Ak[2] - 0.048], [0.034, 0.04, 0.056]);
      kugel(ft, [x, 0.08, Ak[2] + 0.014], [0.036, 0.032, 0.046]);
      const z = fern ? 3 : 5;
      for (let k = 0; k < z; k++) {
        const q = (k / (z - 1) - 0.5) * 2 * sx, l = 1 - 0.12 * Math.abs((k / (z - 1)) * 4 - 1.2);
        bkoZug3(A, K('zehe' + sx + k), [[x + q * 0.02, 0.078, 0.026], [x + q * 0.038, 0.06, 0.1 * l], [x + q * 0.052, 0.028, 0.165 * l], [x + q * 0.057, 0.032, 0.19 * l], [x + q * 0.062, 0.012, 0.225 * l]], (v) => d * 0.0148 * (0.72 + 0.5 * Math.pow(Math.abs(Math.cos(v * 3 * Math.PI)), 4)) * (1 - 0.25 * v), 11, 5, o(fest(ft)));
      }
    }
  }
  // Schatten: eine einfache Form je Gruppe genügt
  const wurf = (bone, p, s) => A(ball(8), '#000000', { bone, p, s, mat: 'shadow' });
  if (!fern) {
    wurf(BB3.chest, [0, 1.54, 0.075], [0.19, 0.19, 0.14]);
    wurf(BB3.pelvis, [0, 0.98, 0], [0.17, 0.12, 0.11]);
    wurf(BB3.spine, [0, 1.24, -0.02], [0.045, 0.16, 0.05]);
    for (const sx of [-1, 1]) {
      const { S, E, W: Wr, K: Kn, A: Ak } = P[sx], L = [[bsArmB3(sx)[0], S, E, 0.038], [bsArmB3(sx)[1], E, Wr, 0.036], [bsLegB3(sx)[0], [Kn[0], 0.97, 0], Kn, 0.042], [bsLegB3(sx)[1], Kn, Ak, 0.04]];
      for (const [bone, p, q, r] of L) wurf(bone, bsLerp3(p, q, 0.5), [r, Math.abs(p[1] - q[1]) * 0.55, r]);
    }
  }
}

// --- Stoff ----------------------------------------------------------------------------------------------------
// Zerrissenes Hemd um den Brustkorb. o.offen: vorn offen (Winkel), o.unten: Saum, o.streifen: Farbe der Querstreifen
function gmoHemd3(Q, o) {
  const { A, J, id } = Q, wg = gmoRumpfGew3(J), y1 = o.oben || 1.765, y0 = o.unten || 1.12, w = o.offen || 0, st = o.streifen ? new THREE.Color(o.streifen) : null;
  bgwStoff3(A, id + ':hemd', (u, v) => bsTorsoAt3(GMO_HEMD3, y1 - v * (y1 - y0), w ? w + u * (Math.PI * 2 - 2 * w) : Math.PI + u * Math.PI * 2, 1), Object.assign({
    zu: w ? 0 : 1, nu: 24, nv: st ? 18 : 8, fetzen: 0.42, sat: 1.3, falte: bgwFalten3(6, 1.1, 1.4), tief: (u, v) => 0.006 + 0.02 * v, gew: (u, v, p) => wg(p[1]), innen: darker(o.col, 0.55), haut: 0.5, hin: [0, 1.4, 0.06],
    ton: st ? (u, v, f, c) => { if (Math.sin(v * 9.5 * Math.PI) > 0) c.lerp(st, 0.88); } : null
  }, o));
}
// Kopftuch mit Knoten und zwei Zipfeln im Nacken
function gmoKopftuch3(Q, col, top) {
  const { AH, id, fern } = Q, bone = BB3.head, tief = darker(col, 0.4);
  AH(lathe3('gmo:kopftuch', [[1.0, -0.06], [1.07, 0], [1.06, 0.16], [1.01, 0.42], [0.85, 0.72], [0.55, 0.94], [0.24, 1.03], [0, 1.05]], fern ? 10 : 22), col, { bone, p: [0, 0.22, -0.1], r: [-0.2, 0, 0], s: [0.96, 0.88, 1.12], top, topK: 0.55, haut: 0.6 });
  AH(torus3(1.045, 0.08, Math.PI * 2, 4, fern ? 10 : 22), tief, { bone, p: [0, 0.24, -0.09], r: [Math.PI / 2 - 0.2, 0, 0], s: [0.98, 1.13, 1], top: col, haut: 0.5, noShadow: true });
  AH(ball(8), col, { bone, p: [0, 0.06, -1.28], s: [0.2, 0.17, 0.15], top, haut: 0.5, noShadow: true });
  for (const q of [-1, 1]) bkoZug3(AH, id + ':zipfel' + q, [[q * 0.05, 0.05, -1.3], [q * 0.24, -0.3, -1.5], [q * 0.34, -0.8, -1.52], [q * 0.5, -1.25, -1.38]], (v) => 0.17 * (1 - 0.5 * v), 7, 5, { platt: 0.22, col: (v, a) => mixColor(tief, top, 0.5 + 0.5 * Math.sin(a + v * 5)), gew: () => [[bone, 1]], haut: 0.5, noShadow: true, zu: 1 });
}
// Tang: nasse Streifen über Schultern und Rippen. list: [Punkt, Richtung, Länge, Knochen]
function gmoTang3(Q, list) {
  bkoStraehnen3(Q.A, list.map(([p, d, l, bone], k) => ({ p, d, l, b: 0.02 + 0.006 * (k % 3), bone, ton: 0.3 + 0.35 * (k % 3), w: k * 1.7 })), { col: '#22382a', hell: '#4d6a44', schwer: 0.9, mitte: [0, 1.4, 0.06], haut: 0.3, glanz: 0.5, wurzel: 0.9 });
}

// --- Bauer ----------------------------------------------------------------------------------------------------
function gmoSkelett3(b, id, C) {
  const A = adder(b, null), F = GMO_F3[C.gestalt], { J, P, rows } = F, { rig } = bsBipRig3(J), fern = GEO3_LOD < 1, B = F.bulk;
  const HA = C.glut ? { hautArt: 'glutrisse', hautMass: 1.6, hautKraft: 0.4, hautStd: 0.6, risse: 1 } : { hautArt: 'haut', hautStd: 0.4, hautKraft: 0.3 };
  bkoHaut3(b, Object.assign({ C }, HA));
  const KS = F.hs * (C.kopfK || 1), K0 = F.head, AH = bsLocal3(b, K0, 0, 0, 0, KS);
  const Q = { b, A, AH, id, C, K0, KS, F, J, P, rows, fern, B, HA, leib: null, ort: null, an: (y, a, k = 1) => bsTorsoAt3(rows, y, a, k), kn: (y) => (y > J.shY + 0.05 ? BB3.neck : y > J.chestY - 0.1 ? BB3.chest : y > J.waistY - 0.1 ? BB3.spine : BB3.pelvis) };
  gmoKnochen3(Q);
  Q.ort = bkoKopf3(A, 'schaedel', K0, KS, bkoKnochenC3(C), { offen: C.offen == null ? 0.1 : C.offen });
  bkoHoehlen3(AH, Q.ort, C.eye, 1);
  if (C.belt) {
    const y = J.hipY + 0.06, G = [];
    for (let k = 0; k <= 16; k++) G.push(bsTorsoAt3(rows, y, Math.PI + (k / 16) * Math.PI * 2, 1.16));
    bkoZug3(A, id + ':guertel', G, () => 0.036, 20, 5, { platt: 0.5, col: (u, a) => mixColor(C.belt, lighter(C.belt, 0.25), 0.5 + 0.5 * Math.sin(a + 0.6)), gew: () => [[BB3.pelvis, 1]], haut: 0.2, shine: 0.25, noShadow: true });
    if (C.schnalle) A(torus3(0.045, 0.013, Math.PI * 2, 4, fern ? 8 : 12), C.schnalle, { bone: BB3.pelvis, p: [0, y, G[8][2] + 0.03], shine: 1, noShadow: true, haut: 0 });
    if (C.schurz) bkoSchurz3(A, id, J, rows, F.leg, { y: y + 0.005, lang: C.schurzL || 0.4, col: C.schurz, kamm: C.schurzTop || lighter(C.schurz, 0.18), saum: 0.8, falten: 8, tief: 0.12, nu: 28, nv: 5, haut: 0.5, sat: J.hipX * 9 + (C.sat || 0) });
    if (C.bahn) for (const hinten of [0, 1]) bkoBahn3(A, id + ':bahn', J, rows, F.leg, { y, hinten, lang: C.bahnL || 0.56, breit: 0.5, nu: 10, nv: 6, saum: 0.3, col: C.bahn, rand: C.bahnRand || darker(C.bahn, 0.35), sat: 2 + hinten });
  }
  for (const sx of [-1, 1]) {
    const { S, E, W, K, A: Ak } = P[sx];
    if (C.stulpe && (C.stulpe !== 'links' || sx > 0)) bkoStulpe3(A, bsArmB3(sx)[1], bsLerp3(E, W, 0.3), bsLerp3(E, W, 0.92), 0.052, 0.058, { col: C.band, top: C.bandTop || lighter(C.band, 0.25), shine: C.bandGlanz || 0.3, haut: 0.3, kante: C.bandKante });
    if (C.schulter && (C.schulter !== 'rechts' || sx < 0)) bkoSchulter3(A, sx, S, E, C.schulterR || 0.118, C, { col: C.iron, top: C.ironTop, kante: C.gold, dornen: C.dornen, dornCol: C.ironTop, glut: C.schulterGlut });
    if (C.stiefel) bkoStiefel3(A, sx, K, Ak, 0.06, C.stiefel, { hoch: J.kneeY * 0.72, stulpe: 0 });
  }
  if (C.zusatz) C.zusatz(Q);
  return { rig, J, height: F.H };
}

// --- Bewegung -------------------------------------------------------------------------------------------------
Object.assign(GMO_DEF3, {
  skelett: { melee: ['chop', 'sweep', 'chop', 'thrust'], blob: 0.95, gait: 1.02, anim: gmoKlappern3, base: { aRx: -0.35, aRe: -0.85, aRz: 0.1, aLx: -0.18, aLz: 0.06, aLe: -0.55, lean: 0.1, headUp: 0.1, jaw: 0.1, crouch: 0.03 } },
  skelettschild: { melee: ['chop', 'thrust', 'sweep', 'chop'], blob: 1, gait: 0.98, anim: gmoKlappern3, base: { aRx: -0.32, aRe: -0.85, aRz: 0.12, aLx: -0.45, aLz: 0.12, aLe: -1.2, lean: 0.07, headUp: 0.08, jaw: 0.08, twist: 0.12, crouch: 0.03 } }
});
// Der Kiefer klappert beim Ausholen und beim Losgehen auf ein Ziel
function gmoKlappern3(T, c, e, wann) {
  if (wann !== 'pre' || !c.sl || c.corpse) return;
  const k = c.sl.hol || 0;
  if (k > 0.05) T.jaw += 0.16 * k * Math.max(0, Math.sin(c.t * 26));
}

// --- Arten ----------------------------------------------------------------------------------------------------
const GMO_SKEL3 = {
  gestalt: 'skelett', bau: gmoSkelett3, h: 1.88, bone: '#cbbf9e', boneTop: '#ece3c6', boneD: '#6a5433', eye: '#8fe6ff', nagel: '#3a2f22', mund: '#1a1008',
  belt: '#3a2a1c', schnalle: '#8a7c62', schurz: '#4a4230', schurzTop: '#7a6e52', schurzL: 0.42, waffe: 'schwert', leder: '#2e2014', klinge: '#7d6f62', klingeTop: '#b8aa98', iron: '#5c5249', ironTop: '#94867a', gold: '#7a5a34', band: '#3f2e1f', bandTop: '#6f5538'
};
// Untoter: nur noch Lumpen, ein Riemen und eine Schulterplatte
gmoReg3('untoter', 'skelett', Object.assign({}, GMO_SKEL3, {
  stulpe: 'links', schulter: 'rechts',
  zusatz(Q) {
    gmoHemd3(Q, { col: '#5f5842', kamm: '#8a8262', tal: '#2c281c', offen: 0.6, unten: 1.1, fetzen: 0.55 });
    gmoSchwert3(Q, -1, 1.02, 'rost', { glanz: 0.4 });
  }
}));
// Kathedralenwache: rostiger Brustpanzer, Helm, verblichener blauer Wappenrock
gmoReg3('i_untoter', 'skelettschild', Object.assign({}, GMO_SKEL3, {
  h: 1.88, bone: '#c9c2ac', boneTop: '#eeead8', eye: '#9ad0ff', schurz: '#3e4252', schurzTop: '#6c7288', bahn: '#41587e', bahnRand: '#b8a878', bahnL: 0.62, schulter: 1, iron: '#666260', ironTop: '#a8a29a', gold: '#a8905a', stiefel: '#4b443e', schild: '#41587e', stulpe: 1, band: '#5c5855', bandTop: '#a09a92', bandGlanz: 0.7, panzer: 1,
  zusatz(Q) {
    gmoPanzerhemd3(Q, { rost: '#58402f' });
    gmoKappe3(Q);
    gmoSchild3(Q, 0.33, { hell: '#7290b8', bruch: 1 });
    gmoSchwert3(Q, -1, 1.02, 'rost', { glanz: 0.6 });
  }
}));
// Grabwächter: zerschlissene Kapuze und Umhang, violette Augen, gesplitterter Schild
const GMO_GRABWACHE3 = Object.assign({}, GMO_SKEL3, {
  h: 1.96, bone: '#d6ccb0', boneTop: '#f4ecd4', boneD: '#5f4c46', eye: '#c08aff', schurz: '#332e42', schurzTop: '#5f5878', bahn: '#4a3c68', bahnRand: '#8a7ab0', bahnL: 0.66, belt: '#241d2c', schnalle: '#a08ac8', schulter: 1, dornen: 1, iron: '#565064', ironTop: '#9c94b0', gold: '#8a78b4', stulpe: 1, band: '#4a4456', bandTop: '#8d84a4', bandGlanz: 0.7,
  umhang: '#352a4c', umhangTop: '#66558c', klinge: '#77728a', klingeTop: '#c0b8d8', schild: '#3a3248'
});
gmoReg3('grabwaechter', 'skelettschild', Object.assign({}, GMO_GRABWACHE3, {
  zusatz(Q) {
    const { A, C, K0, KS, J, id } = Q;
    bgwKapuze3(A, id, K0, KS * 1.02, J, { col: C.umhang, kamm: C.umhangTop, rand: '#7a68a4', fetzen: 1, vor: 0.2, gugelL: 0.2 });
    gmoUmhang3(Q, { fetzen: 0.4, y0: 0.42, y1: J.shY + 0.02, zS: -0.06, T: GMO_HEMD3 });
    gmoSchild3(Q, 0.36, { hell: '#6a5c88', bruch: 1, dorn: 1 });
    gmoSchwert3(Q, -1, 1.08, 'rost', { glanz: 0.7 });
  }
}));
// Knochenwächter: Helm mit Hörnern, Brustpanzer, größer
gmoReg3('i_knochenwaechter', 'skelettschild', Object.assign({}, GMO_GRABWACHE3, {
  h: 2.06, umhang: null, umhangTop: null, horn: '#8f8266', hornTip: '#efe6cc', stiefel: '#3c3648', schulterR: 0.13, panzer: 1,
  zusatz(Q) {
    gmoPanzerhemd3(Q, {});
    gmoKappe3(Q, { grat: 1 });
    gmoHoerner3(Q, 'kurz');
    gmoSchild3(Q, 0.38, { hell: '#6a5c88', dorn: 1 });
    gmoSchwert3(Q, -1, 1.12, 'rost', { glanz: 0.8 });
  }
}));
// Ertrunkener Matrose: gestreiftes Hemd in Fetzen, Kopftuch, Tang und Säbel
gmoReg3('i_matrose', 'skelett', Object.assign({}, GMO_SKEL3, {
  h: 1.88, bone: '#a3b09c', boneTop: '#d6e0cc', boneD: '#4c5c48', eye: '#7dffcf', belt: '#4a3a24', schnalle: '#b89a4a', schurz: '#33455a', schurzTop: '#5f7a94', schurzL: 0.46, klinge: '#8a948c', klingeTop: '#d4dcd4', iron: '#6a5a34', ironTop: '#c0a45a', gold: '#a8843c', waffe: 'saebel',
  zusatz(Q) {
    const { J } = Q;
    gmoHemd3(Q, { col: '#c4c8ba', kamm: '#e8ebdf', tal: '#7c8478', innen: '#5a625a', streifen: '#2f4a6e', offen: 0.42, unten: 1.08 });
    for (const sx of [-1, 1]) bgwAermel3(Q.A, Q.id, sx, Q.P, J, { r: [0.075, 0.07, 0.075], bis: 0.18, weit: 0.3, spitz: 0, nu: 14, nv: 12, col: '#c4c8ba', kamm: '#e8ebdf', tal: '#7c8478', innen: '#5a625a', fetzen: 0.3, ton: (u, v, f, c) => { if (Math.sin(v * 11 * Math.PI) > 0) c.lerp(GMO_BLAU3, 0.88); } });
    gmoKopftuch3(Q, '#8a2f28', '#c05a48');
    gmoTang3(Q, [[[0.16, 1.77, 0.12], [0.3, -0.4, 0.7], 0.5, BB3.chest], [[0.2, 1.76, 0.02], [0.8, -0.3, 0.3], 0.38, BB3.chest], [[0.05, 1.74, -0.06], [0.1, -0.3, -1], 0.55, BB3.chest], [[-0.1, 1.75, -0.05], [-0.4, -0.4, -1], 0.42, BB3.chest], [[-0.14, 1.06, 0.1], [-0.3, -0.7, 0.5], 0.42, BB3.pelvis], [[0.02, 1.05, -0.13], [0, -0.5, -0.8], 0.46, BB3.pelvis]]);
    gmoSchwert3(Q, -1, 0.92, 'saebel');
  }
}));
const GMO_BLAU3 = new THREE.Color('#2f4a6e');
// Die Verdammten im Turm: verkohlte Knochen, in deren Rissen noch die Glut steht
const GMO_VERDAMMT3 = Object.assign({}, GMO_SKEL3, {
  h: 1.86, glut: 0.75, bone: '#5a4a42', boneTop: '#9a8676', boneD: '#1c1210', lava: '#ff6a1a', eye: '#ffa03a', belt: '#2a1a14', schnalle: '#c87a3a', schurz: '#4a1f18', schurzTop: '#8a3f2c', iron: '#3f3638', ironTop: '#85767a', gold: '#a0522c', klinge: '#544a4c', klingeTop: '#a8989a', schulter: 1, dornen: 1, stulpe: 1, band: '#3a3032', bandTop: '#7a6a6c', bandGlanz: 0.7
});
gmoReg3('turm_krieger', 'skelett', Object.assign({}, GMO_VERDAMMT3, {
  zusatz(Q) {
    gmoKappe3(Q, { grat: 1 });
    gmoSchwert3(Q, -1, 1.04, 'rost', { glanz: 0.7 });
  }
}));
gmoReg3('turm_hauptmann', 'skelett', Object.assign({}, GMO_VERDAMMT3, {
  h: 1.84, eye: '#ffc04a', schurz: '#3a1814', schurzTop: '#74301f', bahn: '#7a2418', bahnRand: '#d08a3a', bahnL: 0.66, umhang: '#6a1d14', umhangTop: '#b04a2c', gold: '#d08a3a', horn: '#2a1e1c', hornTip: '#c8762e', stiefel: '#2c2426', schulterR: 0.138, schulterGlut: '#ff7a1e', panzer: 1,
  zusatz(Q) {
    const { J } = Q;
    gmoPanzerhemd3(Q, {});
    gmoUmhang3(Q, { fetzen: 0.3, y1: J.shY + 0.04, zS: -0.08, ruest: 1, T: GMO_HEMD3 });
    gmoKappe3(Q);
    gmoHoerner3(Q, 'steil');
    gmoSchwert3(Q, -1, 1.22, 'ork');
  }
}));
// Brustpanzer über dem Brustkorb
function gmoPanzerhemd3(Q, o) {
  const { A, C, J, id } = Q, wg = gmoRumpfGew3(J);
  bkoPanzer3(A, id + ':brust', GMO_HEMD3, (y) => wg(Math.min(y, J.shY)), Object.assign({ von: 1.17, bis: 1.75, k: 1.04, col: C.iron, kamm: C.ironTop, kante: C.gold, kanteR: 0.014, hals: 0.06, spitz: 0.07, brust: 0.05 }, o));
}
