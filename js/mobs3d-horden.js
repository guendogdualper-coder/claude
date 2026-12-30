// ============================================================================================================
// Gewöhnliche Monster in 3D, zweiter Teil (seit 16.81): Orks, Dämonen, Gargoyles und Skelette
//
// Baukasten, Bewegung und Regeln stehen in mobs3d.js; hier ihre Gestalten, Köpfe, Waffen und Pläne. Vorher waren es
// dieselben gedrungenen Figuren mit großen runden Köpfen, nur in anderen Farben.
// Doku: docs/mobs-koerper.md
// ============================================================================================================

// --- Gestalten ------------------------------------------------------------------------------------------------
Object.assign(GMO_F3, {
  // Ork: breite Schultern, starker Nacken, vorgebeugt, der Kopf sitzt tief vor der Brust
  ork: {
    J: { hipY: 0.98, hipX: 0.2, kneeY: 0.55, ankleY: 0.12, footL: 0.26, waistY: 1.2, chestY: 1.46, shY: 1.74, shX: 0.54, neckY: 1.86, headY: 1.92, headZ: 0.33, hunch: 0.22, upper: 0.5, fore: 0.46, hand: 0.2, armOut: 0.09, jaw: [0.03, -0.01], cape: [[0, 1.8, -0.2], [0, 1.15, -0.34]] },
    H: 2.3, hand: 0.125, head: [0, 2.04, 0.4], hs: 0.168, bulk: 1.06,
    rows: [[0.84, 0, 0.24, 0.19, 0.2], [0.97, 0.01, 0.3, 0.25, 0.23], [1.14, 0.05, 0.325, 0.29, 0.23], [1.32, 0.1, 0.36, 0.29, 0.25], [1.5, 0.15, 0.47, 0.3, 0.28], [1.66, 0.19, 0.54, 0.27, 0.31], [1.8, 0.22, 0.46, 0.21, 0.3], [1.9, 0.27, 0.2, 0.14, 0.17], [1.98, 0.3, 0.13, 0.1, 0.11]],
    arm: [0.185, 0.185, 0.135, 0.15, 0.11], leg: [0.21, 0.19, 0.135, 0.13, 0.1]
  },
  // Dämon: sehnig, breite Schultern über schmaler Taille, lauernd vorgebeugt; Flügel und Schwanz
  daemon: {
    J: Object.assign(bsDemonJ3(1), { hunch: 0.17, headY: 2.03, headZ: 0.22, wing: [0.17, 1.79, -0.1], wingK: 0.88 }),
    H: 2.42, hand: 0.104, head: [0, 2.14, 0.29], hs: 0.148, bulk: 0.92,
    rows: [[0.95, 0, 0.215, 0.17, 0.18], [1.08, 0.01, 0.25, 0.185, 0.19], [1.25, 0.05, 0.232, 0.17, 0.15], [1.42, 0.1, 0.3, 0.2, 0.18], [1.6, 0.14, 0.4, 0.23, 0.21], [1.76, 0.16, 0.455, 0.205, 0.22], [1.89, 0.17, 0.36, 0.155, 0.2], [1.98, 0.21, 0.13, 0.095, 0.105], [2.05, 0.22, 0.092, 0.075, 0.078]],
    arm: [0.15, 0.145, 0.102, 0.115, 0.08], leg: [0.19, 0.165, 0.112, 0.105, 0.078]
  },
  // Gargoyle: gedrungener und breiter, der Kopf sitzt tief zwischen den Schultern, lange Arme
  gargoyle: {
    J: Object.assign(bsDemonJ3(1.1), { hipY: 0.96, kneeY: 0.54, waistY: 1.17, chestY: 1.41, shY: 1.7, shX: 0.52, neckY: 1.8, headY: 1.84, headZ: 0.37, hunch: 0.27, upper: 0.49, fore: 0.47, hand: 0.19, armOut: 0.09, tail: [[0, 0.88, -0.18], [0, 0.6, -0.58], [0, 0.34, -0.96]], wing: [0.18, 1.62, -0.05], wingK: 0.9, flanke: [0.21, 1.06] }),
    H: 2.24, hand: 0.124, head: [0, 1.95, 0.45], hs: 0.162, bulk: 1,
    rows: [[0.83, 0, 0.235, 0.185, 0.195], [0.96, 0.02, 0.28, 0.215, 0.215], [1.12, 0.07, 0.275, 0.215, 0.185], [1.28, 0.14, 0.34, 0.24, 0.22], [1.46, 0.19, 0.45, 0.265, 0.25], [1.61, 0.22, 0.52, 0.235, 0.27], [1.74, 0.25, 0.43, 0.185, 0.25], [1.83, 0.31, 0.17, 0.12, 0.14], [1.9, 0.34, 0.115, 0.09, 0.1]],
    arm: [0.17, 0.165, 0.12, 0.135, 0.098], leg: [0.205, 0.18, 0.125, 0.115, 0.09]
  },
  // Teufel: hager und flink, krummer Rücken, großer Kopf, lange dünne Glieder
  teufel: {
    J: Object.assign(bsDemonJ3(1), { hipY: 0.98, hipX: 0.155, kneeY: 0.55, ankleY: 0.12, waistY: 1.19, chestY: 1.42, shY: 1.71, shX: 0.375, neckY: 1.8, headY: 1.85, headZ: 0.32, hunch: 0.26, upper: 0.46, fore: 0.46, hand: 0.18, tail: [[0, 0.91, -0.18], [0, 0.64, -0.6], [0, 0.42, -1.0]], wing: [0.14, 1.62, -0.05], wingK: 0.82, flanke: [0.15, 1.08] }),
    H: 2.3, hand: 0.098, head: [0, 1.98, 0.42], hs: 0.172, bulk: 0.8,
    rows: [[0.86, 0, 0.18, 0.145, 0.155], [0.98, 0.01, 0.205, 0.16, 0.165], [1.13, 0.06, 0.185, 0.14, 0.125], [1.29, 0.13, 0.235, 0.165, 0.155], [1.46, 0.18, 0.315, 0.185, 0.185], [1.61, 0.21, 0.36, 0.165, 0.19], [1.73, 0.24, 0.285, 0.13, 0.17], [1.82, 0.29, 0.11, 0.08, 0.09], [1.9, 0.32, 0.082, 0.066, 0.07]],
    arm: [0.12, 0.112, 0.08, 0.092, 0.064], leg: [0.155, 0.132, 0.09, 0.086, 0.064]
  },
  // Wicht: ein kleiner Teufel, großer Kopf, kurze Beine, lange Arme, kleine Flügel
  wicht: {
    J: { hipY: 0.66, hipX: 0.15, kneeY: 0.37, ankleY: 0.1, footL: 0.2, waistY: 0.82, chestY: 1.0, shY: 1.22, shX: 0.31, neckY: 1.3, headY: 1.36, headZ: 0.22, hunch: 0.2, upper: 0.38, fore: 0.38, hand: 0.17, armOut: 0.07, jaw: [0.0, 0.02], tail: [[0, 0.62, -0.16], [0, 0.48, -0.5], [0, 0.4, -0.84]], wing: [0.12, 1.16, -0.06], wingK: 0.6, flanke: [0.14, 0.8], bat: 1 },
    H: 1.86, hand: 0.09, head: [0, 1.52, 0.33], hs: 0.225, bulk: 0.7,
    rows: [[0.56, 0, 0.17, 0.14, 0.15], [0.66, 0.02, 0.2, 0.165, 0.165], [0.78, 0.05, 0.205, 0.18, 0.145], [0.92, 0.09, 0.225, 0.175, 0.15], [1.05, 0.12, 0.265, 0.165, 0.165], [1.16, 0.14, 0.285, 0.145, 0.165], [1.26, 0.16, 0.22, 0.115, 0.145], [1.33, 0.2, 0.1, 0.075, 0.085], [1.39, 0.22, 0.075, 0.06, 0.065]],
    arm: [0.105, 0.1, 0.075, 0.085, 0.062], leg: [0.14, 0.12, 0.085, 0.08, 0.062]
  }
});
for (const k of ['ork', 'daemon', 'gargoyle', 'teufel', 'wicht']) GMO_F3[k].P = bsBipJ3(GMO_F3[k].J);

