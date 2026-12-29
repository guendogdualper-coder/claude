// Bosse in 3D, Paket 2 (seit 14.81; Baukasten und Animation in bosse3d.js, Paket 1 in bosse3d-modelle.js):
// Weltendrache Ignar (Karte 9), Abaddor (Höllenthron), die Wächter des Höllenthrons, die Endbosse der Lv-60- und
// Lv-80-Instanzen und die Kristallseherin Vaelith (Kristallkaverne). Je Boss ein eigener Bauplan passend zu seinem
// Wesen, oder eine eigene Abwandlung eines Bauplans mit eigenen Farben, eigenem Kopf, Zubehör und eigener Waffe.
// Alle Maße im Modell; worldH bestimmt die Grundgröße, der Kampfkreis (Treffer, Reichweiten) bleibt unverändert.

MON3_BUILD.ignar = (b) => grossdrache3(b, 'ignar', GDR_IGNAR3);
MON3_BUILD.vulkhar = (b) => grossdrache3(b, 'vulkhar', GDR_VULKHAR3);
const BS_DRAKE_BOSS3 = { kind: 'drake', drake: true, melee: ['bite', 'claw', 'maul', 'bite', 'tail', 'fluegel'], blob: 1.7, dome: 1.6, pts: GDR_PTS3, deathPts: ['core', 'mouth', 'back', 'tail'], skyAt: 'sky', gait: 0.8, jawOpen: 0.7, tailUp: 0.05 };
BOSS3.ignar = Object.assign({}, BS_DRAKE_BOSS3, {
  fx: 'feuer', emi: [0.06, 0.02, 0.0],
  // Glut tropft aus dem Maul, Funken steigen aus den Magmaadern und der Schwanzkeule
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.ignar, 'mouth', _b3P);
    for (let i = 0; i < 3; i++) {
      const v = (t * 1.1 + i / 3) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.1) * 0.12, _b3P.y - v * 1.4, _b3P.z, 0.25 * (1 - v * 0.5), 'disc', i % 2 ? th.mid : th.core, 0.85 * (1 - v));
    }
    bsSprite3(h, _b3P.x, _b3P.y, _b3P.z, 0.9, 'flame', th.mid, 0.35 + 0.15 * Math.sin(t * 7));
    for (const pn of ['back', 'tail']) {
      bsPtA3(a, BOSS3.ignar, pn, _b3P);
      for (let i = 0; i < 3; i++) {
        const v = (t * 0.7 + i / 3 + (pn === 'tail' ? 0.5 : 0)) % 1;
        bsSprite3(h, _b3P.x + Math.sin(i * 2.7 + t * 0.3) * 0.7, _b3P.y + v * 2.2, _b3P.z + Math.cos(i * 1.9) * 0.7, 0.2, 'spark', th.core, 0.9 * (1 - v));
      }
    }
  }
});
BOSS3.vulkhar = Object.assign({}, BS_DRAKE_BOSS3, {
  fx: 'glut', emi: [0.07, 0.03, 0.02],
  // Rauch steigt aus den Glutrissen, Asche rieselt
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.vulkhar, 'back', _b3P);
    for (let i = 0; i < 5; i++) {
      const v = (t * 0.32 + i / 5) % 1;
      bsSmoke3(h, _b3P.x + Math.sin(i * 2.3) * 0.9, _b3P.y - 0.3 + v * 2.4, _b3P.z + Math.cos(i * 1.7) * 1.2, 0.7 + v * 1.4, '#2a2624', 0.35 * Math.sin(Math.PI * v));
      if (i % 2) bsSprite3(h, _b3P.x + Math.sin(i * 1.3) * 0.6, _b3P.y + v * 1.8, _b3P.z, 0.16, 'spark', th.mid, 0.8 * (1 - v));
    }
    bsPtA3(a, BOSS3.vulkhar, 'mouth', _b3P);
    const ph = (t * 0.4) % 1;
    if (ph < 0.5) bsSmoke3(h, _b3P.x, _b3P.y + ph * 0.5, _b3P.z + 0.1, 0.4 + ph * 1.2, '#3a302c', 0.3 * (1 - ph * 2));
  }
});

// ============================================================================================================
// Abaddor, der Höllenkaiser (Höllenthron): Teufel mit Dreizack – das Aussehen aus teufel.js (12.9) bleibt, gebaut
// jetzt auf dem Zweibeiner-Skelett der Endbosse (weich gewichteter Leib, Bocksbeine mit IK, Flügel aus Arm und Fingern
// mit doppelseitiger Flughaut statt der flachen Flügelplatte, Schwanz aus drei Gliedern), damit er wie Aelvyr atmet,
// läuft, zielt, brüllt, jeden Angriff mit eigener Pose zeigt und stirbt. Massiger roter Oberkörper mit Lavaadern und
// glühendem Höllenherz, Obsidian-Schulterpanzer mit Stacheln und Schädel, Klauenhände, Bocksbeine mit schwarzem Fell
// und gespaltenen Hufen, Lendenpanzer mit Schädelschnalle, kleiner Kopf mit spitzen Ohren, Kinnbart, glühenden
// Augenschlitzen, großen geschwungenen Hörnern, Flammenkrone und -mähne, Schwanz mit Spatenspitze, Dreizack aus
// Obsidian mit Goldbeschlag und drei glühenden Zinken. Zweite Form (v = 1): fast schwarze Haut mit hellen Glutrissen,
// sehniger, größere Flügel, lange glühende Klauen, brennende Zinken, etwas größer.
// ============================================================================================================
const BS_ABADDOR_J3 = {
  hipY: 1.12, hipX: 0.2, kneeY: 0.64, ankleY: 0.16, footL: 0.2, waistY: 1.38, chestY: 1.66, shY: 2.0, shX: 0.52, neckY: 2.08,
  headY: 2.16, headZ: 0.1, hunch: 0.1, upper: 0.48, fore: 0.45, hand: 0.17, armOut: 0.09, jaw: [-0.04, 0.05],
  tail: [[0, 1.06, -0.2], [0, 0.76, -0.62], [0, 0.46, -1.02]], wing: [0.18, 1.9, -0.22], cape: [[0, 1.98, -0.28], [0, 1.1, -0.35]], bat: 1
};
const BS_ABADDOR_P3 = bsBipJ3(BS_ABADDOR_J3);
const BS_ABADDOR_G3 = bsLerp3(BS_ABADDOR_P3[-1].W, BS_ABADDOR_P3[-1].Hd, 0.5);
const BS_ABADDOR_PTS3 = {
  mouth: [BB3.jaw, [0, 2.2, 0.3]], core: [BB3.chest, [0, 1.78, 0.36]], back: [BB3.chest, [0, 1.95, -0.3]], tail: [BB3.t3, [0, 0.3, -1.3]],
  emit: [BB3.haR, [BS_ABADDOR_G3[0], BS_ABADDOR_G3[1], BS_ABADDOR_G3[2] + 1.55]], weapon: [BB3.haR, [BS_ABADDOR_G3[0], BS_ABADDOR_G3[1], BS_ABADDOR_G3[2] + 1.55]],
  sky: [BB3.haR, [BS_ABADDOR_G3[0], BS_ABADDOR_G3[1], BS_ABADDOR_G3[2] + 1.55]], crown: [BB3.head, [0, 2.48, 0.12]]
};
function bsAbaddor3(b, v) {
  const F = v === 1;
  const id = F ? 'abaddor2' : 'abaddor';
  const A = adder(b, null);
  const J = BS_ABADDOR_J3, P = BS_ABADDOR_P3;
  const T0 = F ? TEUFEL3F : TEUFEL3;
  const C = Object.assign({}, T0, {
    skinTop: F ? '#5a1418' : '#c8402f', claw: F ? '#120608' : '#2a1414', tooth: '#f4ecd8', bone: '#e8dcc0',
    hautArt: 'glutrisse', hautMass: 1.35, hautKraft: 0.55, hautDunkel: 0.45, risse: F ? 1 : 0.7, durch: F ? '#ff5a1a' : '#c8402a',
    wingBone: F ? '#1a0608' : '#3a0c10', wingTop: F ? '#4a1014' : '#6a1a1e', mem: T0.wing, memB: F ? '#3a080c' : '#5a1418', memEdge: F ? '#8a2410' : '#7a2418', vein: F ? '#ff6a1a' : T0.lava
  });
  const { rig } = bsBipRig3(J);
  const W = F ? 0.86 : 1;
  const rows = [[1.0, 0, 0.24 * W, 0.18, 0.19], [1.12, 0, 0.29 * W, 0.21, 0.2], [1.3, 0.03, 0.27 * W, 0.21, 0.17], [1.48, 0.06, 0.33 * W, 0.24, 0.19], [1.66, 0.08, 0.44 * W, 0.27, 0.22], [1.84, 0.09, 0.5 * W, 0.24, 0.23], [1.98, 0.09, 0.42 * W, 0.18, 0.2], [2.07, 0.1, 0.14, 0.1, 0.11], [2.14, 0.1, 0.09, 0.075, 0.075]];
  bsBipBody3(id, A, J, P, { neu: 1, hand: 0.105, C, rows, risseAb: 1.2, arm: [0.17 * W, 0.155 * W, 0.11, 0.12 * W, 0.085], leg: [0.2, 0.17, 0.11, 0.1, 0.075], legCol: C.fur, shade: 0.3 });
  // Höllenherz: glühender Kristall im Brustbein, von Obsidianzacken gefasst
  bsGem3(A, C.lavaHi, [0, 1.8, 0.37 * W], [0.06, 0.095, 0.045], null, BB3.chest);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    bsSpike3(A, 0.08, 0.022, C.obs, [Math.cos(a) * 0.085, 1.8 + Math.sin(a) * 0.1, 0.34 * W], [Math.cos(a), Math.sin(a), 0.6], { bone: BB3.chest, shine: 0.9 });
  }
  for (let k = 0; k < 5; k++) bsSpike3(A, 0.15 - k * 0.012, 0.04, C.obs, [0, 2.0 - k * 0.1, -0.24 + k * 0.01], [0, 0.4, -1], { bone: k < 3 ? BB3.chest : BB3.spine, shine: 0.9 });
  // --- Lendenpanzer: Gürtel, Schädelschnalle, Stofflatz, Seitenplatten ---
  A(torus3(0.27, 0.04, Math.PI * 2, 5, 22), C.obs, { bone: BB3.pelvis, p: [0, 1.13, 0.01], r: [Math.PI / 2, 0, 0], s: [1.05, 0.85, 1.05], shine: 0.9 });
  A(torus3(0.28, 0.014, Math.PI * 2, 4, 22), C.gold, { bone: BB3.pelvis, p: [0, 1.165, 0.01], r: [Math.PI / 2, 0, 0], s: [1.05, 0.85, 1.05], shine: 1 });
  bkoKopf3(A, 'schaedel', [0, 1.13, 0.27], 0.062, bkoKnochenC3(C), { klein: 1, nr: () => BB3.pelvis });
  for (const sz of [1, -1]) bsSheetAdd3(b, A, bsSheet3(id + 'latz' + sz, 4, 6, (u, w) => [(u - 0.5) * 0.24 * (1 - 0.15 * w), 1.1 - w * 0.5, sz * (0.21 + 0.05 * w)], () => [[BB3.pelvis, 1]], (u, w, s) => (w > 0.88 ? C.gold : s > 0 ? C.cloth : darker(C.cloth, 0.3))), false);
  for (const sx of [-1, 1]) A(cap3(0.17, Math.PI * 0.45, 0, Math.PI * 2, 10, 4), C.obs, { bone: BB3.pelvis, p: [sx * 0.24, 1.1, 0.0], s: [0.9, 1.1, 1.2], r: [0, 0, sx * 0.5], shine: 0.9, top: C.obsL, topK: 0.4 });
  // --- Bocksbeine: Fellschenkel, Sprunggelenk nach hinten, gespaltene Hufe ---
  for (const sx of [-1, 1]) {
    const [tb, sb, fb2] = bsLegB3(sx);
    const Q = P[sx];
    // Fellstulpen an Knie und Fessel, gespaltene Hufe
    const KF = [];
    for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, d = [Math.sin(a), 0, Math.cos(a)]; KF.push([[Q.K[0] + d[0] * 0.105, Q.K[1] + 0.06, Q.K[2] + d[2] * 0.11], [d[0] * 0.4, -1, d[2] * 0.4], d, 0.17, 0.045, sb]); }
    bkoFell3(A, KF, C.fur, lighter(C.fur, 0.18));
    bkoHuf3(A, sx, Q.A, 0.09, C);

  }
  // --- Arme: Obsidianschienen, Schulterpanzer mit Stacheln (links ein Schädel), Klauenhände ---
  for (const sx of [-1, 1]) {
    const [ub, fb, hb2] = bsArmB3(sx);
    const S = P[sx].S;
    const D = [S[0] + sx * 0.05, S[1] + 0.06, S[2]];
    bkoSchulter3(A, sx, S, P[sx].E, 0.215, C, { col: C.obs, top: C.obsL, kante: C.gold, glut: C.lava, dornen: 1, dornCol: C.obs });
    if (sx > 0) {
      A(ball(10), C.bone, { bone: ub, p: [D[0] + sx * 0.08, D[1] + 0.03, D[2] + 0.2], s: [0.07, 0.075, 0.065], shine: 0.3 });
      for (const ex of [-0.024, 0.024]) A(sphere3(0.017, 6, 4), C.lava, { bone: ub, p: [D[0] + sx * 0.08 + ex, D[1] + 0.04, D[2] + 0.26], mat: 'glow' });
    }
    const m = bsLerp3(P[sx].E, P[sx].W, 0.6);
    bkoStulpe3(A, fb, bsLerp3(P[sx].E, P[sx].W, 0.3), bsLerp3(P[sx].E, P[sx].W, 0.9), 0.122 * W, 0.098 * W, { col: C.obs, top: C.obsL, kante: C.gold, shine: 0.8, haut: 0, riemen: [0.5] });
    for (const dz of [-0.04, 0.05]) bsSpike3(A, 0.13, 0.026, C.obs, [m[0] + sx * 0.1, m[1], m[2] + dz], [sx, 0.15, -0.3], { bone: fb, shine: 0.9 });
    bsHand3(A, sx, P, 0.105, C.skin, { neu: 1, C, top: C.skinTop, claw: F ? '#120608' : C.skinD });
    if (F) {
      // zweite Form: lange, glühende Klauen
      const c = bsLerp3(P[sx].W, P[sx].Hd, 0.45);
      for (let k = 0; k < 4; k++) bsSpike3(A, 0.24, 0.022, '#ff6a2a', [c[0] + sx * 0.03, c[1] - 0.16, c[2] + (k - 1.5) * 0.05 + 0.05], [0, -1, 0.7], { bone: hb2, mat: 'glow', noShadow: true });
    }
  }
  // --- Kopf: kantig, Kinnbart, Augenschlitze, spitze Ohren, Hörner, Flammenkrone und -mähne ---
  const hb = BB3.head, jb = BB3.jaw;
  const hc = [0, 2.28, 0.14];
  // seit 16.78 ein Gesicht aus einem Stück, Kinnbart in Strähnen
  const DS = 0.152, D0 = [0, hc[1] - 0.012, hc[2]], AH = bsLocal3(b, D0, 0, 0, 0, DS), ort = bkoKopf3(A, 'daemon', D0, DS, C, { haut: 0.7, haar: null });
  bkoAugen3(AH, ort, C.eye, { s: 0.115, wut: 0.38, dunkel: '#1a0606' });
  bkoZaehne3(AH, ort, C.tooth, { breit: 0.5 });
  AH(ball(8), C.lava, { bone: jb, p: ort(0, -0.56, 0.5), s: [0.3, 0.07, 0.34], mat: 'glow', noShadow: true });
  for (const sx of [-1, 1]) bsSpike3(AH, 0.26, 0.05, C.tooth, ort(sx * 0.17, -0.42, 0.95), [sx * 0.05, -1, 0.12], { bone: hb, seg: 5, noShadow: true });
  bkoStraehnen3(A, Array.from({ length: 7 }, (_, k) => { const x = (k - 3) * 0.085, w = ort(x, -0.94, 0.86 - 0.8 * x * x); return { p: [w[0] * DS, D0[1] + w[1] * DS, D0[2] + w[2] * DS], d: [x * 0.4, -1, 0.35], l: DS * (1.5 - Math.abs(k - 3) * 0.24), b: DS * 0.1, bone: jb, ton: bkoZufall3(k), w: 0.1 }; }), { col: '#140a0a', hell: '#3a2220', schwer: 0.1, mitte: [0, D0[1], D0[2] - 0.1] });
  for (const sx of [-1, 1]) {
    const hp = [[sx * 0.06, hc[1] + 0.09, hc[2] + 0.05], [sx * 0.16, hc[1] + 0.23, hc[2]], [sx * 0.29, hc[1] + 0.32, hc[2] - 0.12], [sx * 0.4, hc[1] + 0.4, hc[2] - 0.08], [sx * 0.44, hc[1] + 0.55, hc[2] + 0.05]];
    A(tube3(hp, 0.055, 0.006, 26, 10), C.horn, { bone: hb, shine: 0.7, top: C.hornTip, topK: 0.35 });
    A(sphere3(F ? 0.035 : 0.014, 6, 4), C.lavaHi, { bone: hb, p: hp[4], mat: 'glow' });
  }
  // Flammenkrone und -mähne: Zungen von der Stirn bis in den Nacken
  const FL = [];
  for (let k = 0; k < 22; k++) {
    const u = k / 21, a = (k % 3 - 1) * 0.055 + 0.02 * Math.sin(k * 2.3), y = hc[1] + 0.13 - 0.02 * u - 0.17 * u * u * u;
    FL.push([[a, y, hc[2] + 0.085 - 0.23 * u], [a * 3, 1 - 0.75 * u, -0.25 - 0.9 * u], (F ? 0.3 : 0.21) + 0.07 * Math.sin(k * 1.7), 0.027]);
  }
  bkoFlammen3(A, FL, C, hb, { mitte: [0, hc[1] - 0.3, hc[2]], schwer: -0.12 });
  // --- Flügel: riesige Fledermausflügel (zweite Form größer, mit brennenden Adern) ---
  for (const sx of [1, -1]) bsWing3(b, A, id, sx, J, C, { k: F ? 1.75 : 1.45 });
  // --- Schwanz mit Spatenspitze ---
  const tw = bsChain3([[BB3.pelvis, [0, 1.08, -0.05]], [BB3.t1, J.tail[0]], [BB3.t2, J.tail[1]], [BB3.t3, J.tail[2]], [BB3.t3, [0, 0.3, -1.35]]]);
  const tpts = [[0, 1.08, -0.12], [0, 1.0, -0.25], [0, 0.74, -0.64], [0, 0.44, -1.02], [0, 0.3, -1.33]];
  A(bsSkin3(id + ':schwanz' + GEO3_LOD, tubeProfile3(tpts, [0.085, 0.075, 0.055, 0.04, 0.022], 18, 8), tw), C.skin, { top: C.skinTop, shade: 0.25, shadowExact: true });
  A(bsBlade3('spaten', [[0, 0.0], [0.14, 0.1], [0.3, 0.0], [0.14, -0.1]], 0.025, 0.008), C.obs, { bone: BB3.t3, p: [0, 0.3, -1.33], r: [0.35, Math.PI, 0], shine: 0.9 });
  bsGem3(A, C.lava, [0, 0.31, -1.42], [0.04, 0.025, 0.06], null, BB3.t3);
  // --- Dreizack in der rechten Klaue: Obsidianschaft, Goldbänder, Gabel mit drei glühenden Zinken ---
  const G = BS_ABADDOR_G3, hbR = BB3.haR;
  const Z = (dz, dx = 0, dy = 0) => [G[0] + dx, G[1] + dy, G[2] + dz];
  A(cyl3(0.03, 0.033, 2.2, 10), C.obs, { bone: hbR, p: Z(0.2), r: [Math.PI / 2, 0, 0], shine: 0.8 });
  for (const z of [-0.05, 0.12, 1.12]) A(cyl3(0.042, 0.042, 0.045, 10), C.gold, { bone: hbR, p: Z(z), r: [Math.PI / 2, 0, 0], shine: 1 });
  bsSpike3(A, 0.18, 0.035, C.obs, Z(-0.88), [0, 0, -1], { bone: hbR, shine: 0.9 });
  A(roundBox(0.42, 0.06, 0.06, 0.02), C.obs, { bone: hbR, p: Z(1.3), shine: 0.9, top: C.obsL, topK: 0.4 });
  A(roundBox(0.44, 0.07, 0.014, 0.005), C.gold, { bone: hbR, p: Z(1.27), shine: 1 });
  bsGem3(A, C.lavaHi, Z(1.3, 0, 0.045), [0.045, 0.03, 0.06], null, hbR);
  bsSpike3(A, 0.52, 0.042, C.obs, Z(1.32), [0, 0, 1], { bone: hbR, shine: 0.9 });
  bsSpike3(A, 0.44, 0.016, C.lava, Z(1.34, 0, 0.03), [0, 0, 1], { bone: hbR, mat: 'glow', noShadow: true });
  for (const sx of [-1, 1]) {
    const pts = [Z(1.3, sx * 0.17), Z(1.4, sx * 0.25), Z(1.6, sx * 0.24), Z(1.76, sx * 0.19)];
    A(tube3(pts, 0.036, 0.005, 16, 7), C.obs, { bone: hbR, shine: 0.9 });
    A(tube3(pts.map(([x, y, z]) => [x, y + 0.028, z]), 0.013, 0.003, 16, 5), C.lava, { bone: hbR, mat: 'glow' });
    bsSpike3(A, 0.09, 0.02, C.obs, Z(1.52, sx * 0.24), [sx * 0.5, 0, -1], { bone: hbR, shine: 0.9 });
  }
  if (F) for (let k = 0; k < 3; k++) bsSpike3(A, 0.25, 0.05, k % 2 ? C.lava : '#ff3a1a', Z(1.72, (k - 1) * 0.19), [(k - 1) * 0.2, 0, 1], { bone: hbR, mat: 'glow', noShadow: true });
  const res = bsRes3('abaddor', rig, J, 2.85, F ? 9.0 : 8.2);
  res.form2 = F;
  return res;
}
MON3_BUILD.abaddor = (b, v) => bsAbaddor3(b, v === 1 ? 1 : 0);