// --- Waffen ---------------------------------------------------------------------------------------------------
// Alle liegen in der Ruhe längs z in der Hand. sx Hand (1 links, -1 rechts), k Größe
const gmoGriff3 = (Q, sx) => bsLerp3(Q.P[sx].W, Q.P[sx].Hd, 0.5);
const gmoWaffe3 = (Q, sx, k) => bsLocal3(Q.b, gmoGriff3(Q, sx), 0, 0, sx * 0.55, k);
// Schaft aus Holz mit Maserung, am Griff mit Leder umwickelt
function gmoSchaft3(Q, W, key, bone, z0, z1, r, krumm = 0.008) {
  const { C } = Q, holz = C.holz || '#5a3f28', leder = C.leder || '#3a281a', l = z1 - z0;
  bkoZug3(W, key, [[0, 0, z0], [krumm, krumm * 0.7, z0 + l * 0.33], [-krumm, -krumm * 0.6, z0 + l * 0.66], [0, 0, z1]], (v) => r * (1 + 0.06 * Math.sin(v * 27) + 0.04 * Math.sin(v * 61)), 16, 7, {
    col: (v, a) => (Math.abs(z0 + v * l) < 0.19 ? mixColor(leder, '#140c08', 0.35 + 0.4 * Math.sin(v * 130)) : mixColor(darker(holz, 0.32), lighter(holz, 0.18), 0.5 + 0.5 * Math.sin(a * 2 + v * 11))),
    gew: () => [[bone, 1]], haut: 0, shine: 0.08, zu: 1
  });
}
// Bartaxt mit Scharten; o.doppel zweites Blatt, sonst ein Dorn auf der anderen Seite
function gmoAxt3(Q, sx, k, o = {}) {
  const { C, id, fern } = Q, bone = bsArmB3(sx)[2], W = gmoWaffe3(Q, sx, k), m = [0, 0, 0.62], kl = C.klinge, kt = C.klingeTop;
  gmoSchaft3(Q, W, id + ':axt' + sx, bone, -0.36, 0.76, 0.028);
  for (const s of o.doppel ? [0, 1] : [0]) {
    const q = { bone, p: m, r: [0, 0, s ? Math.PI : 0], haut: 0 };
    W(bsBlade3('gmo-bartaxt', [[-0.09, -0.01], [0.11, -0.01], [0.15, -0.11], [0.29, -0.28], [0.25, -0.34], [0.13, -0.385], [0.06, -0.37], [-0.02, -0.4], [-0.17, -0.375], [-0.33, -0.28], [-0.21, -0.2], [-0.13, -0.1]], 0.03, 0.013), kl, Object.assign({ top: kt, topK: 0.35, shine: 0.7 }, q));
    if (!fern) W(bsBlade3('gmo-bartaxt-s', [[0.29, -0.28], [0.32, -0.3], [0.17, -0.43], [0.06, -0.41], [-0.02, -0.445], [-0.19, -0.42], [-0.37, -0.29], [-0.33, -0.28], [-0.17, -0.375], [-0.02, -0.4], [0.06, -0.37], [0.13, -0.385], [0.25, -0.34]], 0.01, 0.006), kt, Object.assign({ shine: 1, noShadow: true, mat: 'face' }, q));
  }
  W(cyl3(0.05, 0.056, 0.22, fern ? 6 : 10), C.iron, { bone, p: m, r: [Math.PI / 2, 0, 0], top: C.ironTop, shine: 0.8, haut: 0 });
  W(ball(8), C.iron, { bone, p: [0, 0, 0.75], s: [0.044, 0.044, 0.03], top: C.ironTop, shine: 0.8, haut: 0, noShadow: true });
  if (!o.doppel) bsSpike3(W, 0.2, 0.042, C.iron, [0, 0.03, 0.62], [0, 1, 0.18], { bone, seg: 5, shine: 0.8, top: C.ironTop, haut: 0 });
  bsSpike3(W, 0.12, 0.036, C.iron, [0, 0, -0.35], [0, 0, -1], { bone, seg: 5, shine: 0.7, haut: 0 });
}
// Klingen: ork (breit, gezahnt), rost (gerade, voller Scharten), saebel (geschwungen); u längs, v quer (minus = Schneide)
const GMO_KLINGE3 = {
  ork: [[0.08, 0.042], [0.5, 0.05], [0.92, 0.066], [1.12, -0.03], [0.98, -0.062], [0.87, -0.05], [0.8, -0.09], [0.71, -0.056], [0.63, -0.094], [0.52, -0.058], [0.43, -0.092], [0.32, -0.054], [0.08, -0.048]],
  rost: [[0.08, 0.034], [0.42, 0.031], [0.455, 0.016], [0.5, 0.03], [0.84, 0.024], [1.0, -0.002], [0.88, -0.026], [0.7, -0.03], [0.665, -0.014], [0.61, -0.032], [0.3, -0.034], [0.27, -0.021], [0.24, -0.035], [0.08, -0.035]],
  saebel: [[0.06, 0.028], [0.3, 0.046], [0.56, 0.098], [0.8, 0.19], [0.93, 0.27], [0.88, 0.15], [0.7, 0.03], [0.42, -0.03], [0.06, -0.034]]
};
function gmoSchwert3(Q, sx, k, art, o = {}) {
  const { C, id, fern } = Q, bone = bsArmB3(sx)[2], W = gmoWaffe3(Q, sx, k), leder = C.leder || '#3a281a', um = () => [[bone, 1]];
  W(bsBlade3('gmo-klinge-' + art, GMO_KLINGE3[art], 0.016, 0.012), C.klinge, { bone, top: C.klingeTop, topK: 0.4, shine: o.glanz == null ? 0.8 : o.glanz, haut: 0 });
  // Hohlkehle: dunkle Linie in der Mitte der Klinge
  if (art !== 'saebel') W(box3(), darker(C.klinge, 0.35), { bone, p: [0, -0.002, 0.46], s: [0.046, 0.012, 0.62], mat: 'face', noShadow: true, haut: 0 });
  bkoZug3(W, id + ':griff' + sx, [[0, 0, -0.13], [0, 0, -0.03], [0, 0, 0.08]], () => 0.024, 6, 6, { col: (v) => mixColor(leder, '#120a06', 0.5 + 0.4 * Math.sin(v * 38)), gew: um, haut: 0, noShadow: true });
  W(ball(8), C.iron, { bone, p: [0, 0, -0.15], s: 0.042, top: C.ironTop, shine: 0.8, haut: 0 });
  if (art === 'saebel') {
    // Korb des Säbels
    bkoZug3(W, id + ':korb' + sx, [[0, 0.03, 0.1], [0, -0.09, 0.07], [0, -0.1, -0.08], [0, -0.01, -0.16]], () => 0.016, 9, 5, { platt: 1.8, col: (v) => mixColor(C.gold || C.iron, C.ironTop, 0.3 + 0.3 * Math.sin(v * 6)), gew: um, haut: 0, shine: 0.9 });
  } else for (const s of [-1, 1]) W(tube3([[0, 0, 0.09], [0, s * 0.07, 0.095], [0, s * 0.13, 0.125]], 0.022, 0.017, 5, 6), C.iron, { bone, top: C.ironTop, shine: 0.85, haut: 0, noShadow: true });
}
// Rundschild am linken Unterarm: Bretter mit Fugen, Eisenrand, Buckel; o.bruch fehlt ein Stück
function gmoSchild3(Q, r, o = {}) {
  const { b, C, P, F, fern } = Q, bone = BB3.foL, m = bsLerp3(P[1].E, P[1].W, 0.56), holz = o.holz || C.schild || '#6a4a30', hell = o.hell || lighter(holz, 0.22), n = o.bretter || 6;
  const AS = bsLocal3(b, [m[0] + F.arm[3] * 1.12 + 0.03, m[1], m[2] + 0.02], 0, Math.PI / 2, 0, r);
  // Scheibe aus Brettern, leicht gewölbt, Farbe je Brett verschieden
  AS(geo3('gmo:schild' + holz + hell + n + (o.bruch || 0) + (fern ? 'f' : ''), () => {
    const nu = fern ? 14 : 30, nr = fern ? 2 : 4, pos = [], cl = [], idx = [], c = new THREE.Color(), c0 = new THREE.Color(darker(holz, 0.3)), c1 = new THREE.Color(hell);
    for (const s of [1, -1]) {
      const B = pos.length / 3;
      for (let j = 0; j <= nr; j++) for (let i = 0; i < nu; i++) {
        const a = (i / nu) * Math.PI * 2, bruch = o.bruch ? 1 - 0.42 * Math.exp(-(((a - 0.9) / 0.3) ** 2)) * (0.75 + 0.25 * Math.sin(a * 23)) : 1, q = (j / nr) * bruch, x = Math.cos(a) * q, y = Math.sin(a) * q;
        pos.push(x, y, 0.16 * (1 - q * q) + s * 0.035);
        const w = (x + 1) * 0.5 * n, t = bkoZufall3(Math.floor(w) * 3 + 2), f = Math.min(1, Math.min(w % 1, 1 - (w % 1)) * 5);
        c.copy(c0).lerp(c1, (0.25 + 0.6 * t + 0.15 * Math.sin(y * 19 + t * 9)) * (0.25 + 0.75 * f)).multiplyScalar(s > 0 ? 1 : 0.55);
        cl.push(c.r, c.g, c.b);
      }
      for (let j = 0; j < nr; j++) for (let i = 0; i < nu; i++) { const u = B + j * nu + i, v = B + j * nu + ((i + 1) % nu); if (s > 0) idx.push(u, u + nu, v, v, u + nu, v + nu); else idx.push(u, v, u + nu, v, v + nu, u + nu); }
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.setIndex(idx);
    G.computeVertexNormals();
    return G;
  }), null, { bone, ao: 0, haut: 0, shine: 0.1 });
  const rand = o.rand || C.iron, randT = o.randTop || C.ironTop;
  AS(torus3(1, 0.06, o.bruch ? Math.PI * 1.62 : Math.PI * 2, 4, fern ? 12 : 26), rand, { bone, r: [0, 0, o.bruch ? 1.25 : 0], top: randT, shine: 0.85, haut: 0 });
  AS(ball(fern ? 6 : 12), rand, { bone, p: [0, 0, 0.17], s: [0.24, 0.24, 0.17], top: randT, shine: 0.9, haut: 0 });
  if (!fern) for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + 0.2; if (o.bruch && Math.abs(a - 0.9) < 0.5) continue; AS(ball(6), randT, { bone, p: [Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0.08], s: 0.05, shine: 1, noShadow: true, haut: 0 }); }
  if (o.dorn) AS(horn3(0.5, 0.12, 6), rand, { bone, p: [0, 0, 0.3], r: [Math.PI / 2, 0, 0], top: randT, shine: 0.9, haut: 0, noShadow: true });
}
// Stab des Schamanen: krummes Holz, oben eine Gabel mit einem Schädel darin, Federn und Knochen an Schnüren
function gmoStab3(Q, o = {}) {
  const { A, b, C, id, fern } = Q, bone = BB3.haR, G = gmoGriff3(Q, -1), W = (x, y, z) => [G[0] + x, G[1] + y, G[2] + z], um = () => [[bone, 1]], holz = C.holz || '#5a3f28';
  const rinde = (v, a) => mixColor(darker(holz, 0.4), lighter(holz, 0.2), 0.5 + 0.3 * Math.sin(a * 3 + v * 17) + 0.2 * Math.sin(v * 60));
  bkoZug3(A, id + ':stab', [W(0, 0, -0.86), W(0.02, 0.012, -0.4), W(0, 0, 0), W(-0.022, 0.012, 0.42), W(0.01, -0.012, 0.86)], (v) => 0.032 * (1 + 0.16 * Math.sin(v * 29) * Math.sin(v * 13)), 24, 7, { col: rinde, gew: um, haut: 0, shine: 0.06, zu: 1 });
  for (const s of [-1, 1]) bkoZug3(A, id + ':gabel' + s, [W(0.01, -0.012, 0.8), W(s * 0.075, 0.03, 0.92), W(s * 0.13, 0.05, 1.08), W(s * 0.1, 0.02, 1.27)], (v) => 0.027 * (1 - 0.75 * v), 9, 6, { col: rinde, gew: um, haut: 0, zu: 1 });
  // Schädel aufrecht, wenn der Stab steht: Scheitel in Richtung des Stabs, Gesicht nach vorn
  const AT = bsLocal3(b, W(0, 0, 1.06), Math.PI / 2, 0, 0, 0.105), ort = bkoKopf3(AT, 'schaedel', [0, 0, 0], 1, bkoKnochenC3(C), { klein: 1, nr: () => bone });
  bkoHoehlen3(AT, ort, C.glow, 0, bone);
  A(cyl3(0.045, 0.045, 0.1, 8), C.leder || '#3a281a', { bone, p: W(0.005, -0.006, 0.8), r: [Math.PI / 2, 0, 0], haut: 0, noShadow: true });
  const L = [];
  for (let k = 0; k < (fern ? 4 : 7); k++) {
    const a = 0.5 + k * 0.9;
    L.push({ p: W(Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0.78), d: [Math.cos(a) * 0.9, Math.sin(a) * 0.9 - 0.15, -0.75], n: [Math.cos(a), Math.sin(a), 0.6], l: 0.26 + 0.05 * (k % 3), b: 0.03, bone, ton: k % 2, farbe: new THREE.Color(k % 3 === 0 ? o.feder2 || '#e8e0cc' : o.feder || '#b8402a').toArray() });
  }
  bkoStraehnen3(A, L, { col: '#b8402a', hell: '#fff4e0', schwer: 0, spitz: 1, mitte: G, mat: 'face' });
}