// ============================================================================================================
// Herrinnen (schwebende Zauberinnen im langen Gewand): Frostkönigin Hjelda (Gletschergruft), Aelthys, Herrin der Spiegel
// (Spiegelgruft), Kristallseherin Vaelith (Kristallkaverne) und Lilith, Hexe der Asche (Höllenthron)
// Schlanker Frauenkörper, Gewand bis zum Boden (schwebt knapp darüber), Ärmel, Gesicht mit leuchtenden Augen, langes
// Haar, Umhang (doppelseitig). Hjelda: eisblaue Haut, weißes Haar, hohe Krone aus Eiszacken, Eiskristalle auf den
// Schultern, Eiskante am Saum, Frostmantel, Zepter mit Eiskristall. Aelthys: Gewand aus Spiegelglas, Krone aus
// Kristallsplittern, Schleier, Spiegelscheiben als Heiligenschein, Stab mit Spiegel. Vaelith: Kapuze, drittes Auge,
// Kristalle wachsen aus Schultern und Rücken, Kristallkugel in beiden Händen. Lilith: aschgraue Lumpen, glühende
// Risse, kleine Hörner, schwarzes Haar mit Glutspitzen, Räucherstab mit Glutschädel.
// ============================================================================================================
const BS_SORC_J3 = {
  hipY: 1.05, hipX: 0.13, kneeY: 0.58, ankleY: 0.12, footL: 0.18, waistY: 1.3, chestY: 1.52, shY: 1.79, shX: 0.235, neckY: 1.88,
  headY: 1.97, headZ: 0.05, hunch: 0.03, upper: 0.42, fore: 0.38, hand: 0.13, armOut: 0.07, jaw: [-0.04, 0.05],
  cape: [[0, 1.86, -0.2], [0, 0.9, -0.38]]
};
const BS_SORC_P3 = bsBipJ3(BS_SORC_J3);
const BS_SORC_G3 = bsLerp3(BS_SORC_P3[-1].W, BS_SORC_P3[-1].Hd, 0.5);
const BS_SORC_PTS3 = {
  mouth: [BB3.jaw, [0, 2.0, 0.18]], core: [BB3.chest, [0, 1.56, 0.22]], back: [BB3.chest, [0, 1.85, -0.2]], crown: [BB3.head, [0, 2.32, 0.05]],
  emit: [BB3.haR, [BS_SORC_G3[0], BS_SORC_G3[1], BS_SORC_G3[2] + 1.05]], weapon: [BB3.haR, [BS_SORC_G3[0], BS_SORC_G3[1], BS_SORC_G3[2] + 1.05]],
  sky: [BB3.haR, [BS_SORC_G3[0], BS_SORC_G3[1], BS_SORC_G3[2] + 1.05]], hand: [BB3.haL, BS_SORC_P3[1].Hd]
};
function bsSorc3(b, id, V) {
  // seit 16.79: geschlossenes Mieder auf einem Leib aus einem Stück, Kleid mit Unter- und Oberrock, Schärpe, Trompetenärmel,
  // Umhang und Kapuze mit gerechneten Falten (js/bosse3d-gewand.js), Frauengesicht, langes Haar, geschliffene Kristalle
  const A = adder(b, null), fern = GEO3_LOD < 1;
  const J = BS_SORC_J3, P = BS_SORC_P3, C = Object.assign(V.cracks ? { hautArt: 'glutrisse', hautMass: 1.7, hautKraft: 0.3, hautDunkel: 0.28, risse: 0.35, lava: V.glow } : {}, V);
  const { rig } = bsBipRig3(J);
  const hb = BB3.head, jb = BB3.jaw, geist = V.wispHem, riss = V.torn ? 0.16 : 0, tal = darker(C.robe, 0.5), glocke = V.hood ? 0 : 1;
  const rows = [[0.95, 0, 0.19, 0.15, 0.16], [1.08, 0, 0.2, 0.15, 0.16], [1.2, 0.01, 0.17, 0.122, 0.126], [1.29, 0.015, 0.142, 0.103, 0.106], [1.4, 0.02, 0.153, 0.122, 0.11], [1.55, 0.03, 0.186, 0.148, 0.122], [1.68, 0.03, 0.208, 0.132, 0.128], [1.77, 0.03, 0.2, 0.098, 0.112], [1.83, 0.035, 0.125, 0.078, 0.086], [1.87, 0.038, 0.076, 0.066, 0.07], [1.93, 0.045, 0.066, 0.06, 0.062]];
  bkoHaut3(b, { C, hautStd: 0.35, hautKraft: 0.3 });
  const K0 = [0, 2.075, 0.06], KS = 0.116, AH = bsLocal3(b, K0, 0, 0, 0, KS);
  bgwMieder3(A, id, rows, { y1: 1.915, y0: 1.24, H: bkoHalb3(J), sX: J.shX, col: C.robe, kamm: C.robeTop, tal, ton: (u, v, f, c) => c.multiplyScalar(1.08 - 0.18 * hautStufe3(0.55, 0.95, v)), borte: { col: C.trim, r: 0.007, unten: 0, oben: 1 } });
  bgwHals3(A, id, K0, KS, J, C);
  const naht = (key, pts, r, col) => bkoZug3(A, id + ':naht' + key, pts, () => r, 14, 5, { col: () => col, gew: (v, p) => { const t = hautStufe3(1.34, 1.6, p.y); return [[BB3.spine, 1 - t], [BB3.chest, t]]; }, haut: 0, shine: 0.9, noShadow: true });
  // --- Kleid: Unterrock bis zum Boden, darüber der vorn offene Oberrock, Schärpe ---
  const T = glocke ? [[-0.25, 0, 0.6, 0.5, 0.6], [0.0, 0, 0.5, 0.42, 0.5], [0.16, 0, 0.415, 0.35, 0.41], [0.35, 0, 0.33, 0.28, 0.315], [0.58, 0, 0.268, 0.226, 0.245], [0.84, 0, 0.234, 0.186, 0.2], [1.04, 0, 0.21, 0.16, 0.172], [1.18, 0.01, 0.178, 0.13, 0.135], [1.29, 0.015, 0.148, 0.108, 0.112]]
    : [[-0.25, 0, 0.55, 0.46, 0.56], [0.0, 0, 0.485, 0.41, 0.485], [0.2, 0, 0.425, 0.362, 0.42], [0.42, 0, 0.355, 0.3, 0.34], [0.65, 0, 0.295, 0.247, 0.274], [0.88, 0, 0.243, 0.196, 0.212], [1.06, 0, 0.21, 0.161, 0.173], [1.2, 0.01, 0.177, 0.129, 0.134], [1.29, 0.015, 0.148, 0.108, 0.112]];
  if (geist && !fern) bgwRock3(A, id + ':nebel', T, { y1: 0.75, y0: -0.24, k: 0.9, n: 7, sat: 2.2, tief: 0.05, fetzen: 0.45, zungen: 1, nu: 64, nv: 10, col: C.hem, kamm: C.hemTop, tal: mixColor(C.hem, C.robe, 0.5), schatten: 0 });
  bgwRock3(A, id + ':kleid', T, { y1: 1.28, y0: 0.03, n: 9, tief: (u, v) => 0.05 * (0.1 + 0.9 * v * v), schleppe: 0.12, col: C.robe, kamm: C.robeTop, tal, ende: C.hem, endeV: geist ? 0.5 : 0.72, endeK: geist ? 0.9 : 0.5, fetzen: geist ? 0.3 : riss, zungen: geist, innen: darker(C.robe, 0.55), borte: geist || V.torn ? null : { col: C.trim, r: 0.013 }, glut: V.cracks ? (u, v) => 0.75 * hautStufe3(0.35, 0.9, v) * hautStufe3(0.46, 0.62, gdrRausch3(Math.sin(u * BGW_TAU) * 1.6 + 4, v * 3, Math.cos(u * BGW_TAU) * 1.6)) : null });
  bgwRock3(A, id + ':oberrock', T, { y1: 1.275, y0: 0.14, k: 1.04, plus: 0.03, n: 7, sat: 1.4, tief: 0.042, spalt: (v) => 0.26 + 0.5 * v * v, schleppe: V.mantle ? 0.16 : 0.26, nu: 48, nv: 11, col: C.sleeve, kamm: C.robe, tal: darker(C.sleeve, 0.5), ende: geist ? C.hem : null, endeK: 0.6, innen: C.capeIn || darker(C.sleeve, 0.3), fetzen: geist ? 0.32 : riss * 1.4, zungen: geist, borte: V.torn ? null : { col: C.trim, r: 0.013, seiten: 1, unten: geist ? 0 : 1 } });
  bgwStoff3(A, id + ':schaerpe', (u, v) => { const x = (u - 0.5) * (0.105 + 0.05 * v), y = 1.25 - 0.8 * v - 0.05 * v * (1 - Math.abs(2 * u - 1)); return [x, y, bkoStuetz3(T, y, 1) + bkoStuetz3(T, y, 3) * 1.03 + 0.03 + 0.03 * v - 0.12 * x * x]; }, {
    nu: 6, nv: 10, falte: (u, v) => Math.sin(v * 9 + 1) * 0.4 * v, tief: 0.012, hin: [0, 0.8, 0], col: mixColor(C.trim, C.robe, 0.35), kamm: C.trim, tal: C.robe, innen: darker(C.robe, 0.3), borte: { col: C.trim, r: 0.008, seiten: 1 }, schatten: 0,
    gew: (u, v) => { const t = 0.3 * v; return [[BB3.pelvis, 1 - 2 * t], [BB3.thL, t], [BB3.thR, t]]; }
  });
  bgwGurt3(A, id, rows, 1.272, { h: 0.07, k: 1.06, plus: 0.026, col: C.trim, kamm: lighter(C.trim, 0.3), borte: { col: darker(C.trim, 0.25), r: 0.007, oben: 1 } });
  bgwBrosche3(A, [0, 1.24, 0.015 + bkoStuetz3(rows, 1.24, 3) * 1.1 + 0.036], [0, 0, 1], 0.036, C, BB3.spine);
  // --- Mieder: Borten vom Kragen zur Taille ---
  for (const sx of [-1, 1]) naht('v' + sx, [[1.885, 0.5], [1.8, 0.62], [1.68, 0.56], [1.5, 0.36], [1.32, 0.16]].map(([y, a]) => bsTorsoAt3(rows, y, sx * a, 1.03)), 0.008, C.trim);
  if (!V.hood) bgwBrosche3(A, bsTorsoAt3(rows, 1.83, 0, 1.08), [0, 0.35, 1], 0.026, C, BB3.chest);
  // --- Ärmel, Hände ---
  for (const sx of [-1, 1]) {
    bgwAermel3(A, id, sx, P, J, { r: [0.088, 0.076, 0.13], puff: 0.022, weit: geist ? 2.1 : 1.7, col: C.sleeve, kamm: C.robeTop, tal: darker(C.sleeve, 0.5), ende: geist ? C.hem : null, endeV: 0.6, innen: C.capeIn || darker(C.sleeve, 0.35), fetzen: geist ? 0.16 : riss * 0.7, zungen: geist, sat: sx, borte: V.torn ? null : { col: C.trim, r: 0.01 } });
    bgwUnterarm3(A, id, sx, P, C, 0.044, 0.032);
    bsHand3(A, sx, P, 0.05, C.skin, { neu: 1, C, top: C.skinTop, claw: V.claw || null, clawL: 0.04 });
  }
  // --- Schultern: Kristalle, Platten oder (unter der Kapuze) die Gugel ---
  for (const sx of [-1, 1]) {
    const [ub] = bsArmB3(sx), S = P[sx].S;
    if (V.shoulder === 'shard') for (const [dx, dy, dz, l, r, w, wz, i] of [[0.03, 0.06, 0.0, 0.34, 0.045, 0.42, 0.05, 0], [0.09, 0.02, -0.03, 0.25, 0.036, 0.9, -0.1, 1], [-0.03, 0.07, -0.05, 0.27, 0.036, 0.12, -0.35, 2], [0.06, 0.03, 0.07, 0.17, 0.028, 0.75, 0.5, 3], [0.03, 0.03, -0.1, 0.19, 0.03, 0.55, -0.7, 1]])
      bqoKristall3(A, [S[0] + sx * dx, S[1] + dy, S[2] + dz], new THREE.Vector3(sx * Math.sin(w), Math.cos(w), wz).normalize().toArray(), l, r, C, ub, i);
    else if (V.shoulder === 'plate') {
      bkoSchulter3(A, sx, S, P[sx].E, 0.108, C, { col: C.trim, top: lighter(C.trim, 0.35), kante: C.gemTop });
      for (let k = 0; k < 3; k++) bqoKristall3(A, [S[0] + sx * (0.05 + k * 0.025), S[1] + 0.115 - k * 0.02, S[2] - 0.055 + k * 0.05], new THREE.Vector3(sx * (0.5 + k * 0.12), 1, (k - 1) * 0.35).normalize().toArray(), 0.15 - k * 0.025, 0.024, C, ub, k);
    }
  }
  // --- Kopf ---
  if (V.mirrorFace) {
    // Ysolde: eine Spiegelscheibe, wo das Gesicht sein müsste
    A(ball(12), darker(C.mirror, 0.75), { bone: hb, p: [K0[0], K0[1], K0[2] - 0.01], s: [KS * 0.95, KS * 1.15, KS * 0.8], noShadow: true, haut: 0 });
    A(ball(16), C.mirror, { bone: hb, p: [K0[0], K0[1] + 0.005, K0[2] + KS * 0.62], s: [KS * 0.74, KS * 0.98, KS * 0.24], top: '#ffffff', topK: 0.55, shine: 1, haut: 0, noShadow: true });
    A(torus3(1, 0.07, BGW_TAU, 5, 26), C.trim, { bone: hb, p: [K0[0], K0[1] + 0.005, K0[2] + KS * 0.66], s: [KS * 0.76, KS * 1.0, KS * 0.8], shine: 1, haut: 0, noShadow: true });
    for (const sx of [-1, 1]) A(ball(8), C.glow, { eye: 1, bone: hb, p: [K0[0] + sx * KS * 0.3, K0[1] + KS * 0.12, K0[2] + KS * 0.83], s: [KS * 0.13, KS * 0.035, KS * 0.03], r: [0, 0, sx * 0.2], mat: 'glow', noShadow: true });
  } else {
    // V.hag (Hexe Morgrah): lange Hakennase, eingefallene Wangen, spitzes Kinn, Warzen
    const ort = bkoKopf3(A, 'frau', K0, KS, C, {
      haar: C.hair, haut: V.hag ? 0.75 : 0.26, muskel: V.hag ? 1 : 0.3, glanz: 0.14, lippe: V.hag ? darker(C.skin, 0.35) : mixColor(C.skin, V.cracks ? '#4a0a08' : '#8a2438', 0.5),
      regler: V.hag ? [[0, -0.14, 1.02, 0.2, 0.26, 0.3, 1.15, 1.5, 2.1, 0, -0.16, 0.22], [0.46, -0.32, 0.6, 0.24, 0.24, 0.3, 0.86, 1, 0.9, -0.05, 0, -0.08], [0, -0.82, 0.78, 0.24, 0.2, 0.3, 0.9, 1.2, 1.2, 0, -0.1, 0.2], [0.35, 0.3, 0.78, 0.4, 0.14, 0.24, 1, 1, 1.1, 0, -0.04, 0.08]] : null
    });
    bkoAugen3(AH, ort, C.eye, { s: 0.108, wut: V.hag || V.cracks ? 0.3 : 0.16, p: BKO_AUGEN.frau, dunkel: V.cracks ? '#0a0404' : '#141020' });
    if (!fern) for (const sx of [-1, 1]) AH(geo3('bgw:braue' + sx + (V.hag ? 'h' : ''), () => tubeProfile3([ort(sx * 0.14, V.hag ? 0.24 : 0.25, 0.97), ort(sx * 0.34, 0.335, 0.87), ort(sx * 0.56, 0.27, 0.66)].map((p) => [p[0], p[1], p[2] + 0.02]), V.hag ? [0.045, 0.05, 0.02] : [0.026, 0.032, 0.008], 6, 4)), mixColor(darker(C.hair, 0.3), C.skin, 0.25), { bone: hb, noShadow: true, haut: 0 });
    if (V.hag) for (const [x, y, z, r] of [[0.42, -0.3, 0.75, 0.055], [-0.2, -0.7, 0.92, 0.05], [0.09, -0.2, 1.3, 0.04]]) AH(ball(6), darker(C.skin, 0.2), { bone: y < -0.4 ? jb : hb, p: ort(x, y, z, y < -0.4 ? 1 : 0), s: r, noShadow: true });
    if (!V.hood) bgwHaar3(A, id, K0, KS, C, V.crown === 'crystal' ? { lang: 0.5, tief1: 0.16, weit: 0.17 } : { lang: 0.78 });
    bgwLocken3(A, id, K0, KS, rows, C, { innen: V.hood, lang: V.hag ? 0.3 : 0.5, vor: V.hood ? 0.055 : 0.03 });
    if (V.cracks || V.crown === 'aurora') bgwBrosche3(A, [K0[0], K0[1] + 0.052, K0[2] + KS * 0.97], [0, 0.35, 1], 0.012, C, hb);
  }
  // --- Kapuze oder Stehkragen ---
  if (V.hood) {
    bgwKapuze3(A, id, K0, KS, J, { col: C.robe, kamm: C.robeTop, tal, rand: C.trim, fetzen: V.torn, ende: V.torn ? C.hem : null, vor: V.hag ? 0.3 : 0.16 });
    if (V.gem && !V.hag && !V.mirrorFace) for (let k = 0; k < 7; k++) { const a = -1.05 + k * 0.35; bqoKristall3(A, [K0[0] + Math.sin(a) * KS * 1.12, K0[1] + (Math.cos(a) * 1.18 + 0.05) * KS, K0[2] + 0.72 * KS], new THREE.Vector3(Math.sin(a), Math.cos(a), 0.15).normalize().toArray(), KS * (0.42 + 0.3 * Math.cos(a)), KS * 0.1, C, hb, k); }
  } else bgwKragen3(A, id, J, { col: C.sleeve, kamm: C.robeTop, tal: darker(C.sleeve, 0.5), innen: C.capeIn || C.robe, rand: C.trim, h: 0.1, weit: 0.035 });
  // --- Kronen ---
  const reif = (y, r, z, col) => A(torus3(1, 0.1, BGW_TAU, 5, 24), col, { bone: hb, p: [0, y, z], r: [Math.PI / 2 - 0.16, 0, 0], s: [r, r * 1.06, r], shine: 1, haut: 0, noShadow: true });
  const zacke = (a, l, r, i, y, R, z, ausw) => bqoKristall3(A, [Math.sin(a) * R, y - Math.cos(a) * R * 0.16, z + Math.cos(a) * R * 1.06], new THREE.Vector3(Math.sin(a) * ausw, 1, Math.cos(a) * ausw).normalize().toArray(), l, r, C, hb, i);
  if (V.crown === 'ice') {
    // hohe Krone aus Eiszacken, vorn am höchsten
    reif(2.158, 0.116, 0.045, C.trim);
    for (let k = 0; k < 13; k++) { const a = (k / 13) * BGW_TAU, f = Math.max(0, Math.cos(a)); zacke(a, 0.1 + (k % 2 ? 0.04 : 0.2) * (0.35 + 0.65 * f) + (k ? 0 : 0.08), 0.019 + 0.008 * f, k, 2.16, 0.114, 0.045, 0.22); }
    bgwBrosche3(A, [0, 2.15, 0.175], [0, 0.2, 1], 0.02, C, hb);
  } else if (V.crown === 'crystal') {
    // Reif mit Splittern über der Stirn, dahinter ein Schleier bis auf den Rücken
    reif(2.152, 0.117, 0.045, C.trim);
    for (let k = 0; k < 9; k++) { const a = ((k - 4) / 4) * 1.5, m = Math.abs(k - 4); zacke(a, m % 2 ? 0.1 - m * 0.008 : 0.23 - m * 0.035, m % 2 ? 0.013 : 0.018, k, 2.155, 0.116, 0.045, 0.55); }
    bgwBrosche3(A, [0, 2.145, 0.176], [0, 0.2, 1], 0.017, C, hb);
    bgwStoff3(A, id + ':schleier', (u, v) => { const a = (u - 0.5) * 2.5, R = 0.152 + 0.15 * v + 0.035 * Math.sin(v * 3); return [Math.sin(a) * R, 2.2 - 1.0 * v - 0.02 * Math.cos(a), 0.025 - Math.cos(a) * R * (0.95 + 0.3 * v)]; }, {
      nu: 22, nv: 9, falte: bgwFalten3(4, 1.1), tief: (u, v) => 0.004 + 0.03 * v, hin: [0, 1.7, 0.1], col: C.veil, kamm: '#ffffff', tal: mixColor(C.veil, C.robe, 0.6), innen: mixColor(C.veil, C.robe, 0.4), ende: C.robe, endeK: 0.4, fetzen: geist ? 0.3 : 0, borte: geist ? null : { col: C.trim, r: 0.006, seiten: 1 }, haut: 0.2, schatten: 0,
      gew: (u, v) => { const t = hautStufe3(0.12, 0.6, v); return [[hb, 1 - t], [BB3.chest, t * (1 - 0.4 * v)], [BB3.c1, t * 0.4 * v]]; }
    });
  } else if (V.crown === 'aurora') {
    // Bögen aus Nordlicht über dem Kopf (drei Farben), Reif mit Steinen
    reif(2.155, 0.116, 0.045, C.trim);
    C.aurora.forEach((col, k) => A(geo3('bgw:bogen' + k + (fern ? 'f' : ''), () => tubeProfile3(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI, R = 0.19 + k * 0.055; return [Math.cos(a) * R, Math.sin(a) * R * 1.15, -0.05 * Math.sin(a) + 0.02 * Math.sin(i * 1.7 + k)]; }), [0.002, 0.012, 0.016, 0.018, 0.019, 0.018, 0.016, 0.012, 0.002], 24, 5)), col, { bone: hb, p: [0, 2.13 + k * 0.01, 0.0 - k * 0.03], r: [-0.25, 0, 0], mat: 'glow', noShadow: true }));
    for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.5; zacke(a, 0.13 - Math.abs(k - 2) * 0.03, 0.017, k, 2.158, 0.116, 0.045, 0.2); }
  } else if (V.crown === 'horns') {
    // geschwungene Hörner mit Wachstumsringen, dazwischen ein Dornenreif
    for (const sx of [-1, 1]) bkoZug3(A, id + ':horn' + sx, [[sx * 0.065, 2.155, 0.09], [sx * 0.13, 2.26, 0.05], [sx * 0.21, 2.33, -0.05], [sx * 0.23, 2.43, -0.13], [sx * 0.17, 2.53, -0.12]], (v) => 0.034 * Math.pow(1 - v * 0.97, 0.8) * (1 + 0.1 * Math.sin(v * 44) * (1 - v)), 22, 8, { col: (v) => mixColor(C.horn, C.hornTip, Math.pow(v, 1.3)), gew: () => [[hb, 1]], haut: 0.12, shine: 0.45 });
    reif(2.15, 0.117, 0.045, C.trim);
    for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.36; bsSpike3(A, 0.085 - Math.abs(k - 3) * 0.014, 0.012, C.trim, [Math.sin(a) * 0.117, 2.155 - Math.cos(a) * 0.018, 0.045 + Math.cos(a) * 0.123], [Math.sin(a) * 0.25, 1, Math.cos(a) * 0.25], { bone: hb, shine: 1 }); }
    bgwBrosche3(A, [0, 2.142, 0.178], [0, 0.2, 1], 0.018, C, hb);
  }
  if (V.halo) {
    // Fächer aus Spiegelscherben hinter Kopf und Schultern
    for (let k = 0; k < 7; k++) {
      const a = (k / 6 - 0.5) * 2.7, h = 0.2 - 0.05 * Math.abs(k - 3) / 3 * 1.4, m = [0, 1.98, -0.16], r0 = 0.27, p = [Math.sin(a) * (r0 + h), m[1] + Math.cos(a) * (r0 + h), m[2] - 0.05];
      bgwSpiegel3(A, p, [0, 0, -a], h * 0.42, h, C, BB3.chest);
      A(tube3([[Math.sin(a) * 0.09, 1.78 + Math.cos(a) * 0.03, -0.12], [Math.sin(a) * 0.2, 1.9 + Math.cos(a) * 0.1, -0.2], [Math.sin(a) * r0, m[1] + Math.cos(a) * r0, p[2]]], 0.008, 0.005, 8, 4), C.trim, { bone: BB3.chest, shine: 1, noShadow: true, haut: 0, mat: 'face' });
    }
  }
  if (V.backShards) {
    // Kristalle wachsen aus dem Rücken
    for (const [x, y, l, r, w, i] of [[0.07, 1.8, 0.5, 0.055, -0.28, 0], [-0.08, 1.76, 0.42, 0.05, 0.34, 1], [0.0, 1.66, 0.58, 0.06, 0.02, 2], [0.14, 1.64, 0.33, 0.04, -0.72, 3], [-0.14, 1.6, 0.3, 0.04, 0.75, 0], [0.04, 1.54, 0.26, 0.035, -0.15, 1], [-0.05, 1.88, 0.24, 0.032, 0.2, 2]])
      bqoKristall3(A, [x, y, -0.09], new THREE.Vector3(-Math.sin(w), Math.cos(w), -0.75).normalize().toArray(), l, r, C, BB3.chest, i);
  }
  // --- Umhang ---
  if (V.mantle) bgwUmhang3(A, id, { T, kleidSchleppe: 0.16, sX: J.shX + 0.02, col: C.cape, kamm: lighter(C.cape, 0.2), tal: darker(C.cape, 0.45), innen: C.capeIn || darker(C.cape, 0.25), ende: C.capeEdge, endeV: geist || V.torn ? 0.45 : 0.7, endeK: geist ? 0.85 : 0.6, fetzen: geist ? 0.36 : V.torn ? 0.28 : 0, zungen: geist, y0: geist ? -0.06 : 0.06, borte: geist || V.torn ? null : { col: C.trim, r: 0.013, seiten: 1 } });
  // --- Waffe in der rechten Hand ---
  const G = BS_SORC_G3, hbR = BB3.haR;
  if (V.weapon === 'orb') {
    // Kristallkugel über der Hand, in einer Fassung aus Krallen
    const O = [G[0] + 0.12, G[1] + 0.02, G[2] + 0.12];
    A(ball(16), C.gem, { bone: hbR, p: O, s: 0.112, shine: 1, top: C.gemTop, topK: 0.6, haut: 0 });
    A(ball(10), C.glow, { bone: hbR, p: [O[0], O[1] + 0.012, O[2] + 0.02], s: 0.1, mat: 'glow', noShadow: true });
    for (let k = 0; k < 5; k++) { const a = (k / 5) * BGW_TAU, x = Math.cos(a), z = Math.sin(a); A(tube3([[O[0] + x * 0.03, O[1] - 0.135, O[2] + z * 0.03], [O[0] + x * 0.09, O[1] - 0.09, O[2] + z * 0.09], [O[0] + x * 0.122, O[1] - 0.01, O[2] + z * 0.122], [O[0] + x * 0.1, O[1] + 0.06, O[2] + z * 0.1]], 0.013, 0.003, 9, 5), C.trim, { bone: hbR, shine: 1, haut: 0, noShadow: true }); }
  } else {
    // Stab: gedrehter Schaft mit Zwingen, Kopf je Herrin
    bkoZug3(A, id + ':stab', [[G[0], G[1], G[2] - 0.92], [G[0] + 0.012, G[1], G[2] - 0.35], [G[0] - 0.01, G[1], G[2] + 0.35], [G[0], G[1], G[2] + 0.92]], (v) => 0.024 * (1 - 0.35 * Math.max(0, 0.12 - v) / 0.12) * (1 + 0.1 * Math.sin(v * 60)), 40, 7, { col: (v, a) => mixColor(C.staff, C.staffTop, 0.35 + 0.35 * Math.sin(a * 2 + v * 40)), gew: () => [[hbR, 1]], haut: 0.2, shine: 0.5 });
    for (const z of [-0.88, -0.14, 0.14, 0.86]) A(cyl3(1, 1, 1, fern ? 6 : 12), C.trim, { bone: hbR, p: [G[0], G[1], G[2] + z], r: [Math.PI / 2, 0, 0], s: [0.032, 0.03, 0.032], shine: 1, noShadow: true, haut: 0 });
    const T1 = [G[0], G[1], G[2] + 1.05];
    if (V.weapon === 'mirror') {
      // Spiegel in verziertem Rahmen
      A(torus3(1, 0.13, BGW_TAU, 6, 28), C.trim, { bone: hbR, p: T1, r: [0, Math.PI / 2, 0], s: [0.16, 0.16, 0.16], shine: 1, haut: 0 });
      A(ball(18), C.mirror, { bone: hbR, p: T1, s: [0.02, 0.152, 0.152], top: '#ffffff', topK: 0.6, shine: 1, haut: 0 });
      for (let k = 0; k < 8; k++) { const a = (k / 8) * BGW_TAU + 0.39, n = [0, Math.sin(a), Math.cos(a)]; if (n[2] > -0.9) bqoKristall3(A, [T1[0], T1[1] + n[1] * 0.17, T1[2] + n[2] * 0.17], n, 0.1 + 0.05 * Math.max(0, n[2]), 0.02, C, hbR, k); }
    } else if (V.weapon === 'crook') {
      // knorriger Hakenstab, daran ein Glimmkürbis an einer Schnur
      bkoZug3(A, id + ':haken', [[G[0], G[1], T1[2] - 0.16], [T1[0] + 0.02, T1[1] + 0.05, T1[2] + 0.02], [T1[0], T1[1] + 0.17, T1[2] + 0.06], [T1[0] - 0.01, T1[1] + 0.27, T1[2] - 0.03], [T1[0] - 0.02, T1[1] + 0.24, T1[2] - 0.14], [T1[0] - 0.02, T1[1] + 0.17, T1[2] - 0.13]], (v) => 0.03 * (1 - 0.7 * v) * (1 + 0.16 * Math.sin(v * 31)), 22, 7, { col: (v) => mixColor(C.staff, C.staffTop, 0.3 + 0.4 * Math.sin(v * 25) ** 2), gew: () => [[hbR, 1]], haut: 0.6 });
      A(tube3([[T1[0] - 0.02, T1[1] + 0.2, T1[2] - 0.15], [T1[0] - 0.02, T1[1] + 0.03, T1[2] - 0.15]], 0.004, 0.004, 4, 3), C.staffTop, { bone: hbR, noShadow: true });
      A(ball(12), C.gem, { bone: hbR, p: [T1[0] - 0.02, T1[1] - 0.04, T1[2] - 0.15], s: [0.066, 0.075, 0.066], top: C.gemTop, shine: 0.5 });
      for (const ex of [-1, 1]) A(ball(6), C.glow, { bone: hbR, p: [T1[0] - 0.02 + ex * 0.026, T1[1] - 0.03, T1[2] - 0.092], s: [0.014, 0.018, 0.012], r: [0, 0, ex * 0.4], mat: 'glow', noShadow: true });
      A(ball(6), C.glow, { bone: hbR, p: [T1[0] - 0.02, T1[1] - 0.075, T1[2] - 0.095], s: [0.032, 0.008, 0.012], mat: 'glow', noShadow: true });
    } else if (V.weapon === 'censer') {
      // Räucherstab: Glutschädel zwischen zwei Dornen, darunter eine Kette
      for (const sx of [-1, 1]) bkoZug3(A, id + ':dorn' + sx, [[T1[0], T1[1], T1[2] - 0.17], [T1[0] + sx * 0.11, T1[1], T1[2] - 0.07], [T1[0] + sx * 0.1, T1[1], T1[2] + 0.09], [T1[0] + sx * 0.03, T1[1], T1[2] + 0.2]], (v) => 0.02 * (1 - 0.9 * v), 14, 6, { col: (v) => mixColor(C.staff, C.staffTop, v), gew: () => [[hbR, 1]], haut: 0.2, shine: 0.5 });
      bkoHoehlen3(bsLocal3(b, [T1[0], T1[1] - 0.02, T1[2] - 0.02], -0.2, 0, 0, 0.062), bkoKopf3(A, 'schaedel', [T1[0], T1[1] - 0.02, T1[2] - 0.02], 0.062, bkoKnochenC3(C), { klein: 1, nr: () => hbR }), C.glow, 0, hbR);
      bsChainLinks3(A, [T1[0], T1[1] - 0.03, T1[2] - 0.14], [T1[0], T1[1] - 0.2, T1[2] - 0.1], 5, 0.016, C.staffTop, hbR);
      A(ball(8), C.glow, { bone: hbR, p: [T1[0], T1[1] - 0.24, T1[2] - 0.1], s: [0.04, 0.05, 0.04], mat: 'glow', noShadow: true });
      A(torus3(1, 0.16, BGW_TAU, 4, 12), C.staffTop, { bone: hbR, p: [T1[0], T1[1] - 0.24, T1[2] - 0.1], r: [Math.PI / 2, 0, 0], s: 0.043, shine: 0.8, noShadow: true, haut: 0 });
    } else {
      // Zepter: großer Kristall, von Zacken gefasst
      bqoKristall3(A, [T1[0], T1[1], T1[2] - 0.14], [0, 0, 1], 0.36, 0.062, C, hbR, 0);
      for (let k = 0; k < 6; k++) { const a = (k / 6) * BGW_TAU; bqoKristall3(A, [T1[0] + Math.cos(a) * 0.03, T1[1] + Math.sin(a) * 0.03, T1[2] - 0.13], new THREE.Vector3(Math.cos(a) * 0.85, Math.sin(a) * 0.85, 1).normalize().toArray(), 0.15, 0.022, C, hbR, k + 1); }
      A(torus3(1, 0.3, BGW_TAU, 5, 16), C.trim, { bone: hbR, p: [T1[0], T1[1], T1[2] - 0.15], s: [0.045, 0.045, 0.045], shine: 1, noShadow: true, haut: 0 });
    }
  }
  return bsRes3(id, rig, J, 2.35, V.worldH);
}
const BS_HJELDA3 = {
  skin: '#bcd8ec', skinTop: '#e4f2fc', eye: '#3a8aff', hair: '#eef6ff', robe: '#4a7aa8', robeTop: '#8ab8dc', sleeve: '#3a6a98', hem: '#cfeeff', hemTop: '#ffffff',
  glow: '#9fe8ff', trim: '#d8ecf8', gem: '#9fd8f4', gemTop: '#eaf8ff', cape: '#2a4e7a', capeEdge: '#cfeeff', capeIn: '#5a8ab8', staff: '#8ab0d0', staffTop: '#e8f4ff',
  crown: 'ice', shoulder: 'shard', mantle: true, weapon: 'scepter', worldH: 6.2
};
const BS_AELTHYS3 = {
  skin: '#d8d4f0', skinTop: '#f0eeff', eye: '#9fd8ff', hair: '#c8d0f8', robe: '#8a90d8', robeTop: '#c8d0ff', sleeve: '#7a80c8', hem: '#cfe4ff', hemTop: '#ffffff',
  glow: '#cfe4ff', trim: '#e8ecff', gem: '#a8b8f0', gemTop: '#f0f4ff', mirror: '#d8e8ff', veil: '#e8ecff', staff: '#6a70b0', staffTop: '#c8d0ff',
  crown: 'crystal', shoulder: 'plate', halo: true, weapon: 'mirror', worldH: 5.8
};
const BS_VAELITH3 = {
  skin: '#c8b8e8', skinTop: '#e8dcff', eye: '#d8c8ff', hair: '#2a1a4a', robe: '#3a2a6a', robeTop: '#6a5aa8', sleeve: '#2e2258', hem: '#8a7ac8', hemTop: '#cfc0ff',
  glow: '#cfc0ff', trim: '#b8a8ff', gem: '#9a8ae0', gemTop: '#e0d8ff', cape: '#24184a', capeEdge: '#8a7ac8', staff: '#2a2050', staffTop: '#6a5aa8',
  hood: true, shoulder: 'shard', backShards: true, mantle: true, weapon: 'orb', worldH: 4.6
};
const BS_LILITH3 = {
  skin: '#c8806a', skinTop: '#e8a88a', eye: '#ffb04a', hair: '#1a0a0a', hairGlow: '#ff6a1a', robe: '#3a2a26', robeTop: '#6a5048', sleeve: '#2e201c', hem: '#2a1e1a', hemTop: '#5a4038',
  glow: '#ff7a3a', trim: '#8a4a2a', gem: '#ff8a3a', gemTop: '#ffd08a', cape: '#2a1a16', capeEdge: '#8a2a10', staff: '#2a1a14', staffTop: '#5a3a2a', bone: '#d8ccb0', horn: '#2a1a14', hornTip: '#8a5a3a',
  claw: '#1a0a0a', crown: 'horns', cracks: true, mantle: true, torn: true, weapon: 'censer', worldH: 5.4
};
MON3_BUILD.hjelda = (b) => bsSorc3(b, 'hjelda', BS_HJELDA3);
MON3_BUILD.aelthys = (b) => bsSorc3(b, 'aelthys', BS_AELTHYS3);
MON3_BUILD.vaelith = (b) => bsSorc3(b, 'vaelith', BS_VAELITH3);
MON3_BUILD.lilith = (b) => bsSorc3(b, 'lilith', BS_LILITH3);
const BS_SORC_BOSS3 = {
  kind: 'biped', melee: ['chop', 'claw', 'sweep'], emit: 'weapon', cape: true, float: 0.3, blob: 1.1, dome: 1.35, pts: BS_SORC_PTS3, deathPts: ['core', 'mouth', 'back', 'weapon'],
  skyAt: 'sky', gait: 0.6, base: { aRx: -0.3, aRe: -1.15, aRz: 0.14, aLx: -0.35, aLe: -0.8, aLz: 0.3, lean: 0.0 }
};
// kreisende Splitter um eine Herrin (Eis, Spiegel, Kristall, Glut)
function bsOrbit3(h, a, e, t, th, def, n, R, kind) {
  bsPtA3(a, def, 'core', _b3P);
  for (let i = 0; i < n; i++) {
    const ang = t * 0.7 + (i / n) * Math.PI * 2;
    const y = _b3P.y - 0.4 + Math.sin(t * 1.2 + i * 1.7) * 0.5;
    const x = _b3P.x + Math.cos(ang) * R, z = _b3P.z + Math.sin(ang) * R;
    if (kind === 'shard') {
      const o = fx3Take(h, 'coneG');
      o.position.set(x, y, z);
      o.scale.set(0.12, 0.42, 0.12);
      o.rotation.set(t * 1.3 + i, ang, 0.4);
      o.material.color.set(i % 2 ? th.core : th.mid);
      o.material.opacity = 0.8;
    } else bsSprite3(h, x, y, z, kind === 'flame' ? 0.5 : 0.2, kind, i % 2 ? th.mid : th.core, 0.85);
    bsSprite3(h, x, y, z, 0.7, 'disc', th.mid, 0.2);
  }
}
BOSS3.hjelda = Object.assign({}, BS_SORC_BOSS3, {
  fx: 'eis', emi: [0.04, 0.08, 0.12],
  // Eissplitter kreisen um sie, Frostnebel am Saum, Schnee rieselt aus der Krone
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsOrbit3(h, a, e, t, th, BOSS3.hjelda, 5, 1.6, 'shard');
    const x0 = e.x * U3, z0 = feetY(e) * U3;
    for (let i = 0; i < 4; i++) {
      const v = (t * 0.3 + i / 4) % 1;
      bsSmoke3(h, x0 + Math.sin(i * 2.3) * 1.2, 0.2 + v * 0.6, z0 + Math.cos(i * 1.7) * 1.1, 0.9 + v, '#e8f6ff', 0.25 * Math.sin(Math.PI * v));
    }
    bsPtA3(a, BOSS3.hjelda, 'crown', _b3P);
    for (let i = 0; i < 3; i++) {
      const v = (t * 0.6 + i / 3) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.1) * 0.6, _b3P.y + 0.3 - v * 2.4, _b3P.z + Math.cos(i * 1.3) * 0.5, 0.14, 'spark', th.core, 0.8 * (1 - v));
    }
  }
});
BOSS3.aelthys = Object.assign({}, BS_SORC_BOSS3, {
  fx: 'spiegel', emi: [0.06, 0.07, 0.12],
  // Spiegelsplitter kreisen, Lichtfunken am Stab
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsOrbit3(h, a, e, t, th, BOSS3.aelthys, 6, 1.5, 'shard');
    bsPtA3(a, BOSS3.aelthys, 'weapon', _b3P);
    bsSprite3(h, _b3P.x, _b3P.y, _b3P.z, 0.9, 'disc', th.mid, 0.35 + 0.15 * Math.sin(t * 3));
  }
});
BOSS3.vaelith = Object.assign({}, BS_SORC_BOSS3, {
  fx: 'kristall', melee: ['claw', 'chop', 'sweep'], emi: [0.06, 0.04, 0.12], base: { aRx: -0.75, aRe: -1.1, aRz: -0.1, aLx: -0.75, aLe: -1.1, aLz: -0.12, lean: 0.05 },
  // Kristallsplitter kreisen, die Kugel leuchtet
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsOrbit3(h, a, e, t, th, BOSS3.vaelith, 4, 1.2, 'shard');
    bsPtA3(a, BOSS3.vaelith, 'hand', _b3P);
    bsSprite3(h, _b3P.x, _b3P.y, _b3P.z, 0.8, 'disc', th.mid, 0.35 + 0.15 * Math.sin(t * 2.3));
  }
});
BOSS3.lilith = Object.assign({}, BS_SORC_BOSS3, {
  fx: 'glut', emi: [0.08, 0.03, 0.01],
  // Glut kreist um sie, Rauch steigt aus dem Glutschädel
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsOrbit3(h, a, e, t, th, BOSS3.lilith, 5, 1.3, 'flame');
    bsPtA3(a, BOSS3.lilith, 'weapon', _b3P);
    for (let i = 0; i < 3; i++) {
      const v = (t * 0.5 + i / 3) % 1;
      bsSmoke3(h, _b3P.x + Math.sin(i * 2) * 0.2, _b3P.y - 0.4 + v * 1.4, _b3P.z, 0.4 + v, '#2a2220', 0.35 * (1 - v));
    }
  }
});
BOSS3.abaddor = {
  kind: 'biped', wings: true, tail: true, fx: 'feuer', emit: 'weapon', melee: ['thrust', 'sweep', 'claw', 'chop'], blob: 1.3, dome: 1.55,
  pts: BS_ABADDOR_PTS3, deathPts: ['core', 'mouth', 'back', 'tail', 'weapon'], skyAt: 'sky', emi: [0.1, 0.03, 0.01],
  base: { aRx: -0.4, aRe: -0.85, aRz: 0.16, aLz: 0.22, aLe: -0.5, wing: 0.3 },
  // Flammen an der Krone und den Zinken, Glut steigt auf (zweite Form ein Glutsturm), versiegelt: glühende Ketten
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    const F = !!a.model.form2;
    const D = BOSS3.abaddor;
    bsPtA3(a, D, 'weapon', _b3P);
    for (let i = 0; i < 4; i++) {
      const v = (t * 1.5 + i / 4) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.7) * 0.2, _b3P.y + v * 0.9, _b3P.z + Math.cos(i * 1.9) * 0.2, 0.6 * (1 - v * 0.6), 'flame', i % 2 ? th.mid : th.core, 0.7 * (1 - v));
    }
    bsPtA3(a, D, 'crown', _b3P);
    for (let i = 0; i < 3; i++) {
      const v = (t * 1.3 + i / 3) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.1) * 0.15, _b3P.y + v * 0.7, _b3P.z, 0.55 * (1 - v * 0.5), 'flame', th.mid, 0.6 * (1 - v));
    }
    const x0 = e.x * U3, z0 = feetY(e) * U3;
    const n = F ? 10 : 5;
    for (let i = 0; i < n; i++) {
      const v = (t * (F ? 0.55 : 0.35) + i / n) % 1;
      const ang = i * 2.399 + t * (F ? 1.8 : 0.5);
      const rr = (F ? 2.2 : 1.6) + 0.8 * Math.sin(i * 1.3);
      bsSprite3(h, x0 + Math.cos(ang) * rr, 0.3 + v * (F ? 6 : 4.5), z0 + Math.sin(ang) * rr, 0.22 * (1 - v * 0.5), 'spark', i % 3 ? th.mid : th.core, 0.9 * (1 - v));
    }
    // versiegelt: vier glühende Ketten vom Boden zur Brust
    if (typeof htBossSealed === 'function' && htBossSealed(e)) {
      bsPtA3(a, D, 'core', _b3N);
      for (let c = 0; c < 4; c++) {
        const ang = (c / 4) * Math.PI * 2 + Math.PI / 4 + a.heading;
        _b3P2.set(x0 + Math.sin(ang) * 3.4, 0.05, z0 + Math.cos(ang) * 3.4);
        for (let l = 0; l < 9; l += 2) {
          _b3Ba.lerpVectors(_b3P2, _b3N, l / 9);
          _b3Bb.lerpVectors(_b3P2, _b3N, (l + 0.85) / 9);
          const s = fx3Take(h, 'seg');
          fx3Segment(s, _b3Ba, _b3Bb, 0.05);
          fx3Color(s, l % 4 ? '#ff5a1a' : '#ffb04a', 0.7 + 0.25 * Math.sin(t * 6 + l));
        }
      }
    }
  }
};

// ============================================================================================================
// Ritterfürsten: Winterfürst Kaldor (Feste des Nordlichts) und Nihilor, Fürst der Leere (Thron der Leere)
// Großer Ritter in schwerer Plattenrüstung: Brustpanzer mit Wappen, geschichtete Schulterplatten, Plattenschurz,
// Bein- und Armschienen, Stiefel; geschlossener Helm mit glühendem Sehschlitz und Krone, langer Umhang (doppelseitig),
// Zweihänder in der rechten Hand. Kaldor: frostblauer Stahl mit Reif, Eiskrone mit Nordlicht-Edelsteinen, Umhang im
// Farbverlauf des Nordlichts, Runenklinge aus Eis. Nihilor: schwarzviolette Rüstung mit Leerenrissen, Krone aus
// schwarzen Dornen, zerfetzter Umhang aus Nacht, gezackte Leerenklinge mit violettem Kern, Splitter schweben um ihn.
// ============================================================================================================
const BS_KNIGHT_J3 = {
  hipY: 1.1, hipX: 0.19, kneeY: 0.6, ankleY: 0.13, footL: 0.24, waistY: 1.36, chestY: 1.62, shY: 1.95, shX: 0.5, neckY: 2.04,
  headY: 2.12, headZ: 0.06, hunch: 0.05, upper: 0.48, fore: 0.45, hand: 0.17, armOut: 0.08, jaw: [-0.03, 0.05],
  cape: [[0, 1.98, -0.26], [0, 1.05, -0.38]]
};
const BS_KNIGHT_P3 = bsBipJ3(BS_KNIGHT_J3);
const BS_KNIGHT_G3 = bsLerp3(BS_KNIGHT_P3[-1].W, BS_KNIGHT_P3[-1].Hd, 0.5);
const BS_KNIGHT_PTS3 = {
  mouth: [BB3.head, [0, 2.22, 0.22]], core: [BB3.chest, [0, 1.7, 0.3]], back: [BB3.chest, [0, 1.95, -0.28]], crown: [BB3.head, [0, 2.48, 0.08]],
  emit: [BB3.haR, [BS_KNIGHT_G3[0], BS_KNIGHT_G3[1], BS_KNIGHT_G3[2] + 1.45]], weapon: [BB3.haR, [BS_KNIGHT_G3[0], BS_KNIGHT_G3[1], BS_KNIGHT_G3[2] + 1.45]],
  sky: [BB3.haR, [BS_KNIGHT_G3[0], BS_KNIGHT_G3[1], BS_KNIGHT_G3[2] + 1.45]]
};
function bsKnight3(b, id, V) {
  const A = adder(b, null);
  const J = BS_KNIGHT_J3, P = BS_KNIGHT_P3, C = V;
  const { rig } = bsBipRig3(J);
  const rows = [[0.98, 0, 0.24, 0.18, 0.19], [1.12, 0, 0.28, 0.2, 0.2], [1.3, 0.02, 0.26, 0.19, 0.17], [1.48, 0.04, 0.32, 0.23, 0.19], [1.66, 0.06, 0.42, 0.27, 0.22], [1.84, 0.07, 0.47, 0.24, 0.23], [1.97, 0.07, 0.38, 0.17, 0.19], [2.06, 0.08, 0.12, 0.09, 0.1], [2.13, 0.08, 0.08, 0.07, 0.07]];
  bsBipBody3(id, A, J, P, { neu: 1, hand: 0.08, muskel: 0.7, glanz: 0.7, hautArt: 'schuppen', hautMass: 3.4, hautKraft: 0.75, C: Object.assign({}, C, { skin: C.plate, skinTop: C.plateTop, skinD: C.plateD }), rows, arm: [0.15, 0.13, 0.1, 0.1, 0.08], leg: [0.18, 0.15, 0.11, 0.1, 0.085], shade: 0.35, topK: 0.6 });
  const metal = { top: C.plateTop, topK: 0.6, shine: 1 }, LEG = [0.18, 0.15];
  // seit 16.78 folgen alle Platten dem Leib: Bauchreifen, Brustharnisch mit Mittelgrat, Taschen über Kettenschurz und Tuch
  const LB = (y) => (y > 1.62 ? [[BB3.chest, 1]] : [[BB3.spine, 1 - hautStufe3(1.4, 1.62, y)], [BB3.chest, hautStufe3(1.4, 1.62, y)]]), rost = V.drowned ? C.rust : null;
  for (let k = 2; k >= 0; k--) bkoPanzer3(A, id + ':reif' + k, rows, LB, { reif: 1, von: 1.18 + k * 0.085, bis: 1.32 + k * 0.085, k: 1.1 + k * 0.014, hals: 0, spitz: 0.035, brust: 0, col: k % 2 ? darker(C.plate, 0.15) : C.plate, tief: C.plateD, kamm: C.plateTop, rost });
  bkoPanzer3(A, id + ':brust', rows, LB, { von: 1.43, bis: 1.97, k: 1.13, brust: 0.065, hals: 0.06, spitz: 0.09, col: C.plate, tief: C.plateD, kamm: C.plateTop, kante: C.trim, kanteR: 0.014, rost });
  const wp = bsTorsoAt3(rows, 1.76, 0, 1.13);
  A(bsBlade3(id + '-wappen', [[0, 0.1], [0.085, 0.07], [0.075, -0.035], [0, -0.115], [-0.075, -0.035], [-0.085, 0.07]], 0.02, 0.006), C.trim, { bone: BB3.chest, p: [0, wp[1], wp[2] + 0.035], r: [0, Math.PI / 2, 0], shine: 1 });
  bsGem3(A, C.glow, [0, wp[1], wp[2] + 0.055], [0.03, 0.045, 0.02], null, BB3.chest);
  // Gürtel, Kettenschurz, Waffenrock vorn und hinten, Taschen
  A(torus3(0.26, 0.035, Math.PI * 2, 5, 26), C.trim, { bone: BB3.pelvis, p: [0, 1.17, 0.02], r: [Math.PI / 2, 0, 0], s: [1.14, 0.88, 1.1], shine: 1 });
  bkoSchurz3(A, id, J, rows, LEG, { y: 1.14, lang: 0.36, col: C.plateD, tal: darker(C.plateD, 0.4), kamm: mixColor(C.plateD, C.plateTop, 0.3), rand: C.plateD, saum: 0.1, falten: 9, tief: 0.06, haut: 1 });
  for (const hinten of [0, 1]) bkoBahn3(A, id + ':rock', J, rows, LEG, { y: 1.14, hinten, lang: 0.66, breit: 0.36, col: C.rock || C.cape, rand: V.torn ? darker(C.cape, 0.3) : C.trim, saum: V.torn || V.drowned ? 0.32 : 0.02, spitz: 0.12, sat: 1 + hinten });
  bkoTaschen3(b, A, id, J, rows, LEG, { y: 1.16, lang: 0.34, col: C.plate, top: C.plateTop, tief: C.plateD, kante: C.trim });
  // Schultern: gewölbte Schale mit Schienen, Dorn bzw. Eiszacken
  for (const sx of [-1, 1]) {
    const [ub, fb] = bsArmB3(sx);
    const S = P[sx].S, E = P[sx].E, W = P[sx].W;
    bkoSchulter3(A, sx, S, E, 0.215, C, { col: C.plate, top: C.plateTop, kante: C.trim });
    for (let k = 0; k < 3; k++) {
      const p = [S[0] + sx * 0.12, S[1] + 0.2, S[2] - 0.1 + k * 0.1];
      if (V.ice) A(bsOcta3(), k % 2 ? C.gem : C.gemTop, { bone: ub, p: [p[0] + sx * 0.04, p[1] + 0.08, p[2]], r: [0, 0, -sx * 0.4], s: [0.035, 0.14 - (k % 2) * 0.04, 0.035], shine: 1 });
      else bsSpike3(A, 0.24 - (k % 2) * -0.08, 0.036, C.plateD, p, [sx * 0.5, 1, -0.25 + k * 0.1], { bone: ub, shine: 1, top: C.plateTop, topK: 0.4 });
    }
    // Armschienen mit Stulpe, Ellbogenkachel, Panzerhandschuhe
    bkoStulpe3(A, fb, bsLerp3(E, W, 0.18), bsLerp3(E, W, 0.94), 0.118, 0.1, { col: C.plate, top: C.plateTop, kante: C.trim, shine: 1, haut: 0, riemen: [0.5], riemCol: C.plateD });
    pointAt3(A, lathe3('bko:kachel', [[1.0, -0.1], [1.06, 0.0], [0.98, 0.16], [0.7, 0.44], [0.3, 0.62], [0, 0.68]], GEO3_LOD < 1 ? 8 : 16), C.plate, [E[0] + sx * 0.02, E[1], E[2] - 0.03], [sx * 0.75, 0.1, -0.7], Object.assign({ bone: fb, s: 0.115 }, metal));
    bsHand3(A, sx, P, 0.08, C.plateD, { neu: 1, haut: 0, glanz: 1, top: C.plateTop, claw: null });
    // Diechling, Kniekachel mit Dorn, Beinschiene, Eisenschuh
    const [tb, sb] = bsLegB3(sx), H = P[sx].H, K = P[sx].K, Ak = P[sx].A;
    bkoStulpe3(A, tb, bsLerp3(H, K, 0.42), bsLerp3(H, K, 0.93), 0.17, 0.14, { col: C.plate, top: C.plateTop, kante: C.plateD, shine: 1, haut: 0 });
    bkoStulpe3(A, sb, bsLerp3(K, Ak, 0.12), bsLerp3(K, Ak, 0.95), 0.132, 0.096, { col: C.plate, top: C.plateTop, kante: C.trim, shine: 1, haut: 0, riemen: [0.62], riemCol: C.plateD });
    pointAt3(A, lathe3('bko:kachel', [[1.0, -0.1], [1.06, 0.0], [0.98, 0.16], [0.7, 0.44], [0.3, 0.62], [0, 0.68]], GEO3_LOD < 1 ? 8 : 16), C.plateD, [K[0], K[1] + 0.02, K[2] + 0.05], [sx * 0.1, 0.12, 1], Object.assign({ bone: sb, s: [0.125, 0.135, 0.15] }, metal));
    bsSpike3(A, 0.11, 0.022, C.trim, [K[0], K[1] + 0.03, K[2] + 0.14], [0, 0.45, 1], { bone: sb, shine: 1 });
    bkoStiefel3(A, sx, K, Ak, 0.084, C.plateD, { hoch: 0.32, schaft: 0.75, eisen: 1, sohle: darker(C.plateD, 0.6) });
  }
  // --- Helm: geschlossen, Sehschlitz glüht, Kamm, Krone ---
  // seit 14.82 (bosse3d-modelle3.js): V.helm 'skull' (Schädel mit Krone, Gruftkönig), 'bucket' (Topfhelm mit Tang,
  // Ertrunkener Ritter), 'horned' (geschlossener Helm mit Hörnern statt Krone, Morvaine); V.drowned (Rost, Tang,
  // Muscheln), V.weapon 'glaive' (Glefe), V.bladeForm 'broken' (abgebrochene Klinge)
  const hb = BB3.head;
  const H0 = [0, 2.22, 0.08];
  if (V.helm === 'skull') {
    const DS = 0.146, D0 = [0, 2.225, 0.085], AH = bsLocal3(b, D0, 0, 0, 0, DS), ort = bkoKopf3(A, 'schaedel', D0, DS, bkoKnochenC3(C), {});
    bkoHoehlen3(AH, ort, C.eye, 1);
    A(torus3(0.14, 0.024, Math.PI * 2, 4, 18), C.trim, { bone: hb, p: [0, 2.33, 0.08], r: [Math.PI / 2 - 0.12, 0, 0], shine: 1 });
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      bsSpike3(A, 0.1 + 0.1 * Math.max(0, Math.cos(a)), 0.03, C.trim, [Math.sin(a) * 0.14, 2.35, 0.08 + Math.cos(a) * 0.14], [Math.sin(a) * 0.15, 1, Math.cos(a) * 0.15], { bone: hb, shine: 1 });
      if (k % 2 === 0) bsGem3(A, C.glow, [Math.sin(a) * 0.145, 2.34, 0.08 + Math.cos(a) * 0.145], [0.016, 0.022, 0.012], null, hb);
    }
  } else if (V.helm === 'bucket') {
    bkoHelm3(A, id, [0, 2.22, 0.08], 0.16, C, { art: 'topf', rost });
  } else {
  bkoHelm3(A, id, H0, 0.155, C, { rost });
  A(torus3(0.15, 0.02, Math.PI * 2, 4, 20), C.trim, { bone: hb, p: [0, 2.33, 0.08], r: [Math.PI / 2 - 0.12, 0, 0], shine: 1 });
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2;
    const front = Math.max(0, Math.cos(a));
    const p = [Math.sin(a) * 0.15, 2.34, 0.08 + Math.cos(a) * 0.15];
    if (V.ice) {
      A(bsOcta3(), k % 3 ? C.gem : C.gemTop, { bone: hb, p: [p[0], p[1] + 0.07 + front * 0.06, p[2]], s: [0.022, 0.08 + front * 0.07, 0.022], r: [Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25], shine: 1 });
      if (k % 3 === 0) bsGem3(A, C.aurora[(k / 3) % C.aurora.length], [p[0], p[1] + 0.02, p[2] + 0.01], [0.018, 0.024, 0.014], null, hb);
    } else bsSpike3(A, 0.14 + front * 0.16, 0.024, C.plateD, p, [Math.sin(a) * 0.35, 1, Math.cos(a) * 0.35], { bone: hb, shine: 1 });
  }
  if (!V.ice) bsGem3(A, C.glow, [0, 2.36, 0.24], [0.022, 0.035, 0.012], null, hb);
  }
  if (V.helm === 'horned') for (const sx of [-1, 1]) bkoZug3(A, id + ':horn' + sx, [[sx * 0.12, 2.29, 0.06], [sx * 0.27, 2.34, 0.09], [sx * 0.36, 2.46, 0.18], [sx * 0.36, 2.6, 0.29], [sx * 0.31, 2.71, 0.38]], (v) => 0.05 * Math.pow(1 - v * 0.97, 0.8) * (1 + 0.08 * Math.sin(v * 46) * (1 - v)), 22, 9, { col: (v) => mixColor(C.plateD, C.plateTop, v), gew: () => [[hb, 1]], haut: 0, shine: 0.7 });
  if (V.drowned) {
    // Tang hängt von Helm, Schultern und Gürtel, Muscheln und Rost auf den Platten
    const TG = [];
    for (const [p, d, bn, len, n] of [[[0.13, 2.33, 0.1], [0.5, -0.6, 0.3], hb, 0.4, 4], [[-0.13, 2.33, 0.02], [-0.5, -0.6, 0.1], hb, 0.48, 4], [[0.52, 2.14, 0.12], [0.7, -0.3, 0.8], BB3.chest, 0.6, 5], [[-0.52, 2.14, 0.1], [-0.7, -0.3, 0.8], BB3.chest, 0.56, 5], [[0.2, 1.16, 0.24], [0.4, 0, 1], BB3.pelvis, 0.5, 3], [[-0.24, 1.16, 0.22], [-0.5, 0, 1], BB3.pelvis, 0.45, 3]]) for (let k = 0; k < n; k++) TG.push({ p: [p[0] + (bkoZufall3(k + len * 9) - 0.5) * 0.1, p[1], p[2] + (bkoZufall3(k * 3 + len) - 0.5) * 0.1], d, l: len * (0.6 + 0.5 * bkoZufall3(k + 5)), b: 0.022, bone: bn, ton: bkoZufall3(k + 20), w: 0.35 });
    bkoStraehnen3(A, TG, { col: C.weed, hell: C.weedTop, schwer: 0.95, mitte: [0, 1.7, 0] });
    for (const [x, y, z, bn] of [[0.22, 1.82, 0.26, BB3.chest], [-0.15, 1.66, 0.3, BB3.chest], [0.05, 1.5, 0.27, BB3.spine], [0.34, 2.02, 0.1, BB3.chest], [-0.3, 1.0, 0.2, BB3.pelvis]]) {
      A(cap3(1, 1.3, 0, Math.PI * 2, 8, 4), C.shell, { bone: bn, p: [x, y, z], r: [Math.PI / 2 - 0.3, 0, 0], s: [0.035, 0.03, 0.035], shine: 0.5, noShadow: true });
    }
  }
  // Halsberge
  A(lathe3('bko:halsberge', [[1.32, -0.62], [1.3, -0.5], [1.02, -0.22], [0.86, 0.1], [0.84, 0.42], [0.92, 0.5], [0.8, 0.46], [0.76, 0.1]], GEO3_LOD < 1 ? 10 : 22), C.plateD, Object.assign({ bone: BB3.neck, p: [0, 2.02, 0.06], s: [0.2, 0.17, 0.185] }, metal));
  // Eisritter: Pelzkragen unter dem Umhang
  if (V.ice) bkoFell3(A, Array.from({ length: 34 }, (_, k) => { const a = Math.PI + ((k % 17) / 16 - 0.5) * 4.4, r = 0.2 + 0.1 * Math.floor(k / 17), y = 2.05 - 0.05 * Math.floor(k / 17), d = [Math.sin(a), 0, Math.cos(a)]; return [[d[0] * r * 1.35, y, d[2] * r * 0.9 + 0.02], [d[0], -0.55, d[2]], [0, 1, 0], 0.17, 0.05, BB3.chest]; }), '#c8dcec', '#f4fbff');
  // --- Umhang in Falten (Kaldor: Nordlicht-Verlauf, Nihilor: zerfetzt) ---
  bsSheetAdd3(b, A, bsSheet3(id + 'umhang', 18, 11, bkoUmhang3((u, v) => {
    const a = (u - 0.5) * 2.1, R = 0.37 + v * 0.27;
    const cut = V.torn ? 0.26 * hautStufe3(0.45, 0.75, gdrRausch3(u * 9, 2.2, 1)) + 0.05 * Math.abs(Math.sin(u * 31)) : 0.02 * Math.sin(u * 19);
    return [Math.sin(a) * R, 2.0 - v * (1 - cut * v) * 1.86, 0.02 - Math.cos(a) * R * 0.76 - 0.12 - 0.06 * v];
  }, 0.055, 4, 1), (u, v) => [[BB3.chest, Math.max(0, 1 - v * 3)], [BB3.c1, Math.min(1, v * 3) * (1 - v)], [BB3.c2, Math.min(1, v * 3) * v]], bkoUmhangF3((u, v, s) => {
    if (V.ice) return s > 0 ? mixColor(mixColor(C.aurora[0], C.aurora[1], u), C.cape, Math.min(1, v * 1.4)) : mixColor(C.capeIn, C.cape, v);
    return s > 0 ? (v > 0.95 && !V.torn ? C.capeEdge : mixColor(C.cape, C.capeEdge, v * v * 0.6)) : darker(C.cape, 0.3);
  }, 4, 1), 0.01), true);
  // --- Zweihänder in der rechten Hand ---
  const G = BS_KNIGHT_G3, hbR = BB3.haR;
  if (V.weapon === 'glaive') {
    // Glefe: langer Schaft, geschwungene Klinge mit Leerenkern, Gegenhaken
    A(cyl3(0.03, 0.032, 2.2, 8), C.grip, { bone: hbR, p: [G[0], G[1], G[2] + 0.35], r: [Math.PI / 2, 0, 0] });
    for (const z of [-0.6, 0.0, 1.38]) A(cyl3(0.042, 0.042, 0.05, 8), C.trim, { bone: hbR, p: [G[0], G[1], G[2] + z], r: [Math.PI / 2, 0, 0], shine: 1 });
    A(bsBlade3(id + '-glefe', [[0, 0.04], [0.25, 0.1], [0.55, 0.12], [0.72, 0.02], [0.55, -0.04], [0.3, -0.06], [0.0, -0.04]], 0.03, 0.01), C.blade, { bone: hbR, p: [G[0], G[1], G[2] + 1.4], top: C.bladeTop, shine: 1 });
    bsSpike3(A, 0.18, 0.03, C.blade, [G[0], G[1] - 0.04, G[2] + 1.42], [0, -1, -0.3], { bone: hbR, shine: 1 });
    A(box3(), C.glow, { bone: hbR, p: [G[0], G[1] + 0.03, G[2] + 1.75], s: [0.04, 0.03, 0.55], mat: 'glow', noShadow: true });
    return bsRes3(id, rig, J, 2.55, V.worldH);
  }
  A(cyl3(0.035, 0.035, 0.42, 8), C.grip, { bone: hbR, p: [G[0], G[1], G[2] - 0.05], r: [Math.PI / 2, 0, 0] });
  A(ball(10), C.trim, { bone: hbR, p: [G[0], G[1], G[2] - 0.28], s: [0.05, 0.05, 0.05], shine: 1 });
  A(roundBox(0.07, 0.07, 0.52, 0.02), C.trim, { bone: hbR, p: [G[0], G[1], G[2] + 0.18], r: [Math.PI / 2, 0, 0], shine: 1 });
  bsGem3(A, C.glow, [G[0], G[1], G[2] + 0.18], [0.025, 0.04, 0.025], null, hbR);
  const bl = [];
  if (V.ice) {
    bl.push([0.2, 0.085], [1.2, 0.07], [1.62, 0.0], [1.2, -0.07], [0.2, -0.085]);
  } else if (V.bladeForm === 'broken') {
    bl.push([0.2, 0.09], [0.7, 0.085], [0.95, 0.06], [1.05, 0.1], [1.12, -0.02], [1.0, -0.05], [0.85, -0.08], [0.2, -0.09]);
  } else {
    for (let i = 0; i <= 6; i++) bl.push([0.2 + i * 0.22, 0.09 + (i % 2 ? 0.05 : 0) - i * 0.006]);
    bl.push([1.75, 0]);
    for (let i = 6; i >= 0; i--) bl.push([0.2 + i * 0.22, -0.09 - (i % 2 ? 0.035 : 0) + i * 0.006]);
  }
  A(bsBlade3(id + '-klinge', bl, 0.035, 0.01), C.blade, { bone: hbR, p: [G[0], G[1], G[2]], top: C.bladeTop, topK: 0.5, shine: 1 });
  A(box3(), C.glow, { bone: hbR, p: [G[0], G[1], G[2] + (V.bladeForm === 'broken' ? 0.6 : 0.9)], s: [0.042, 0.022, V.bladeForm === 'broken' ? 0.7 : 1.25], mat: 'glow', noShadow: true });
  return bsRes3(id, rig, J, 2.55, V.worldH);
}
const BS_KALDOR3 = {
  plate: '#5a7a98', plateTop: '#9ab8d4', plateD: '#344e6a', trim: '#d8ecf8', glow: '#9fffe8', eye: '#9fffe8', gem: '#9fd8f4', gemTop: '#eaf8ff',
  aurora: ['#5affc8', '#b48cff', '#7ad8ff'], cape: '#1a2e4a', capeIn: '#2a4a6a', capeEdge: '#9fffe8', grip: '#2a3a4a', blade: '#a8d8f0', bladeTop: '#eaf8ff', ice: true, worldH: 7.0
};
const BS_NIHILOR3 = {
  plate: '#241c38', plateTop: '#5a4a80', plateD: '#140e22', trim: '#6a5a9a', glow: '#b48cff', eye: '#d8b8ff', cape: '#160c2a', capeEdge: '#3a1a5a',
  grip: '#100a18', blade: '#1a1228', bladeTop: '#5a4a80', torn: true, worldH: 6.6
};
MON3_BUILD.kaldor = (b) => bsKnight3(b, 'kaldor', BS_KALDOR3);
MON3_BUILD.nihilor = (b) => bsKnight3(b, 'nihilor', BS_NIHILOR3);
const BS_KNIGHT_BOSS3 = {
  kind: 'biped', cape: true, emit: 'weapon', lineStyle: 'smash', melee: ['chop', 'sweep', 'thrust'], blob: 1.2, dome: 1.4, pts: BS_KNIGHT_PTS3,
  deathPts: ['core', 'back', 'weapon', 'crown'], skyAt: 'sky', gait: 0.8, base: { aRx: -0.35, aRe: -0.8, aRz: 0.15, aLz: 0.2, aLe: -0.45, lean: 0.06 }
};
BOSS3.kaldor = Object.assign({}, BS_KNIGHT_BOSS3, {
  fx: 'nordlicht', emi: [0.03, 0.08, 0.08],
  // Nordlicht flackert über ihm, Reif sprüht von der Klinge, Atemwolken
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.kaldor, 'crown', _b3P);
    for (let i = 0; i < 5; i++) {
      const x = _b3P.x + (i - 2) * 0.55, y = _b3P.y + 1.4 + Math.sin(t * 0.9 + i) * 0.25;
      bsSprite3(h, x, y, _b3P.z - 0.3, 1.3, 'disc', BS_KALDOR3.aurora[i % 3], 0.16 + 0.08 * Math.sin(t * 1.7 + i * 1.3));
    }
    bsPtA3(a, BOSS3.kaldor, 'weapon', _b3P);
    for (let i = 0; i < 3; i++) {
      const v = (t * 0.9 + i / 3) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.4) * 0.3, _b3P.y - v * 1.2, _b3P.z + Math.cos(i * 1.8) * 0.3, 0.16, 'spark', th.core, 0.8 * (1 - v));
    }
    bsPtA3(a, BOSS3.kaldor, 'mouth', _b3P);
    const ph = (t * 0.45) % 1;
    if (ph < 0.5) bsSmoke3(h, _b3P.x, _b3P.y + ph * 0.4, _b3P.z + 0.15, 0.3 + ph, '#e8f6ff', 0.25 * (1 - ph * 2));
  }
});
BOSS3.nihilor = Object.assign({}, BS_KNIGHT_BOSS3, {
  fx: 'leere', emi: [0.06, 0.02, 0.1],
  // Splitter der Leere schweben um ihn, Nacht steigt vom Umhang auf
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.nihilor, 'core', _b3P);
    for (let i = 0; i < 5; i++) {
      const ang = t * 0.6 + (i / 5) * Math.PI * 2;
      const o = fx3Take(h, 'coneG');
      o.position.set(_b3P.x + Math.cos(ang) * 1.7, _b3P.y - 0.3 + Math.sin(t + i * 1.3) * 0.6, _b3P.z + Math.sin(ang) * 1.7);
      o.scale.set(0.14, 0.45, 0.14);
      o.rotation.set(t + i, ang, 0.5);
      o.material.color.set(i % 2 ? '#2a1a4a' : th.mid);
      o.material.opacity = 0.85;
    }
    bsPtA3(a, BOSS3.nihilor, 'back', _b3P);
    for (let i = 0; i < 4; i++) {
      const v = (t * 0.35 + i / 4) % 1;
      bsSmoke3(h, _b3P.x + Math.sin(i * 2.3) * 0.8, _b3P.y - 1.4 + v * 2.6, _b3P.z + Math.cos(i * 1.7) * 0.7, 0.8 + v, '#140a24', 0.35 * Math.sin(Math.PI * v));
    }
  }
});