// --- Teile der Orks -------------------------------------------------------------------------------------------
// Eisenkappe im Maß des Kopfs: Rand, Nasenschutz, Wangenklappen (o.klappen), Grat (o.grat)
function gmoKappe3(Q, o = {}) {
  const { AH, C, fern } = Q, bone = BB3.head, col = o.col || C.iron, top = o.top || C.ironTop, kante = o.kante || top, sh = o.glanz == null ? 0.8 : o.glanz;
  AH(lathe3('gmo:kappe', [[1.0, -0.06], [1.08, 0], [1.08, 0.14], [1.03, 0.4], [0.88, 0.7], [0.6, 0.92], [0.28, 1.03], [0, 1.06]], fern ? 10 : 20), col, { bone, p: [0, 0.24, -0.06], r: [-0.1, 0, 0], s: [0.97, 0.88, 1.13], top, topK: 0.6, shine: sh, haut: 0 });
  AH(torus3(1.07, 0.075, Math.PI * 2, 4, fern ? 10 : 22), kante, { bone, p: [0, 0.26, -0.06], r: [Math.PI / 2 - 0.1, 0, 0], s: [0.99, 1.15, 1], shine: 1, haut: 0, noShadow: true });
  if (o.nase !== 0) AH(roundBox(0.2, 0.62, 0.12, 0.05), kante, { bone, p: [0, 0.02, 1.13], r: [-0.12, 0, 0], shine: 1, haut: 0, noShadow: true });
  if (o.klappen) for (const sx of [-1, 1]) AH(ball(8), col, { bone, p: [sx * 0.94, -0.18, 0.3], r: [0.12, sx * 0.25, sx * 0.1], s: [0.1, 0.46, 0.3], top, shine: sh, haut: 0 });
  if (o.grat) for (let k = 0; k < (fern ? 3 : 5); k++) { const w = -0.7 + k * (fern ? 0.7 : 0.38); bsSpike3(AH, 0.42 - 0.05 * Math.abs(k - 1), 0.13, kante, [0, 0.22 + 0.9 * Math.cos(w), -0.06 - 1.12 * Math.sin(w)], [0, Math.cos(w), -Math.sin(w) - 0.25], { bone, seg: 4, shine: 0.9, haut: 0, mat: 'face' }); }
}
const GMO_FRISUR3 = {
  // straff nach hinten gebundener Zopf mit Band
  zopf(Q) {
    const { AH, C, fern } = Q, bone = BB3.head, L = [], n = fern ? 6 : 12, m = [0, 1.02, -0.5];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; L.push({ p: [m[0] + Math.cos(a) * 0.06, m[1] + 0.1, m[2] + Math.sin(a) * 0.06], d: [Math.cos(a) * 0.4, 1, -0.55 + Math.sin(a) * 0.35], l: 1.15 + 0.25 * bkoZufall3(k), b: 0.14, bone, ton: bkoZufall3(k + 3), w: 0.2 }); }
    // Haar rings um den Knoten, straff über den Schädel
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + 0.2; L.push({ p: [Math.sin(a) * 0.42, 0.88 - 0.12 * Math.cos(a), m[2] + Math.cos(a) * 0.4], d: [-Math.sin(a), 0.5, -Math.cos(a)], l: 0.46, b: 0.13, bone, ton: bkoZufall3(k + 7), w: 0 }); }
    bkoStraehnen3(AH, L, { col: C.hair, hell: C.hairTop, schwer: 0.42, mitte: [0, 0.3, -0.3] });
    AH(cyl3(0.13, 0.15, 0.2, 8), C.haarband || C.paint, { bone, p: [m[0], m[1] + 0.06, m[2]], r: [-0.4, 0, 0], shine: 0.3, haut: 0, noShadow: true });
  },
  // Kamm von der Stirn bis in den Nacken, steil aufgestellt
  kamm(Q) {
    const { AH, C, fern } = Q, bone = BB3.head, L = [], n = fern ? 10 : 20;
    for (let k = 0; k < n; k++) {
      const t = k / (n - 1), a = -0.62 + 2.35 * t, x = (k % 2 ? 0.07 : -0.07);
      L.push({ p: [x, 0.06 + 0.92 * Math.cos(a), -0.08 - 0.96 * Math.sin(a)], d: [x * 1.5, Math.cos(a) + 0.15, -Math.sin(a) - 0.35], l: 0.92 - 0.36 * Math.abs(t - 0.38), b: 0.15, bone, ton: bkoZufall3(k + 2), w: 0.12 });
    }
    bkoStraehnen3(AH, L, { col: C.hair, hell: C.hairTop, schwer: 0.1, mitte: [0, 0, 0] });
  },
  // Hörnerhelm: Eisenkappe mit Goldrand und Stierhörnern
  helm(Q) {
    const { AH, C, id } = Q;
    gmoKappe3(Q, { kante: C.gold, klappen: 1 });
    for (const sx of [-1, 1]) {
      gmoHorn3(AH, id + ':helmhorn' + sx, [[sx * 0.84, 0.66, -0.05], [sx * 1.3, 0.78, 0.0], [sx * 1.74, 1.12, 0.14], [sx * 1.82, 1.66, 0.34]], 0.27, C, { seg: 13 });
      AH(torus3(0.27, 0.07, Math.PI * 2, 4, 10), C.gold, { bone: BB3.head, p: [sx * 1.02, 0.71, -0.03], r: [0, Math.PI / 2, 0], shine: 1, haut: 0, noShadow: true });
    }
  },
  // Topfkappe der Wache mit Grat
  kappe(Q) { gmoKappe3(Q, { klappen: 1, grat: 1 }); }
};
Object.assign(GMO_KOPF3, {
  ork(Q) {
    const { A, AH, C, K0, KS, fern } = Q, bone = BB3.head, ort = bkoKopf3(A, 'ork', K0, KS, C);
    bkoAugen3(AH, ort, C.eye);
    bkoZaehne3(AH, ort, C.tusk, { n: 5 });
    bkoHauer3(AH, ort, C.tusk, { l: C.hauer || 0.62, r: 0.11, x: 0.28 });
    if (C.gold && !fern) for (const sx of C.ringe || [1]) { const e = ort(sx * 0.99, 0.1, -0.2); AH(torus3(0.14, 0.036, Math.PI * 2, 4, 10), C.gold, { bone, p: [e[0] + sx * 0.02, e[1] - 0.08, e[2]], r: [0, Math.PI / 2 - sx * 0.3, 0], shine: 1, haut: 0, noShadow: true }); }
    if (C.paint) for (const sx of [-1, 1]) { const w = [0, 1, 2].map((k) => { const p = ort(sx * (0.34 + k * 0.13), -0.17 - k * 0.07, 0.86 - k * 0.12); return [p[0], p[1], p[2] + 0.015]; }); AH(tube3(w, 0.04, 0.03, 5, 4), C.paint, { bone, haut: 0, noShadow: true }); }
    if (C.frisur) GMO_FRISUR3[C.frisur](Q);
    return ort;
  }
});
// Pelz aus überlappenden Lagen mit gezacktem Saum, jede Zacke in der Mitte gewölbt. fl(u, t) → Punkt der Fläche (u quer,
// t in Fallrichtung), lagen [[von, bis, Zacken], …] von unten nach oben, gew(p) → [[Knochen, Gewicht], …];
// o: hin (Punkt im Innern), dick (Abstand je Lage), hub (Wölbung), col, hell, seed
function gmoPelz3(A, key, fl, lagen, gew, C, o = {}) {
  const fern = GEO3_LOD < 1, col = o.col || C.fell, hell = o.hell || C.fellTop, dick = o.dick || 0.014, hub = o.hub || 0.02, nj = fern ? 2 : 3;
  A(geo3('gmo:pelz:' + key + ':' + col + hell + (fern ? 'f' : ''), () => {
    const pos = [], cl = [], si = [], sw = [], idx = [], wn = [], c0 = new THREE.Color(darker(col, 0.42)), c1 = new THREE.Color(col), c2 = new THREE.Color(hell), c = new THREE.Color(), m = o.hin || [0, 1.5, 0.1], E = 0.006;
    lagen.forEach(([t0, t1, n0], L) => {
      const zahl = fern ? Math.ceil(n0 * 0.6) : n0, nu = zahl * 2, B = pos.length / 3;
      let vz = 0;
      for (let i = 0; i <= nu; i++) {
        const kamm = i % 2, z = bkoZufall3(i * 7 + L * 31 + (o.seed || 0)), z2 = bkoZufall3(i * 3 + L * 17 + 5), bu = Math.floor(i / 5), zb = bkoZufall3(bu * 13 + L * 41 + 3), mb = bu * 5 + 2, lang = (kamm ? 1 - 0.28 * z : 0.56 - 0.2 * z) * (0.82 + 0.3 * zb);
        for (let j = 0; j <= nj; j++) {
          // Spitzen eines Büschels neigen sich zueinander und das Büschel etwas zur Seite
          const v = j / nj, u = (i + (i % nu ? (z2 - 0.5) * 0.5 + v * v * ((mb - i) * 0.42 + (zb - 0.5) * 2.4) : 0)) / nu, t = t0 + (t1 - t0) * lang * v, p = fl(u, t), a = fl(u - E, t), b = fl(u + E, t), g = fl(u, t - E), d = fl(u, t + E);
          const x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], y = [d[0] - g[0], d[1] - g[1], d[2] - g[2]];
          let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
          const l = Math.hypot(n[0], n[1], n[2]) || 1, s = n[0] * (p[0] - m[0]) + n[1] * (p[1] - m[1]) + n[2] * (p[2] - m[2]) < 0 ? -1 : 1;
          vz += s;
          n = n.map((q) => (q / l) * s);
          const h = dick * (0.6 + L * 0.9 + 0.8 * v) + (kamm ? hub * Math.sin(Math.PI * (0.2 + 0.7 * v)) : 0);
          pos.push(p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h);
          wn.push(n[0], n[1], n[2]);
          aelPushW3(si, sw, gew(p));
          c.copy(c0).lerp(c1, hautStufe3(-0.05, 0.5, v + (kamm ? 0.14 : -0.14))).lerp(c2, Math.min(1, (kamm ? 0.85 : 0.05) * v * (0.35 + 0.95 * zb) + 0.12 * z2));
          cl.push(c.r, c.g, c.b);
        }
      }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nj; j++) { const q = B + i * (nj + 1) + j, w = q + nj + 1; if (vz > 0) idx.push(q, w, q + 1, w, w + 1, q + 1); else idx.push(q, q + 1, w, w, q + 1, w + 1); }
    });
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    G.setIndex(idx);
    G.computeVertexNormals();
    // weiches Licht: Normale der Fläche mit der der Zacke gemischt
    const N = G.attributes.normal.array;
    for (let i = 0; i < N.length; i += 3) { const x = N[i] + wn[i] * 0.9, y = N[i + 1] + wn[i + 1] * 0.9, z = N[i + 2] + wn[i + 2] * 0.9, l = Math.hypot(x, y, z) || 1; N[i] = x / l; N[i + 1] = y / l; N[i + 2] = z / l; }
    G.userData.open = true;
    return G;
  }), null, { mat: 'face', ao: 0, haut: 0.35, noShadow: true });
}
// Fellkragen über Nacken und Schultern: am Hals dick, fällt rund über den Oberarm. o.k Weite, o.ab Reichweite nach unten
function gmoFellkragen3(Q, o = {}) {
  const { A, C, F, J, P, rows, id } = Q, H = bkoHalb3(J), k = o.k || 1, ab = o.ab || 1, S = P[1].S, r = F.arm[0], oben = J.neckY + 0.14, z0 = J.headZ - 0.05, T = [[BB3.chest, 1], [H[0], 0], [H[1], 0]], X = S[0] + r * (0.86 * k - 0.02);
  const fl = (u, t) => {
    // u rings um den Hals (0 und 1 vorn), t vom Hals nach außen und hinab
    const a = u * Math.PI * 2, sa = Math.sin(a), ca = Math.cos(a), w = Math.sin(Math.min(1, t) * Math.PI * 0.5), vorn = Math.max(0, ca), q = Math.max(0, t);
    const x = sa * (0.16 + (X - 0.16) * w), y = oben - (0.3 * Math.pow(q, 1.9) + (0.2 * vorn + 0.05 * Math.max(0, -ca)) * w) * ab;
    const tz = ca > 0 ? 0.12 + 0.17 * w : 0.13 + 0.16 * w;
    return [x, y, z0 + (S[2] - z0) * w + ca * tz * (k + 0.06)];
  };
  gmoPelz3(A, id + ':kragen' + k + ab, fl, o.lagen || [[0.62, 1.2, 40], [0.42, 0.98, 36], [0.22, 0.74, 30], [0, 0.5, 22]], (p) => { const h = 0.75 * hautStufe3(0.55, 1.1, Math.abs(p[0]) / S[0]); T[0][1] = 1 - h; T[1][1] = p[0] > 0 ? h : 0; T[2][1] = p[0] > 0 ? 0 : h; return T; }, C, Object.assign({ hin: [0, J.chestY, S[2]], hub: 0.016, dick: 0.012 }, o));
}
// Haube aus Fell oder Haar im Maß des Kopfs: Kappe über den ganzen Schädel, dahinter Lagen von der Schläfe um den Hinterkopf
// herum bis in den Nacken; o.lang fällt weiter hinab (lange Haare), o.stirn wie weit sie in die Stirn reicht
function gmoHaube3(Q, o = {}) {
  const { AH, C, id } = Q, lang = o.lang || 0.55, T = [[BB3.head, 1], [BB3.neck, 0], [BB3.chest, 0]], gew = (p) => { const k = hautStufe3(-0.6, -2.2, p[1]); T[0][1] = 1 - k; T[1][1] = k * 0.35; T[2][1] = k * 0.65; return T; }, st = o.stirn || 0.85;
  const F = Object.assign({ hin: [0, 0, 0], dick: 0.045, hub: 0.06 }, o);
  gmoPelz3(AH, id + ':haube-u', (u, t) => {
    const e = (u - 0.5) * 2, f = Math.PI + e * 1.85, w = 0.85 + Math.min(t, 0.62) * 1.75, ab = Math.max(0, t - 0.62) * (lang / 0.5), R = 1.12 + 0.12 * Math.min(1, ab);
    return [Math.sin(f) * Math.sin(w) * R * (1 + 0.1 * Math.min(1, ab)), Math.cos(w) * R + 0.03 - ab * 1.35, Math.cos(f) * Math.sin(w) * R * 1.12 - 0.06 - 0.12 * ab];
  }, [[0.68, 1.12, 26], [0.46, 0.94, 26], [0.24, 0.72, 24], [0.02, 0.5, 22]], gew, C, Object.assign({}, F, { seed: 4 }));
  gmoPelz3(AH, id + ':haube-o', (u, t) => {
    const f = u * Math.PI * 2, w = Math.max(0.01, t) * (1.25 + (st - 1.25) * Math.max(0, Math.cos(f))), R = 1.17;
    return [Math.sin(f) * Math.sin(w) * R, Math.cos(w) * R + 0.03, Math.cos(f) * Math.sin(w) * R * 1.12 - 0.06];
  }, [[0.52, 1.08, 26], [0.28, 0.8, 20], [0.02, 0.52, 13]], gew, C, F);
}
// Fellstulpen am Stiefelschaft
function gmoFellstulpen3(Q) {
  const { A, C, F, J, P, id } = Q;
  for (const sx of [-1, 1]) {
    const Z = P[sx].A, sb = bsLegB3(sx)[1], h = J.kneeY * 0.62, r = F.leg[4] * 1.62;
    gmoPelz3(A, id + ':stulpen' + sx, (u, t) => { const a = u * Math.PI * 2, q = r * (0.93 + 0.2 * Math.sin(Math.min(1, t) * 2.2)); return [Z[0] + Math.sin(a) * q, h * 1.1 + 0.03 - t * 0.15, Z[2] - 0.012 + Math.cos(a) * q]; }, [[0.25, 1.1, 18], [0, 0.7, 16]], () => [[sb, 1]], C, { hin: [Z[0], h, Z[2]], dick: 0.008, hub: 0.016, seed: sx + 2 });
  }
}
// Kriegsbemalung: drei schräge Striche über die linke Brust, Ringe um die Oberarme, ein Strich den Bauch hinab
function gmoStreifen3(Q) {
  const { A, C, F, J, P, id } = Q, o = (bone) => ({ platt: 0.35, col: (v) => mixColor(C.paint, darker(C.paint, 0.4), 0.3 + 0.3 * Math.sin(v * 21)), gew: () => [[bone, 1]], haut: 0.4, mat: 'face', noShadow: true });
  const zug = (nr, pts, r, bone) => bkoZug3(A, id + ':farbe' + nr, pts, (v) => r * Math.sin(Math.PI * (0.12 + 0.76 * v)), 9, 5, o(bone));
  for (let k = 0; k < 3; k++) zug('b' + k, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => gmoHaut3(Q, J.shY - 0.02 - k * 0.075 - t * 0.17, 0.98 - t * 0.72, 0.004)), 0.036, BB3.chest);
  for (const sx of [-1, 1]) {
    const S = P[sx], m = bsLerp3(S.S, S.E, 0.6), n = bsLerp3(S.S, S.E, 0.7), r = F.arm[1] * 0.88;
    bkoStulpe3(A, bsArmB3(sx)[0], m, n, r, r * 0.95, { col: C.band, top: C.bandTop, haut: 0.2 });
  }
}
// Schädel an einer Schnur oder als Schnalle: kleiner Totenkopf mit dunklen Augenhöhlen
function gmoTotenkopf3(Q, p, s, bone, ry = 0) {
  if (Q.fern) {
    const AF = bsLocal3(Q.b, p, 0, ry, 0, s);
    AF(ball(8), Q.C.bone, { bone, p: [0, 0.12, 0], s: [0.82, 0.86, 0.95], top: Q.C.boneTop, haut: 0, noShadow: true });
    AF(ball(6), Q.C.bone, { bone, p: [0, -0.6, 0.32], s: [0.5, 0.42, 0.5], haut: 0, noShadow: true });
    for (const sx of [-1, 1]) AF(ball(5), '#0a0806', { bone, p: [sx * 0.34, 0.03, 0.82], s: [0.2, 0.18, 0.12], noShadow: true, haut: 0, mat: 'face' });
    return;
  }
  const AT = bsLocal3(Q.b, p, 0, ry, 0, s), ort = bkoKopf3(AT, 'schaedel', [0, 0, 0], 1, bkoKnochenC3(Q.C), { klein: 1, nr: () => bone });
  for (const sx of [-1, 1]) { const q = ort(sx * 0.34, 0.03, 0.6); AT(ball(6), '#0a0806', { bone, p: [q[0], q[1], q[2] - 0.02], s: [0.2, 0.18, 0.12], noShadow: true, haut: 0, mat: 'face' }); }
}