// ============================================================================================================
// Abwandlungen der Baupläne aus Paket 1 (bosse3d-modelle.js) mit eigenem Kopf, Zubehör, Waffe und eigenen Farben
// - Moormutter Vethra (Moorkrypta): Naga des Moders – Brutbeulen auf Rücken und Leib, freiliegende Rippen, Krone,
//   Kragen und Klingen aus Knochen, faulgrüne Schuppen, Haube mit Knochenzeichnung (Vritra: Kobras, Gold)
// - Totenfürst Azrakel (Knochenkathedrale): Dämon mit Schädel statt Gesicht, Knochenflügeln mit violetter Haut,
//   Seelenfeuerkrone, Sense
// - Belzarek, Fürst der Schatten (Höllenthron): fast schwarzer Dämon, lange gerippte Hörner nach hinten, rote Glut,
//   Schattenklinge
// - Ifrah, die Flammenfürstin (Höllenthron): schlanke Dämonin aus Glut, Haar aus Flammen, Flammenschwert
// - Donnerschmied Volund (Donnerschmiede): Steinriese mit Bart, Schmiedeschürze, Bronzebändern, Schmiedehammer, Blitze
// - Magmafürst Pyrrhos (Glutkessel): Riese aus Basalt mit Lavaadern, Krone aus Glutzacken, Magmahammer
// - Gorvoth, Kerkermeister der Hölle (Höllenthron): Oger mit Hauern, eiserner Halbmaske, Ketten, Fesseln, Kerkerflegel
// - Molgrath, der Glutkoloss (Höllenthron): Koloss aus Basalt ohne Gesicht, Glutaugen, Fäuste aus Magma
// - Zerberos, Wächter des Höllentors (Höllenthron): dreiköpfiger Höllenhund mit glühender Mähne
// ============================================================================================================
const BS_VETHRA3 = Object.assign({}, BS_VRITRA3, {
  rot: true, skin: '#46542c', skinTop: '#66743e', scale: '#26321a', scaleTop: '#3e4c26', scaleD: '#141c0c', mark: '#6a7a3a', crest: '#26301a',
  hood: '#26321a', hoodEdge: '#6ab84a', hair: '#1e2614', gold: '#c8c0a0', goldD: '#8a8468', gem2: '#c8ff6a', glow: '#8fe36a', eye: '#e8ff4a',
  tooth: '#e0dcc8', wood: '#2a2418', blade: '#c8c0a0', bladeTop: '#e8e0c8', sac: '#5a6a34', sacTop: '#a8c86a', worldH: 6.0
});
MON3_BUILD.vethra = (b) => bsNaga3(b, 'vethra', BS_VETHRA3);
BOSS3.vethra = Object.assign({}, BS_NAGA_BOSS3, {
  zwei: 1, fx: 'moor', emi: [0.03, 0.07, 0.02],
  // Faulgas steigt aus den Brutbeulen, Schleim tropft von den Klingen
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.vethra, 'back', _b3P);
    for (let i = 0; i < 4; i++) {
      const v = (t * 0.4 + i / 4) % 1;
      bsSmoke3(h, _b3P.x + Math.sin(i * 2.1) * 0.6, _b3P.y + v * 1.8, _b3P.z + Math.cos(i * 1.6) * 0.6, 0.5 + v * 1.1, '#4a6a2a', 0.3 * Math.sin(Math.PI * v));
    }
    bsPtA3(a, BOSS3.vethra, 'weapon', _b3P);
    for (let i = 0; i < 2; i++) {
      const v = (t * 0.9 + i / 2) % 1;
      bsSprite3(h, _b3P.x, _b3P.y - v * 1.3, _b3P.z, 0.15, 'disc', th.mid, 0.8 * (1 - v));
    }
    bsPtA3(a, BOSS3.vethra, 'tail', _b3P);
    for (let i = 0; i < 3; i++) {
      const v = (t * 0.25 + i / 3) % 1;
      bsSmoke3(h, _b3P.x + Math.sin(i * 2.4) * 1.4, 0.3 + v * 0.7, _b3P.z + Math.cos(i * 1.3) * 1.4, 1.2 + v * 1.2, '#2a3a20', 0.25 * Math.sin(Math.PI * v));
    }
  }
});

const BS_AZRAKEL3 = Object.assign({}, BS_AZAROTH3, {
  skull: true, weapon: 'scythe', skin: '#3a2a4a', skinTop: '#5a4a6e', lava: '#b48cff', eye: '#e8d0ff', bone: '#d8d0c0', boneTop: '#f0ead8',
  armor: '#1a1426', armorTop: '#4a3a5e', horn: '#1a1420', hornTip: '#7a6a8e', fur: '#1a1020', hoof: '#0e0a12', cloth: '#24183a', grip: '#1a1018',
  blade: '#2a2238', bladeTop: '#8a7aa8', wingBone: '#c8c0b0', wingTop: '#ece6d6', mem: '#1a1024', memB: '#2a1838', memEdge: '#4a2a6a', vein: '#b48cff', worldH: 7.0
});
const BS_BELZAREK3 = Object.assign({}, BS_AZAROTH3, {
  longHorns: true, weapon: 'sword', skin: '#2a0a14', skinTop: '#4a1626', lava: '#ff3a5a', eye: '#ff9aaa', armor: '#120810', armorTop: '#3a1a26',
  horn: '#140a0e', hornTip: '#5a2a3a', fur: '#140608', cloth: '#2a0610', blade: '#160a10', bladeTop: '#5a2a3a', wingBone: '#24080e', wingTop: '#4a1420',
  mem: '#2a0610', memB: '#3a0a18', memEdge: '#6a0a24', vein: '#ff3a5a', worldH: 7.0
});
const BS_IFRAH3 = Object.assign({}, BS_SERETH3, {
  weapon: 'sword', flameHair: true, skin: '#b8402a', skinTop: '#e87a4a', lava: '#ffd34d', eye: '#fff0a0', hair: '#ff6a1a', horn: '#2a1410', hornTip: '#ffb04a',
  armor: '#3a1a10', armorTop: '#8a4a2a', cloth: '#5a1a0a', blade: '#5a2a10', bladeTop: '#ffb04a', mem: '#6a1a0a', memB: '#8a2a10', memEdge: '#ffb04a', vein: '#ffd34d',
  wingBone: '#4a1a0a', wingTop: '#8a3a1a', worldH: 6.4
});
MON3_BUILD.azrakel = (b) => bsDemon3(b, 'azrakel', BS_AZRAKEL3);
MON3_BUILD.belzarek = (b) => bsDemon3(b, 'belzarek', BS_BELZAREK3);
MON3_BUILD.ifrah = (b) => bsDemon3(b, 'ifrah', BS_IFRAH3);
// Flammen bzw. Seelenfeuer an Waffe und Krone
function bsDemonFire3(id, n) {
  return function (h, a, e, t, th) {
    if (!a.bones) return;
    const D = BOSS3[id];
    bsPtA3(a, D, 'weapon', _b3P);
    for (let i = 0; i < n; i++) {
      const v = (t * 1.5 + i / n) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.7) * 0.25, _b3P.y + v * 1.0, _b3P.z + Math.cos(i * 1.9) * 0.25, 0.65 * (1 - v * 0.6), 'flame', i % 2 ? th.mid : th.core, 0.7 * (1 - v));
    }
    bsPtA3(a, D, 'mouth', _b3P);
    for (let i = 0; i < 3; i++) {
      const v = (t * 1.3 + i / 3) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.1) * 0.15, _b3P.y + 0.55 + v * 0.8, _b3P.z, 0.55 * (1 - v * 0.5), 'flame', th.mid, 0.6 * (1 - v));
    }
  };
}
BOSS3.azrakel = Object.assign({}, BS_DEMON_BOSS3, {
  fx: 'tod', melee: ['sweep', 'chop', 'claw'], emit: 'weapon', pts: bsDemonPts3(BS_DEMON_J3), emi: [0.06, 0.03, 0.1],
  base: { aRx: -0.4, aRe: -0.7, aRz: 0.15, aLz: 0.25, aLe: -0.6, wing: 0.3 },
  ambient(h, a, e, t, th) {
    bsDemonFire3('azrakel', 3)(h, a, e, t, th);
    if (!a.bones) return;
    // Seelen kreisen um ihn
    bsPtA3(a, BOSS3.azrakel, 'core', _b3P);
    for (let i = 0; i < 3; i++) {
      const ang = t * 0.8 + i * 2.1;
      bsSprite3(h, _b3P.x + Math.cos(ang) * 2, _b3P.y - 0.4 + Math.sin(t * 1.3 + i) * 0.6, _b3P.z + Math.sin(ang) * 2, 0.5, 'flame', th.mid, 0.5);
    }
  }
});
BOSS3.belzarek = Object.assign({}, BS_DEMON_BOSS3, {
  fx: 'schatten', melee: ['chop', 'sweep', 'claw'], pts: bsDemonPts3(BS_DEMON_J3), emi: [0.1, 0.01, 0.03],
  base: { aRx: -0.35, aRe: -0.75, aRz: 0.18, aLz: 0.2, aLe: -0.5, wing: 0.25 },
  ambient(h, a, e, t, th) {
    bsDemonFire3('belzarek', 4)(h, a, e, t, th);
    if (!a.bones) return;
    bsPtA3(a, BOSS3.belzarek, 'back', _b3P);
    for (let i = 0; i < 4; i++) {
      const v = (t * 0.35 + i / 4) % 1;
      bsSmoke3(h, _b3P.x + Math.sin(i * 2.4) * 1.2, _b3P.y - 1.2 + v * 2.2, _b3P.z + Math.cos(i * 1.7) * 0.9, 0.9 + v, '#14060c', 0.4 * Math.sin(Math.PI * v));
    }
  }
});
BOSS3.ifrah = Object.assign({}, BS_DEMON_BOSS3, {
  fx: 'feuer', melee: ['sweep', 'chop', 'claw'], pts: bsDemonPts3(BS_DEMONF_J3), emi: [0.12, 0.05, 0.01],
  base: { aRx: -0.4, aRe: -0.7, aRz: 0.15, aLz: 0.25, aLe: -0.6, wing: 0.3 },
  ambient: bsDemonFire3('ifrah', 5)
});