// Brustpanzer aus einem Stück mit Kante, unten ausgestellt
function gmoBrustpanzer3(Q, o = {}) {
  const { A, C, J, rows, id } = Q;
  bkoPanzer3(A, id + ':brust', rows, (y) => { const k = hautStufe3(J.waistY, J.chestY + 0.05, y); return [[BB3.chest, k], [BB3.spine, 1 - k]]; }, Object.assign({ von: J.hipY + 0.16, bis: J.shY + 0.1, k: 1.1, col: C.iron, kamm: C.ironTop, kante: C.gold, kanteR: 0.02, hals: 0.09, spitz: 0.08, brust: 0.05 }, o));
}
// Fell den Rücken hinab, unten am Umhangknochen; l Länge
function gmoRueckenfell3(Q, l) {
  const { A, C, J, rows, id } = Q, T = [[BB3.chest, 0], [BB3.c1, 0], [BB3.c2, 0]], y1 = J.shY - 0.02;
  gmoPelz3(A, id + ':rueckenfell', (u, t) => {
    const e = (u - 0.5) * 2, y = y1 - t * l, a = Math.PI - e * (1.25 - 0.25 * t), p = bsTorsoAt3(rows, Math.max(y, J.hipY), a, 1.05), ab = Math.max(0, t - 0.25);
    return [p[0] * (1 + 0.15 * ab), y - 0.05 * e * e, Math.min(p[2], rows[5][1] - rows[5][4] * (0.62 + 0.3 * Math.cos(e * 1.2))) - 0.1 * ab];
  }, [[0.72, 1.08, 19], [0.54, 0.92, 19], [0.36, 0.74, 19], [0.18, 0.57, 19], [0, 0.4, 19]], (p) => { const t = Math.max(0, Math.min(1, (y1 - 0.12 - p[1]) / 0.8)); T[0][1] = 1 - t; T[1][1] = t * (1 - t); T[2][1] = t * t; return T; }, C, { hin: [0, 1.4, 0.4], dick: 0.014, hub: 0.02 });
}
// Umhang an den Schultern, unten am Umhangknochen
function gmoUmhang3(Q, o = {}) {
  const { A, C, J, rows, id } = Q;
  bgwUmhang3(A, id, Object.assign({ breit: 1.15, sX: J.shX * 0.72, y1: J.shY + 0.13, y0: 0.24, zS: rows[6][1] - rows[6][4] * (o.ruest ? 0.95 : 0.72), weit: 0.6, T: rows, col: C.umhang, kamm: C.umhangTop, tal: darker(C.umhang, 0.5), innen: darker(C.umhang, 0.4), fetzen: 0.22, sat: 1.7, nu: 22, nv: 10 }, o));
}

// Wulst des Umhangs um den Hals
function gmoHalstuch3(Q) {
  const { A, C, J, rows, id, fern } = Q, y = J.shY + 0.12, R = [];
  for (let k = 0; k <= 12; k++) { const a = Math.PI + (k / 12) * Math.PI * 2, v = Math.cos(a); R.push([Math.sin(a) * J.shX * 0.64, y + 0.05 + 0.03 * Math.max(0, -v) - 0.14 * Math.max(0, v), rows[7][1] + v * (v > 0 ? 0.265 : 0.27) - 0.02]); }
  bkoZug3(A, id + ':halstuch', R, (v) => 0.068 + 0.012 * Math.sin(v * 37), fern ? 14 : 30, 7, { col: (v, a) => mixColor(darker(C.umhang, 0.25), C.umhangTop, 0.5 + 0.5 * Math.sin(a * 2 + v * 40)), gew: () => [[BB3.chest, 1]], haut: 0.2 });
}