const BS_VOLUND3 = {
  skin: '#5a5a62', skinTop: '#86868e', eye: '#cfe8ff', beard: '#24242a', beard2: '#4a4a56', rune: '#9fd0ff', stone: '#4a4a54', stoneTop: '#7a7a86',
  bronze: '#a87a3a', belt: '#5a3a20', band: '#6a4a2a', bandTop: '#a8783a', cloth: '#3a2a1a', wood: '#3a2a1c', apron: '#5a3a22', worldH: 6.8
};
const BS_PYRRHOS3 = {
  skin: '#2a2220', skinTop: '#4a3a34', eye: '#ffd34d', rune: '#ff7a2a', stone: '#1e1816', stoneTop: '#4a3a32', bronze: '#2a1a14', belt: '#2a1a14',
  band: '#3a2a22', bandTop: '#7a4a2a', cloth: '#3a1a10', wood: '#1a1210', worldH: 7.2
};
const BS_GORVOTH3 = {
  skin: '#5a3a30', skinTop: '#7e5a48', eye: '#ff6a1a', tusks: true, tusk: '#e8dcc0', iron: '#3a3a40', ironTop: '#7a7a86', stone: '#4a3a30', stoneTop: '#6a5a4a',
  bronze: '#4a4a50', belt: '#3a2a1a', band: '#3a3a40', bandTop: '#6a6a76', cloth: '#3a2a1e', wood: '#3a2a1c', chains: true, weapon: 'flail', worldH: 6.6
};
const BS_MOLGRATH3 = {
  skin: '#2e2420', skinTop: '#5a4438', eye: '#ffb04a', rune: '#ff6a1a', stone: '#241c18', stoneTop: '#4a3a30', bronze: '#2a201a', belt: '#1a1410',
  band: '#2a201a', bandTop: '#5a3a24', cloth: '#2a1a10', golemHead: true, weapon: 'none', worldH: 6.4
};
MON3_BUILD.volund = (b) => bsGiant3(b, 'volund', BS_VOLUND3);
MON3_BUILD.pyrrhos = (b) => bsGiant3(b, 'pyrrhos', BS_PYRRHOS3);
MON3_BUILD.gorvoth = (b) => bsGiant3(b, 'gorvoth', BS_GORVOTH3);
MON3_BUILD.molgrath = (b) => bsGiant3(b, 'molgrath', BS_MOLGRATH3);
// Glut steigt aus Rücken und Waffe, Funken springen (Riesen aus Basalt und Magma)
function bsGiantEmbers3(id, smoke) {
  return function (h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3[id], 'back', _b3P);
    for (let i = 0; i < 5; i++) {
      const v = (t * 0.45 + i / 5) % 1;
      if (smoke) bsSmoke3(h, _b3P.x + Math.sin(i * 2.3) * 1.0, _b3P.y - 0.5 + v * 2.5, _b3P.z + Math.cos(i * 1.7) * 0.8, 0.7 + v * 1.2, smoke, 0.3 * Math.sin(Math.PI * v));
      bsSprite3(h, _b3P.x + Math.sin(i * 1.3 + t) * 0.8, _b3P.y + v * 2, _b3P.z + Math.cos(i * 2.1) * 0.6, 0.18, 'spark', i % 2 ? th.mid : th.core, 0.9 * (1 - v));
    }
  };
}
BOSS3.volund = Object.assign({}, BS_GIANT_BOSS3, {
  fx: 'sturm', emit: 'weapon', melee: ['chop', 'stomp', 'punch'], emi: [0.04, 0.07, 0.12],
  // Blitze springen vom Hammer auf die Schürze und den Bart, Funken wie beim Schmieden
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.volund, 'weapon', _b3P);
    for (let i = 0; i < 4; i++) {
      const v = (t * 1.6 + i / 4) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.4) * v * 1.2, _b3P.y + v * 0.8 - v * v * 1.6, _b3P.z + Math.cos(i * 1.6) * v * 1.2, 0.14, 'spark', '#ffd08a', 0.9 * (1 - v));
    }
    if ((t * 2.7) % 1 < 0.16) {
      bsPtA3(a, BOSS3.volund, 'core', _b3N);
      if (_b3N.distanceTo(_b3P) < 6) bsBolt3(h, _b3P, _b3N, th, 0.025, 0.9, 6);
    }
  }
});
BOSS3.pyrrhos = Object.assign({}, BS_GIANT_BOSS3, { fx: 'feuer', emit: 'weapon', lineStyle: 'smash', melee: ['chop', 'stomp', 'slam2'], emi: [0.1, 0.04, 0.01], ambient: bsGiantEmbers3('pyrrhos', '#2a2220') });
BOSS3.gorvoth = Object.assign({}, BS_GIANT_BOSS3, { fx: 'glut', emit: 'weapon', lineStyle: 'smash', melee: ['chop', 'punch', 'stomp'], emi: [0.06, 0.03, 0.01], ambient: bsGiantEmbers3('gorvoth', null) });
BOSS3.molgrath = Object.assign({}, BS_GIANT_BOSS3, { fx: 'glut', emit: 'mouth', melee: ['slam2', 'punch', 'stomp'], emi: [0.1, 0.04, 0.01], ambient: bsGiantEmbers3('molgrath', '#2a2220') });

BOSS3.zerberos = Object.assign({}, BS_WOLF_DEF3, {
  fx: 'feuer', howl: false, emi: [0.1, 0.03, 0.01], pts: BQO_ZERBEROS_PTS3, nach: bqoDreikopf3,
  // Glut aus den drei Mäulern, Funken aus der Mähne
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    for (const m of ['mouth', 'mouthL', 'mouthR']) {
      bsPtA3(a, BOSS3.zerberos, m, _b3P);
      for (let i = 0; i < 3; i++) {
        const v = (t * 1.2 + i / 3 + m.length * 0.13) % 1;
        bsSprite3(h, _b3P.x + Math.sin(i) * 0.1, _b3P.y - v * 1.0, _b3P.z, 0.2, 'disc', i % 2 ? th.mid : th.core, 0.8 * (1 - v));
      }
    }
    bsPtA3(a, BOSS3.zerberos, 'back', _b3P);
    for (let i = 0; i < 3; i++) {
      const v = (t * 0.7 + i / 3) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.7) * 0.6, _b3P.y + v * 1.8, _b3P.z + Math.cos(i * 1.9) * 0.6, 0.5 * (1 - v), 'flame', th.mid, 0.6 * (1 - v));
    }
  }
});

// ============================================================================================================
// Sturmkönigin Tempestra (Sturmhorst): Harpyienkönigin
// Schlanker Frauenkörper mit silbernem Brustharnisch, riesige Federflügel (Arm, Hand, Schwungfedern; doppelseitige
// Fläche mit gefiedertem Hinterrand, darauf einzelne Schwungfedern), Federschurz, Vogelbeine mit geschuppten Läufen und
// Krallen, wildes Haar aus Federn, Sturmkrone aus Silber mit Blitzsteinen, Sturmspeer mit gezackter Blitzklinge. Sie
// schwebt mit langsamem Flügelschlag; um sie zieht eine Gewitterwolke, Blitze springen zum Speer.
// ============================================================================================================
const BS_HARPY_J3 = {
  hipY: 1.08, hipX: 0.13, kneeY: 0.66, ankleY: 0.22, footL: 0.16, waistY: 1.32, chestY: 1.54, shY: 1.79, shX: 0.252, neckY: 1.9,
  headY: 1.97, headZ: 0.05, hunch: 0.05, upper: 0.42, fore: 0.38, hand: 0.13, armOut: 0.07, jaw: [-0.04, 0.05],
  tail: [[0, 1.05, -0.18], [0, 0.9, -0.4], [0, 0.72, -0.6]], wing: [0.14, 1.76, -0.18], cape: [[0, 1.85, -0.2], [0, 1.0, -0.3]]
};
const BS_HARPY_P3 = bsBipJ3(BS_HARPY_J3);
const BS_HARPY_G3 = bsLerp3(BS_HARPY_P3[-1].W, BS_HARPY_P3[-1].Hd, 0.5);
const BS_HARPY_PTS3 = {
  mouth: [BB3.jaw, [0, 2.0, 0.18]], core: [BB3.chest, [0, 1.56, 0.22]], back: [BB3.chest, [0, 1.85, -0.2]], crown: [BB3.head, [0, 2.3, 0.05]],
  emit: [BB3.haR, [BS_HARPY_G3[0], BS_HARPY_G3[1], BS_HARPY_G3[2] + 1.35]], weapon: [BB3.haR, [BS_HARPY_G3[0], BS_HARPY_G3[1], BS_HARPY_G3[2] + 1.35]],
  sky: [BB3.haR, [BS_HARPY_G3[0], BS_HARPY_G3[1], BS_HARPY_G3[2] + 1.35]]
};
function bsHarpy3(b, id, V) {
  // seit 16.79: Flügel aus einzeln gelegten Schwung- und Deckfedern (js/bosse3d-gewand.js, bgwFluegel3), Federkleid vom
  // Hals bis zu den Hüften mit Halskrause, Federschurz und Federhosen, Vogelläufe mit Schildchen und gebogenen Krallen,
  // Frauengesicht mit Federhaar, Fächerschwanz. V.crown 'mask' (Schnabelmaske, Kyra), 'crest' (Federkamm), sonst
  // Sturmkrone; V.weapon 'fan' (Federfächer), 'claws' (leuchtende Krallen), sonst Sturmspeer
  const A = adder(b, null), fern = GEO3_LOD < 1, J = BS_HARPY_J3, P = BS_HARPY_P3, C = V, H = bkoHalb3(J), hb = BB3.head;
  const { rig } = bsBipRig3(J), brust = C.brust || mixColor(C.featherB, C.feather, 0.35);
  bkoHaut3(b, { C, hautArt: 'feder', hautMass: 2.4, hautKraft: 0.7, hautStd: 0 });
  const rows = [[0.92, -0.01, 0.15, 0.13, 0.15], [1.04, -0.01, 0.196, 0.148, 0.168], [1.16, 0, 0.186, 0.135, 0.142], [1.29, 0.015, 0.142, 0.106, 0.104], [1.4, 0.025, 0.154, 0.122, 0.11], [1.54, 0.035, 0.188, 0.148, 0.124], [1.66, 0.036, 0.21, 0.134, 0.13], [1.76, 0.036, 0.208, 0.1, 0.116], [1.83, 0.04, 0.13, 0.078, 0.088], [1.88, 0.043, 0.076, 0.066, 0.07], [1.94, 0.048, 0.064, 0.058, 0.06]];
  const K0 = [0, 2.078, 0.064], KS = 0.114, AH = bsLocal3(b, K0, 0, 0, 0, KS), rnd = (i, q = 0) => bkoZufall3(i * 3 + q * 17 + 5);
  const G5 = [[BB3.pelvis, 0], [BB3.spine, 0], [BB3.chest, 0], [H[0], 0], [H[1], 0]];
  const leib = (p) => { const t = hautStufe3(1.34, 1.6, p[1]), q = 1 - hautStufe3(1.06, 1.24, p[1]), h = 0.6 * hautStufe3(0.5, 1, Math.abs(p[0]) / J.shX) * hautStufe3(1.6, 1.74, p[1]); G5[0][1] = q; G5[1][1] = (1 - t) * (1 - q); G5[2][1] = t - h; G5[3][1] = p[0] > 0 ? h : 0; G5[4][1] = p[0] > 0 ? 0 : h; return G5; };
  // --- Leib: weicher Flaum, darüber Reihen kleiner Federn ---
  bgwMieder3(A, id, rows, { y1: 1.9, y0: 0.96, H, sX: J.shX, nv: 18, col: brust, kamm: brust, tal: darker(brust, 0.25), haut: 1, tief: 0, glanz: 0.1, gew: (u, v, p) => leib(p), ton: (u, v, f, c) => c.lerp(new THREE.Color(C.feather), 0.75 * hautStufe3(0.25, 0.75, Math.abs(2 * u - 1) < 0.5 ? 1 - 2 * Math.abs(2 * u - 1) : 0)) });
  const auf = (y, a, k) => { const p = bsTorsoAt3(rows, y, a, k), h = 0.02, q = bsTorsoAt3(rows, y - h, a, k), t = bgwNorm3([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), s = bsTorsoAt3(rows, y, a + 0.05, k), w = [s[0] - p[0], s[1] - p[1], s[2] - p[2]]; return { p, d: t, n: bgwNorm3([t[1] * w[2] - t[2] * w[1], t[2] * w[0] - t[0] * w[2], t[0] * w[1] - t[1] * w[0]]) }; };
  const raus = (q) => { const m = q.n[0] * q.p[0] + q.n[2] * (q.p[2] - 0.02); return m < 0 ? [-q.n[0], -q.n[1], -q.n[2]] : q.n; };
  if (!fern) bgwGefieder3(A, id + ':flaum', (E) => {
    for (let r = 0; r < 10; r++) {
      const y = 1.79 - r * 0.082, m = r < 2 ? 18 : 20;
      for (let i = 0; i < m; i++) {
        const a = ((i + (r % 2) / 2) / m) * BGW_TAU, q = auf(y, a, 1.005), n = raus(q), z = rnd(i, r), h = Math.max(0, Math.cos(a));
        const F = { feather: mixColor(C.feather, brust, 0.2 + 0.8 * h), featherTip: mixColor(C.feather, C.featherTip, 0.35 + 0.3 * (1 - h)), featherB: C.featherB };
        bgwFeder3(E, q.p, [q.d[0] + n[0] * 0.14, q.d[1] + n[1] * 0.14, q.d[2] + n[2] * 0.14], n, 0.135 + 0.02 * z, 0.036, { m: 2, zwei: 0, krumm: 0.1, spitz: 0.1, farbe: bgwFederFarbe3(F, 0.95 + 0.12 * z, 0.75, 0.3), gew: () => leib(q.p) });
      }
    }
  }, { mat: 'face' });
  // --- Halskrause, Schulterfedern, Federschurz ---
  const lage = (E, m, von, bis, ort, o) => { for (let i = 0; i < m; i++) { const u = m > 1 ? i / (m - (o.zu ? 0 : 1)) : 0.5, q = ort(von + (bis - von) * u, i), z = rnd(i, o.nr || 1); bgwFeder3(E, q.p, q.d, q.n, q.l * (0.93 + 0.14 * z), q.w, { m: o.m || 3, leicht: fern, zwei: o.zwei, krumm: q.k == null ? 0.12 : q.k, seit: q.s || 0, spitz: o.spitz == null ? 0.3 : o.spitz, farbe: bgwFederFarbe3(o.C || C, 0.93 + 0.14 * z, o.ende == null ? 0.85 : o.ende, o.ab == null ? 0.4 : o.ab), gew: q.g }); } };
  bgwGefieder3(A, id + ':krause', (E) => {
    const nz = fern ? 13 : 19;
    for (const [r, l, y] of fern ? [[0, 0.26, 1.835], [1, 0.18, 1.875]] : [[0, 0.26, 1.83], [1, 0.2, 1.865], [2, 0.13, 1.9]]) lage(E, nz, r / nz * Math.PI, BGW_TAU + r / nz * Math.PI, (a) => {
      const q = auf(y, a, 1.02), n = raus(q), s = Math.abs(Math.sin(a)), aus = 0.95 + 0.25 * s;
      return { p: q.p, d: [Math.sin(a) * aus, -0.62 - 0.2 * Math.max(0, Math.cos(a)), Math.cos(a) * aus], n: [n[0] * 0.4, 1, n[2] * 0.4], l: l * (1 + 0.18 * s), w: (fern ? 0.066 : 0.05) - 0.008 * r, k: 0.3, g: (t) => leib([q.p[0] * (1 + t), Math.max(1.62, q.p[1] - 0.1 * t), q.p[2]]) };
    }, { zu: 1, nr: 2 + r, C: r === 1 ? { feather: C.featherB, featherTip: C.featherTip } : C });
  });
  const beinG = (x, t) => { const r = hautStufe3(-0.1, 0.1, x); return [[BB3.pelvis, 1 - 0.55 * t], [BB3.thL, 0.55 * t * r], [BB3.thR, 0.55 * t * (1 - r)]]; };
  bgwGefieder3(A, id + ':schurz', (E) => {
    for (const [r, l, y] of fern ? [[0, 0.46, 1.07], [1, 0.31, 1.145]] : [[0, 0.46, 1.06], [1, 0.34, 1.12], [2, 0.21, 1.17]]) { const nz = fern ? 12 : 16; lage(E, nz, r / nz * Math.PI, BGW_TAU + r / nz * Math.PI, (a) => { const q = auf(y, a, 1.03), n = raus(q), h = Math.max(0, -Math.cos(a)); return { p: q.p, d: [Math.sin(a) * 0.4, -1, Math.cos(a) * 0.34], n, l: l * (1 + 0.25 * h), w: fern ? 0.076 : 0.058, k: 0.1, g: (t) => beinG(q.p[0], t * (l / 0.46)) }; }, { zu: 1, nr: 6 + r, spitz: 0.45 }); }
  });
  // --- Schmuck: Brustkragen aus Silber, Gürtel ---
  bgwStoff3(A, id + ':brustkragen', (u, v) => { const a = (u - 0.5) * 2.5, y = 1.85 - 0.2 * v * (0.55 + 0.45 * Math.cos(a * 1.1)), p = bsTorsoAt3(rows, y, a, 1); return [p[0] * 1.05, y, p[2] + 0.03 * Math.cos(a)]; }, { nu: 18, nv: 4, hin: [0, 1.75, -0.1], tief: 0, haut: 0, glanz: 1, col: C.silver, kamm: C.silver, tal: C.silver, ton: (u, v, f, c) => c.lerp(new THREE.Color(C.silverTop), 0.6 * Math.pow(Math.sin(v * Math.PI), 2) * (0.4 + 0.6 * Math.abs(Math.sin(u * 28)))), borte: { col: C.silverTop, r: 0.008, seiten: 1, oben: 1, shine: 1 }, schatten: 0, gew: (u, v, p) => leib(p) });
  const steine = { trim: C.silver, gem: C.glow, gemTop: '#ffffff' };
  bgwBrosche3(A, [0, 1.675, 0.215], [0, 0.1, 1], 0.03, steine, BB3.chest);
  if (!fern) for (const sx of [-1, 1]) bgwBrosche3(A, [sx * 0.1, 1.715, 0.17], [sx * 0.5, 0.2, 1], 0.017, steine, BB3.chest);
  bgwGurt3(A, id, rows, 1.19, { h: 0.06, k: 1.04, plus: 0.018, tiefer: 0.035, bone: BB3.pelvis, col: C.silver, kamm: C.silverTop, glanz: 1, borte: { col: C.silverTop, r: 0.007, oben: 1, shine: 1 } });
  bgwBrosche3(A, [0, 1.155, 0.17], [0, 0, 1], 0.034, steine, BB3.pelvis);
  for (const sx of [-1, 1]) {
    const [ub, fb] = bsArmB3(sx), [tb, sb, fu] = bsLegB3(sx), Q = P[sx], hs = H[sx > 0 ? 0 : 1];
    // --- Arm: Schulter unter Federn, Oberarm, Armschiene mit Federbart, Hand ---
    bkoZug3(A, id + ':oberarm' + sx, [[Q.S[0] - sx * 0.07, Q.S[1] + 0.012, Q.S[2]], [Q.S[0] - sx * 0.005, Q.S[1] - 0.004, Q.S[2]], bsLerp3(Q.S, Q.E, 0.3), bsLerp3(Q.S, Q.E, 0.7), Q.E], [0.052, 0.064, 0.06, 0.047, 0.044], 12, 9, { col: (v, a) => mixColor(C.feather, mixColor(C.skin, C.skinTop, 0.35 + 0.35 * Math.sin(a)), hautStufe3(0.3, 0.42, v)), gew: (v) => { const s = 0.75 * (1 - hautStufe3(0.05, 0.34, v)), e = 0.5 * hautStufe3(0.85, 1, v); return [[hs, s], [ub, 1 - s - e], [fb, e]]; }, haut: 0, schatten: [5, 5] });
    bgwUnterarm3(A, id, sx, P, C, 0.045, 0.031);
    bkoStulpe3(A, fb, bsLerp3(Q.E, Q.W, 0.34), bsLerp3(Q.E, Q.W, 0.92), 0.05, 0.04, { col: C.silver, top: C.silverTop, kante: C.silverTop, shine: 1, haut: 0 });
    bsHand3(A, sx, P, 0.05, C.skin, { neu: 1, C, top: C.skinTop, claw: C.claw, clawL: V.weapon === 'claws' ? 0.05 : 0.035 });
    bgwGefieder3(A, id + ':arm' + sx, (E) => {
      const D = bgwNorm3([Q.W[0] - Q.E[0], Q.W[1] - Q.E[1], Q.W[2] - Q.E[2]]), O = bgwNorm3([Q.E[0] - Q.S[0], Q.E[1] - Q.S[1], Q.E[2] - Q.S[2]]);
      // Schulter: drei Lagen, die über den Oberarm fallen
      for (const [r, l, z] of fern ? [[0, 0.23, 0.14], [1, 0.18, -0.02]] : [[0, 0.23, 0.2], [1, 0.2, 0.08], [2, 0.17, -0.02], [3, 0.15, -0.1]]) lage(E, fern ? 7 : 9, -2.5, 2.5, (a) => { const c = bsLerp3(Q.S, Q.E, z * 0.6), n = [sx * Math.cos(a) * 0.95, 0.3, Math.sin(a)]; return { p: [c[0] + sx * (Math.cos(a) * (0.05 - 0.008 * r) - 0.012 * r), c[1] + 0.05 + 0.004 * r, c[2] + Math.sin(a) * (0.056 - 0.01 * r)], d: [O[0] + n[0] * 0.42, O[1], O[2] + n[2] * 0.42], n, l, w: fern ? 0.057 : 0.044, k: 0.2, g: (t) => { const s = 0.6 * (1 - hautStufe3(0.2, 1, t)); return [[hs, s], [ub, 1 - s]]; } }; }, { nr: 11 + r + sx, zwei: 0 });
      // Federbart am Unterarm
      if (!fern) lage(E, 7, 0.12, 0.82, (t, i) => { const c = bsLerp3(Q.E, Q.W, t); return { p: [c[0] + sx * 0.012, c[1], c[2] - 0.042], d: [D[0] * -0.35 + sx * 0.25, D[1] * -0.35 - 0.15, -1], n: [sx, 0.2, 0.1], l: 0.2 - 0.02 * Math.abs(i - 2), w: 0.034, k: 0.12, g: () => [[fb, 1]] }; }, { nr: 21 + sx, spitz: 0.6 });
    });
    // --- Bein: Federhose, geschildeter Lauf, Zehen mit Ballen und gebogenen Krallen ---
    const KN = Q.K, AN = Q.A, hosen = (v) => 0.098 * (1 - 0.18 * v) * (1 - 0.62 * hautStufe3(0.62, 1, v));
    bkoZug3(A, id + ':schenkel' + sx, [[Q.H[0] * 0.85, Q.H[1] + 0.03, Q.H[2] - 0.01], bsLerp3(Q.H, KN, 0.4), bsLerp3(Q.H, KN, 0.8), bsLerp3(KN, AN, 0.1)], hosen, 10, 9, { col: (v) => mixColor(C.feather, brust, 0.3 * (1 - v)), gew: (v) => { const p = 0.4 * (1 - hautStufe3(0, 0.3, v)), k = 0.5 * hautStufe3(0.8, 1, v); return [[BB3.pelvis, p], [tb, 1 - p - k], [sb, k]]; }, haut: 1, schatten: [5, 5] });
    bgwGefieder3(A, id + ':hose' + sx, (E) => { for (const r of fern ? [0, 1, 2] : [0, 1, 2, 3]) lage(E, fern ? 7 : 9, r * 0.35, BGW_TAU + r * 0.35, (a) => { const t = 0.14 + r * (fern ? 0.27 : 0.22), c = bsLerp3(Q.H, KN, t), R = hosen(t * 0.85) * 0.96; return { p: [c[0] + Math.sin(a) * R, c[1], c[2] + Math.cos(a) * R], d: [Math.sin(a) * 0.2, -1, Math.cos(a) * 0.2 - 0.06], n: [Math.sin(a), 0.2, Math.cos(a)], l: fern ? 0.25 : 0.2 - 0.012 * r, w: fern ? 0.056 : 0.042, k: 0.12, g: (s) => { const k = r === 3 ? 0.6 * s : 0; return [[tb, 1 - k], [sb, k]]; } }; }, { zu: 1, nr: 31 + r + sx, zwei: 0 }); });
    const ring = (v, n) => Math.pow(Math.abs(Math.sin(v * n * Math.PI)), 0.5), lauf = (n) => (v, a) => mixColor(C.legD, C.leg, (Math.cos(a) > -0.2 ? 0.25 + 0.75 * ring(v, n) : 0.7) * (0.8 + 0.2 * Math.cos(a)));
    bkoZug3(A, id + ':lauf' + sx, [bsLerp3(KN, AN, -0.02), bsLerp3(KN, AN, 0.5), [AN[0], AN[1], AN[2] - 0.004], [AN[0], 0.075, AN[2] + 0.004]], (v) => 0.033 * (1 - 0.2 * Math.sin(v * Math.PI)) * (0.94 + 0.08 * ring(v, 11)) + 0.008 * hautStufe3(0.8, 1, v), 24, 8, { col: lauf(11), gew: (v) => { const t = hautStufe3(0.68, 0.86, v); return [[sb, 1 - t], [fu, t]]; }, haut: 0, shine: 0.3, schatten: [5, 5] });
    for (const [w, l, z] of [[-0.55, 0.15, 0], [0, 0.18, 1], [0.55, 0.15, 2], [Math.PI, 0.1, 3]]) {
      const s = Math.sin(w * sx), c = Math.cos(w), at = [AN[0], 0.07, AN[2]], e = [at[0] + s * l, 0.038, at[2] + c * l];
      bkoZug3(A, id + ':zehe' + sx + z, [at, [at[0] + s * l * 0.45, 0.075, at[2] + c * l * 0.45], e], (v) => 0.0265 * (1 - 0.32 * v) * (0.9 + 0.16 * Math.abs(Math.cos(v * 3 * Math.PI))), 10, 7, { col: lauf(5), gew: () => [[fu, 1]], haut: 0, shine: 0.3 });
      bkoZug3(A, id + ':kralle' + sx + z, [[e[0] - s * 0.01, 0.045, e[2] - c * 0.01], [e[0] + s * 0.05, 0.055, e[2] + c * 0.05], [e[0] + s * 0.085, 0.02, e[2] + c * 0.085], [e[0] + s * 0.09, -0.02, e[2] + c * 0.09]], (v) => 0.018 * Math.pow(1 - v, 0.7) + 0.001, 7, 6, { col: (v) => mixColor(C.claw, lighter(C.claw, 0.35), v), gew: () => [[fu, 1]], haut: 0, shine: 0.9 });
    }
  }
  // --- Flügel, Fächerschwanz ---
  for (const sx of [1, -1]) bgwFluegel3(A, id, sx, J, C, V.wingK || 1.25);
  bgwGefieder3(A, id + ':schwanz', (E) => {
    const g = (t) => { const x = hautStufe3(0.12, 0.45, t), y = hautStufe3(0.45, 0.85, t); return [[BB3.t1, 1 - x], [BB3.t2, x * (1 - y)], [BB3.t3, x * y]]; }, m = fern ? 8 : 9;
    lage(E, m, -0.72, 0.72, (a, i) => ({ p: [Math.sin(a) * 0.05, 1.05 - 0.004 * Math.abs(i - 4), -0.13], d: [Math.sin(a) * 0.9, -0.62, -Math.cos(a)], n: [-Math.sin(a) * 0.35, 0.85, -0.55], l: 0.86 - 0.2 * Math.abs(a), w: fern ? 0.08 : 0.07, k: -0.06, s: 0, g }), { m: 6, nr: 41, spitz: 0.2, ab: 0.35 });
    if (!fern) for (const s of [1, -1]) lage(E, 7, -0.6, 0.6, (a) => ({ p: [Math.sin(a) * 0.055, 1.07 - (s < 0 ? 0.05 : 0), -0.14], d: [Math.sin(a) * 0.9, -0.62, -Math.cos(a)], n: [-Math.sin(a) * 0.3 * s, 0.85 * s, -0.55 * s], l: 0.36, w: 0.055, k: 0.05, g }), { nr: 43 + s, zwei: 0, C: { feather: C.featherB, featherTip: C.featherTip } });
  });
  // --- Kopf: Gesicht, Augen, Federbrauen, Federhaar ---
  bgwHals3(A, id, K0, KS, J, C);
  const ort = bkoKopf3(A, 'frau', K0, KS, C, { haar: C.hair, haut: 0, muskel: 0.3, glanz: 0.14, lippe: mixColor(C.skin, '#7a2a44', 0.45) });
  bkoAugen3(AH, ort, C.eye, { s: 0.108, wut: 0.26, p: BKO_AUGEN.frau, dunkel: '#141020' });
  const kopfP = (ph, a, k = 1.05) => { const n = [Math.sin(a) * Math.sin(ph), Math.cos(ph), -Math.cos(a) * Math.sin(ph)]; return { p: [K0[0] + n[0] * k * KS, K0[1] + n[1] * 1.12 * k * KS, K0[2] - 0.06 * KS + n[2] * k * KS], n }; };
  const kamm = V.crown === 'crest' || V.crown === 'mask', Ch = { feather: C.hair, featherTip: C.featherTip, featherB: darker(C.hair, 0.2) };
  bgwGefieder3(A, id + ':haar', (E) => {
    const hg = (h) => (t) => { const x = 0.55 * hautStufe3(0.35, 1, t) * h; return [[hb, 1 - x], [BB3.chest, x]]; };
    if (!fern) for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) { const p = ort(sx * (0.5 + 0.12 * k), 0.3 + 0.06 * k, 0.74 - 0.16 * k); bgwFeder3(E, [K0[0] + p[0] * KS, K0[1] + p[1] * KS, K0[2] + p[2] * KS], [sx * 0.75, 0.5 + 0.12 * k, -0.62], [sx * 0.55, 0.55, 0.6], 0.15 + 0.03 * k, 0.017, { m: 3, krumm: 0.12, spitz: 0.8, farbe: bgwFederFarbe3(Ch, 1, 0.8, 0.3), gew: () => [[hb, 1]] }); }
    for (const [ph, w, m, l, dy, sch] of fern ? [[1.5, 1.35, 7, 0.5, -1.1, 1], [1.05, 1.9, 8, 0.44, -0.45, 0.75], [0.6, 2.35, 8, 0.34, 0.1, 0.4]] : [[1.62, 1.25, 7, 0.5, -1.25, 1], [1.28, 1.55, 9, 0.5, -0.85, 1], [0.95, 1.95, 10, 0.42, -0.35, 0.7], [0.62, 2.35, 9, 0.33, 0.1, 0.4], [0.34, 2.5, 6, 0.26, 0.45, 0.2]])
      lage(E, m, -w, w, (a, i) => { const q = kopfP(ph, a), hin = 1 - 0.35 * Math.abs(a) / 2.5; return { p: q.p, d: [q.n[0] * 0.62 + 0.12 * (rnd(i, 9) - 0.5), dy + 0.25 * (rnd(i, 7) - 0.5), -hin], n: q.n, l: l * (1 - 0.12 * Math.abs(a) / 2.5), w: fern ? 0.052 : 0.038, k: 0.1, g: hg(sch) }; }, { nr: 50 + m, spitz: 0.65, C: Ch, ende: 0.7, ab: 0.45 });
    // Federkamm: aufgerichtet, von der Stirn bis zum Nacken
    if (kamm) lage(E, fern ? 6 : 8, 0, 1, (u) => { const q = kopfP(-0.35 + u * 1.55, 0, 1.03), h = Math.sin((0.18 + 0.82 * u) * Math.PI); return { p: [0, q.p[1], q.p[2]], d: [0.05 * Math.sin(u * 21), 0.95 - 0.75 * u, 0.12 - 1.15 * u], n: [1, 0, 0], l: 0.2 + (V.crown === 'crest' ? 0.27 : 0.15) * h, w: fern ? 0.054 : 0.042, k: 0.02 * Math.sin(u * 30), g: () => [[hb, 1]] }; }, { nr: 71, m: 4, spitz: 0.25, C: { feather: C.feather, featherTip: C.kamm || C.featherTip, featherB: C.feather }, ende: 1, ab: 0.35 });
  });
  const reif = () => bkoZug3(A, id + ':reif', Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * BGW_TAU; return [Math.sin(a) * KS * 0.99, K0[1] + KS * (0.56 - 0.1 * Math.cos(a)), K0[2] - 0.02 * KS + Math.cos(a) * KS * 1.03]; }), () => 0.0125, 30, 5, { col: (v, a) => mixColor(C.silver, C.silverTop, 0.5 + 0.5 * Math.sin(a * 2)), gew: () => [[hb, 1]], haut: 0, shine: 1, noShadow: true });
  if (V.crown === 'mask') {
    // Schnabelmaske aus Silber: liegt auf Stirn und Nase, läuft an den Schläfen in Schwingen aus; Augen leuchten durch
    bgwStoff3(A, id + ':maske', (u, v) => {
      const e = 2 * u - 1, a = e * 1.42, z = Math.exp(-((a / 0.27) ** 2)), s = hautStufe3(0.2, 1, v), f = Math.pow(Math.abs(e), 2.2), y = 0.5 + 0.5 * f + 0.12 * z - (0.62 + 0.42 * f) * v - 0.42 * z * s;
      return [Math.sin(a) * KS * (1.04 + 0.16 * f * (1 - v)) * (1 - 0.1 * z * s), K0[1] + y * KS, K0[2] + Math.cos(a) * KS * 1.03 + KS * (z * (0.1 + 0.8 * s * s) - 0.12 * f)];
    }, { nu: 30, nv: 9, hin: [0, 2.08, 0], tief: 0, haut: 0, glanz: 1, col: C.silver, kamm: C.silver, tal: C.silver, mat: 'face', ton: (u, v, f, c) => { const e = Math.abs(2 * u - 1); c.lerp(new THREE.Color(darker(C.silver, 0.45)), 0.55 * Math.pow(0.5 + 0.5 * Math.sin(e * 34 + v * 7), 3) * hautStufe3(0.35, 0.6, e)); c.lerp(new THREE.Color(C.silverTop), 0.75 * Math.exp(-((e / 0.13) ** 2)) + 0.3 * (1 - v)); }, borte: { col: C.silverTop, r: 0.0045, seiten: 1, oben: 1, shine: 1 }, schatten: 0, gew: () => [[hb, 1]] });
    for (const sx of [-1, 1]) {
      A(ball(8), '#0a0c16', { bone: hb, p: [sx * 0.046, K0[1] + 0.014, K0[2] + KS * 1.0], s: [0.036, 0.02, 0.014], r: [0, sx * 0.45, sx * 0.32], mat: 'face', noShadow: true, haut: 0 });
      A(ball(8), C.glow, { eye: 1, bone: hb, p: [sx * 0.047, K0[1] + 0.014, K0[2] + KS * 1.09], s: [0.025, 0.0095, 0.008], r: [0, sx * 0.45, sx * 0.32], mat: 'glow', noShadow: true });
    }
  } else if (V.crown === 'crest') {
    reif();
    bgwBrosche3(A, [0, K0[1] + KS * 0.5, K0[2] + KS * 1.04], [0, 0.15, 1], 0.022, steine, hb);
    if (!fern) for (const sx of [-1, 1]) bgwBrosche3(A, [sx * KS * 0.62, K0[1] + KS * 0.52, K0[2] + KS * 0.83], [sx * 0.7, 0.15, 0.8], 0.013, steine, hb);
  } else {
    // Sturmkrone: Silberreif mit gezackten Blitzen, dazwischen Steine
    reif();
    for (let k = 0; k < 7; k++) {
      const a = ((k - 3) / 3) * 1.35, h = 0.27 - 0.04 * Math.abs(k - 3), x = Math.sin(a), z = Math.cos(a), p = (o, y) => [x * KS * (1 + o), K0[1] + KS * (0.58 - 0.1 * z) + y, K0[2] - 0.02 * KS + z * KS * (1.03 + o)];
      bkoZug3(A, id + ':blitz' + k, [p(0, 0), p(0.24, h * 0.36), p(0.1, h * 0.5), p(0.36, h * 0.82), p(0.34, h)], (v) => 0.02 * Math.pow(1 - v, 0.75) + 0.001, 14, 6, { col: (v, a) => mixColor(darker(C.silver, 0.25), C.silverTop, 0.5 + 0.5 * Math.sin(a + 0.6)), gew: () => [[hb, 1]], haut: 0, shine: 1, noShadow: true, mat: 'face' });
      if (k % 2) bgwBrosche3(A, p(0.04, 0.004), [x, 0.1, z], 0.015, steine, hb);
    }
  }
  // --- Waffe ---
  const G = BS_HARPY_G3, hbR = BB3.haR, um = () => [[hbR, 1]];
  if (V.weapon === 'fan') {
    // Federfächer: Griff, neun große Federn im Halbkreis, Quaste
    bkoZug3(A, id + ':griff', [[G[0], G[1], G[2] - 0.13], [G[0], G[1], G[2]], [G[0], G[1], G[2] + 0.13]], (v) => 0.02 + 0.006 * Math.cos(v * BGW_TAU), 8, 7, { col: (v) => mixColor(C.wood, lighter(C.wood, 0.3), v), gew: um, haut: 0 });
    bgwGefieder3(A, id + ':faecher', (E) => { for (const [m, l, w, C2] of fern ? [[8, 0.66, 0.076, C]] : [[9, 0.66, 0.066, C], [7, 0.36, 0.055, { feather: C.featherB, featherTip: C.featherTip }]]) lage(E, m, -1.15, 1.15, (a, i) => ({ p: [G[0] + 0.004 * (i % 2) + (m === 7 ? 0.012 : 0), G[1] + Math.sin(a) * 0.03, G[2] + 0.12 + Math.cos(a) * 0.02], d: [0, Math.sin(a), Math.cos(a)], n: [1, 0, 0], l, w, k: 0.04, g: um }), { nr: 80 + m, m: 4, spitz: 0.15, C: C2, ende: 1, ab: 0.4 }); });
    bgwBrosche3(A, [G[0] + 0.025, G[1], G[2] + 0.13], [1, 0, 0], 0.034, steine, hbR);
    bgwBrosche3(A, [G[0] - 0.02, G[1], G[2] + 0.13], [-1, 0, 0], 0.034, steine, hbR);
  } else if (V.weapon === 'claws') {
    // leuchtende Sturmkrallen an beiden Händen
    for (const sx of [-1, 1]) { const h = bsArmB3(sx)[2], c = bsLerp3(P[sx].W, P[sx].Hd, 0.75); for (let k = 0; k < 3; k++) { const z = c[2] + (k - 1) * 0.034; bkoZug3(A, id + ':sturmkralle' + sx + k, [[c[0] + sx * 0.03, c[1] - 0.02, z], [c[0] + sx * 0.055, c[1] - 0.1, z + 0.02], [c[0] + sx * 0.03, c[1] - 0.2, z + 0.07]], (v) => 0.013 * Math.pow(1 - v, 0.8) + 0.0008, 7, 5, { col: (v) => mixColor(C.glow, '#ffffff', 1 - v), gew: () => [[h, 1]], haut: 0, mat: 'glow', noShadow: true }); } }
  } else {
    // Sturmspeer: umwickelter Schaft, Silberringe, gezackte Blitzklinge, Federbusch
    bkoZug3(A, id + ':schaft', [[G[0], G[1], G[2] - 0.78], [G[0], G[1], G[2] + 0.2], [G[0], G[1], G[2] + 1.24]], (v) => 0.026 * (1 - 0.35 * Math.max(0, 0.08 - v) / 0.08) * (1 + 0.05 * Math.sin(v * 90)), 26, 7, { col: (v, a) => mixColor(C.wood, lighter(C.wood, 0.35), 0.5 + 0.5 * Math.sin(a + v * 60)), gew: um, haut: 0, schatten: [3, 4] });
    for (const z of [-0.12, 0.12, 1.17, 1.22]) A(cyl3(1, 1, 1, fern ? 6 : 12), C.silver, { bone: hbR, p: [G[0], G[1], G[2] + z], r: [Math.PI / 2, 0, 0], s: [0.037, 0.03, 0.037], shine: 1, top: C.silverTop, noShadow: true, haut: 0 });
    A(bsBlade3('sturmspeer', [[0, 0.05], [0.12, 0.08], [0.08, 0.02], [0.24, 0.06], [0.42, 0], [0.24, -0.06], [0.08, -0.02], [0.12, -0.08], [0, -0.05]], 0.025, 0.008), C.silver, { bone: hbR, p: [G[0], G[1], G[2] + 1.22], top: C.silverTop, shine: 1, haut: 0 });
    A(box3(), C.glow, { bone: hbR, p: [G[0], G[1], G[2] + 1.42], s: [0.03, 0.018, 0.3], mat: 'glow', noShadow: true });
    bgwGefieder3(A, id + ':busch', (E) => lage(E, fern ? 4 : 9, 0, BGW_TAU, (a) => ({ p: [G[0] + Math.sin(a) * 0.026, G[1] + Math.cos(a) * 0.026, G[2] + 1.15], d: [Math.sin(a) * 0.55, Math.cos(a) * 0.55 - 0.25, -1], n: [Math.sin(a), Math.cos(a), 0.4], l: 0.24, w: fern ? 0.05 : 0.03, k: 0.1, g: um }), { zu: 1, nr: 91, spitz: 0.6 }));
  }
  return bsRes3(id, rig, J, 2.35, V.worldH);
}
// Schweben: Die Beine hängen locker angewinkelt und pendeln, im Flug ziehen sie nach; beugt sie sich zum Angriff vor,
// schnellen die Krallen nach vorn (Haken def.nach, nach der Zweibeiner-Bewegung)
function bsHarpyBeine3(a, e, dt, corpse) {
  const B = a.bones, S = a.bs, t = game.time, h = Math.min(0.05, dt || 0);
  if (!S || !S.P) return;
  const Z = a.hp3 || (a.hp3 = { k: 0, g: 0, v: 0 }), P = S.P, zieh = (x, y, r) => x + (y - x) * (1 - Math.exp(-r * h));
  Z.k = zieh(Z.k, corpse ? 0 : 1, corpse ? 5 : 3);
  Z.g = zieh(Z.g, S.gw || 0, 4);
  Z.v = zieh(Z.v, Math.max(0, Math.min(1, (P.lean - 0.2) * 2.6)), 12);
  if (Z.k < 0.001) return;
  for (const sx of BS_SIDES3) {
    const [th, sh, ft] = bsLegB3(sx), i = sx > 0 ? 0 : 1, w = bwWehen(t * 1.1 + i * 2.3, 13 + i), k = Z.k;
    B[th].rotation.x += k * (-0.42 + 0.2 * i + 0.09 * w + 0.5 * Z.g - (1.15 - 0.25 * i) * Z.v);
    B[th].rotation.z += k * sx * 0.05;
    B[sh].rotation.x += k * (0.72 - 0.16 * i + 0.1 * bwWehen(t * 1.1 + i * 2.3 - 0.5, 13 + i) - 0.1 * Z.g - 0.25 * Z.v);
    B[ft].rotation.x += k * (0.55 + 0.1 * bwWehen(t * 1.1 + i * 2.3 - 0.9, 13 + i) - 1.05 * Z.v);
  }
}
const BS_TEMPESTRA3 = {
  skin: '#d8ccdc', skinTop: '#f0e8f4', eye: '#cfe8ff', hair: '#e8eef8', feather: '#e8eef8', featherTip: '#6a7a9a', featherB: '#9aa6c0', wingBone: '#4a5a8a', wingTop: '#8a9ac8',
  leg: '#c8b070', legD: '#8a7444', claw: '#2a2a32', silver: '#9aa8c0', silverTop: '#e0e8f4', glow: '#cfe8ff', wood: '#2a2e3a', wingK: 1.3, worldH: 6.2
};
MON3_BUILD.tempestra = (b) => bsHarpy3(b, 'tempestra', BS_TEMPESTRA3);
BOSS3.tempestra = {
  kind: 'biped', wings: true, tail: true, fx: 'himmel', emit: 'weapon', melee: ['thrust', 'claw', 'sweep'], float: 0.55, blob: 1.1, dome: 1.4,
  pts: BS_HARPY_PTS3, nach: bsHarpyBeine3, deathPts: ['core', 'mouth', 'back', 'weapon'], skyAt: 'sky', gait: 0.7, emi: [0.05, 0.06, 0.1],
  base: { aRx: -0.35, aRe: -0.9, aRz: 0.15, aLz: 0.3, aLe: -0.6, wing: 0.85, flapAmp: 0.28, flapHz: 1.1 },
  // sie schwebt: Flügel bleiben offen und schlagen langsam, auch beim Laufen
  anim(T, c, e, stage) {
    if (stage !== 'pre' || c.corpse) return;
    if (T.wing < 0.7) T.wing = 0.75;
    if (T.flapAmp < 0.25) { T.flapAmp = 0.3; T.flapHz = c.moving ? 1.6 : 1.1; }
  },
  // Gewitterwolke über ihr, Blitze springen zum Speer, Federn wirbeln
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.tempestra, 'crown', _b3P);
    const cx = _b3P.x, cy = _b3P.y + 2.6, cz = _b3P.z;
    for (let i = 0; i < 5; i++) bsSmoke3(h, cx + Math.sin(i * 1.26 + t * 0.25) * 1.3, cy + Math.cos(i * 2.1) * 0.2, cz + Math.cos(i * 1.26 + t * 0.25) * 1.0, 1.4 + 0.3 * Math.sin(t + i), '#3a4058', 0.5);
    if ((t * 2.9) % 1 < 0.16) {
      _b3P2.set(cx + Math.sin(t * 7) * 0.8, cy - 0.2, cz);
      bsPtA3(a, BOSS3.tempestra, 'weapon', _b3N);
      if (_b3N.distanceTo(_b3P2) < 7) bsBolt3(h, _b3P2, _b3N, th, 0.03, 0.9, 6);
    }
    for (let i = 0; i < 3; i++) {
      const v = (t * 0.4 + i / 3) % 1;
      const ang = t * 1.5 + i * 2.1;
      bsSprite3(h, e.x * U3 + Math.cos(ang) * 1.6, 0.3 + v * 3, feetY(e) * U3 + Math.sin(ang) * 1.6, 0.18, 'spark', th.mid, 0.7 * (1 - v));
    }
  }
};