// --- Orks -----------------------------------------------------------------------------------------------------
Object.assign(GMO_DEF3, {
  klinge: { melee: ['chop', 'sweep', 'chop', 'thrust'], blob: 1.1, gait: 0.92, base: { aRx: -0.32, aRe: -0.8, aRz: 0.16, aLx: -0.1, aLz: 0.14, aLe: -0.42, lean: 0.08, headUp: 0.08 } },
  schild: { melee: ['chop', 'punch', 'sweep', 'chop'], blob: 1.1, gait: 0.92, base: { aRx: -0.3, aRe: -0.8, aRz: 0.16, aLx: -0.42, aLz: 0.16, aLe: -1.15, lean: 0.06, headUp: 0.06, twist: 0.12 } },
  doppel: { melee: ['chop', 'claw', 'sweep', 'slam2'], blob: 1.1, gait: 0.96, base: { aRx: -0.3, aRe: -0.85, aRz: 0.22, aLx: -0.3, aLz: 0.22, aLe: -0.85, lean: 0.16, headUp: 0.14 } },
  zauber: { melee: ['stab', 'stab', 'cast'], mund: [BB3.haL, 0, -0.15, 0.03], blob: 1.05, gait: 0.9, base: { aRx: -0.35, aRe: -1.15, aRz: 0.2, aLx: -0.2, aLz: 0.12, aLe: -0.6, lean: 0.06, headUp: 0.06 } }
});
const GMO_ORK3 = {
  gestalt: 'ork', kopf: 'ork', h: 2.0, skin: '#6d8f42', skinTop: '#a0c266', skinD: '#26391a', skinF: '#547236', skinB: '#93ab62', eye: '#ffb02a', tusk: '#efe4c4', nagel: '#2e2a18',
  belt: '#3a281a', schnalle: '#c9bd9c', schurz: '#5a4430', schurzTop: '#8a6a48', schurzL: 0.36, bahn: '#7c2f22', bahnRand: '#2f1410', bahnL: 0.52, stulpe: 1, band: '#4a3322', bandTop: '#8a6440', bandGlanz: 0.15,
  waffe: 'axt', holz: '#5c4129', leder: '#3a281a', iron: '#666c74', ironTop: '#b6bec8', klinge: '#868e97', klingeTop: '#e2e8ee', gold: '#c79b4a', bone: '#d8ceb0', boneTop: '#f2ead2',
  stiefel: '#4a3524', stulpen: 1, fell: '#5b4431', fellTop: '#947550', frisur: 'zopf', hair: '#1f1714', hairTop: '#5a4a40', paint: '#a8281c',
  zusatz(Q) {
    const { A, C, J, F, P, rows, id } = Q;
    gmoFellkragen3(Q);
    gmoFellstulpen3(Q);
    gmoGurt3(A, id + ':gurt', J, rows, 1, C.band, { r: 0.045, tief: 0.22 });
    // eine Schulterplatte rechts, das genügt ihm
    bkoSchulter3(A, -1, P[-1].S, P[-1].E, F.arm[0] * 0.98, C, { col: C.iron, top: C.ironTop, kante: C.gold, dornen: 1 });
    gmoAxt3(Q, -1, 1);
  }
};
gmoReg3('ork', 'klinge', GMO_ORK3);
// Hauptmann: Hörnerhelm, Kettenpanzer mit Goldrand, roter Umhang, Doppelaxt
gmoReg3('orkhauptmann', 'klinge', Object.assign({}, GMO_ORK3, {
  h: 2.3, skin: '#587a36', skinTop: '#8aac58', skinD: '#1c2e12', skinF: '#43602a', skinB: '#7c9650', frisur: 'helm', horn: '#d6c8a0', hornTip: '#f6eed8', iron: '#4a4850', ironTop: '#9a98a6', gold: '#cfa048', stiefel: '#2e2620', schurz: '#3a3036', schurzTop: '#6a5c64', schurzL: 0.42,
  bahn: '#8c1c16', bahnRand: '#d0a04a', bahnL: 0.62, belt: '#4a3420', schnalle: '#e0b45a', band: '#3e3a42', bandTop: '#8a8694', bandGlanz: 0.7, bandKante: '#cfa048', fell: '#3a2c26', fellTop: '#7a6250', umhang: '#8c1c16', umhangTop: '#c84434',
  zusatz(Q) {
    const { A, C, J, F, P, rows, id } = Q;
    gmoBrustpanzer3(Q);
    gmoUmhang3(Q);
    gmoFellkragen3(Q, { k: 0.84, ab: 0.95 });
    gmoFellstulpen3(Q);
    for (const sx of [-1, 1]) bkoSchulter3(A, sx, P[sx].S, P[sx].E, F.arm[0] * 1.02, C, { col: C.iron, top: C.ironTop, kante: C.gold, dornen: 1, dornCol: C.gold });
    gmoTotenkopf3(Q, bsTorsoAt3(rows, J.hipY + 0.04, 0, 1.18), 0.075, BB3.pelvis);
    gmoAxt3(Q, -1, 1.12, { doppel: 1 });
  }
}));
// Elitewache: dunkler Stahl, blauer Waffenrock, gezahntes Schwert und Schild
gmoReg3('orkelite', 'schild', Object.assign({}, GMO_ORK3, {
  h: 2.16, skin: '#587a36', skinTop: '#8aac58', skinD: '#1c2e12', skinF: '#43602a', skinB: '#7c9650', frisur: 'kappe', stulpen: 0, iron: '#5d666f', ironTop: '#b9c4d0', gold: '#a8b4c0', stiefel: '#2c2a2c', schurz: '#2f3440', schurzTop: '#59647a', schurzL: 0.42, schild: '#33456e',
  bahn: '#2b4582', bahnRand: '#a8b4c0', bahnL: 0.64, belt: '#2a2220', schnalle: '#c0ccd8', band: '#565f68', bandTop: '#b0bcc8', bandGlanz: 0.8, fell: '#4a4038', fellTop: '#8a7a68', umhang: '#2b4582', umhangTop: '#5a7cc4', paint: null,
  zusatz(Q) {
    const { A, C, F, J, P } = Q;
    gmoBrustpanzer3(Q, { von: J.hipY + 0.07, kante: 0 });
    gmoUmhang3(Q, { ruest: 1 });
    gmoHalstuch3(Q);
    for (const sx of [-1, 1]) bkoSchulter3(A, sx, P[sx].S, P[sx].E, F.arm[0] * 1.02, C, { col: C.iron, top: C.ironTop, kante: C.gold });
    gmoSchild3(Q, 0.36, { hell: '#5a78b8' });
    gmoSchwert3(Q, -1, 1.02, 'ork');
  }
}));
// Berserker: nackte Brust, rote Bemalung, Haarkamm, in jeder Hand eine Axt
gmoReg3('orkberserker', 'doppel', Object.assign({}, GMO_ORK3, {
  h: 2.16, skin: '#7f9040', skinTop: '#b4c468', skinD: '#343c14', skinF: '#667432', skinB: '#a2ae62', eye: '#ff6a2a', frisur: 'kamm', hair: '#a8261a', hairTop: '#f0683a', paint: '#b8241a', belt: '#7a2418', bahn: '#5a2418', bahnRand: '#24100a', schurz: '#4a2e20', schurzTop: '#7c5238',
  band: '#5a2a1a', bandTop: '#8e4a30', stiefel: '#3a2418', fell: '#6a3a26', fellTop: '#a86a48', waffeL: 1, hauer: 0.7, ringe: [-1, 1],
  zusatz(Q) {
    gmoStreifen3(Q);
    gmoFellstulpen3(Q);
    gmoKnochenkette3(Q);
    gmoAxt3(Q, -1, 0.94);
    gmoAxt3(Q, 1, 0.94);
  }
}));
// Beinbrecher: Rüstung aus Knochen, Keule mit Dornen aus Zähnen
gmoReg3('beinbrecher', 'keule', Object.assign({}, GMO_ORK3, {
  h: 2.06, skin: '#869467', skinTop: '#b8c494', skinD: '#363e28', skinF: '#6c7852', skinB: '#a4b080', eye: '#ffd23a', waffe: null, keule: '#cfc3a0', stachel: '#f4ecd4', keuleK: 0.86, belt: '#4a4234', schurz: '#5e5644', schurzTop: '#8e846a', bahn: '#4a4234', bahnRand: '#24201a',
  band: '#c8bc98', bandTop: '#efe6cc', bandGlanz: 0.3, stiefel: '#4c4638', fell: '#6a604c', fellTop: '#a2967a', hair: '#26221c', hairTop: '#625a4c', paint: '#e8e0c8', haarband: '#d8ceb0', iron: '#c8bc98', ironTop: '#f0e8d0', gold: '#a89a74', leder: '#3a3024',
  zusatz(Q) {
    const { A, C, F, P } = Q;
    gmoKnochenkette3(Q);
    gmoFellstulpen3(Q);
    gmoFellkragen3(Q);
    for (const sx of [-1, 1]) {
      const S = P[sx], ub = bsArmB3(sx)[0], r = F.arm[0];
      gmoTotenkopf3(Q, [S.S[0] + sx * r * 0.5, S.S[1] + r * 0.82, S.S[2] + 0.02], 0.13, ub, sx * 0.55);
    }
  }
}), { gait: 0.88 });
// Schamane: Wolfspelz mit Geweih, langer Schurz, Stab mit Schädel
function gmoGeweih3(Q, k = 1) {
  const { AH, C, id, fern } = Q, o = (r) => ({ rr: (v) => r * (1 - 0.82 * v) });
  for (const sx of [-1, 1]) {
    const Z = [[[[0.5, 0.86, -0.1], [0.86, 1.3, -0.3], [1.12, 1.9, -0.32], [1.02, 2.5, 0.05]], 0.13], [[[0.72, 1.16, -0.22], [0.86, 1.4, 0.16], [0.82, 1.66, 0.44]], 0.085], [[[1.06, 1.66, -0.34], [1.5, 1.98, -0.3], [1.68, 2.4, -0.1]], 0.085], [[[1.1, 2.1, -0.24], [0.94, 2.36, -0.6], [0.9, 2.66, -0.8]], 0.06]];
    Z.slice(0, fern ? 3 : 4).forEach(([p, r], i) => bkoZug3(AH, id + ':geweih' + sx + i, p.map(([x, y, z]) => [sx * x * k, 0.86 + (y - 0.86) * k, z * k]), o(r * k).rr, 9, 6, { col: (v) => mixColor(darker(C.bone, 0.42), C.boneTop, Math.pow(v, 0.7)), gew: () => [[BB3.head, 1]], haut: 0, shine: 0.25, zu: 1 }));
  }
}
const GMO_SCHAMANE3 = Object.assign({}, GMO_ORK3, {
  h: 1.94, rueckenfell: 1, skin: '#5a8a72', skinTop: '#94c4a8', skinD: '#1c3a30', skinF: '#457060', skinB: '#80ac94', eye: '#7af0ff', glow: '#6ae8ff', frisur: null, waffe: 'stab', stulpe: 1, band: '#5a4430', bandTop: '#8f6e4c', paint: '#e8f4e8', stiefel: null, krallen: '#2c3426', nagel: '#2c3426',
  schurz: '#3e5a4e', schurzTop: '#6c8f7e', schurzL: 0.66, bahn: '#5a3a24', bahnRand: '#b8402a', bahnL: 0.72, belt: '#3a281a', schnalle: '#d8ceb0', fell: '#6a6258', fellTop: '#b0a694', holz: '#54402c',
  zusatz(Q) {
    const { AH, C, fern } = Q, bone = BB3.head;
    gmoFellkragen3(Q);
    gmoRueckenfell3(Q, 1);
    // Pelzkapuze mit zwei Wolfsohren
    gmoHaube3(Q, {});
    for (const sx of [-1, 1]) AH(horn3(0.62, 0.24, fern ? 5 : 8), C.fell, { bone, p: [sx * 0.6, 1.0, 0.02], r: [-0.25, 0, -sx * 0.35], s: [1, 1, 0.55], top: C.fellTop, haut: 0.5, noShadow: true });
    gmoGeweih3(Q);
    gmoKnochenkette3(Q);
    gmoStab3(Q);
  }
});
gmoReg3('orkschamane', 'zauber', GMO_SCHAMANE3);
// Knochenruferin: aschfahl, dunkles Haar, Knochenkrone, weiße Bemalung
gmoReg3('knochenruferin', 'zauber', Object.assign({}, GMO_SCHAMANE3, {
  h: 1.92, rueckenfell: 0, skin: '#647a78', skinTop: '#a0b8b2', skinD: '#22302f', skinF: '#4e6362', skinB: '#8aa29c', eye: '#b8ff7a', glow: '#a8ff6a', hair: '#1c1a20', hairTop: '#5a5668', schurz: '#4c4a56', schurzTop: '#86849a', bahn: '#2c2832', bahnRand: '#d8ceb0', band: '#c8bc98', bandTop: '#f0e8d0', fell: '#3a3840', fellTop: '#7a788a', hauer: 0.44,
  zusatz(Q) {
    const { AH, C, J, fern } = Q, bone = BB3.head;
    gmoFellkragen3(Q);
    // knochenbesetztes Gewand bis zum Hals
    gmoBrustpanzer3(Q, { von: J.hipY + 0.12, col: C.schurz, kamm: C.schurzTop, kante: 0, k: 1.13, tuch: 1 });
    gmoHaube3(Q, { col: C.hair, hell: C.hairTop, lang: 1.5, stirn: 0.62, dick: 0.03, hub: 0.045 });
    // Krone aus Rippen, die mittlere am höchsten
    AH(torus3(0.94, 0.08, Math.PI * 2, 4, fern ? 10 : 18), C.leder, { bone, p: [0, 0.52, -0.06], r: [Math.PI / 2 - 0.14, 0, 0], s: [1, 1.14, 1], haut: 0, noShadow: true });
    const n = fern ? 5 : 9;
    for (let k = 0; k < n; k++) { const a = (k / (n - 1) - 0.5) * 3.1, h = 0.95 - 0.3 * Math.abs(a); bkoZug3(AH, Q.id + ':krone' + k, [[Math.sin(a) * 0.92, 0.5, Math.cos(a) * 1.02 - 0.06], [Math.sin(a) * 1.12, 0.62 + h * 0.5, Math.cos(a) * 1.16 - 0.1], [Math.sin(a) * 1.06, 0.6 + h, Math.cos(a) * 0.96 - 0.16]], (v) => 0.09 * (1 - 0.85 * v), 7, 5, { col: (v) => mixColor(darker(C.bone, 0.2), C.boneTop, v), gew: () => [[bone, 1]], haut: 0, shine: 0.3, zu: 1, noShadow: true, mat: 'face' }); }
    gmoTotenkopf3(Q, bsTorsoAt3(Q.rows, J.hipY + 0.04, 0, 1.18), 0.075, BB3.pelvis);
    gmoStab3(Q, { feder: '#2c2832', feder2: '#d8ceb0' });
  }
}));
// Knochenhauptmann: Helm und Schultern aus Knochen, zerrissener Umhang, Axt mit Knochenblatt
gmoReg3('knochenhauptmann', 'klinge', Object.assign({}, GMO_ORK3, {
  h: 2.3, skin: '#5a6b44', skinTop: '#93a672', skinD: '#222c16', skinF: '#465636', skinB: '#7e8e5e', eye: '#ff5a2a', frisur: 'helm', iron: '#cfc4a2', ironTop: '#f6eed6', gold: '#8c7a50', horn: '#cbbf9c', hornTip: '#8a5a3a', klinge: '#c4b894', klingeTop: '#fbf4de', stiefel: '#3a362a',
  schurz: '#3c3a30', schurzTop: '#6c6856', schurzL: 0.42, bahn: '#6e3428', bahnRand: '#2c1410', bahnL: 0.62, band: '#cfc4a2', bandTop: '#f6eed6', bandGlanz: 0.3, fell: '#38342a', fellTop: '#76705c', umhang: '#5e2c24', umhangTop: '#9a5444', paint: null,
  zusatz(Q) {
    const { A, C, J, F, P, rows } = Q;
    gmoUmhang3(Q, { fetzen: 0.45 });
    gmoFellkragen3(Q, { k: 0.84, ab: 0.95 });
    gmoFellstulpen3(Q);
    gmoGurt3(A, Q.id + ':gurt', J, rows, 1, '#3a2c20', { r: 0.045, tief: 0.22 });
    gmoKnochenkette3(Q);
    for (const sx of [-1, 1]) bkoSchulter3(A, sx, P[sx].S, P[sx].E, F.arm[0] * 1.02, C, { col: C.iron, top: C.ironTop, kante: C.gold, dornen: 1 });
    gmoTotenkopf3(Q, bsTorsoAt3(rows, J.hipY + 0.04, 0, 1.18), 0.08, BB3.pelvis);
    gmoAxt3(Q, -1, 1.12, { doppel: 1 });
  }
}));

// ============================================================================================================
// Dämonen, Gargoyles und Glutwichte (seit 16.81): gewachsene Flügel (bsWing3) statt gespannter Dreiecke, Hörner mit
// Wachstumsringen, Haut mit glühenden Rissen oder aus Stein, Schwanz und Krallen. Vorher runde Puppen mit Pappflügeln
// ============================================================================================================
Object.assign(GMO_HAUT3, {
  glut: { hautArt: 'glutrisse', hautMass: 1.4, hautKraft: 0.5 },
  stein: { hautArt: 'fels', hautMass: 2.1, hautKraft: 0.8, muskel: 1, hautStd: 0.7 }
});
// Angriff mit Flügeln: beim Ausholen gehen sie auf, mit dem Hieb schlagen sie einmal kräftig
function gmoFluegelHieb3(T, c, e, wann) {
  if (wann !== 'pre' || !c.sl || c.corpse) return;
  const h = c.sl.hol || 0, z = c.sl.hieb || 0;
  T.wing += 0.62 * h + 0.5 * z;
  T.flapAmp += 0.55 * z;
  if (z > 0.05) T.flapHz = 2.2;
}
Object.assign(GMO_DEF3, {
  daemon: { melee: ['claw', 'sweep', 'claw', 'punch'], blob: 1.15, gait: 0.95, wings: true, tail: true, anim: gmoFluegelHieb3, base: { aRx: -0.2, aRe: -0.62, aRz: 0.16, aLx: -0.15, aLz: 0.16, aLe: -0.55, lean: 0.12, headUp: 0.08, crouch: 0.09, stance: 0.35, wing: 0.36 } },
  gargoyle: { melee: ['claw', 'punch', 'sweep', 'claw'], blob: 1.25, gait: 0.87, wings: true, tail: true, anim: gmoFluegelHieb3, base: { aRx: -0.32, aRe: -0.5, aRz: 0.18, aLx: -0.28, aLz: 0.18, aLe: -0.45, lean: 0.14, headUp: 0.18, crouch: 0.14, stance: 0.4, wing: 0.3 } },
  wicht: { melee: ['claw', 'claw', 'punch'], blob: 1, gait: 1, wings: true, tail: true, anim: gmoFluegelHieb3, base: { aRx: -0.5, aRe: -0.95, aRz: 0.2, aLx: -0.45, aLz: 0.2, aLe: -0.9, lean: 0.1, headUp: 0.1, crouch: 0.12, stance: 0.3, wing: 0.42 } }
});
// Gesichter (Zeilen wie BKO_GESICHT). teufel: spitzes Kinn, schräge Brauen; wicht: dazu Stupsnase und breites Maul.
// Beide ohne die Ohren des Netzes, sie bekommen gmoOhren3
Object.assign(GMO_REGLER3, {
  teufel: BKO_GESICHT.daemon.slice(0, 5).concat([[0, -0.13, 1.14, 0.26, 0.32, 0.32, 0.72, 1.05, 0.95, 0, -0.03, 0.02], [0, -0.5, 1, 0.5, 0.18, 0.28, 1.25, 1.1, 1, 0, 0.02, 0.02], [0.95, 0.06, -0.12, 0.24, 0.5, 0.4, 0.3, 0.3, 0.4, -0.22, -0.04, 0]]),
  wicht: BKO_GESICHT.daemon.slice(0, 5).concat([[0, -0.12, 1.12, 0.3, 0.34, 0.36, 0.95, 0.6, 0.4, 0, 0.08, -0.16], [0, -0.5, 1, 0.55, 0.2, 0.3, 1.6, 1.25, 1, 0, 0.03, 0.02], [0, 0.72, 0.1, 1.1, 0.5, 1, 1.12, 1.04, 1.04, 0, 0.05, 0.02], [0.95, 0.06, -0.12, 0.24, 0.5, 0.4, 0.3, 0.3, 0.4, -0.22, -0.04, 0],
    [0, -0.86, 0.5, 0.8, 0.36, 0.7, 0.66, 0.7, 0.86, 0, 0.17, -0.08], [0.365, 0.1, 0.8, 0.26, 0.24, 0.3, 1.2, 1.35, 1, 0.03, 0, 0]])
});
// Flammen: gebogene Zungen, am Grund hell, zur Spitze rot. list: [Punkt, Richtung, Länge, Dicke, Knochen]
function gmoFlammen3(Q, name, list) {
  const { C, id, fern } = Q, hi = C.lavaHi, mi = C.flamme || C.lava, sp = C.flammeD || mixColor(C.lava, '#c01c04', 0.75);
  list.forEach(([p, d, l, r, bone], k) => {
    if (fern && k % 2) return;
    const w = k * 2.4, s = 0.16 * l, m = Math.hypot(d[0], d[1], d[2]) || 1, e = (t, q) => [p[0] + (d[0] / m) * l * t + Math.cos(w) * s * q, p[1] + (d[1] / m) * l * t + 0.12 * l * t * t, p[2] + (d[2] / m) * l * t + Math.sin(w) * s * q];
    bkoZug3(Q.A, id + ':flamme' + name + k, [e(-0.08, 0), e(0.22, 0.5), e(0.48, 0.1), e(0.74, -0.5), e(1, 0.2)], (v) => r * (fern ? 1.35 : 1) * (v < 0.28 ? 0.62 + 0.38 * Math.sin((v / 0.28) * Math.PI * 0.5) : Math.pow(Math.max(0, (1 - v) / 0.72), 1.15)), 8, 6, {
      col: (v) => (v < 0.45 ? mixColor(hi, mi, v / 0.45) : mixColor(mi, sp, (v - 0.45) / 0.55)), gew: () => [[bone, 1]], mat: 'glow', noShadow: true, haut: 0
    });
  });
}
// Hörner im Maß des Kopfs (halbe Breite 1): Punkte, Dicke. bogen aufwärts, widder gerollt, rueck nach hinten, kurz, stein
const GMO_HOERNER3 = {
  bogen: [[[0.48, 0.6, 0.12], [0.98, 1.08, -0.02], [1.34, 1.72, -0.22], [1.36, 2.34, -0.12], [1.12, 2.86, 0.18]], 0.32],
  widder: [[[0.46, 0.54, 0], [1.14, 1.22, -0.5], [1.84, 1.12, -1.2], [2.14, 0.4, -1.46], [1.94, -0.34, -0.98], [1.88, -0.32, -0.3], [2.12, 0.12, 0.18]], 0.42],
  rueck: [[[0.46, 0.62, 0.1], [0.84, 1.3, -0.5], [1.08, 1.6, -1.45], [1.28, 2.2, -2.4]], 0.32],
  steil: [[[0.4, 0.68, 0.24], [0.62, 1.5, 0.22], [0.66, 2.2, -0.12], [0.52, 2.8, -0.62]], 0.24],
  kurz: [[[0.42, 0.68, 0.2], [0.64, 1.16, 0.16], [0.7, 1.62, -0.08]], 0.21],
  stein: [[[0.48, 0.52, -0.04], [1.04, 1.2, -0.56], [1.36, 1.24, -1.36], [1.22, 0.78, -1.92]], 0.33]
};
// ab: abgebrochen auf dieser Seite (1 links, -1 rechts)
function gmoHoerner3(Q, art, ab = 0) {
  const { AH, C, id } = Q, [pts, r] = GMO_HOERNER3[art], n = pts.length;
  for (const sx of [-1, 1]) {
    const stumpf = ab === sx, p = pts.slice(0, stumpf ? Math.ceil(n * 0.62) : n).map(([x, y, z]) => [sx * x, y, z]);
    bkoZug3(AH, id + ':horn-' + art + sx, p, (v) => r * (stumpf ? 1 - 0.35 * v : Math.pow(1 - v * 0.97, 0.85)) * (1 + 0.08 * Math.sin(v * p.length * 13) * (1 - v)), p.length * 5, 8, {
      col: (v) => mixColor(darker(C.horn, 0.25), C.hornTip, Math.pow(v, 1.4) * (stumpf ? 0.4 : 1)), gew: () => [[BB3.head, 1]], haut: 0.12, shine: 0.45, zu: 1
    });
  }
}
// Ohren: spitze Blätter, innen heller
function gmoOhren3(Q, l, r, o = {}) {
  const { AH, C, fern } = Q, bone = BB3.head;
  for (const sx of [-1, 1]) {
    const g = lathe3('gmo:ohr', [[0, 0], [0.5, 0.08], [0.86, 0.26], [1, 0.45], [0.82, 0.66], [0.42, 0.86], [0, 1]], fern ? 6 : 10), q = { bone, p: [sx * 0.74, o.y || 0.02, -0.16], r: [-0.5, sx * 0.2, -sx * (o.w || 1.2)], haut: 0.4 };
    AH(g, C.skin, Object.assign({ s: [r, l, r * 0.3], top: C.skinTop, shade: 0.35 }, q));
    if (!fern) AH(g, C.skinB || lighter(C.skin, 0.15), Object.assign({}, q, { p: [sx * 0.8, (o.y || 0.02) + 0.02, -0.1], s: [r * 0.62, l * 0.8, r * 0.26], noShadow: true, mat: 'face', haut: 0.2 }));
  }
}
// Köpfe: schmales Dämonengesicht oder Gargoyle-Schnauze, Glut im Maul, Fänge, wütende Augen
GMO_KOPF3.daemon = function (Q) {
  const { A, AH, C, K0, KS, fern } = Q, hb = BB3.head, jb = BB3.jaw, g = C.kopf === 'gargoyle';
  const ort = bkoKopf3(A, g ? 'gargoyle' : 'daemon', K0, KS, C, { offen: g ? 0.2 : C.regler === 'wicht' ? 0.14 : 0.05, haut: 0.7, muskel: 0.8, regler: C.regler ? GMO_REGLER3[C.regler] : undefined });
  AH(ball(8), C.lava, { bone: jb, p: ort(0, -0.56, 0.5), s: [0.3, 0.07, 0.34], mat: 'glow', noShadow: true });
  const bis = (x, y, z, k) => ort(x, g ? y - 0.1 : y, g ? z + 0.2 : z, k);
  bkoAugen3(AH, ort, C.eye, { s: C.augeK || 0.115, wut: C.wut || 0.36, dunkel: '#0a0406', p: g ? BKO_AUGEN.affe : null });
  bkoZaehne3(AH, bis, C.tooth, { breit: g ? 0.6 : 0.5 });
  if (!fern) for (const sx of [-1, 1]) {
    bsSpike3(AH, g ? 0.34 : 0.26, 0.05, C.tooth, bis(sx * 0.17, -0.42, 0.95), [sx * 0.05, -1, 0.12], { bone: hb, seg: 5, noShadow: true });
    if (g) bsSpike3(AH, 0.32, 0.055, C.tooth, bis(sx * 0.27, -0.6, 0.86, 1), [sx * 0.12, 1, 0.12], { bone: jb, seg: 5, noShadow: true });
  }
  gmoHoerner3(Q, C.hoerner || 'bogen', C.hornAb);
  return ort;
};
GMO_KOPF3.gargoyle = GMO_KOPF3.daemon;
// Flügel (o.k Größe der Finger, o.torn zerschlissen) und Schwanz mit Spitze: spaten, dorn, flamme
function gmoFluegel3(Q, o = {}) {
  for (const sx of [1, -1]) bsWing3(Q.b, Q.A, Q.id, sx, Q.J, Q.C, { k: o.k || 0.82, torn: o.torn });
}
function gmoSchwanz3(Q, spitze = 'spaten', r = 0.078) {
  const { A, C, J, id, fern } = Q, T = J.tail, E = bsAdd3(T[2], bsAdd3(T[2], T[1], -1), 0.78), a = [0, J.hipY - 0.02, T[0][2] + 0.13];
  const tw = bsChain3([[BB3.pelvis, a], [BB3.t1, T[0]], [BB3.t2, T[1]], [BB3.t3, T[2]], [BB3.t3, E]]), R = bsAdd3(T[2], T[1], -1), l = Math.hypot(R[1], R[2]), d = [0, R[1] / l, R[2] / l];
  bkoZug3(A, id + ':schwanz', [a, bsAdd3(T[0], [0, -0.01, -0.04]), bsLerp3(T[0], T[1], 0.55), T[1], bsLerp3(T[1], T[2], 0.5), T[2], E], (v) => r * (1 - 0.82 * v) * (1 + 0.05 * Math.sin(v * 60)), 20, 8, {
    col: (v, w) => mixColor(mixColor(C.skin, C.skinTop, 0.5 + 0.5 * Math.sin(w)), C.skinD || darker(C.skin, 0.45), 0.25 + 0.6 * v), gew: (v, p) => tw(p.x, p.y, p.z), haut: 0.7, shadowExact: true
  });
  const q = { bone: BB3.t3, noShadow: true };
  if (spitze === 'spaten') A(bsBlade3('spaten', [[0, 0.0], [0.14, 0.1], [0.3, 0.0], [0.14, -0.1]], 0.025, 0.008), C.horn, { bone: BB3.t3, p: E, r: [Math.atan2(-d[1], -d[2]) * -1, Math.PI, 0], s: r * 12.5, shine: 0.7 });
  else if (spitze === 'dorn') for (const w of [-1, 0, 1]) bsSpike3(A, (w ? 0.16 : 0.26) * r * 13, r * 0.42, C.horn, bsAdd3(E, d, w ? -0.06 : -0.02), [w * 0.9, d[1] + (w ? 0.3 : 0), d[2]], Object.assign({ top: C.hornTip, shine: 0.5 }, q));
  else gmoFlammen3(Q, 's', Array.from({ length: 5 }, (_, k) => { const w = (k / 5) * Math.PI * 2; return [bsAdd3(E, d, -0.03), k ? [Math.sin(w) * 0.5, 0.75 + d[1] * 0.4, d[2] * 0.7 + Math.cos(w) * 0.4] : [0, 0.8, d[2]], r * (k ? 3.4 : 5.4), r * (k ? 0.62 : 0.9), BB3.t3]; }));
  // Stacheln oben auf dem Schwanz
  const n = fern ? 0 : 5;
  for (let k = 0; k < n; k++) { const p = bsLerp3(T[0], T[2], (k + 0.4) / n); bsSpike3(A, r * (1.1 - k * 0.13), r * 0.26, C.horn, bsAdd3(p, [0, r * (0.62 - 0.08 * k), 0]), [0, 1, -0.5], { bone: aelBoneAt3(tw, p), shine: 0.5, noShadow: true }); }
}
// Stacheln das Rückgrat hinab, vom Nacken bis zum Kreuz
function gmoRueckgrat3(Q, l, r, n = 7) {
  const { A, C, J } = Q, y0 = J.neckY - 0.03, y1 = J.hipY + 0.12;
  if (Q.fern) n = Math.ceil(n * 0.6);
  for (let k = 0; k < n; k++) {
    const u = k / (n - 1), y = y0 + (y1 - y0) * u, g = Math.sin(Math.PI * (0.18 + 0.7 * u));
    bsSpike3(A, l * (0.45 + 0.75 * g), r * (0.6 + 0.5 * g), C.horn, gmoHaut3(Q, y, Math.PI, -0.02), [0, 0.35 + 0.5 * (1 - u), -1], { bone: Q.kn(y), top: C.hornTip, shine: 0.4, seg: 5 });
  }
}
// Dornen an Ellbogen und Knien
function gmoDornen3(Q, l) {
  const { A, C, F, P } = Q;
  for (const sx of [-1, 1]) {
    bsSpike3(A, l, F.arm[2] * 0.36, C.horn, bsAdd3(P[sx].E, [sx * 0.01, 0.0, -F.arm[2] * 0.72]), [sx * 0.15, 0.25, -1], { bone: bsArmB3(sx)[1], top: C.hornTip, shine: 0.5, seg: 6 });
    if (!Q.fern) bsSpike3(A, l * 0.7, F.leg[2] * 0.36, C.horn, bsAdd3(P[sx].K, [0, 0.02, F.leg[2] * 0.72]), [sx * 0.1, 0.5, 1], { bone: bsLegB3(sx)[1], top: C.hornTip, shine: 0.5, seg: 6 });
  }
}
// Flammenschopf auf dem Scheitel, l Länge der mittleren Zunge (Maß des Kopfs)
function gmoSchopf3(Q, l) {
  const { K0, KS } = Q;
  gmoFlammen3(Q, 'k', Array.from({ length: 7 }, (_, k) => {
    const a = (k / 6) * Math.PI * 2, r = k ? 0.24 : 0, w = Q.ort(Math.sin(a) * r, 0.94, 0.12 + Math.cos(a) * r);
    return [[w[0] * KS, K0[1] + (w[1] - 0.08) * KS, K0[2] + w[2] * KS], [Math.sin(a) * 0.4, 1, Math.cos(a) * 0.3 - 0.35], KS * l * (k ? 0.6 + 0.12 * (k % 3) : 1), KS * (k ? 0.2 : 0.27), BB3.head];
  }));
}
const GMO_DAEMON3 = {
  gestalt: 'daemon', kopf: 'daemon', haut: 'glut', h: 2.08, risse: 0.6, hautDunkel: 0.45, hoerner: 'bogen', hufe: 1, stulpe: 1,
  skin: '#8f2d35', skinTop: '#cc5a56', skinD: '#2c0a10', skinF: '#6c1f28', skinB: '#a84a48', eye: '#ffd34d', lava: '#ff8a2a', lavaHi: '#ffe08a', tooth: '#efe6d0', horn: '#241618', hornTip: '#a08468', claw: '#160c0e', krallen: '#160c0e', nagel: '#160c0e', hoof: '#161012', fur: '#36121a', furTop: '#6c2c34',
  wingBone: '#5c1c24', wingTop: '#a8484c', mem: '#4c141e', memB: '#6e212c', memEdge: '#b03c38', durch: '#b03c38', belt: '#2a1a1c', schnalle: '#b8965a', schurz: '#36222a', schurzTop: '#6a464c', schurzL: 0.34, bahn: '#2a1620', bahnRand: '#7a2a2c', bahnL: 0.5, band: '#2c2024', bandTop: '#6a5a60', bandGlanz: 0.6, bandKante: '#8a6a4a', bone: '#d8ccb0', boneTop: '#f4ecd8',
  zusatz(Q) {
    gmoFluegel3(Q);
    gmoSchwanz3(Q);
    gmoRueckgrat3(Q, 0.11, 0.032);
    gmoDornen3(Q, 0.17);
    gmoTotenkopf3(Q, gmoHaut3(Q, Q.J.hipY + 0.04, 0, 0.05), 0.064, BB3.pelvis);
  }
};
gmoReg3('daemon', 'daemon', GMO_DAEMON3);
// Feuerdämon: glühende Haut, Mähne und Schwanzspitze aus Flammen
gmoReg3('feuerdaemon', 'daemon', Object.assign({}, GMO_DAEMON3, {
  h: 2.18, risse: 0.95, hoerner: 'widder', skin: '#b03a1c', skinTop: '#f58a3e', skinD: '#360c04', skinF: '#8a2810', skinB: '#d0602a', eye: '#fff0a0', lava: '#ffae2a', lavaHi: '#fff2b0', horn: '#1c100c', hornTip: '#ff9a3a', fur: '#2a0e08', furTop: '#7a2c14',
  wingBone: '#6a1c0c', wingTop: '#c85a2a', mem: '#5a140a', memB: '#8a2410', memEdge: '#ff7a2a', durch: '#ff7a2a', vein: '#ffae2a', schurz: '#3a1810', schurzTop: '#7a3a22', bahn: '#241008', bahnRand: '#c8501e', bandKante: '#c8782a',
  zusatz(Q) {
    const { A, C, K0, KS, J, fern } = Q, L = [];
    gmoFluegel3(Q, { k: 0.88 });
    gmoSchwanz3(Q, 'flamme');
    gmoDornen3(Q, 0.17);
    // Flammenmähne: von der Stirn über den Scheitel bis in den Nacken
    for (let k = 0; k < 11; k++) { const u = k / 10, x = 0.26 * Math.sin(k * 2.4), w = Q.ort(x, 0.9 - 1.1 * u * u, 0.5 - 1.5 * u); L.push([[K0[0] + w[0] * KS, K0[1] + w[1] * KS - 0.012, K0[2] + w[2] * KS], [x * 0.9, 1 - 0.35 * u, -0.45 - 0.6 * u], KS * (1.9 + 0.5 * Math.sin(k * 1.9) - 0.4 * u), KS * 0.25, BB3.head]); }
    for (let k = 0; k < 4; k++) L.push([gmoHaut3(Q, J.neckY - 0.06 - k * 0.09, Math.PI + 0.12 * Math.sin(k * 5), -0.02), [0.2 * Math.sin(k * 3), 1, -0.75], 0.27 - 0.035 * k, 0.042, BB3.chest]);
    gmoFlammen3(Q, 'm', L);
  }
}));
// Blutdämon: hager, lange Hörner nach hinten, zerschlissene Flügel, Knochendornen
gmoReg3('blutdaemon', 'daemon', Object.assign({}, GMO_DAEMON3, {
  h: 2.06, risse: 0.35, hoerner: 'rueck', hufe: 0, skin: '#6a121e', skinTop: '#b03846', skinD: '#1c0408', skinF: '#4c0c16', skinB: '#8a2632', eye: '#ff5a5a', lava: '#ff2a3a', lavaHi: '#ff9a9a', horn: '#c8baa0', hornTip: '#f4ecd8', claw: '#e4d8bc', krallen: '#e4d8bc', nagel: '#c8baa0',
  wingBone: '#3a0a12', wingTop: '#8a2a34', mem: '#240409', memB: '#40080f', memEdge: '#8a1420', durch: '#a01826', schurz: '#1e1014', schurzTop: '#4a2a30', bahn: '#4a0a14', bahnRand: '#120408', band: '#c0b294', bandTop: '#f0e6cc', bandGlanz: 0.3, bandKante: null, schnalle: null,
  zusatz(Q) {
    gmoFluegel3(Q, { torn: 1 });
    gmoSchwanz3(Q, 'dorn');
    gmoRueckgrat3(Q, 0.2, 0.036, 8);
    gmoDornen3(Q, 0.24);
    gmoKnochenkette3(Q);
  }
}));
// Glutteufel: kleiner und flinker, große Ohren, steile Hörner, Flamme auf der Stirn
gmoReg3('i_feuerimp', 'daemon', Object.assign({}, GMO_DAEMON3, {
  gestalt: 'teufel', h: 1.92, risse: 0.7, hoerner: 'steil', regler: 'teufel', hufe: 0, stulpe: 0, augeK: 0.13, skin: '#cc5424', skinTop: '#ffa85e', skinD: '#481404', skinF: '#a63c14', skinB: '#ee8a48', eye: '#fff6a0', lava: '#ffc23a', lavaHi: '#fff6c0', horn: '#2a140c', hornTip: '#c87838', fussCol: '#a63c14',
  wingBone: '#7a2410', wingTop: '#e07a3a', mem: '#6a1c0c', memB: '#9a3414', memEdge: '#ff9a3a', durch: '#ff9a3a', schurz: '#4a2414', schurzTop: '#8a5230', bahn: '#5a1a0c', bahnRand: '#e08a3a',
  zusatz(Q) {
    gmoOhren3(Q, 1.5, 0.42);
    gmoFluegel3(Q, { k: 0.74 });
    gmoSchwanz3(Q, 'flamme', 0.06);
    gmoRueckgrat3(Q, 0.09, 0.028, 6);
    gmoSchopf3(Q, 1.5);
  }
}));
// Aschedämon: verkohlte Kruste, aus der die Glut bricht, ein Horn abgebrochen
gmoReg3('i_aschedaemon', 'daemon', Object.assign({}, GMO_DAEMON3, {
  h: 2.08, risse: 1, hautDunkel: 0.7, hoerner: 'widder', hornAb: 1, skin: '#4c403c', skinTop: '#94857c', skinD: '#140e0c', skinF: '#38302c', skinB: '#60524c', eye: '#ffb04a', lava: '#ff6a1a', lavaHi: '#ffc87a', horn: '#1e1a18', hornTip: '#7c7068', fur: '#1c1614', furTop: '#4a3e38',
  wingBone: '#2e2622', wingTop: '#7a6a60', mem: '#1e1614', memB: '#322622', memEdge: '#c8501e', durch: '#e0601e', vein: '#ff6a1a', schurz: '#2a2422', schurzTop: '#5a504a', bahn: '#3a1a10', bahnRand: '#14100e', band: '#3a3230', bandTop: '#7a6e68', bandKante: '#c8501e',
  zusatz(Q) {
    gmoFluegel3(Q, { torn: 1, k: 0.86 });
    gmoSchwanz3(Q);
    gmoRueckgrat3(Q, 0.14, 0.05, 6);
    gmoDornen3(Q, 0.2);
  }
}));
// Schattendämon: dunkles Violett, lange Hörner, Adern aus Schattenlicht in den Flügeln
gmoReg3('schattendaemon', 'daemon', Object.assign({}, GMO_DAEMON3, {
  h: 2.12, risse: 0.55, hoerner: 'rueck', skin: '#3c2c54', skinTop: '#7c66a8', skinD: '#100818', skinF: '#2a1e3e', skinB: '#52406e', eye: '#f0d0ff', lava: '#b45aff', lavaHi: '#ecd0ff', horn: '#140e1c', hornTip: '#8a70b0', hoof: '#0e0a14', fur: '#1c1428', furTop: '#4c3c6c',
  wingBone: '#2a1c40', wingTop: '#6c549c', mem: '#1a1030', memB: '#2c1c4a', memEdge: '#8450c8', durch: '#8450c8', vein: '#b45aff', belt: '#1a1422', schnalle: '#9a86c0', schurz: '#221a30', schurzTop: '#4c4068', bahn: '#1c1030', bahnRand: '#7a4ac0', band: '#241c34', bandTop: '#6a5a8c', bandKante: '#7a5ab0',
  zusatz(Q) {
    gmoFluegel3(Q, { k: 0.92 });
    gmoSchwanz3(Q, 'dorn');
    gmoRueckgrat3(Q, 0.13, 0.034);
    gmoDornen3(Q, 0.2);
  }
}));
// Gargoyles: lebender Stein, Schnauze mit Hauern, gedrungen; Kamm auf der Stirn, Risse mit schwachem Licht
const GMO_GARGOYLE3 = {
  gestalt: 'gargoyle', kopf: 'gargoyle', haut: 'stein', h: 1.94, risse: 0.4, hoerner: 'stein',
  skin: '#70737c', skinTop: '#b0b5bf', skinD: '#26282e', skinF: '#565961', skinB: '#83868f', eye: '#a8e0ff', lava: '#7ac8ff', lavaHi: '#e0f6ff', tooth: '#d8d6ce', horn: '#4c4e56', hornTip: '#a4a8b2', claw: '#32343a', krallen: '#32343a', nagel: '#32343a',
  wingBone: '#565962', wingTop: '#a4a8b2', mem: '#4a4d56', memB: '#5e626c', memEdge: '#8e95a4', durch: '#8e95a4', belt: '#3a3c42', schurz: '#4c4f58', schurzTop: '#8a8e98', schurzL: 0.3, moss: '#5c6e40', moss2: '#8a9c5c',
  zusatz(Q) {
    const { AH, C } = Q;
    for (let k = 0; k < (Q.fern ? 3 : 5); k++) bsSpike3(AH, 0.66 - Math.abs(k - 1) * 0.08, 0.17, C.horn, Q.ort(0, 0.92 - k * k * 0.05, 0.34 - k * 0.42), [0, 1, -0.6], { bone: BB3.head, top: C.hornTip, shine: 0.3, seg: 5 });
    gmoOhren3(Q, 1.0, 0.34, { y: 0.16, w: 1.0 });
    gmoFluegel3(Q, { k: 0.84 });
    gmoSchwanz3(Q, 'dorn', 0.086);
    gmoRueckgrat3(Q, 0.15, 0.05, 6);
    gmoDornen3(Q, 0.18);
  }
};
gmoReg3('gargoyle', 'gargoyle', GMO_GARGOYLE3);
gmoReg3('i_gargoyle', 'gargoyle', Object.assign({}, GMO_GARGOYLE3, { hornAb: -1, skin: '#7c7668', skinTop: '#c0b8a4', skinD: '#2c281e', skinF: '#5f5a4d', skinB: '#8f887a', horn: '#5a5446', hornTip: '#b4ac98', wingBone: '#625c4e', wingTop: '#b4ac98', mem: '#544e42', memB: '#6a6354', memEdge: '#9a917c', durch: '#9a917c', schurz: '#5a5446', schurzTop: '#9a917c' }));
gmoReg3('schattengargoyle', 'gargoyle', Object.assign({}, GMO_GARGOYLE3, { h: 1.98, risse: 0.65, skin: '#383846', skinTop: '#72728c', skinD: '#0e0e16', skinF: '#282834', skinB: '#4a4a5c', eye: '#b0b8ff', lava: '#7a86ff', lavaHi: '#dce0ff', horn: '#1c1c26', hornTip: '#6c6c88', claw: '#101018', krallen: '#101018', nagel: '#101018', wingBone: '#262632', wingTop: '#66667e', mem: '#1c1c28', memB: '#2a2a3a', memEdge: '#5460b8', durch: '#5460b8', vein: '#7a86ff', belt: '#1c1c24', schurz: '#22222e', schurzTop: '#50506a' }));
// Glutwicht: der Kopf fast so groß wie der Leib, riesige Ohren, kleine Flügel, Flamme auf dem Scheitel
gmoReg3('turm_glutwicht', 'wicht', Object.assign({}, GMO_DAEMON3, {
  gestalt: 'wicht', h: 1.02, risse: 0.8, hoerner: 'kurz', regler: 'wicht', hufe: 0, stulpe: 0, augeK: 0.185, wut: 0.22, skin: '#c44a20', skinTop: '#ff9a54', skinD: '#3c1004', skinF: '#983412', skinB: '#e8803e', eye: '#fff6a0', lava: '#ffc23a', lavaHi: '#fff6c0', horn: '#2a140c', hornTip: '#b87040', krallen: '#1c0c08', fussCol: '#7a2a10',
  wingBone: '#5c1c0c', wingTop: '#c8602c', mem: '#4c140a', memB: '#7a2810', memEdge: '#ff8a3a', durch: '#ff8a3a', belt: null,
  zusatz(Q) {
    gmoOhren3(Q, 1.7, 0.5, { w: 1.28 });
    gmoFluegel3(Q, { k: 0.52 });
    gmoSchwanz3(Q, 'flamme', 0.05);
    gmoSchopf3(Q, 1.35);
  }
}));
