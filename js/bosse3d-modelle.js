// Modelle der Endbosse der Karten (seit 14.80, Baukasten und Animation in bosse3d.js). Je Boss ein eigener Bauplan
// passend zu seinem Wesen; die Schattenendbosse sind eigene Abwandlungen ihres Gegenstücks (andere Farben, anderes
// Zubehör, andere Waffe, eigene Effekte). Alle Maße im Modell; die Weltgröße (worldH) bestimmt die Grundgröße, der
// Kampfkreis (Treffer, Reichweiten, Zielwahl) bleibt unverändert.

// Ergebnis für MON3_BUILD: Skelett, Höhe, eigene Grundgröße (Welt = worldH)
function bsRes3(id, rig, J, height, worldH) {
  const t = MONSTER_TYPES[id];
  const rs = t && t.raid ? t.raid.scale : 1;
  return { rig, J, height, family: 'boss3', boss3: id, noFlair: true, style: null, ownScale: worldH / height / rs };
}
// Teile in eigenen Koordinaten (z. B. Kopf geneigt): adder mit Elternmatrix
function bsLocal3(b, at, rx = 0, ry = 0, rz = 0, s = 1) {
  return adder(b, new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s)));
}
// flache Form (Klinge, Platte) aus Umrisspunkten in der Ebene (u vor, v hoch), Dicke quer (x)
function bsBlade3(key, pts, depth = 0.04, bevel = 0.012) {
  return geo3('bs:klinge:' + key, () => {
    const s = new THREE.Shape();
    pts.forEach(([u, v], i) => (i ? s.lineTo(u, v) : s.moveTo(u, v)));
    s.lineTo(pts[0][0], pts[0][1]);
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 4 });
    g.translate(0, 0, -depth / 2);
    g.rotateY(-Math.PI / 2);
    return smoothGeo(g);
  });
}
// Fellbüschel / Zacken entlang einer Reihe
function bsTufts3(A, list, col, top, o = {}) {
  for (const [p, d, len, r, bone] of list) pointAt3(A, horn3(+len.toFixed(3), +r.toFixed(3), o.seg || 5), col, p, d, { bone, top, topK: 0.6, noShadow: true, shade: 0.15 });
}
// Kette aus Gliedern von p0 nach p1 (abwechselnd gedreht)
function bsChainLinks3(A, p0, p1, n, r, col, bone) {
  for (let i = 0; i < n; i++) {
    const p = bsLerp3(p0, p1, (i + 0.5) / n);
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const yaw = Math.atan2(d[0], d[2]);
    const pitch = Math.atan2(hyp(d[0], d[2]), d[1]);
    A(torus3(r, r * 0.28, Math.PI * 2, 4, 8), col, { bone, p, r: [pitch, yaw, i % 2 ? Math.PI / 2 : 0], s: [1, 1.5, 1], shine: 0.8, noShadow: true });
  }
}

// ============================================================================================================
// Großkhan Gorbag (Karte 5) und Gebeinfürst Vharok (Karte 13): Ork-Kriegsherr
// Massiger, vornübergebeugter Ork mit Stiernacken, Unterbiss und Hauern, Hörnerhelm (Vharok: Schädelhelm), Pelzmantel,
// geschichtete Schulterpanzer mit Dornen und Schädel, Brustgurte mit Medaillon, Gürtel mit Schädelschnalle, Lendentuch,
// Armschienen, Stiefel mit Fellstulpen, riesiges Hackbeil mit Glutrunen (Vharok: Knochenhackbeil), Kriegsbanner am
// Rücken mit Trophäen (Vharok: zerfetztes Knochenbanner).
// ============================================================================================================
const BS_ORC_J3 = {
  hipY: 0.98, hipX: 0.21, kneeY: 0.56, ankleY: 0.12, footL: 0.26, waistY: 1.2, chestY: 1.46, shY: 1.8, shX: 0.56, neckY: 1.86,
  headY: 1.95, headZ: 0.22, hunch: 0.17, upper: 0.5, fore: 0.46, hand: 0.2, armOut: 0.08, jaw: [0.03, -0.01],
  cape: [[0.14, 2.86, -0.44], [0.14, 2.2, -0.46]]
};
const BS_ORC_P3 = bsBipJ3(BS_ORC_J3);
// Griff in der rechten Hand, Hackbeil nach vorn
const BS_ORC_G3 = bsLerp3(BS_ORC_P3[-1].W, BS_ORC_P3[-1].Hd, 0.5);
const BS_ORC_PTS3 = {
  mouth: [BB3.jaw, [0, 1.98, 0.48]], core: [BB3.chest, [0, 1.58, 0.42]],
  weapon: [BB3.haR, [BS_ORC_G3[0], BS_ORC_G3[1] - 0.28, BS_ORC_G3[2] + 0.62]], emit: [BB3.haR, [BS_ORC_G3[0], BS_ORC_G3[1] - 0.28, BS_ORC_G3[2] + 0.62]],
  sky: [BB3.haR, [BS_ORC_G3[0], BS_ORC_G3[1] - 0.28, BS_ORC_G3[2] + 0.62]]
};
function bsOrc3(b, id, V) {
  const A = adder(b, null);
  const J = BS_ORC_J3, P = BS_ORC_P3, C = V;
  const { rig } = bsBipRig3(J);
  const rows = [
    [0.84, 0.0, 0.24, 0.19, 0.19], [0.97, 0.0, 0.31, 0.24, 0.22], [1.14, 0.04, 0.34, 0.29, 0.22], [1.32, 0.08, 0.37, 0.29, 0.23],
    [1.5, 0.12, 0.48, 0.29, 0.25], [1.66, 0.15, 0.55, 0.27, 0.28], [1.8, 0.15, 0.46, 0.21, 0.27], [1.9, 0.19, 0.19, 0.13, 0.15], [1.99, 0.21, 0.13, 0.1, 0.1]
  ];
  bsBipBody3(id, A, J, P, { neu: 1, C, rows, arm: [0.21, 0.2, 0.145, 0.16, 0.12], leg: [0.22, 0.2, 0.145, 0.14, 0.105], hand: 0.13, rock: [1.05, 0.66], shade: 0.3 });
  // Narben (dunkle Striche)
  for (const [x, y, r] of [[0.22, 1.66, 0.6], [-0.12, 1.42, -0.4], [0.08, 1.52, 1.1]]) A(box3(), C.scar, { bone: BB3.chest, p: [x, y, 0.39], r: [0, 0, r], s: [0.012, 0.13, 0.01], noShadow: true });

  // --- Kopf ---
  const hb = BB3.head, jb = BB3.jaw;
  const H0 = [0, 2.07, 0.3];
  // seit 16.78 ein Gesicht aus einem Stück (bkoKopf3): Brauenwulst, breite Nase, Unterbiss mit Hauern, spitze Ohren
  {
    const hs = 0.172, AH = bsLocal3(b, H0, 0, 0, 0, hs), ort = bkoKopf3(A, 'ork', H0, hs, C);
    bkoAugen3(AH, ort, C.eye);
    bkoZaehne3(AH, ort, C.tusk);
    bkoHauer3(AH, ort, C.tusk, { l: 0.62, r: 0.11, x: 0.28 });
    for (const sx of [-1, 1]) {
      const e = ort(sx * 0.99, 0.13, -0.2);
      for (let k = 0; k < 2; k++) AH(torus3(0.13, 0.035, Math.PI * 2, 4, 10), C.gold, { bone: hb, p: [e[0] + sx * k * 0.2, e[1] - 0.02 + k * 0.07, e[2] - k * 0.07], r: [0, Math.PI / 2 - sx * 0.35, 0], shine: 1, noShadow: true });
      // Kriegsbemalung quer über die Wange
      const w = [0, 1, 2].map((k) => { const p = ort(sx * (0.34 + k * 0.13), -0.17 - k * 0.07, 0.86 - k * 0.12); return [p[0], p[1], p[2] + 0.015]; });
      AH(tube3(w, 0.035, 0.025, 6, 4), C.paint, { bone: hb, noShadow: true });
    }
  }
  if (V.mohawk) {
    // seit 14.82 Kriegsherr Gor'thak: kahler Schädel mit Irokesenkamm, eiserne Kieferplatte, Ohrringe, Kriegsbemalung
    bsTufts3(A, Array.from({ length: 8 }, (_, k) => [[0, 2.24 - k * 0.01, 0.42 - k * 0.07], [0, 1, -0.3 - k * 0.1], 0.2 - Math.abs(k - 3) * 0.015, 0.035, hb]), C.hair, C.paint);
    A(roundBox(0.27, 0.07, 0.12, 0.03), C.iron, { bone: jb, p: [0, 1.92, 0.42], top: C.ironTop, shine: 0.9 });
    for (let k = 0; k < 4; k++) bsSpike3(A, 0.05, 0.014, C.ironTop, [(k - 1.5) * 0.06, 1.89, 0.48], [0, -1, 0.4], { bone: jb, seg: 4, shine: 1 });
    for (const sx of [-1, 1]) A(box3(), C.paint, { bone: hb, p: [sx * 0.07, 2.16, 0.43], r: [0.3, sx * 0.4, 0], s: [0.03, 0.012, 0.06], noShadow: true });
  } else if (!V.skel) {
    // Hörnerhelm: eiserne Kappe, Goldrand, Nasenschutz, mächtige Stierhörner, Stachelkamm
    A(cap3(0.19, 1.25), C.iron, { bone: hb, p: [0, 2.11, 0.29], s: [1, 0.95, 1.03], top: C.ironTop, topK: 0.5, shine: 0.8 });
    A(torus3(0.185, 0.018, Math.PI * 2, 4, 20), C.gold, { bone: hb, p: [0, 2.16, 0.29], r: [Math.PI / 2, 0, 0], s: [1, 1.05, 1], shine: 1 });
    A(roundBox(0.035, 0.12, 0.03, 0.012), C.iron, { bone: hb, p: [0, 2.11, 0.48], r: [0.25, 0, 0], shine: 0.8 });
    for (const sx of [-1, 1]) {
      A(tube3([[sx * 0.16, 2.2, 0.3], [sx * 0.31, 2.26, 0.33], [sx * 0.43, 2.39, 0.4], [sx * 0.46, 2.56, 0.5]], 0.065, 0.008, 18, 9), C.horn, { bone: hb, top: C.hornTip, topK: 0.6, shine: 0.6 });
      A(torus3(0.06, 0.012, Math.PI * 2, 4, 10), C.gold, { bone: hb, p: [sx * 0.24, 2.23, 0.31], r: [0, Math.PI / 2, 0.2 * sx], shine: 1, noShadow: true });
    }
    for (let k = 0; k < 4; k++) bsSpike3(A, 0.12 - k * 0.015, 0.03, C.iron, [0, 2.3 - k * 0.02, 0.36 - k * 0.07], [0, 1, -0.3 - k * 0.2], { bone: hb, shine: 0.8 });
    // Haarknoten hinten
    A(tube3([[0, 2.27, 0.2], [0, 2.36, 0.1], [0, 2.32, -0.03], [0, 2.12, -0.1]], 0.045, 0.02, 12, 7), C.hair, { bone: hb, shade: 0.2 });
  } else {
    // Schädelhelm: großer Tierschädel als Helm, Augenhöhlen glimmen, gebogene Hörner nach hinten, Kieferzähne über der Stirn
    A(ball(16), C.bone, { bone: hb, p: [0, 2.15, 0.31], s: [0.2, 0.15, 0.22], top: C.boneTop, topK: 0.5, shine: 0.3 });
    A(roundBox(0.16, 0.08, 0.2, 0.04), C.bone, { bone: hb, p: [0, 2.17, 0.47], r: [0.35, 0, 0], shine: 0.3 });
    for (const sx of [-1, 1]) {
      A(ball(8), '#141210', { bone: hb, p: [sx * 0.08, 2.2, 0.5], s: [0.05, 0.04, 0.03], noShadow: true });
      A(ball(6), C.eye, { bone: hb, p: [sx * 0.08, 2.2, 0.515], s: [0.022, 0.018, 0.012], mat: 'glow' });
      A(tube3([[sx * 0.15, 2.22, 0.28], [sx * 0.3, 2.3, 0.2], [sx * 0.38, 2.3, 0.02], [sx * 0.34, 2.18, -0.12]], 0.06, 0.008, 18, 9), C.bone, { bone: hb, top: C.boneTop, topK: 0.6, shine: 0.3 });
      for (let k = 0; k < 4; k++) bsSpike3(A, 0.06, 0.014, C.bone, [sx * (0.025 + k * 0.03), 2.1, 0.6 - k * 0.012], [0, -1, 0.2], { bone: hb, seg: 4 });
    }
    for (let k = 0; k < 5; k++) bsSpike3(A, 0.16 - k * 0.02, 0.03, C.bone, [0, 2.28 - k * 0.03, 0.3 - k * 0.08], [0, 1, -0.4 - k * 0.2], { bone: hb });
  }

  // --- Pelzmantel um Schultern und Nacken ---
  const tuft = [];
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI * 0.85 + (i / 25) * Math.PI * 1.7;
    const r = 0.42 + 0.08 * Math.sin(i * 2.3);
    const p = [Math.sin(a) * r, 1.86 + 0.03 * Math.cos(i * 1.7), 0.12 - Math.cos(a) * r * 0.62];
    tuft.push([p, [Math.sin(a) * 0.7, -0.35 + 0.15 * Math.sin(i), -Math.cos(a) * 0.6], 0.2 + 0.06 * Math.sin(i * 1.3), 0.075, BB3.chest]);
  }
  bsTufts3(A, tuft, C.fur, C.furTop);
  A(torus3(0.4, 0.09, Math.PI * 1.7, 6, 22), C.fur, { bone: BB3.chest, p: [0, 1.86, 0.12], r: [Math.PI / 2, 0, Math.PI * 0.35], s: [1.05, 0.65, 0.9], top: C.furTop, topK: 0.6, shade: 0.3 });

  // --- Schulterpanzer (Schichten, Dornen, Schädel) ---
  for (const sx of [-1, 1]) {
    const [ub] = bsArmB3(sx);
    const S = P[sx].S;
    // Kuppel mit Goldrand, darunter zwei Schienen
    const D = [S[0] + sx * 0.06, S[1] + 0.05, S[2]];
    A(cap3(1, 1.25, 0, Math.PI * 2, 18, 8), C.iron, { bone: ub, p: D, r: [0, 0, sx * 0.5], s: [0.3, 0.24, 0.32], top: C.ironTop, topK: 0.6, shine: 0.8 });
    for (let k = 0; k < 5; k++) A(ball(6), C.gold, { bone: ub, p: bsAdd3(D, [sx * (0.05 + 0.2 * Math.cos(0.5) * Math.cos((k - 2) * 0.5)) , 0.1 - 0.06 * Math.abs(k - 2) * 0.5, 0.26 * Math.sin((k - 2) * 0.5)]), s: 0.025, shine: 1, noShadow: true });
    for (let k = 0; k < 2; k++) A(cap3(1, 0.9, 0, Math.PI * 2, 16, 5), k ? C.ironD : C.iron, { bone: ub, p: bsAdd3(D, [sx * (0.14 + k * 0.05), -0.13 - k * 0.1, 0]), r: [0, 0, sx * (0.85 + k * 0.2)], s: [0.25 - k * 0.03, 0.14, 0.27 - k * 0.03], top: C.ironTop, topK: 0.6, shine: 0.8 });
    for (let k = 0; k < 3; k++) bsSpike3(A, 0.24 - k * 0.04, 0.045, V.skel ? C.bone : C.ironD, [S[0] + sx * 0.1, S[1] + 0.22, S[2] - 0.13 + k * 0.13], [sx * 0.55, 1, 0], { bone: ub, shine: 0.7 });
    if (sx < 0 || V.skel) {
      // Schädel auf der Schulter
      const sk = [S[0] + sx * 0.2, S[1] + 0.12, S[2] + 0.14];
      A(ball(12), C.bone, { bone: ub, p: sk, s: [0.085, 0.08, 0.09], top: C.boneTop, topK: 0.5, shine: 0.3 });
      A(roundBox(0.09, 0.04, 0.06, 0.015), C.bone, { bone: ub, p: [sk[0], sk[1] - 0.07, sk[2] + 0.04], shine: 0.3 });
      for (const ex of [-1, 1]) A(ball(6), '#141210', { bone: ub, p: [sk[0] + ex * 0.032, sk[1] + 0.005, sk[2] + 0.075], s: [0.022, 0.024, 0.012], noShadow: true });
    }
  }
  // --- Brustgurte mit Medaillon ---
  for (const sx of [-1, 1]) A(tube3([[sx * 0.42, 1.78, 0.2], [sx * 0.25, 1.66, 0.4], [0, 1.56, 0.44], [-sx * 0.25, 1.4, 0.38], [-sx * 0.34, 1.26, 0.28]], 0.028, 0.028, 18, 6), C.leather, { bone: BB3.chest, shade: 0.2 });
  A(cyl3(0.09, 0.09, 0.03, 16), C.gold, { bone: BB3.chest, p: [0, 1.56, 0.465], r: [Math.PI / 2, 0, 0], shine: 1 });
  bsGem3(A, C.glow, [0, 1.56, 0.485], [0.04, 0.05, 0.025], null, BB3.chest);
  // --- Gürtel, Schädelschnalle, Lendentuch, Beinplatten ---
  A(torus3(0.32, 0.045, Math.PI * 2, 5, 24), C.leather, { bone: BB3.pelvis, p: [0, 1.02, 0.02], r: [Math.PI / 2, 0, 0], s: [1.04, 0.8, 1.2], shade: 0.2 });
  bkoSchurz3(A, id, J, rows, [0.22, 0.2], { y: 1.02, lang: 0.36, col: darker(C.leather, 0.12), saum: 0.4, falten: 10, sat: 2 });
  A(cyl3(0.08, 0.08, 0.04, 14), C.gold, { bone: BB3.pelvis, p: [0, 1.02, 0.28], r: [Math.PI / 2, 0, 0], shine: 1 });
  A(ball(10), C.bone, { bone: BB3.pelvis, p: [0, 1.02, 0.3], s: [0.06, 0.06, 0.04], shine: 0.3 });
  for (const hinten of [0, 1]) bkoBahn3(A, id + ':lenden', J, rows, [0.22, 0.2], { y: 1.0, hinten, lang: 0.56, breit: 0.5, col: C.cloth, rand: C.clothD, sat: 1 + hinten });
  for (const sx of [-1, 1]) {
    const [tb, sb, fb] = bsLegB3(sx);
    A(roundBox(0.2, 0.26, 0.05, 0.02), C.ironD, { bone: tb, p: [sx * 0.33, 0.86, 0.04], r: [0, sx * 0.35, sx * 0.25], top: C.ironTop, topK: 0.6, shine: 0.8 });
    // Knieschutz
    A(roundBox(0.15, 0.13, 0.08, 0.03), C.iron, { bone: sb, p: [sx * J.hipX, J.kneeY + 0.02, 0.13], r: [-0.2, 0, 0], top: C.ironTop, shine: 0.8 });
    bsSpike3(A, 0.09, 0.025, C.ironD, [sx * J.hipX, J.kneeY + 0.03, 0.17], [0, 0.3, 1], { bone: sb, shine: 0.7 });
    // Stiefel mit Fellstulpe
    const Ak = P[sx].A;
    A(ball(12), C.leather, { bone: fb, p: [Ak[0], 0.1, 0.08], s: [0.13, 0.11, 0.23], top: lighter(C.leather, 0.15), topK: 0.5, shade: 0.3 });
    A(roundBox(0.2, 0.06, 0.12, 0.03), C.ironD, { bone: fb, p: [Ak[0], 0.08, 0.24], shine: 0.7 });
    A(cyl3(0.12, 0.13, 0.2, 14), C.leather, { bone: sb, p: [Ak[0], 0.25, 0.0], shade: 0.2 });
    const cuff = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      cuff.push([[Ak[0] + Math.sin(a) * 0.13, 0.36, Math.cos(a) * 0.13], [Math.sin(a) * 0.6, -0.6, Math.cos(a) * 0.6], 0.1, 0.045, sb]);
    }
    bsTufts3(A, cuff, C.fur, C.furTop);
  }
  // --- Armschienen und Hände ---
  for (const sx of [-1, 1]) {
    const [, fb] = bsArmB3(sx);
    const W = P[sx].W, E = P[sx].E;
    const m = bsLerp3(E, W, 0.6);
    A(cyl3(0.165, 0.14, 0.26, 14), C.leather, { bone: fb, p: m, r: [0, 0, sx * 0.08], shade: 0.2 });
    A(torus3(0.16, 0.015, Math.PI * 2, 4, 14), C.gold, { bone: fb, p: [m[0], m[1] + 0.1, m[2]], r: [Math.PI / 2, 0, 0], shine: 1, noShadow: true });
    for (let k = 0; k < 3; k++) bsSpike3(A, 0.11, 0.026, V.skel ? C.bone : C.ironD, [m[0] + sx * 0.15, m[1] - 0.08 + k * 0.08, m[2] - 0.02], [sx, 0.15, -0.2], { bone: fb, shine: 0.7 });
    bsHand3(A, sx, P, 0.13, C.skin, { neu: 1, C, top: C.skinTop, claw: V.skel ? C.bone : null });
  }
  // --- Hackbeil in der rechten Hand (seit 14.82 V.axe2: Doppelaxt mit Glutschneiden) ---
  if (V.axe2) {
    const G = BS_ORC_G3, hbR = BB3.haR;
    A(cyl3(0.04, 0.045, 1.5, 10), C.shaft, { bone: hbR, p: [G[0], G[1], G[2] + 0.25], r: [Math.PI / 2, 0, 0], shade: 0.2 });
    for (const z of [-0.45, 0.05, 0.8]) A(torus3(0.05, 0.013, Math.PI * 2, 4, 10), C.gold, { bone: hbR, p: [G[0], G[1], G[2] + z], r: [Math.PI / 2, 0, 0], shine: 1, noShadow: true });
    const T = [G[0], G[1], G[2] + 0.88];
    for (const sy of [-1, 1]) {
      A(bsBlade3('gorthak-axt', [[0, 0.06], [0.14, 0.1], [0.5, 0.36], [0.56, 0], [0.5, -0.36], [0.14, -0.1], [0, -0.06]], 0.045, 0.014), C.blade, { bone: hbR, p: T, r: [sy * -Math.PI / 2, 0, 0], top: C.bladeTop, topK: 0.5, shine: 0.95 });
      // Glut genau auf der Schneide (zwei Stücke, sie ist in der Mitte gewölbt)
      for (const sz of [-1, 1]) A(box3(), C.glow, { bone: hbR, p: [T[0], T[1] + sy * 0.54, T[2] + sz * 0.175], r: [sy * sz * 0.17, 0, 0], s: [0.035, 0.035, 0.36], mat: 'glow', noShadow: true });
    }
    bsSpike3(A, 0.3, 0.045, C.ironD, [T[0], T[1], T[2] + 0.12], [0, 0, 1], { bone: hbR, shine: 0.9 });
  } else {
    const G = BS_ORC_G3;
    const hbR = BB3.haR;
    A(cyl3(0.035, 0.04, 1.35, 10), C.shaft, { bone: hbR, p: [G[0], G[1], G[2] + 0.2], r: [Math.PI / 2, 0, 0], shade: 0.2 });
    for (const z of [-0.42, -0.05, 0.08, 0.72]) A(torus3(0.045, 0.012, Math.PI * 2, 4, 10), C.gold, { bone: hbR, p: [G[0], G[1], G[2] + z], shine: 1, r: [Math.PI / 2, 0, 0], noShadow: true });
    bsSpike3(A, 0.12, 0.035, C.ironD, [G[0], G[1], G[2] - 0.48], [0, 0, -1], { bone: hbR, shine: 0.8 });
    const bp = [[0, 0.06], [0.1, 0.1], [0.42, 0.06], [0.62, -0.06], [0.68, -0.6], [0.52, -0.66], [0.3, -0.6], [0.24, -0.52], [0.1, -0.5], [0.02, -0.12]];
    const bladeCol = V.skel ? C.boneD : C.blade;
    A(bsBlade3(id + 'beil', bp, 0.05, 0.014), bladeCol, { bone: hbR, p: [G[0], G[1] + 0.02, G[2] + 0.3], top: V.skel ? C.bone : C.bladeTop, topK: 0.5, shine: V.skel ? 0.3 : 0.9 });
    // Schneide heller, Glutrunen auf beiden Seiten
    A(box3(), V.skel ? C.boneTop : C.edge, { bone: hbR, p: [G[0], G[1] - 0.58, G[2] + 0.73], r: [0, 0, 0], s: [0.03, 0.04, 0.4], shine: 1, noShadow: true });
    for (const sx of [-1, 1]) for (const [u, v, r] of [[0.3, -0.18, 0.4], [0.45, -0.3, -0.3], [0.3, -0.38, 0.9]]) A(box3(), C.glow, { bone: hbR, p: [G[0] + sx * 0.035, G[1] + 0.02 + v, G[2] + 0.3 + u], r: [r, 0, 0], s: [0.01, 0.1, 0.02], mat: 'glow', noShadow: true });
    if (V.skel) for (let k = 0; k < 5; k++) bsSpike3(A, 0.09, 0.025, C.boneTop, [G[0], G[1] - 0.62, G[2] + 0.4 + k * 0.07], [0, -1, 0.2], { bone: hbR, seg: 4 });
  }
  // --- Kriegsbanner am Rücken mit Trophäen (seit 14.82 V.shield: Rundschild mit Stacheln und Schädel) ---
  if (V.shield) {
    const cb = BB3.chest;
    A(cyl3(0.46, 0.46, 0.07, 22), C.leather, { bone: cb, p: [0, 1.62, -0.36], r: [Math.PI / 2 - 0.15, 0, 0], top: lighter(C.leather, 0.15), shade: 0.2 });
    A(torus3(0.46, 0.04, Math.PI * 2, 4, 22), C.iron, { bone: cb, p: [0, 1.62, -0.4], r: [-0.15, 0, 0], shine: 0.9 });
    A(ball(12), C.bone, { bone: cb, p: [0, 1.62, -0.44], s: [0.11, 0.1, 0.08], shine: 0.3 });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      bsSpike3(A, 0.12, 0.03, C.ironD, [Math.cos(a) * 0.36, 1.62 + Math.sin(a) * 0.36, -0.41], [0, 0, -1], { bone: cb, shine: 0.9 });
    }
    bsSheetAdd3(b, A, bsSheet3(id + 'fahne', 3, 6, (u, v) => [0.3 + u * 0.12, 2.3 - v * 0.7, -0.36], (u, v) => [[BB3.c1, 1 - v], [BB3.c2, v]], (u, v, s2) => (v > 0.85 ? C.clothD : C.banner)), false);
    A(cyl3(0.02, 0.02, 0.9, 6), C.shaft, { bone: cb, p: [0.36, 2.2, -0.36] });
  } else {
    const cb = BB3.chest;
    const x = 0.14;
    A(cyl3(0.035, 0.04, 1.5, 8), C.shaft, { bone: cb, p: [x, 2.1, -0.42], r: [0.06, 0, 0], shade: 0.2 });
    A(cyl3(0.025, 0.025, 0.7, 8), C.shaft, { bone: cb, p: [x, 2.82, -0.46], r: [0, 0, Math.PI / 2] });
    A(roundBox(0.12, 0.1, 0.12, 0.03), C.leather, { bone: cb, p: [x, 1.55, -0.36], shade: 0.2 });
    if (V.skel) {
      A(ball(12), C.bone, { bone: cb, p: [x, 2.95, -0.46], s: [0.1, 0.09, 0.11], shine: 0.3 });
      for (const sx of [-1, 1]) A(tube3([[x + sx * 0.08, 2.98, -0.46], [x + sx * 0.2, 3.06, -0.48], [x + sx * 0.24, 3.2, -0.44]], 0.035, 0.005, 10, 6), C.bone, { bone: cb, shine: 0.3 });
    } else {
      A(ball(12), C.bone, { bone: cb, p: [x, 2.94, -0.46], s: [0.09, 0.085, 0.1], shine: 0.3 });
      for (const sx of [-1, 1]) A(tube3([[x + sx * 0.07, 2.97, -0.46], [x + sx * 0.22, 3.0, -0.44], [x + sx * 0.3, 3.14, -0.4]], 0.035, 0.005, 10, 6), C.horn, { bone: cb, top: C.hornTip, shine: 0.5 });
    }
    for (const sx of [-1, 1]) bsSpike3(A, 0.1, 0.02, C.ironD, [x + sx * 0.36, 2.82, -0.46], [sx, 0, 0], { bone: cb, shine: 0.8 });
    // Banner: oben am Querholz, weht am Umhang-Knochen; Vharok: zerfetzt
    const tat = V.skel ? 0.22 : 0.06;
    bsSheetAdd3(b, A, bsSheet3(id + 'banner', 6, 8, (u, v) => {
      const cut = v > 0.7 ? tat * Math.abs(Math.sin(u * 13)) : 0;
      return [x + (u - 0.5) * 0.62, 2.8 - Math.min(v, 1 - cut) * 0.78, -0.48 - 0.04 * Math.sin(u * Math.PI)];
    }, (u, v) => [[BB3.c1, 1 - v], [BB3.c2, v]], (u, v, s) => {
      const r = hyp(u - 0.5, v - 0.42);
      return r < 0.17 && r > 0.1 ? C.sigil : v > 0.84 || v < 0.06 ? C.clothD : s > 0 ? C.banner : darker(C.banner, 0.18);
    }), true);
    for (let k = 0; k < 3; k++) bsChainLinks3(A, [x - 0.2 + k * 0.2, 2.78, -0.48], [x - 0.2 + k * 0.2, 2.5 - k * 0.05, -0.5], 3, 0.022, V.skel ? C.bone : C.gold, BB3.c1);
  }
  return bsRes3(id, rig, J, 2.62, V.worldH);
}
const BS_GORBAG3 = {
  skin: '#3e5e26', skinTop: '#5e7e3a', scar: '#26381a', eye: '#ffb04a', paint: '#8a1a14', tusk: '#e8dcc0', hair: '#14100c',
  iron: '#3a3a42', ironD: '#26262c', ironTop: '#6a6a76', gold: '#c8962a', horn: '#d8ccb0', hornTip: '#5a4a3a', bone: '#d8ccb0', boneTop: '#f0e8d4',
  fur: '#5a4632', furTop: '#8a7458', leather: '#4a3020', cloth: '#7a1a14', clothD: '#2a0a08', banner: '#8a1a14', sigil: '#1a1210',
  shaft: '#3a2a1c', blade: '#4a4a52', bladeTop: '#8a8a96', edge: '#c8c8d4', glow: '#ff8a4a', worldH: 7.6
};
const BS_VHAROK3 = Object.assign({}, BS_GORBAG3, {
  skel: true, skin: '#55594a', skinTop: '#767a66', scar: '#2a2c24', eye: '#e8e0c8', paint: '#e8e0c8', iron: '#4a463e', ironD: '#2a2824', ironTop: '#7a7464',
  gold: '#8a8270', fur: '#3a3630', furTop: '#6a645a', leather: '#2e2a24', cloth: '#3a3630', clothD: '#14120e', banner: '#2a2824', sigil: '#c8c0a8',
  shaft: '#c8c0a8', glow: '#e8e0c8', boneD: '#a09884', worldH: 7.6
});
MON3_BUILD.gorbag = (b) => bsOrc3(b, 'gorbag', BS_GORBAG3);
MON3_BUILD.vharok = (b) => bsOrc3(b, 'vharok', BS_VHAROK3);
const BS_ORC_DEF3 = {
  kind: 'biped', melee: ['chop', 'sweep', 'punch'], emit: 'weapon', lineStyle: 'smash', cape: true, blob: 1.35, dome: 1.35,
  base: { aRx: -0.25, aRe: -0.8, aRz: 0.22, aLz: 0.2, aLe: -0.5, lean: 0.12 }, pts: BS_ORC_PTS3, deathPts: ['core', 'mouth', 'weapon'], skyAt: 'sky'
};
BOSS3.gorbag = Object.assign({}, BS_ORC_DEF3, { fx: 'erde', emi: [0.08, 0.04, 0.01] });
BOSS3.vharok = Object.assign({}, BS_ORC_DEF3, { fx: 'knochen', emi: [0.06, 0.06, 0.05] });

// ============================================================================================================
// Fenris, der Urwolf (Karte 1) und Skarn, der Nachtwolf (Karte 11)
// Körper und Fell stehen in js/bosse3d-tiere.js (bqoWolf3); hier Kampfart, Farben der Effekte und was um sie herum passiert
// ============================================================================================================
BOSS3.fenris = Object.assign({}, BS_WOLF_DEF3, {
  fx: 'wild', emi: [0.08, 0.06, 0.01],
  // Runenglut steigt von den Fesseln auf
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    for (let i = 0; i < 4; i++) {
      const v = (t * 0.7 + i * 0.25) % 1;
      bsPtA3(a, BOSS3.fenris, i % 2 ? 'core' : 'weapon', _b3P);
      bsSprite3(h, _b3P.x + Math.sin(i * 2.1 + t) * 0.4, _b3P.y + v * 1.6, _b3P.z + Math.cos(i * 1.3) * 0.4, 0.18, 'spark', th.mid, 0.7 * (1 - v));
    }
  }
});
BOSS3.skarn = Object.assign({}, BS_WOLF_DEF3, {
  fx: 'nacht', emi: [0.03, 0.04, 0.1],
  // Schattennebel steigt aus der Mähne, Funken in Nachtblau
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    for (let i = 0; i < 6; i++) {
      const v = (t * 0.45 + i / 6) % 1;
      bsPtA3(a, BOSS3.skarn, 'back', _b3P);
      const ox = Math.sin(i * 2.4) * 0.9, oz = Math.cos(i * 1.7) * 0.9;
      bsSmoke3(h, _b3P.x + ox, _b3P.y + v * 1.8, _b3P.z + oz, 0.6 + v * 1.2, '#14142a', 0.35 * Math.sin(Math.PI * v));
      if (i % 2) bsSprite3(h, _b3P.x + ox * 0.6, _b3P.y + v * 2.2, _b3P.z + oz * 0.6, 0.2, 'spark', th.mid, 0.8 * (1 - v));
    }
  }
});

// ============================================================================================================
// Schlangengöttin Vritra (Karte 2) und Moormutter Veyla (Karte 16): Naga
// Langer Schlangenleib, am Boden halb um sich gelegt und vorn aufgerichtet, Bauchschilder, Schuppenmuster und Rückenkamm;
// der Leib geht ohne Absatz in einen schlanken Frauenkörper über (Bauer: js/bosse3d-naga.js). Vritra: Kobrahaube mit
// Brillenzeichnung, vier Kobras wachsen aus den Schultern, goldene Krone, Halskragen, Schuppenschurz, zwei Sichelklingen
// mit leuchtender Schneide. Veyla: Moorhexe mit Haar aus Schilf und Moos, Wurzelgeweih mit Leuchtpilzen, Blätterumhang,
// Stab mit glimmender Schädellaterne.
// ============================================================================================================
// coil: Gelenke auf der Mittellinie des Leibs (BNA_WEG3) von der Schwanzspitze bis zum Becken
const BS_NAGA_J3 = {
  coil: [[0.807, 0.058, 0.291], [0.923, 0.092, -0.338], [0.632, 0.118, -0.901], [0.044, 0.142, -1.152], [-0.538, 0.163, -0.913], [-0.702, 0.182, -0.31], [-0.32, 0.251, 0.183], [0, 0.66, 0.2], [0, 1.1, 0]],
  waistY: 1.32, chestY: 1.55, shY: 1.79, shX: 0.252, neckY: 1.9, headY: 2.0, headZ: 0.06, hunch: 0.06, upper: 0.39, fore: 0.345, hand: 0.125, armOut: 0.07, jaw: [-0.05, 0.06]
};
const BS_NAGA_R3 = bsNagaRig3(BS_NAGA_J3);
// Griffpunkt der rechten Hand; Waffen liegen dort längs z
const BS_NAGA_G3 = bsLerp3(BS_NAGA_R3.P[-1].W, BS_NAGA_R3.P[-1].Hd, 0.55);
const bsNagaPts3 = (y, z) => ({
  mouth: [BN3.jaw, [0, 2.03, 0.19]], core: [BN3.chest, [0, 1.6, 0.2]], back: [BN3.chest, [0, 1.8, -0.16]],
  emit: [BN3.jaw, [0, 2.03, 0.19]], weapon: [BN3.haR, bsAdd3(BS_NAGA_G3, [0, y, z])], sky: [BN3.haR, bsAdd3(BS_NAGA_G3, [0, y, z])], tail: [BN3.n2, [0.8, 0.24, -0.65]]
});
const BS_NAGA_PTS3 = bsNagaPts3(-0.06, 0.55);
const BS_VRITRA3 = {
  skin: '#2e7a68', skinTop: '#4aa08a', scale: '#1a5a4a', scaleTop: '#2e8a70', scaleD: '#0e2e26', mark: '#8a7230', crest: '#0e3a30', hood: '#1e6a58', hoodEdge: '#7ad8c8',
  hair: '#0e1a18', gold: '#d8a83a', goldD: '#a8782a', gem2: '#ff6a8a', glow: '#7ad8c8', eye: '#e8ff7a', tooth: '#f0ece0', wood: '#3a2a1c', blade: '#6a7a7a', bladeTop: '#b8c8c8', worldH: 7.0
};
const BS_VEYLA3 = Object.assign({}, BS_VRITRA3, {
  moss: true, skin: '#3a5a46', skinTop: '#5a7a5e', scale: '#1e3a30', scaleTop: '#2e5a46', scaleD: '#0e1e18', mark: '#4a5a2a', crest: '#14241c', mossC: '#3a5a24',
  hair: '#2a3a1e', wood: '#3a2e20', bone: '#d8d0b8', glow: '#7ae0a8', eye: '#c8ff6a', worldH: 6.8
});
MON3_BUILD.vritra = (b) => bsNaga3(b, 'vritra', BS_VRITRA3);
MON3_BUILD.moormutter = (b) => bsNaga3(b, 'moormutter', BS_VEYLA3);
const BS_NAGA_BOSS3 = { kind: 'naga', melee: ['strike', 'slash', 'whip'], emit: 'mouth', blob: 1.5, dome: 1.4, pts: BS_NAGA_PTS3, deathPts: ['core', 'mouth', 'tail'], skyAt: 'sky' };
BOSS3.vritra = Object.assign({}, BS_NAGA_BOSS3, {
  zwei: 1, fx: 'gift', emi: [0.02, 0.07, 0.06],
  // Gifttropfen an den Klingen, ab und zu Dampf aus dem Maul
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    for (let i = 0; i < 3; i++) {
      const v = (t * 0.8 + i / 3) % 1;
      bsPtA3(a, BOSS3.vritra, 'weapon', _b3P);
      bsSprite3(h, _b3P.x, _b3P.y - v * 1.2, _b3P.z, 0.16, 'disc', th.mid, 0.8 * (1 - v));
    }
  }
});
BOSS3.moormutter = Object.assign({}, BS_NAGA_BOSS3, {
  fx: 'moor', emi: [0.03, 0.07, 0.04], pts: Object.assign(bsNagaPts3(0, 1.05), { emit: [BN3.haR, bsAdd3(BS_NAGA_G3, [0, 0, 1.05])] }),
  // sie steht auf den Stab gestützt: Unterarm waagerecht, der Stab aufrecht
  base: { aRx: -0.35, aRe: -1.15, aRz: 0.22, aLx: -0.45, aLe: -0.9, aLz: 0.3 },
  // Sumpfnebel um den Leib, Glühwürmchen um die Laterne
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.moormutter, 'weapon', _b3P);
    for (let i = 0; i < 4; i++) {
      const ang = t * (0.8 + i * 0.2) + i * 1.6;
      bsSprite3(h, _b3P.x + Math.cos(ang) * 0.6, _b3P.y + Math.sin(t * 1.3 + i) * 0.3, _b3P.z + Math.sin(ang) * 0.6, 0.14, 'spark', th.mid, 0.8);
    }
    bsPtA3(a, BOSS3.moormutter, 'tail', _b3P);
    for (let i = 0; i < 3; i++) {
      const v = (t * 0.3 + i / 3) % 1;
      bsSmoke3(h, _b3P.x + Math.sin(i * 2.1) * 1.5, 0.3 + v * 0.8, _b3P.z + Math.cos(i * 1.4) * 1.5, 1.4 + v * 1.4, '#3a5a3a', 0.25 * Math.sin(Math.PI * v));
    }
  }
});

// ============================================================================================================
// Höllenfürst Azaroth (Karte 6) und Blutfürstin Sereth (Karte 14): Dämonenfürst
// Großer, sehniger Dämon mit Glutrissen in der Haut, Hufen, langem Schwanz mit Spatenspitze und echten Fledermaus-
// flügeln (Arm, vier Finger, doppelseitige Flughaut, legen sich an und breiten sich aus). Azaroth: geschwungene
// Widderhörner und Flammenkrone, Obsidianpanzer mit Stacheln, Flammenschwert mit glühender Kernlinie. Sereth: schlanker,
// zurückgeschwungene Hörner, langes Haar, Dornenkrone, Blutsense; rote Flughaut, Blutnebel.
// ============================================================================================================
function bsDemonJ3(f) {
  return {
    hipY: 1.08, hipX: 0.17 * f, kneeY: 0.6, ankleY: 0.13, footL: 0.22, waistY: 1.32, chestY: 1.58, shY: 1.9, shX: 0.46 * f, neckY: 1.98,
    headY: 2.06, headZ: 0.09, hunch: 0.08, upper: 0.46, fore: 0.43, hand: 0.16, armOut: 0.08, jaw: [-0.03, 0.04],
    tail: [[0, 1.0, -0.2], [0, 0.72, -0.62], [0, 0.42, -1.02]], wing: [0.16, 1.8, -0.2], cape: [[0, 1.9, -0.25], [0, 1.1, -0.3]], bat: 1
  };
}
// Dämoninnen seit 16.79 schmaler gebaut: Schultern und Arme wie bei einer Frau statt wie beim Dämonenfürsten in Klein
const BS_DEMON_J3 = bsDemonJ3(1), BS_DEMONF_J3 = Object.assign(bsDemonJ3(0.8), { shX: 0.272, shY: 1.87, upper: 0.44, fore: 0.41, hand: 0.14 });
function bsDemonPts3(J) {
  const P = bsBipJ3(J);
  const G = bsLerp3(P[-1].W, P[-1].Hd, 0.5);
  return { mouth: [BB3.jaw, [0, 2.12, 0.3]], core: [BB3.chest, [0, 1.62, 0.32]], emit: [BB3.jaw, [0, 2.12, 0.3]], weapon: [BB3.haR, [G[0], G[1], G[2] + 1.0]], sky: [BB3.haR, [G[0], G[1], G[2] + 1.0]], back: [BB3.chest, [0, 1.8, -0.3]], tail: [BB3.t3, [0, 0.3, -1.3]] };
}
// Flügel: Ansatz w1, Ellbogen w2, vier Fingerspitzen; Haut außen (am Unterarm) und innen (zwischen Rumpf, Arm, Finger 4).
// Seit 15.96 hat jeder Finger einen eigenen Knochen (bsFingB3, Drehpunkt am Handgelenk; das Skelett braucht J.bat), die
// Haut zwischen zwei Fingern ist quer zwischen beiden gewichtet: angelegt schließt sich der Fächer wie beim Drachen.
// Vorher saßen alle Finger starr an der Hand, angelegt stand der offene Fächer wie ein Segel hinter dem Rücken.
// Seit 16.78 gewachsen statt gespannt: Muskelarm mit Ellbogen und Daumenkralle, gebogene Finger mit Knöcheln, dazwischen
// durchhängende, geäderte Haut mit eingebuchtetem Saum, durch die das Licht scheint (drei-haut.js), und eine Vorderhaut
// von der Schulter zum Handgelenk. Vorher waren es gerade Stäbe mit ebenen Dreiecken. o: k Größe, torn zerschlissen
function bsWing3(b, A, id, sx, J, C, o = {}) {
  const [b1, b2] = bsWingB3(sx), fb = J.bat ? bsFingB3(sx) : [b2, b2, b2, b2], k = o.k || 1, dk = 0.55 + 0.45 * k, key = id + ':fl' + sx + ',' + k;
  const W1 = [sx * J.wing[0], J.wing[1], J.wing[2]];
  const wk = J.wingK || 1, W2 = [sx * (J.wing[0] + BS_BAT_W2[0] * wk), J.wing[1] + BS_BAT_W2[1] * wk, J.wing[2] + BS_BAT_W2[2] * wk];
  const F = BS_BAT_F3.map((d) => [W2[0] + sx * d[0] * k, W2[1] + d[1] * k, W2[2] + d[2] * k]);
  const kurve = (a, q, c, t) => bsLerp3(bsLerp3(a, q, t), bsLerp3(q, c, t), t);
  // Finger wölben sich nach außen, der Arm hängt am Ellbogen durch
  const Q = F.map((T, i) => bsAdd3(bsLerp3(W2, T, 0.5), [[-0.07, 0.11, -0.03], [0.02, 0.14, -0.05], [0.09, 0.1, -0.06], [0.13, 0.03, -0.06]][i].map((c, j) => c * k * (j ? 1 : sx))));
  const El = bsAdd3(bsLerp3(W1, W2, 0.47), [sx * 0.04, -0.11, -0.05], wk), Qa = [0, 1, 2].map((i) => 2 * El[i] - 0.5 * (W1[i] + W2[i]));
  const arm = (t) => kurve(W1, Qa, W2, t), finger = (i, t) => kurve(W2, Q[i], F[i], t);
  // --- Arm, Daumen, Finger ---
  bkoZug3(A, key + 'arm', [bsAdd3(W1, [-sx * 0.08, -0.1, 0.05], wk), W1, arm(0.2), arm(0.4), arm(0.55), arm(0.75), W2], [0.07, 0.12, 0.108, 0.07, 0.072, 0.066, 0.052].map((r) => r * dk), 16, 9, {
    col: (v) => mixColor(C.skin, C.wingBone, hautStufe3(0.12, 0.6, v)), haut: 0.7, shadowExact: true,
    gew: (v) => (v < 0.3 ? [[BB3.chest, 1 - hautStufe3(0, 0.3, v)], [b1, hautStufe3(0, 0.3, v)]] : [[b1, 1 - 0.6 * hautStufe3(0.86, 1, v)], [b2, 0.6 * hautStufe3(0.86, 1, v)]])
  });
  bsSpike3(A, 0.13 * dk, 0.028 * dk, C.claw, bsAdd3(El, [0, -0.03, -0.04]), [0, -0.5, -1], { bone: b1, shine: 0.6 });
  bkoZug3(A, key + 'daumen', [W2, bsAdd3(W2, [sx * 0.03, 0.1, 0.05], wk), bsAdd3(W2, [sx * 0.02, 0.2, 0.12], wk), bsAdd3(W2, [-sx * 0.02, 0.25, 0.23], wk), bsAdd3(W2, [-sx * 0.04, 0.21, 0.32], wk)], (v) => dk * (v < 0.45 ? 0.05 - 0.02 * v : 0.043 * Math.pow(Math.max(0, (1 - v) / 0.55), 0.8)), 12, 7, { col: (v) => (v < 0.45 ? C.wingBone : mixColor(C.claw, lighter(C.claw, 0.35), (v - 0.45) * 1.6)), gew: () => [[b2, 1]], haut: 0.2, shine: 0.35, noShadow: true });
  F.forEach((T, i) => {
    bkoZug3(A, key + 'finger' + i, [0, 0.2, 0.4, 0.6, 0.8, 1].map((h) => finger(i, h)), (v) => dk * (0.044 - 0.033 * v + 0.013 * Math.exp(-(((v - 0.36) / 0.05) ** 2)) + 0.009 * Math.exp(-(((v - 0.7) / 0.045) ** 2))), 16, 6, {
      col: (v) => mixColor(C.wingBone, C.wingTop, 0.15 + 0.6 * v), haut: 0.3, noShadow: true, gew: (v) => [[b2, 1 - hautStufe3(0, 0.14, v)], [fb[i], hautStufe3(0, 0.14, v)]]
    });
    if (i < 3) bsSpike3(A, 0.16 * dk, 0.02 * dk, C.claw, T, [T[0] - Q[i][0], T[1] - Q[i][1] - 0.12 * k, T[2] - Q[i][2]], { bone: fb[i], shine: 0.6 });
  });
  // --- Flughaut ---
  const saum = (u, i) => 0.25 * Math.pow(Math.sin(Math.PI * u), 0.8) + (o.torn ? 0.34 * hautStufe3(0.5, 0.72, gdrRausch3(u * 7 + i * 9, 3.3, sx + 4)) : 0.05 * gdrRausch3(u * 6 + i * 9, 1.7, 2));
  const farbe = (i, vorn) => (u, v, s) => {
    const m = gdrRausch3(u * 4 + i * 5 + 2, v * 3.4, 3), naht = hautStufe3(0, 0.24, Math.min(u, 1 - u)), f = Math.sin(u * Math.PI * 7 + i * 2) * v * naht;
    let c = mixColor(s * sx * vorn > 0 ? C.memB : C.mem, C.memEdge, hautStufe3(0.3, 1, v) * Math.min(1, 0.45 + 0.75 * m));
    // an den Fingern und am Handgelenk dick und dunkel, dazwischen Zugfalten
    c = mixColor(darker(c, 0.45), c, (0.2 + 0.8 * naht) * (0.35 + 0.65 * hautStufe3(0, 0.35, v)));
    return f > 0 ? mixColor(c, lighter(c, 0.22), f * 0.55) : mixColor(c, darker(c, 0.3), -f * 0.55);
  };
  const merk = (i) => (u, v) => [0.32, C.vein ? 0.85 * hautStufe3(0.4, 0.6, gdrRausch3(u * 3 + i * 7, v * 2.6, 5)) * (1 - 0.5 * v) : 0, 0.55 + 0.45 * hautStufe3(0, 0.3, Math.min(u, 1 - u)) * hautStufe3(0, 0.3, v)];
  for (let i = 0; i < 3; i++) {
    bsSheetAdd3(b, A, bsSheet3(key + 'haut' + i, 10, 8, (u, v) => {
      const r = v * (1 - saum(u, i) * v * v), w = Math.sin(Math.PI * u), p = bsLerp3(finger(i, r), finger(i + 1, r), u);
      p[2] += k * (-0.13 * w * Math.sin(Math.PI * Math.min(1, 0.12 + 0.75 * v)) + 0.012 * w * Math.sin(u * Math.PI * 7 + i * 2) * v);
      return p;
    }, (u) => [[fb[i], 1 - u], [fb[i + 1], u]], farbe(i, 1), 0.007, merk(i)), i === 1);
  }
  // Innenhaut: von der Flanke über den Arm zum letzten Finger
  const Fl = J.flanke ? [sx * J.flanke[0], J.flanke[1], J.wing[2] + 0.02] : [sx * 0.19, 1.17, J.wing[2] + 0.02], flanke = (v) => { const p = bsLerp3(W1, Fl, v); p[0] += sx * 0.05 * Math.sin(Math.PI * v); return p; };
  bsSheetAdd3(b, A, bsSheet3(key + 'innen', 12, 8, (u, v) => {
    const r = v * (1 - (saum(u, 4) + 0.04 * Math.sin(Math.PI * u)) * v), a = arm(u), g = bsLerp3(W1, W2, u), p = bsLerp3(flanke(r), finger(3, r), u), w = Math.sin(Math.PI * u);
    for (let c = 0; c < 3; c++) p[c] += (a[c] - g[c]) * (1 - r);
    p[2] += k * (-0.15 * w * Math.sin(Math.PI * Math.min(1, 0.15 + 0.7 * v)) + 0.012 * w * Math.sin(u * Math.PI * 9) * v);
    return p;
  }, (u, v) => [[BB3.chest, (1 - u) * v * 0.9], [b1, (1 - u) * (1 - v * 0.9) + u * (1 - u) * 2], [fb[3], u * u]], farbe(4, -1), 0.007, merk(4)), true);
  // Vorderhaut vor dem Ellbogen
  bsSheetAdd3(b, A, bsSheet3(key + 'vorn', 8, 3, (u, v) => {
    const a = arm(u), e = bsLerp3(bsAdd3(W1, [sx * 0.02, 0.13, 0.06], wk), W2, u);
    e[1] += 0.1 * wk * Math.sin(Math.PI * u);
    e[2] += 0.05 * wk * Math.sin(Math.PI * u);
    return bsLerp3(a, e, v);
  }, (u) => [[BB3.chest, 0.4 * (1 - u) * (1 - u)], [b1, 1]], farbe(6, 1), 0.006, merk(6)), false);
}
function bsDemon3(b, id, V) {
  const A = adder(b, null);
  const fem = !!V.fem;
  // Haut mit aufgeplatzten, glühenden Rissen, Gargoyles aus Stein (seit 16.78, vorher aufgesetzte Leuchtstäbe)
  const J = fem ? BS_DEMONF_J3 : BS_DEMON_J3, C = Object.assign(V.gargoyle ? { hautArt: 'fels', hautMass: 2.1, hautKraft: 0.75, risse: 0.55, muskel: 1 }
    : fem ? { hautArt: 'glutrisse', hautMass: 1.7, hautKraft: 0.3, hautDunkel: 0.28, risse: 0.5 } : { hautArt: 'glutrisse', hautMass: 1.35, hautKraft: 0.55, hautDunkel: 0.45, risse: 0.75 }, { durch: V.memEdge }, V);
  const { rig, P } = bsBipRig3(J);
  const f = fem ? 0.8 : 1;
  const rows = fem
    ? [[0.95, 0, 0.2, 0.16, 0.17], [1.08, 0, 0.215, 0.162, 0.172], [1.22, 0.015, 0.172, 0.126, 0.128], [1.33, 0.03, 0.152, 0.112, 0.112], [1.46, 0.045, 0.172, 0.136, 0.12], [1.61, 0.06, 0.208, 0.158, 0.132], [1.75, 0.065, 0.226, 0.138, 0.136], [1.85, 0.068, 0.205, 0.1, 0.118], [1.92, 0.076, 0.122, 0.08, 0.09], [1.97, 0.085, 0.074, 0.064, 0.068], [2.05, 0.09, 0.062, 0.055, 0.056]]
    : [[0.95, 0, 0.22, 0.17, 0.18], [1.08, 0, 0.26, 0.19, 0.19], [1.25, 0.02, 0.24, 0.18, 0.15], [1.42, 0.05, 0.3, 0.21, 0.17], [1.6, 0.07, 0.4, 0.24, 0.2], [1.76, 0.08, 0.46, 0.21, 0.21], [1.9, 0.08, 0.38, 0.16, 0.19], [1.99, 0.1, 0.13, 0.09, 0.1], [2.06, 0.1, 0.085, 0.07, 0.07]];
  bsBipBody3(id, A, J, P, { neu: 1, hand: fem ? 0.062 : 0.1, C, muskel: fem ? 0.12 : 1, hautStd: V.gargoyle ? 0.7 : null, rows, arm: fem ? [0.082, 0.072, 0.054, 0.06, 0.042] : [0.15, 0.14, 0.1, 0.11, 0.08], leg: fem ? [0.142, 0.114, 0.08, 0.078, 0.056] : [0.19, 0.16, 0.11, 0.1, 0.075], shade: 0.3 });
  // Dämoninnen: geschlossener Brustharnisch über einem Mieder bis zum Gürtel
  if (fem) {
    bgwMieder3(A, id, rows.map((r) => [r[0], r[1], r[2] * 1.06 + 0.004, r[3] * 1.1 + 0.006, r[4] * 1.08 + 0.006]), { y1: 1.52, y0: 1.14, nv: 8, H: bkoHalb3(J), sX: J.shX, col: C.cloth, kamm: lighter(C.cloth, 0.22), tal: darker(C.cloth, 0.55), tief: 0.004, glanz: 0.4, haut: 0.3, borte: null });
    bkoPanzer3(A, id + ':harnisch', rows, (y) => (y > 1.62 ? [[BB3.chest, 1]] : [[BB3.spine, 1 - hautStufe3(1.4, 1.62, y)], [BB3.chest, hautStufe3(1.4, 1.62, y)]]), { von: 1.3, bis: 1.915, k: 1.19, brust: 0.03, hals: 0.012, spitz: 0.07, col: C.armor, kamm: C.armorTop, kante: C.armorTop, kanteR: 0.01 });
  }

  // --- Kopf ---
  const hb = BB3.head, jb = BB3.jaw;
  // seit 14.81 (bosse3d-modelle2.js): V.skull – Schädel statt Gesicht (Totenfürst Azrakel), V.weapon – Waffe unabhängig
  // von der Gestalt ('sword', 'scythe'), V.flameHair – Haar aus Flammen (Ifrah), V.longHorns – lange Hörner nach hinten
  // seit 16.78 Köpfe aus einem Stück (tools/blender/koepfe.py): schmales Dämonengesicht, Schädel oder Gargoyle-Schnauze
  const D0 = [0, fem ? 2.16 : 2.17, 0.15], DS = fem ? 0.12 : V.gargoyle ? 0.15 : 0.145, AH = bsLocal3(b, D0, 0, 0, 0, DS);
  const ort = bkoKopf3(A, V.skull ? 'schaedel' : V.gargoyle ? 'gargoyle' : fem ? 'daemonin' : 'daemon', D0, DS, V.skull ? bkoKnochenC3(C) : C, { offen: V.gargoyle ? 0.2 : 0, haar: fem ? C.hair : null, haut: fem ? 0.35 : 0.7, muskel: fem ? 0.3 : 0.8, lippe: fem ? mixColor(C.skin, '#5a0a18', 0.6) : null });
  AH(ball(8), C.lava, { bone: jb, p: ort(0, fem ? -0.47 : -0.56, 0.5), s: fem ? [0.2, 0.05, 0.28] : [0.3, 0.07, 0.34], mat: 'glow', noShadow: true });
  if (V.skull) bkoHoehlen3(AH, ort, C.eye, 1);
  else {
    const g = V.gargoyle, bis = (x, y, z, k) => ort(x, g ? y - 0.1 : y, g ? z + 0.2 : z, k);
    bkoAugen3(AH, ort, C.eye, { s: fem ? 0.105 : 0.115, wut: fem ? 0.26 : 0.36, dunkel: '#0a0406', p: g ? BKO_AUGEN.affe : fem ? BKO_AUGEN.frau : null });
    if (!fem) bkoZaehne3(AH, bis, C.tooth, { breit: g ? 0.6 : 0.5 });
    for (const sx of [-1, 1]) {
      bsSpike3(AH, fem ? 0.12 : g ? 0.34 : 0.26, fem ? 0.032 : 0.05, C.tooth, fem ? ort(sx * 0.1, -0.41, 0.93) : bis(sx * 0.17, -0.42, 0.95), [sx * 0.05, -1, 0.12], { bone: hb, seg: 5, noShadow: true });
      if (g) bsSpike3(AH, 0.3, 0.05, C.tooth, bis(sx * 0.26, -0.6, 0.86, 1), [sx * 0.1, 1, 0.12], { bone: jb, seg: 5, noShadow: true });
    }
  }
  // Hörner mit Wachstumsringen: dunkel an der Wurzel, hell oder glühend an der Spitze
  const horn = (nr, pts, r, seg) => bkoZug3(A, id + ':horn' + nr, pts, (v) => r * Math.pow(1 - v * 0.97, 0.85) * (1 + 0.09 * Math.sin(v * seg * 2.6) * (1 - v)), seg, 9, { col: (v) => mixColor(darker(C.horn, 0.25), C.hornTip, Math.pow(v, 1.4)), gew: () => [[hb, 1]], haut: 0.12, shine: 0.45 });
  for (const sx of [-1, 1]) {
    if (V.gargoyle) horn('g' + sx, [[sx * 0.07, 2.25, 0.14], [sx * 0.15, 2.37, 0.06], [sx * 0.2, 2.38, -0.08], [sx * 0.17, 2.29, -0.17]], 0.045, 14);
    else if (V.longHorns) horn('l' + sx, [[sx * 0.07, 2.25, 0.17], [sx * 0.15, 2.36, 0.05], [sx * 0.23, 2.42, -0.18], [sx * 0.28, 2.43, -0.44], [sx * 0.33, 2.51, -0.7]], 0.06, 26);
    else if (!fem) {
      horn('w' + sx, [[sx * 0.07, 2.25, 0.15], [sx * 0.2, 2.38, 0.06], [sx * 0.33, 2.37, -0.08], [sx * 0.39, 2.23, -0.13], [sx * 0.35, 2.09, -0.04], [sx * 0.33, 2.11, 0.1], [sx * 0.39, 2.21, 0.19]], 0.066, 30);
      horn('s' + sx, [[sx * 0.055, 2.27, 0.19], [sx * 0.09, 2.42, 0.2], [sx * 0.07, 2.6, 0.11]], 0.034, 12);
      bsSpike3(A, 0.1, 0.02, C.horn, [D0[0] + ort(sx * 0.2, -0.92, 0.8)[0] * DS, D0[1] + ort(sx * 0.2, -0.92, 0.8)[1] * DS, D0[2] + ort(sx * 0.2, -0.92, 0.8)[2] * DS], [sx * 0.25, -1, 0.35], { bone: jb, shine: 0.5 });
    } else horn('z' + sx, [[sx * 0.055, 2.25, 0.17], [sx * 0.11, 2.36, 0.07], [sx * 0.16, 2.41, -0.11], [sx * 0.17, 2.38, -0.3]], 0.036, 18);
  }
  const kranz = (n, r, y, l, br, a0 = 0) => Array.from({ length: n }, (_, k) => { const a = a0 + (k / n) * Math.PI * 2; return [[Math.sin(a) * r, y, D0[2] - 0.02 + Math.cos(a) * r], [Math.sin(a) * 0.35, 1, Math.cos(a) * 0.35 - 0.25], l, br]; });
  if (fem) {
    // langes Haar, bei den Feuerdämoninnen züngeln Flammen darin; Dornenreif mit Stein
    bgwHaar3(A, id, D0, DS, C, { lang: 0.7, weit: 0.21, tief1: 0.21 });
    if (V.flameHair) bkoFlammen3(A, Array.from({ length: 18 }, (_, k) => { const a = Math.PI + (k / 17 - 0.5) * 3.2, y = 2.27 - 0.045 * (k % 5); return [[Math.sin(a) * 0.1, y, D0[2] - 0.02 + Math.cos(a) * 0.11], [Math.sin(a) * 0.7, 0.35 - 0.12 * (k % 5), Math.cos(a) - 0.3], 0.46 + 0.1 * (k % 3), 0.019]; }), C, hb, { mitte: D0, schwer: 0.1, spitz: C.hair });
    for (let k = 0; k < 7; k++) bsSpike3(A, 0.07 + (k === 3 ? 0.06 : 0), 0.013, C.armor, [(k - 3) * 0.033, 2.262 - Math.abs(k - 3) * 0.004, 0.242 - Math.abs(k - 3) * 0.016], [(k - 3) * 0.12, 1, 0.1], { bone: hb, shine: 0.9 });
    bsGem3(A, C.lava, [0, 2.262, 0.262], [0.016, 0.026, 0.01], null, hb);
  } else if (V.gargoyle) {
    // Stirnkamm aus Stein
    for (let k = 0; k < 5; k++) bsSpike3(A, 0.1 - Math.abs(k - 1) * 0.012, 0.028, C.armor, [0, 2.3 - k * k * 0.008, 0.17 - k * 0.075], [0, 1, -0.6], { bone: hb, top: C.armorTop, shine: 0.3 });
  } else if (V.helm === 'ash') {
    // Aschehelm (Kael): Topfhelm aus einem Stück mit Grat, Sehschlitz und Atemlöchern, aus denen es glüht, Kamm aus Flammen
    A(geo3('bs:aschehelm' + (GEO3_LOD < 1 ? 'f' : ''), () => {
      const g = new THREE.LatheGeometry([[0.86, -1.02], [0.98, -0.98], [1.0, -0.4], [1.04, 0.1], [1.0, 0.5], [0.8, 0.9], [0.45, 1.13], [0, 1.2]].map(([x, y]) => new THREE.Vector2(x, y)), GEO3_LOD < 1 ? 12 : 28), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i), y = P.getY(i), z = P.getZ(i), grat = Math.exp(-((x / 0.16) ** 2)) * (z > 0 ? 1 : 0);
        P.setXYZ(i, x * (z > 0 ? 0.95 : 1), y - 0.16 * grat * (y < -0.8 ? 1 : 0), z * 1.08 + 0.2 * grat * hautStufe3(0.9, -0.2, y));
      }
      g.computeVertexNormals();
      return nahtZu3(g, GEO3_LOD < 1 ? 12 : 28);
    }), C.armor, { bone: hb, p: [0, 2.19, 0.14], s: 0.152, top: C.armorTop, topK: 0.6, shine: 0.9, haut: 0 });
    for (const sx of [-1, 1]) {
      A(roundBox(0.075, 0.017, 0.03, 0.006), C.lava, { bone: hb, p: [sx * 0.055, 2.205, 0.302 - 0.012], r: [0, sx * 0.42, sx * 0.12], mat: 'glow', noShadow: true });
      for (let k = 0; k < 3; k++) A(ball(6), C.lava, { bone: hb, p: [sx * (0.045 + (k % 2) * 0.022), 2.135 - k * 0.026, 0.302 - 0.006 * k], s: [0.008, 0.01, 0.01], mat: 'glow', noShadow: true });
    }
    bkoFlammen3(A, Array.from({ length: 9 }, (_, k) => [[0, 2.36 - Math.abs(k - 3.5) * 0.012, 0.22 - k * 0.04], [0, 1, -0.7], 0.26 - Math.abs(k - 3.5) * 0.02, 0.03]), C, hb, { mitte: [0, 1.6, 0.1], schwer: -0.1 });
  } else {
    // Flammenkrone: Zacken aus Obsidian, dazwischen züngeln Flammen
    for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; bsSpike3(A, 0.1, 0.02, C.armor, [Math.sin(a) * 0.105, 2.285, 0.13 + Math.cos(a) * 0.105], [Math.sin(a) * 0.25, 1, Math.cos(a) * 0.25], { bone: hb, shine: 0.9 }); }
    bkoFlammen3(A, kranz(9, 0.08, 2.29, 0.2, 0.026, 0.3).concat(kranz(5, 0.035, 2.31, 0.26, 0.03)), C, hb, { mitte: [0, 1.7, D0[2]] });
  }
  // --- Panzer: Schultern, Armschienen, Gürtel, Lendenschurz, Beinschienen, Hufe ---
  for (const sx of [-1, 1]) {
    const [ub, fb] = bsArmB3(sx);
    const S = P[sx].S;
    bkoSchulter3(A, sx, S, P[sx].E, fem ? 0.1 : 0.19, C, { col: C.armor, top: C.armorTop, kante: C.armorTop, glut: C.lava, dornen: 1 });
    const m = bsLerp3(P[sx].E, P[sx].W, 0.6);
    bkoStulpe3(A, fb, bsLerp3(P[sx].E, P[sx].W, 0.3), bsLerp3(P[sx].E, P[sx].W, 0.9), fem ? 0.072 : 0.118, fem ? 0.056 : 0.093, { col: C.armor, top: C.armorTop, kante: C.armorTop, shine: 0.8, haut: 0 });
    for (let k = 0; k < 3; k++) bsSpike3(A, 0.1 * f, 0.02, C.armor, [m[0] + sx * (fem ? 0.055 : 0.1), m[1] - 0.08 + k * 0.08, m[2] - 0.03], [sx, 0.35, -0.4], { bone: fb, shine: 0.9 });
    bsHand3(A, sx, P, fem ? 0.062 : 0.1, C.skin, { neu: 1, C, top: C.skinTop, claw: C.claw });
    const [tb, sb, fb2] = bsLegB3(sx);
    const Ak = P[sx].A;
    bkoStulpe3(A, sb, bsLerp3(P[sx].K, Ak, 0.12), bsLerp3(P[sx].K, Ak, 0.66), 0.122 * f, 0.094 * f, { col: C.armor, top: C.armorTop, kante: C.armorTop, shine: 0.8, haut: 0 });
    bsSpike3(A, 0.13 * f, 0.03 * f, C.armor, [sx * J.hipX, J.kneeY - 0.04, 0.11 * f], [0, 0.7, 1], { bone: sb, shine: 0.9 });
    bkoHuf3(A, sx, Ak, 0.088 * f, C);
  }
  A(torus3(0.25 * f, 0.04, Math.PI * 2, 5, 22), C.armor, { bone: BB3.pelvis, p: [0, 1.1, 0.01], r: [Math.PI / 2, 0, 0], s: [1.05, 0.82, 1.1], shine: 0.9 });
  bkoKopf3(A, 'schaedel', [0, 1.1, 0.235 * f], 0.058, bkoKnochenC3(C), { klein: 1, nr: () => BB3.pelvis });
  for (const hinten of [0, 1]) bkoBahn3(A, id + ':schurz', J, rows, fem ? [0.15, 0.12] : [0.19, 0.16], { y: J.hipY + 0.03, hinten, lang: 0.6, breit: 0.62, col: C.cloth, rand: darker(C.cloth, 0.4), saum: 0.3, sat: 2 + hinten });
  // --- Schwanz mit Spatenspitze ---
  const tw = bsChain3([[BB3.pelvis, [0, 1.05, -0.05]], [BB3.t1, J.tail[0]], [BB3.t2, J.tail[1]], [BB3.t3, J.tail[2]], [BB3.t3, [0, 0.28, -1.35]]]);
  const tpts = [[0, 1.05, -0.12], [0, 0.98, -0.25], [0, 0.72, -0.64], [0, 0.42, -1.02], [0, 0.28, -1.33]];
  A(bsSkin3(id + ':schwanz' + GEO3_LOD, tubeProfile3(tpts, [0.08, 0.07, 0.05, 0.035, 0.02], 18, 8), tw), C.skin, { top: C.skinTop, shade: 0.25, shadowExact: true });
  A(bsBlade3('spaten', [[0, 0.0], [0.14, 0.1], [0.3, 0.0], [0.14, -0.1]], 0.025, 0.008), C.armor, { bone: BB3.t3, p: [0, 0.28, -1.33], r: [0.35, Math.PI, 0], shine: 0.9 });
  for (let k = 0; k < 5; k++) {
    const p = bsLerp3(tpts[1], tpts[4], k / 5);
    bsSpike3(A, 0.08 - k * 0.01, 0.02, C.armor, [p[0], p[1] + 0.05, p[2]], [0, 1, -0.6], { bone: aelBoneAt3(tw, p), shine: 0.9 });
  }
  // --- Flügel ---
  for (const sx of [1, -1]) bsWing3(b, A, id, sx, J, C, { k: fem ? 0.95 : 1.1, torn: V.skull ? 1 : 0 });
  // --- Waffe ---
  const G = bsLerp3(P[-1].W, P[-1].Hd, 0.5);
  const hbR = BB3.haR;
  // seit 14.82: V.weapon 'hammer' (Schmiedehammer, Barak), 'halberd' (Hellebarde mit Schild links, Kael), 'twin'
  // (zwei Sichelklingen, Ilyra)
  if (V.weapon === 'none') return bsRes3(id, rig, J, 2.65, V.worldH);
  if (V.weapon === 'hammer') {
    A(cyl3(0.04, 0.045, 1.2, 10), C.grip, { bone: hbR, p: [G[0], G[1], G[2] + 0.25], r: [Math.PI / 2, 0, 0] });
    const T = [G[0], G[1], G[2] + 0.85];
    A(roundBox(0.24, 0.42, 0.24, 0.05), C.armor, { bone: hbR, p: T, top: C.armorTop, shine: 0.9 });
    for (const dy of [-1, 1]) A(roundBox(0.28, 0.05, 0.28, 0.02), C.lava, { bone: hbR, p: [T[0], T[1] + dy * 0.18, T[2]], mat: 'glow', noShadow: true });
    bsSpike3(A, 0.16, 0.05, C.armor, [T[0], T[1] - 0.2, T[2]], [0, -1, 0], { bone: hbR, shine: 0.9 });
    return bsRes3(id, rig, J, 2.65, V.worldH);
  }
  if (V.weapon === 'halberd') {
    A(cyl3(0.03, 0.032, 2.3, 8), C.grip, { bone: hbR, p: [G[0], G[1], G[2] + 0.35], r: [Math.PI / 2, 0, 0] });
    const T = [G[0], G[1], G[2] + 1.35];
    A(bsBlade3(id + '-hellebarde', [[0, -0.02], [0.05, 0.26], [0.32, 0.3], [0.38, 0.05], [0.3, -0.06], [0.0, -0.06]], 0.03, 0.01), C.blade, { bone: hbR, p: T, r: [Math.PI / 2, 0, 0], top: C.bladeTop, shine: 1 });
    bsSpike3(A, 0.4, 0.035, C.blade, [T[0], T[1], T[2] + 0.1], [0, 0, 1], { bone: hbR, shine: 1 });
    // Glut auf der Schneide (die Klinge zeigt nach −y)
    A(box3(), C.lava, { bone: hbR, p: [T[0], T[1] - 0.36, T[2] + 0.17], r: [-0.24, 0, 0], s: [0.035, 0.03, 0.27], mat: 'glow', noShadow: true });
    const GL = bsLerp3(P[1].E, P[1].W, 0.6);
    A(cyl3(0.3, 0.3, 0.05, 18), C.armor, { bone: BB3.foL, p: [GL[0] + 0.1, GL[1], GL[2] + 0.04], r: [0, 0, Math.PI / 2], top: C.armorTop, shine: 0.9 });
    A(torus3(0.3, 0.03, Math.PI * 2, 4, 18), C.lava, { bone: BB3.foL, p: [GL[0] + 0.13, GL[1], GL[2] + 0.04], r: [0, Math.PI / 2, 0], mat: 'glow', noShadow: true });
    A(cap3(1, 1.2, 0, Math.PI * 2, 10, 4), C.armorTop, { bone: BB3.foL, p: [GL[0] + 0.14, GL[1], GL[2] + 0.04], r: [0, 0, -Math.PI / 2], s: [0.08, 0.05, 0.08], shine: 1 });
    return bsRes3(id, rig, J, 2.65, V.worldH);
  }
  if (V.weapon === 'twin') {
    for (const sx of [-1, 1]) {
      const g = bsLerp3(P[sx].W, P[sx].Hd, 0.5);
      const hbx = bsArmB3(sx)[2];
      A(cyl3(0.025, 0.025, 0.2, 8), C.grip, { bone: hbx, p: [g[0], g[1], g[2] - 0.02], r: [Math.PI / 2, 0, 0] });
      A(bsBlade3('ilyra-sichel', [[0.0, 0.03], [0.3, 0.06], [0.55, 0.02], [0.7, -0.12], [0.6, -0.04], [0.32, 0.0], [0.0, -0.03]], 0.02, 0.006), C.blade, { bone: hbx, p: [g[0], g[1], g[2] + 0.06], top: C.bladeTop, shine: 1 });
      A(box3(), C.lava, { bone: hbx, p: [g[0], g[1] + 0.03, g[2] + 0.4], s: [0.025, 0.018, 0.4], mat: 'glow', noShadow: true });
    }
    return bsRes3(id, rig, J, 2.65, V.worldH);
  }
  if (V.weapon ? V.weapon === 'sword' : !fem) {
    // Flammenschwert: gewellte Klinge, glühende Kernlinie, Stachel-Parierstange, Schädelknauf
    A(cyl3(0.035, 0.035, 0.34, 8), C.grip, { bone: hbR, p: [G[0], G[1], G[2] - 0.02], r: [Math.PI / 2, 0, 0] });
    A(ball(10), C.bone, { bone: hbR, p: [G[0], G[1], G[2] - 0.22], s: [0.06, 0.055, 0.06], shine: 0.3 });
    A(roundBox(0.06, 0.06, 0.5, 0.02), C.armor, { bone: hbR, p: [G[0], G[1], G[2] + 0.16], r: [Math.PI / 2, 0, 0], shine: 0.9 });
    for (const sy of [-1, 1]) bsSpike3(A, 0.16, 0.03, C.armor, [G[0], G[1] + sy * 0.22, G[2] + 0.16], [0, sy, 0.6], { bone: hbR, shine: 0.9 });
    const bl = [];
    for (let i = 0; i <= 8; i++) bl.push([0.2 + i * 0.17, 0.085 + 0.025 * Math.sin(i * 2.2) - i * 0.004]);
    bl.push([1.75, 0]);
    for (let i = 8; i >= 0; i--) bl.push([0.2 + i * 0.17, -0.085 - 0.025 * Math.sin(i * 2.2 + 1) + i * 0.004]);
    A(bsBlade3(id === 'azaroth' ? 'azaroth-schwert' : id + '-schwert', bl, 0.035, 0.01), C.blade, { bone: hbR, p: [G[0], G[1], G[2]], top: C.bladeTop, topK: 0.5, shine: 1 });
    A(box3(), C.lava, { bone: hbR, p: [G[0], G[1], G[2] + 1.0], s: [0.05, 0.03, 1.4], mat: 'glow', noShadow: true });
  } else {
    // Blutsense: langer Schaft, geschwungenes Blatt, Dornen
    A(tube3([[G[0], G[1], G[2] - 0.9], [G[0], G[1] + 0.02, G[2]], [G[0], G[1] + 0.06, G[2] + 0.9]], 0.028, 0.028, 16, 6), C.grip, { bone: hbR });
    const bl = [[0, 0.04], [0.25, 0.12], [0.55, 0.12], [0.85, 0.02], [1.0, -0.12], [0.82, -0.04], [0.55, 0.02], [0.25, -0.0], [0, -0.04]];
    A(bsBlade3('sereth-sense', bl, 0.025, 0.008), C.blade, { bone: hbR, p: [G[0], G[1] + 0.06, G[2] + 0.88], r: [Math.PI * 0.42, 0, 0], top: C.bladeTop, shine: 1 });
    A(box3(), C.lava, { bone: hbR, p: [G[0], G[1] - 0.42, G[2] + 0.95], r: [0.15, 0, 0], s: [0.03, 0.75, 0.025], mat: 'glow', noShadow: true });
    for (let k = 0; k < 4; k++) bsSpike3(A, 0.08, 0.016, C.armor, [G[0], G[1] + 0.03, G[2] - 0.6 + k * 0.4], [0, 1, 0.2], { bone: hbR, shine: 0.9 });
  }
  return bsRes3(id, rig, J, 2.65, V.worldH);
}
const BS_AZAROTH3 = {
  skin: '#7a1a22', skinTop: '#a8343a', lava: '#ff6a2a', eye: '#ffe14a', tooth: '#f0e8d8', claw: '#1e1416', horn: '#2e2422', hornTip: '#8a6a58',
  armor: '#1e1619', armorTop: '#4a3a40', fur: '#2a1614', hoof: '#120c0c', bone: '#d8ccb0', cloth: '#3e0c12', grip: '#2a1a14', blade: '#2a2026', bladeTop: '#6a5a60',
  wingBone: '#4a1018', wingTop: '#7a2028', mem: '#3e0c14', memB: '#5a1a1e', memEdge: '#7a2a20', vein: '#ff6a2a', worldH: 8.0
};
const BS_SERETH3 = Object.assign({}, BS_AZAROTH3, {
  fem: true, skin: '#6a1222', skinTop: '#9a2a3a', lava: '#ff3a4a', eye: '#ffd0d8', horn: '#1a1014', hornTip: '#5a3a44', hair: '#1a0610', armor: '#24101a', armorTop: '#5a2a3a',
  cloth: '#4a0814', blade: '#3a0a14', bladeTop: '#8a2a3a', mem: '#4a0610', memB: '#6a0a18', memEdge: '#a01a2a', vein: '#ff3a4a', wingBone: '#3a0a14', wingTop: '#6a1a24', worldH: 7.4
});
MON3_BUILD.azaroth = (b) => bsDemon3(b, 'azaroth', BS_AZAROTH3);
MON3_BUILD.sereth = (b) => bsDemon3(b, 'sereth', BS_SERETH3);
const BS_DEMON_BOSS3 = { kind: 'biped', wings: true, tail: true, emit: 'mouth', blob: 1.3, dome: 1.6, deathPts: ['core', 'mouth', 'back', 'tail'], skyAt: 'sky', headTilt: 0 };
BOSS3.azaroth = Object.assign({}, BS_DEMON_BOSS3, {
  fx: 'feuer', melee: ['chop', 'sweep', 'claw'], pts: bsDemonPts3(BS_DEMON_J3), emi: [0.1, 0.03, 0.01],
  base: { aRx: -0.35, aRe: -0.75, aRz: 0.18, aLz: 0.2, aLe: -0.5, wing: 0.25 },
  // Flammen züngeln aus der Krone und an der Klinge
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.azaroth, 'weapon', _b3P);
    for (let i = 0; i < 5; i++) {
      const v = (t * 1.6 + i / 5) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.7) * 0.25, _b3P.y + v * 1.0, _b3P.z + Math.cos(i * 1.9) * 0.25, 0.7 * (1 - v * 0.6), 'flame', i % 2 ? th.mid : th.core, 0.7 * (1 - v));
    }
    bsPtA3(a, BOSS3.azaroth, 'mouth', _b3P);
    for (let i = 0; i < 3; i++) {
      const v = (t * 1.3 + i / 3) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.1) * 0.15, _b3P.y + 0.6 + v * 0.8, _b3P.z, 0.6 * (1 - v * 0.5), 'flame', th.mid, 0.6 * (1 - v));
    }
  }
});
BOSS3.sereth = Object.assign({}, BS_DEMON_BOSS3, {
  fx: 'blut', melee: ['sweep', 'chop', 'claw'], pts: bsDemonPts3(BS_DEMONF_J3), emi: [0.1, 0.01, 0.03],
  base: { aRx: -0.4, aRe: -0.7, aRz: 0.15, aLz: 0.25, aLe: -0.6, wing: 0.3 },
  // Blutnebel tropft von der Sense und zieht um die Flügel
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.sereth, 'weapon', _b3P);
    for (let i = 0; i < 4; i++) {
      const v = (t * 0.9 + i / 4) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 1.7) * 0.3, _b3P.y - v * 1.6, _b3P.z + Math.cos(i * 2.3) * 0.3, 0.2, 'disc', th.mid, 0.8 * (1 - v));
    }
    bsPtA3(a, BOSS3.sereth, 'back', _b3P);
    for (let i = 0; i < 4; i++) {
      const v = (t * 0.35 + i / 4) % 1;
      bsSmoke3(h, _b3P.x + Math.sin(i * 2.4 + t * 0.3) * 1.4, _b3P.y - 1 + v * 1.5, _b3P.z + Math.cos(i * 2.4) * 1.0, 0.9 + v, '#5a0a18', 0.3 * Math.sin(Math.PI * v));
    }
  }
});

// ============================================================================================================
// Frostriese Ymir (Karte 7), Nachtriese Skadur (Karte 15) und Donnertitan Tarkon (Karte 3): Riesen
// Gewaltiger, stark vornübergebeugter Riese mit Buckel, riesigen Händen und kurzen, säulenartigen Beinen. Ymir: eisblaue
// Haut, Bart und Haar aus Reif, Eiskristalle wachsen aus Schultern und Rücken, Fellschurz, Keule mit Eisblock. Skadur:
// dunkle Schieferhaut, schwarzer Bart mit Reif, nachtblau leuchtendes Eis. Tarkon: Leib aus Stein mit leuchtenden
// Runenadern, Bronzebänder, Felsbrocken auf den Schultern, Blitzkrone, Kriegshammer, über ihm braut sich ein Gewitter.
// ============================================================================================================
const BS_GIANT_J3 = {
  hipY: 1.0, hipX: 0.25, kneeY: 0.55, ankleY: 0.13, footL: 0.3, waistY: 1.25, chestY: 1.52, shY: 1.86, shX: 0.62, neckY: 1.97,
  headY: 2.04, headZ: 0.32, hunch: 0.27, upper: 0.56, fore: 0.53, hand: 0.24, armOut: 0.1, jaw: [-0.02, 0.05],
  cape: [[0, 1.9, -0.3], [0, 1.0, -0.35]]
};
const BS_GIANT_P3 = bsBipJ3(BS_GIANT_J3);
const BS_GIANT_G3 = bsLerp3(BS_GIANT_P3[-1].W, BS_GIANT_P3[-1].Hd, 0.5);
const BS_GIANT_PTS3 = {
  mouth: [BB3.jaw, [0, 2.0, 0.55]], emit: [BB3.jaw, [0, 2.0, 0.55]], core: [BB3.chest, [0, 1.6, 0.6]], back: [BB3.chest, [0, 2.05, 0.0]],
  weapon: [BB3.haR, [BS_GIANT_G3[0], BS_GIANT_G3[1], BS_GIANT_G3[2] + 1.05]], sky: [BB3.haR, [BS_GIANT_G3[0], BS_GIANT_G3[1], BS_GIANT_G3[2] + 1.05]], fist: [BB3.haL, BS_GIANT_P3[1].Hd]
};
function bsGiant3(b, id, V) {
  const A = adder(b, null);
  // seit 16.78: Riesen aus Fels (Runen ohne Bart) tragen Felshaut, ihre Runen leuchten als Risse zwischen den Platten
  const J = BS_GIANT_J3, P = BS_GIANT_P3, C = V.rune && !V.beard ? Object.assign({ hautArt: 'fels', hautMass: 1.6, hautKraft: 1.1, risse: 1 }, V) : V;
  const { rig } = bsBipRig3(J);
  const rows = [[0.86, 0, 0.3, 0.24, 0.24], [1.0, 0.02, 0.38, 0.32, 0.26], [1.2, 0.06, 0.42, 0.38, 0.27], [1.4, 0.12, 0.47, 0.36, 0.29], [1.58, 0.18, 0.56, 0.32, 0.33], [1.76, 0.22, 0.62, 0.26, 0.36], [1.9, 0.26, 0.44, 0.18, 0.3], [1.98, 0.29, 0.19, 0.12, 0.15]];
  bsBipBody3(id, A, J, P, { neu: 1, C, rows, arm: [0.24, 0.23, 0.17, 0.2, 0.15], leg: [0.26, 0.24, 0.18, 0.19, 0.16], hand: 0.155, fuss: 1.5, rock: [1.05, 0.6], shade: 0.32, hautStd: C.risse ? 0.8 : null });
  // --- Kopf: kleiner Kopf tief zwischen den Schultern, Brauenwulst, Bart, Haar ---
  const hb = BB3.head, jb = BB3.jaw;
  const H0 = [0, 2.15, 0.4];
  // seit 16.78 ein Gesicht aus einem Stück (bkoKopf3)
  const RHS = 0.17, RH = [H0[0], H0[1] - 0.005, H0[2]], RA = bsLocal3(b, RH, 0, 0, 0, RHS);
  const rort = bkoKopf3(A, V.golemHead ? 'golem' : V.tusks ? 'ork' : C.beard ? 'riese' : 'golem', RH, RHS, V.golemHead ? bkoSteinC3(C) : C, C.beard ? { haar: C.beard } : {});
  bkoAugen3(RA, rort, V.golemHead ? C.rune : C.eye, V.golemHead ? { s: 0.14, wut: 0.3 } : {});
  if (!V.golemHead) bkoZaehne3(RA, rort, C.tusk || '#d8d0bc');
  if (C.beard) {
    // Bart, Haar und buschige Brauen in einzelnen Strähnen (seit 16.78 weiche Kurven, die auf Brust und Schultern fallen)
    const hr = { rows, yS: 1.98 };
    bkoBart3(A, rort, RH, RHS, C, Object.assign({ lang: C.ice ? 3.1 : 2.6 }, hr));
    bkoMaehne3(A, rort, RH, RHS, C, Object.assign({ lang: C.ice ? 3 : 2.3 }, hr));
    bkoBrauen3(A, rort, RH, RHS, C.beard, C.beard2, C.ice ? 0.55 : 0.36);
  } else if (V.tusks) {
    // seit 14.81 Gorvoth (Oger): Unterbiss mit Hauern, eiserne Halbmaske, kahler Schädel mit Narben
    for (const sx of [-1, 1]) {
      const w = [0, 1, 2].map((k) => { const q = rort(sx * (0.2 + k * 0.12), 0.78 - k * 0.12, 0.72 - k * 0.1); return [q[0], q[1], q[2] + 0.02]; });
      RA(tube3(w, 0.03, 0.015, 6, 4), darker(C.skin, 0.35), { bone: hb, noShadow: true });
    }
    bkoHauer3(RA, rort, C.tusk, { l: 0.7, r: 0.12, x: 0.28 });
    // eiserner Stirnreif mit Nieten über den Brauen
    RA(torus3(0.86, 0.12, Math.PI * 2, 5, 24), C.iron, { bone: hb, p: [0, 0.52, 0.0], r: [Math.PI / 2 + 0.12, 0, 0], s: [1, 1.08, 1.5], top: C.ironTop, topK: 0.5, shine: 0.9 });
    for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.42; RA(sphere3(0.07, 6, 4), C.ironTop, { bone: hb, p: [Math.sin(a) * 0.93, 0.52 - 0.1 * Math.cos(a), Math.cos(a) * 1.02], shine: 1, noShadow: true }); }
  } else if (V.golemHead) {
    // seit 14.81 Molgrath (Glutkoloss): Kopf aus Basalt ohne Gesicht, nur Glutaugen und ein glühender Spalt
    // (seit 16.78 ein Felsgesicht, der Mund glüht von innen)
    RA(ball(10), C.rune, { bone: jb, p: rort(0, -0.52, 0.6), s: [0.42, 0.09, 0.34], mat: 'glow', noShadow: true });
    for (let k = 0; k < 4; k++) bsSpike3(A, 0.16 - k * 0.02, 0.05, C.stone, [(k - 1.5) * 0.1, 2.33, 0.34 - Math.abs(k - 1.5) * 0.03], [(k - 1.5) * 0.3, 1, -0.3], { bone: hb, top: C.stoneTop });
  } else {
    // Tarkon: Steingesicht, Kiefer aus Fels, Blitzkrone
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      const p = [Math.sin(a) * 0.13, 2.31, 0.4 + Math.cos(a) * 0.13];
      // Blitze züngeln aus der Krone
      const q = (h, w) => [p[0] + Math.sin(a) * h * 0.35 + Math.cos(a) * w, p[1] + h, p[2] + Math.cos(a) * h * 0.35 - Math.sin(a) * w];
      if (k % 2 === 0) A(geo3('bs:kronblitz' + k, () => tubeProfile3([q(0.02, 0), q(0.09, 0.03), q(0.12, -0.02), q(0.2, 0.025), q(0.29, -0.01)], [0.012, 0.011, 0.009, 0.007, 0.001], 12, 4)), C.rune, { bone: hb, mat: 'glow', noShadow: true });
      bsSpike3(A, 0.08, 0.025, C.bronze, p, [Math.sin(a) * 0.3, 1, Math.cos(a) * 0.3], { bone: hb, shine: 1 });
    }
    A(torus3(0.15, 0.025, Math.PI * 2, 4, 16), C.bronze, { bone: hb, p: [0, 2.29, 0.4], r: [Math.PI / 2, 0, 0], shine: 1 });
  }
  // --- Schultern: Eiskristalle bzw. Felsbrocken; Rückenkamm ---
  for (const sx of [-1, 1]) {
    const [ub] = bsArmB3(sx);
    const S = P[sx].S;
    if (C.ice) {
      for (const [dx, dy, dz, len, r, ang] of [[0.05, 0.16, 0, 0.5, 0.09, 0.5], [0.15, 0.1, -0.12, 0.36, 0.07, 0.9], [-0.05, 0.14, -0.15, 0.42, 0.08, 0.2], [0.12, 0.05, 0.14, 0.28, 0.06, 1.1]]) {
        const p = [S[0] + sx * dx, S[1] + dy, S[2] + dz];
        A(bsOcta3(), C.ice, { bone: ub, p: [p[0] + sx * Math.sin(ang) * len * 0.4, p[1] + Math.cos(ang) * len * 0.4, p[2]], r: [0, 0, -sx * ang], s: [r, len * 0.5, r], top: C.iceTop, topK: 0.5, shine: 1 });
        A(bsOcta3(), C.iceGlow, { bone: ub, p: [p[0] + sx * Math.sin(ang) * len * 0.4, p[1] + Math.cos(ang) * len * 0.4, p[2]], r: [0, 0, -sx * ang], s: [r * 0.55, len * 0.42, r * 0.55], mat: 'glow', noShadow: true });
      }
    } else {
      if (C.risse) {
        // behauene Brocken wachsen aus der Schulter (seit 16.78, vorher eine glatte Kugel)
        for (const [k, dx, dy, dz, r] of [[0, 0.1, 0.17, 0, 0.25], [1, 0.27, 0.04, 0.12, 0.15], [2, 0.24, 0.06, -0.15, 0.17], [1, -0.03, 0.27, -0.12, 0.15]]) A(bkoFels3(k + (sx > 0 ? 1 : 0)), C.stone, { bone: ub, p: [S[0] + sx * dx, S[1] + dy, S[2] + dz], r: [k * 1.3 + 0.3, k * 2.1 + sx * 0.5, sx * 0.4], s: [r, r * 0.86, r * 1.04], top: C.stoneTop, topK: 0.6, shade: 0.3, haut: 0.6 });
        bsSpike3(A, 0.17, 0.06, C.stone, [S[0] + sx * 0.12, S[1] + 0.34, S[2] - 0.02], [sx * 0.4, 1, -0.1], { bone: ub, top: C.stoneTop });
      } else bkoSchulter3(A, sx, S, P[sx].E, 0.27, C, { col: C.iron || C.bronze, top: C.ironTop || lighter(C.bronze, 0.2), kante: C.bronze, dornen: 1, dornCol: C.stoneTop });
    }
  }
  // Rückenkamm: sitzt seit 16.78 auf der Wirbelsäule (schwebte vorher dahinter), kleinere Zacken stehen daneben
  const rk = bkoRuecken3(J, rows, [0.26, 0.24], 1);
  for (let k = 0; k < 9; k++) {
    const mitte = k % 2 === 0, y = 1.93 - k * 0.075, x = mitte ? 0 : (k % 4 === 1 ? 0.11 : -0.11), g = (mitte ? 1 : 0.6) * (1 - k * 0.055), z = rk(x, y) + 0.03;
    const d = new THREE.Vector3(x * 3, 0.8, -1).normalize(), o = { bone: y > 1.5 ? BB3.chest : BB3.spine };
    if (C.ice) A(bsOcta3(), k % 4 === 0 ? C.iceGlow : C.ice, Object.assign(o, { p: [x + d.x * 0.13 * g, y + d.y * 0.13 * g, z + d.z * 0.13 * g], r: [-0.9, 0, -x * 3], s: [0.075 * g, 0.24 * g, 0.075 * g], mat: k % 4 === 0 ? 'glow' : 'lit', top: k % 4 === 0 ? null : C.iceTop, topK: 0.5, shine: 1, noShadow: k % 4 === 0 }));
    else bsSpike3(A, 0.24 * g, 0.068 * g, C.stone, [x, y, z], [d.x, d.y, d.z], Object.assign(o, { top: C.stoneTop }));
  }
  // --- Schurz, Gürtel, Arm- und Fußbänder ---
  A(torus3(0.4, 0.06, Math.PI * 2, 5, 24), C.belt, { bone: BB3.pelvis, p: [0, 1.04, 0.04], r: [Math.PI / 2, 0, 0], s: [1.0, 0.75, 1.0], shine: C.ice ? 0.2 : 1 });
  bkoSchurz3(A, id, J, rows, [0.26, 0.24], { y: 1.03, lang: C.ice ? 0.36 : 0.44, col: C.ice ? darker(C.fur, 0.25) : C.leder || darker(C.cloth || C.belt, 0.25), saum: 0.4, falten: 10, sat: 4 });
  if (C.ice) bkoSchurz3(A, id + ':fell', J, rows, [0.275, 0.25], { y: 1.04, lang: 0.4, col: C.fur, tal: darker(C.fur, 0.3), kamm: C.furTop, saum: 0.55, falten: 13, tief: 0.12, nu: 56, haut: 1, sat: 1 });
  else for (const hinten of V.apron ? [1] : [0, 1]) bkoBahn3(A, id + ':schurz', J, rows, [0.26, 0.24], { y: 1.03, hinten, lang: 0.6, breit: 0.5, col: C.cloth, rand: C.bronze, sat: 2 + hinten });
  for (const sx of [-1, 1]) {
    const [, fb] = bsArmB3(sx);
    const [, sb, fb2] = bsLegB3(sx);
    const m = bsLerp3(P[sx].E, P[sx].W, 0.65);
    // Armschienen und Fußbänder liegen am Glied an, mit Wulstrand und Riemen (seit 16.78, vorher glatte Rohre)
    bkoStulpe3(A, fb, bsLerp3(P[sx].E, P[sx].W, 0.36), bsLerp3(P[sx].E, P[sx].W, 0.9), 0.196, 0.165, { col: C.band, top: C.bandTop, shine: C.ice ? 0.6 : 0.5, kante: C.bronze || C.bandTop, riemen: [0.3, 0.7], haut: 0.3 });
    bsHand3(A, sx, P, 0.155, C.skin, { neu: 1, C, top: C.skinTop, claw: C.ice ? C.ice : null });
    const Ak = P[sx].A;
    bkoFuss3(A, sx, P, J, C, { s: 1.5, breit: 1.3 });
    bkoStulpe3(A, sb, bsLerp3(P[sx].K, Ak, 0.42), bsLerp3(P[sx].K, Ak, 0.92), 0.21, 0.178, { col: C.band, top: C.bandTop, shine: C.ice ? 0.6 : 0.5, kante: C.bronze || C.bandTop, riemen: [0.5], haut: 0.3 });
  }
  if (V.apron) {
    // seit 14.81 Volund: Schmiedeschürze aus Leder mit Brandflecken, Funken in der Schürze
    bkoSchuerze3(A, id, J, rows, [0.26, 0.24], { y: 1.04, oben: 0.6, lang: 1.1, breit: 0.78, col: C.apron });
  }
  if (V.chains) {
    // seit 14.81 Gorvoth: Ketten quer über die Brust, Fesseln an den Handgelenken mit Kettenresten
    bsChainLinks3(A, [0.4, 1.92, 0.3], [-0.3, 1.25, 0.5], 9, 0.045, C.iron, BB3.chest);
    for (const sx of [-1, 1]) {
      const fb = bsArmB3(sx)[1];
      const w = bsLerp3(P[sx].E, P[sx].W, 0.92);
      A(torus3(0.2, 0.05, Math.PI * 2, 5, 14), C.iron, { bone: fb, p: w, r: [Math.PI / 2, 0, 0], top: C.ironTop, shine: 0.9 });
      bsChainLinks3(A, [w[0] + sx * 0.18, w[1] - 0.05, w[2]], [w[0] + sx * 0.26, w[1] - 0.6, w[2] - 0.12], 5, 0.04, C.iron, fb);
    }
  }
  // --- Waffe in der rechten Hand ---
  const G = BS_GIANT_G3, hbR = BB3.haR;
  if (C.ice) {
    // Keule: knorriger Stamm, oben ein Eisblock mit Zacken
    A(tube3([[G[0], G[1], G[2] - 0.3], [G[0], G[1] + 0.02, G[2] + 0.3], [G[0] - 0.02, G[1], G[2] + 0.8]], 0.07, 0.11, 14, 8), C.wood, { bone: hbR, top: lighter(C.wood, 0.2), shade: 0.2 });
    const T = [G[0], G[1], G[2] + 1.02];
    A(geo3('bs:eisblock', () => smoothGeo(new THREE.IcosahedronGeometry(1, 0))), C.ice, { bone: hbR, p: T, s: [0.24, 0.22, 0.34], r: [0.3, 0.2, 0], top: C.iceTop, topK: 0.5, shine: 1 });
    A(bsOcta3(), C.iceGlow, { bone: hbR, p: T, s: [0.14, 0.14, 0.22], mat: 'glow', noShadow: true });
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      bsSpike3(A, 0.22, 0.05, C.ice, [T[0] + Math.cos(a) * 0.18, T[1] + Math.sin(a) * 0.16, T[2] + 0.05], [Math.cos(a), Math.sin(a), 0.4], { bone: hbR, top: C.iceTop, shine: 1 });
    }
  } else if (V.weapon === 'flail') {
    // seit 14.81 Gorvoth: Kerkerflegel – Griff, Kette, Stachelkugel; Schlüsselbund am Gürtel
    A(cyl3(0.05, 0.05, 0.6, 10), C.wood, { bone: hbR, p: [G[0], G[1], G[2] + 0.1], r: [Math.PI / 2, 0, 0], shade: 0.2 });
    const K = [G[0], G[1] - 0.45, G[2] + 0.55];
    bsChainLinks3(A, [G[0], G[1], G[2] + 0.4], K, 6, 0.05, C.iron, hbR);
    A(ball(12), C.iron, { bone: hbR, p: K, s: 0.2, top: C.ironTop, shine: 0.9 });
    for (let k = 0; k < 10; k++) {
      const a = k * 2.4, b2 = Math.acos(1 - 2 * (k + 0.5) / 10);
      const d = [Math.sin(b2) * Math.cos(a), Math.cos(b2), Math.sin(b2) * Math.sin(a)];
      bsSpike3(A, 0.14, 0.04, C.ironTop, [K[0] + d[0] * 0.18, K[1] + d[1] * 0.18, K[2] + d[2] * 0.18], d, { bone: hbR, shine: 1 });
    }
  } else if (V.weapon === 'none') {
    // seit 14.81 Molgrath: keine Waffe – glühende Fäuste aus Magma
    for (const sx of [-1, 1]) {
      const hbx = bsArmB3(sx)[2];
      const c = bsLerp3(P[sx].W, P[sx].Hd, 0.5);
      A(ball(12), C.rune, { bone: hbx, p: c, s: 0.19, mat: 'glow', noShadow: true });
      for (let k = 0; k < 7; k++) {
        const y = 1 - (2 * (k + 0.5)) / 7, w = Math.sqrt(1 - y * y), a = k * 2.4 + sx;
        A(bkoFels3(k), C.stone, { bone: hbx, p: [c[0] + Math.cos(a) * w * 0.12, c[1] + y * 0.12, c[2] + Math.sin(a) * w * 0.12], r: [k, k * 2, 0], s: 0.135, top: C.stoneTop, topK: 0.5, shade: 0.3, haut: 0.7 });
      }
    }
  } else {
    // Kriegshammer: langer Stiel, Hammerkopf aus Stein mit Bronze, Blitzrune
    A(cyl3(0.05, 0.05, 1.5, 10), C.wood, { bone: hbR, p: [G[0], G[1], G[2] + 0.35], r: [Math.PI / 2, 0, 0], shade: 0.2 });
    const T = [G[0], G[1], G[2] + 1.05];
    A(roundBox(0.4, 0.66, 0.4, 0.08), C.stone, { bone: hbR, p: T, top: C.stoneTop, topK: 0.5, shade: 0.25 });
    for (const dy of [-0.2, 0.2]) A(torus3(0.235, 0.035, Math.PI * 2, 4, 16), C.bronze, { bone: hbR, p: [T[0], T[1] + dy, T[2]], r: [Math.PI / 2, 0, Math.PI / 4], s: [1, 1, 1], shine: 1 });
    for (const dy of [-1, 1]) A(roundBox(0.3, 0.06, 0.3, 0.02), C.bronze, { bone: hbR, p: [T[0], T[1] + dy * 0.34, T[2]], shine: 1 });
    for (const sx of [-1, 1]) A(bsBlade3('blitz2', [[0, 0], [0.12, 0.05], [0.07, 0.08], [0.22, 0.16], [0.09, 0.08], [0.14, 0.04]], 0.02, 0.006), C.rune, { bone: hbR, p: [T[0] + sx * 0.18, T[1] - 0.1, T[2] - 0.1], r: [0, 0, 0], mat: 'glow', noShadow: true });
  }
  return bsRes3(id, rig, J, 2.32, V.worldH);
}
const BS_YMIR3 = {
  skin: '#6e94b8', skinTop: '#a4c4de', eye: '#9fe8ff', beard: '#e8f4ff', beard2: '#b8d8f0', ice: '#9fd8f4', iceTop: '#e8f8ff', iceGlow: '#bff0ff',
  fur: '#d8dce0', furTop: '#ffffff', belt: '#5a4a3a', band: '#8ab8d8', bandTop: '#d8f0ff', wood: '#4a3a2a', worldH: 8.8
};
const BS_SKADUR3 = Object.assign({}, BS_YMIR3, {
  skin: '#3e4860', skinTop: '#5a6a88', eye: '#8ab0ff', beard: '#1a1e2a', beard2: '#6a7a9a', ice: '#3a4e7a', iceTop: '#7a90c8', iceGlow: '#8ab0ff',
  fur: '#2a2e3a', furTop: '#5a6278', belt: '#2a2420', band: '#2a3450', bandTop: '#5a6a98', wood: '#2a2420', worldH: 8.8
});
const BS_TARKON3 = {
  skin: '#5e5e6a', skinTop: '#8a8a96', eye: '#cfe8ff', rune: '#9fd0ff', stone: '#4a4a56', stoneTop: '#7a7a86', bronze: '#8a6a3a', belt: '#7a5a30',
  band: '#5a4a3a', bandTop: '#9a7a4a', cloth: '#2a3a5a', wood: '#3a2a1c', worldH: 9.4
};
MON3_BUILD.ymir = (b) => bsGiant3(b, 'ymir', BS_YMIR3);
MON3_BUILD.nachtriese = (b) => bsGiant3(b, 'nachtriese', BS_SKADUR3);
MON3_BUILD.tarkon = (b) => bsGiant3(b, 'tarkon', BS_TARKON3);
const BS_GIANT_BOSS3 = { kind: 'biped', melee: ['slam2', 'punch', 'stomp'], blob: 1.6, dome: 1.5, pts: BS_GIANT_PTS3, deathPts: ['core', 'back', 'weapon'], skyAt: 'sky', gait: 0.75, base: { aRx: -0.3, aRe: -0.7, aRz: 0.25, aLz: 0.22, aLe: -0.45, lean: 0.15 } };
BOSS3.ymir = Object.assign({}, BS_GIANT_BOSS3, {
  fx: 'eis', lineStyle: 'smash', emit: 'weapon', emi: [0.04, 0.08, 0.12],
  // Atemwolken in der Kälte, Schneeflocken rieseln von den Schultern
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.ymir, 'mouth', _b3P);
    const ph = (t * 0.45) % 1;
    if (ph < 0.5) for (let i = 0; i < 3; i++) bsSmoke3(h, _b3P.x + i * 0.1, _b3P.y + ph * 0.6, _b3P.z + i * 0.12, 0.4 + ph * 1.6, '#e8f4ff', 0.3 * (1 - ph * 2));
    bsPtA3(a, BOSS3.ymir, 'back', _b3P);
    for (let i = 0; i < 4; i++) {
      const v = (t * 0.5 + i / 4) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.3) * 1.2, _b3P.y + 0.6 - v * 3, _b3P.z + Math.cos(i * 1.7) * 1.0, 0.16, 'spark', th.core, 0.7 * (1 - v));
    }
  }
});
BOSS3.nachtriese = Object.assign({}, BS_GIANT_BOSS3, {
  fx: 'nachteis', emit: 'mouth', emi: [0.03, 0.05, 0.12],
  // Nachtnebel steigt von ihm auf, Eisfunken
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.nachtriese, 'back', _b3P);
    for (let i = 0; i < 5; i++) {
      const v = (t * 0.35 + i / 5) % 1;
      bsSmoke3(h, _b3P.x + Math.sin(i * 2.3) * 1.3, _b3P.y - 1.5 + v * 2.5, _b3P.z + Math.cos(i * 1.7) * 1.1, 1 + v, '#1a2238', 0.3 * Math.sin(Math.PI * v));
      if (i % 2) bsSprite3(h, _b3P.x + Math.sin(i * 1.3) * 0.8, _b3P.y + v * 1.5, _b3P.z, 0.18, 'spark', th.mid, 0.8 * (1 - v));
    }
  }
});
BOSS3.tarkon = Object.assign({}, BS_GIANT_BOSS3, {
  fx: 'sturm', emit: 'weapon', melee: ['chop', 'stomp', 'punch'], emi: [0.04, 0.07, 0.12],
  // Gewitterwolke über dem Kopf, kleine Blitze springen auf Krone und Hammer über
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.tarkon, 'back', _b3P);
    const cx = _b3P.x, cy = _b3P.y + 3.4, cz = _b3P.z;
    for (let i = 0; i < 6; i++) bsSmoke3(h, cx + Math.sin(i * 1.05 + t * 0.2) * 1.4, cy + Math.cos(i * 2.1) * 0.25, cz + Math.cos(i * 1.05 + t * 0.2) * 1.0, 1.6 + 0.3 * Math.sin(t + i), '#2a2e3a', 0.55);
    if ((t * 3.1) % 1 < 0.18) {
      _b3P2.set(cx + Math.sin(t * 7) * 0.9, cy - 0.2, cz);
      bsPtA3(a, BOSS3.tarkon, Math.sin(t * 5) > 0 ? 'weapon' : 'mouth', _b3N);
      if (_b3N.distanceTo(_b3P2) < 7) bsBolt3(h, _b3P2, _b3N, th, 0.03, 0.9, 6);
    }
  }
});

// ============================================================================================================
// Lichkönig Morrak (Karte 8): schwebender Untoter in langer, zerrissener Robe mit Runenborte, Knochenbrustplatte mit
// Seelenstein, Schädel mit grün glühenden Augen und aufklappbarem Kiefer, Dornenkrone, Stachelkragen, Schädel-
// Schulterpanzer, weite Ärmel über knöchernen Armen und Krallenhänden, Stab mit Seelenkäfig; grünes Seelenfeuer.
// ============================================================================================================
const BS_LICH_J3 = {
  hipY: 1.05, hipX: 0.15, kneeY: 0.58, ankleY: 0.12, footL: 0.2, waistY: 1.3, chestY: 1.55, shY: 1.86, shX: 0.42, neckY: 1.95,
  headY: 2.02, headZ: 0.09, hunch: 0.1, upper: 0.45, fore: 0.42, hand: 0.18, armOut: 0.08, jaw: [-0.05, 0.05],
  cape: [[0, 1.92, -0.26], [0, 0.95, -0.42]]
};
const BS_LICH_P3 = bsBipJ3(BS_LICH_J3);
const BS_LICH_G3 = bsLerp3(BS_LICH_P3[-1].W, BS_LICH_P3[-1].Hd, 0.5);
const BS_LICH_PTS3 = {
  mouth: [BB3.jaw, [0, 2.06, 0.26]], core: [BB3.chest, [0, 1.62, 0.28]], back: [BB3.chest, [0, 1.95, -0.2]],
  emit: [BB3.haR, [BS_LICH_G3[0], BS_LICH_G3[1], BS_LICH_G3[2] + 1.22]], weapon: [BB3.haR, [BS_LICH_G3[0], BS_LICH_G3[1], BS_LICH_G3[2] + 1.22]],
  sky: [BB3.haR, [BS_LICH_G3[0], BS_LICH_G3[1], BS_LICH_G3[2] + 1.22]], hand: [BB3.haL, BS_LICH_P3[1].Hd]
};
function bsLich3(b, id, V) {
  // seit 16.79: Gewand aus gefalteten Stoffbahnen (js/bosse3d-gewand.js), vorn offen über einem echten Brustkorb, darin die
  // Seele; Knochenhände mit Gliedern, Umhang, Kapuze oder Kragen. V.headgear 'ice' (Eiskrone, Eisbart), 'mitre' (Mitra),
  // 'hood' (tiefe Kapuze), 'void' (Kapuze ohne Schädel, nur Leere und Augen), sonst Dornenkrone; V.noCollar, V.stole
  // (Stola), V.chains, V.pipes (Orgelpfeifen aus Knochen), V.staff 'ice', 'crozier', 'lantern', 'bell', sonst Seelenkäfig
  const A = adder(b, null), fern = GEO3_LOD < 1;
  const J = BS_LICH_J3, P = BS_LICH_P3, C = V, hb = BB3.head, jb = BB3.jaw, rand = C.trim || C.gold || C.ironTop, tal = darker(C.robe, 0.5);
  const { rig } = bsBipRig3(J), kapuze = V.headgear === 'hood' || V.headgear === 'void', geist = mixColor(C.robe, C.capeEdge || C.glow, 0.55), unter = C.unter || mixColor(C.robe, C.robeTop, 0.7);
  bkoHaut3(b, { C, hautStd: 0.4, hautKraft: 0.3 });
  const rows = [[0.95, 0, 0.27, 0.21, 0.23], [1.1, 0.01, 0.25, 0.195, 0.21], [1.3, 0.03, 0.25, 0.19, 0.19], [1.5, 0.05, 0.31, 0.205, 0.2], [1.7, 0.07, 0.385, 0.2, 0.21], [1.82, 0.08, 0.37, 0.165, 0.19], [1.9, 0.085, 0.24, 0.125, 0.15], [1.97, 0.09, 0.11, 0.095, 0.1]];
  // --- Brustkorb mit der Seele, Hals aus Wirbeln ---
  bgwBrustkorb3(A, id, [0, 1.605, 0.06], 1.03, C, BB3.chest);
  if (V.headgear !== 'void') for (let k = 0; k < (fern ? 2 : 4); k++) { const q = fern ? k * 1.5 : k; A(ball(8), C.bone, { bone: BB3.neck, p: [0, 1.89 + q * 0.035, 0.05 + q * 0.012], s: [0.044, 0.021, 0.042], top: C.boneTop, noShadow: true }); }
  // --- Gewand: Oberteil, Unterrock, vorn offener Mantel ---
  const H = bkoHalb3(J), G4 = [[BB3.spine, 0], [BB3.chest, 0], [H[0], 0], [H[1], 0]], auf = V.stole ? 0.2 : 0.62;
  bgwStoff3(A, id + ':oben', (u, v) => {
    const sp = auf * Math.pow(1 - v, 1.3) + 0.05, a = sp + u * (BGW_TAU - 2 * sp), ca = Math.cos(a), y = 1.985 - 0.76 * v - 0.03 * Math.max(0, ca) * (1 - v), t = 0.5 + 0.5 * ca, f = bkoStuetz3(rows, y, 3), h = bkoStuetz3(rows, y, 4);
    return [Math.sin(a) * bkoStuetz3(rows, y, 2), y, bkoStuetz3(rows, y, 1) + ca * (h + (f - h) * hautStufe3(0.25, 0.75, t))];
  }, {
    nu: 36, nv: 13, hin: [0, 1.5, 0], col: C.robe, kamm: C.robeTop, tal, innen: '#0c0a10', borte: { col: rand, r: 0.015, seiten: 1, unten: 0, oben: 1 },
    falte: (u, v) => 0.7 * Math.sin(BGW_TAU * 9 * u + 1.3 * Math.sin(BGW_TAU * 2 * u) + v * 2) + 0.3 * Math.sin(BGW_TAU * 17 * u - v * 3), tief: (u, v) => 0.012 * hautStufe3(0.1, 0.5, v),
    gew: (u, v, p) => { const t = hautStufe3(1.32, 1.6, p[1]), h = 0.7 * hautStufe3(0.5, 1, Math.abs(p[0]) / J.shX) * hautStufe3(1.62, 1.78, p[1]); G4[0][1] = 1 - t; G4[1][1] = t - h; G4[2][1] = p[0] > 0 ? h : 0; G4[3][1] = p[0] > 0 ? 0 : h; return G4; }
  });
  const T = [[-0.25, 0, 0.58, 0.49, 0.6], [0.0, 0, 0.5, 0.425, 0.5], [0.3, 0, 0.415, 0.352, 0.405], [0.6, 0, 0.34, 0.283, 0.318], [0.9, 0, 0.283, 0.23, 0.25], [1.12, 0.01, 0.255, 0.2, 0.215], [1.3, 0.03, 0.25, 0.19, 0.19]];
  if (!fern) bgwRock3(A, id + ':fetzen', T, { y1: 0.6, y0: -0.2, k: 0.9, n: 7, sat: 2.7, tief: 0.05, fetzen: 0.5, zungen: 1, nu: 56, nv: 8, col: mixColor(C.robe, geist, 0.55), kamm: geist, tal: C.robe, ende: lighter(geist, 0.22), endeV: 0.35, endeK: 0.9, schatten: 0 });
  bgwRock3(A, id + ':rock', T, { y1: 1.24, y0: 0.0, n: 9, tief: (u, v) => 0.05 * (0.12 + 0.88 * v * v), schleppe: 0.1, fetzen: 0.24, col: unter, kamm: lighter(unter, 0.2), tal: darker(unter, 0.5), ende: geist, endeV: 0.55, endeK: 0.75, innen: darker(C.robe, 0.55) });
  bgwRock3(A, id + ':mantel', T, { y1: 1.255, y0: 0.07, k: 1.04, plus: 0.032, n: 7, sat: 1.4, tief: 0.045, spalt: (v) => 0.2 + 0.5 * v * v, schleppe: 0.14, nu: 48, nv: 11, col: C.robe, kamm: C.robeTop, tal, innen: darker(C.robe, 0.35), fetzen: 0.26, borte: { col: rand, r: 0.014, seiten: 1, unten: 0 } });
  // --- Gürtel mit Schädel, Stola oder zerrissene Bahn, Ketten ---
  bgwGurt3(A, id, rows, 1.225, { h: 0.095, k: 1.04, plus: 0.045, tiefer: 0.05, col: C.iron, kamm: C.ironTop, borte: { col: C.ironTop, r: 0.009, oben: 1 } });
  bkoHoehlen3(bsLocal3(b, [0, 1.165, 0.285], 0, 0, 0, 0.07), bkoKopf3(A, 'schaedel', [0, 1.165, 0.285], 0.07, bkoKnochenC3(C), { klein: 1, nr: () => BB3.spine }), C.glow, 0, BB3.spine);
  const vorn = (y, k = 1.05, pl = 0.05) => bkoStuetz3(y > 1.24 ? rows : T, y, 1) + bkoStuetz3(y > 1.24 ? rows : T, y, 3) * k + pl;
  const bein = (v, t = 0.3 * v) => [[BB3.pelvis, 1 - 2 * t], [BB3.thL, t], [BB3.thR, t]];
  if (V.stole) for (const sx of [-1, 1]) bgwStoff3(A, id + ':stola' + sx, (u, v) => {
    const y = 1.93 - 1.45 * v, x = sx * (0.125 - 0.04 * hautStufe3(0, 0.3, v) + 0.03 * v) + (u - 0.5) * 0.105;
    return [x, y, vorn(y, 1.03, 0.03 + 0.012 * v + 0.05 * hautStufe3(1.5, 1.72, y)) - 0.5 * x * x - 0.05 * (1 - hautStufe3(0, 0.12, v))];
  }, { nu: 5, nv: 24, hin: [0, 1.2, 0], falte: (u, v) => Math.sin(v * 8 + sx) * 0.5, tief: 0.01, col: C.stole, kamm: lighter(C.stole, 0.25), tal: darker(C.stole, 0.4), innen: darker(C.stole, 0.5), borte: { col: C.gold, r: 0.009, seiten: 1 }, schatten: 0, ton: (u, v, f, c) => { if (Math.abs(v - 0.9) < 0.035 || Math.abs(v - 0.78) < 0.02) c.set(C.gold); }, gew: (u, v) => { const t = hautStufe3(0.3, 0.5, v), q = 0.35 * hautStufe3(0.5, 1, v); return [[BB3.chest, 1 - t], [BB3.pelvis, t - q], [sx > 0 ? BB3.thL : BB3.thR, q]]; } });
  else bgwStoff3(A, id + ':bahn', (u, v) => { const x = (u - 0.5) * (0.13 + 0.05 * v), y = 1.14 - 0.78 * v; return [x, y, vorn(y, 1.03, 0.045 + 0.02 * v) - 0.4 * x * x]; }, { nu: 9, nv: 10, hin: [0, 0.7, 0], falte: (u, v) => Math.sin(v * 7 + 1) * 0.5 + 0.5 * Math.sin(u * 12), tief: 0.012, fetzen: 0.3, col: C.capeEdge || C.robeTop, kamm: lighter(C.capeEdge || C.robeTop, 0.15), tal: C.robe, innen: tal, borte: { col: rand, r: 0.009, seiten: 1, unten: 0 }, schatten: 0, gew: (u, v) => bein(v) });
  if (V.chains) {
    const kette = (p, q, n, bone, d) => { const L = []; for (let i = 0; i <= n; i++) { const t = i / n, m = bsLerp3(p, q, t); L.push([m[0], m[1] - d * Math.sin(t * Math.PI), m[2] + 0.02 * Math.sin(t * Math.PI)]); } for (let i = 0; i < n; i++) bsChainLinks3(A, L[i], L[i + 1], 2, 0.023, C.ironTop, bone); };
    kette([0.26, 1.62, 0.235], [-0.24, 1.3, 0.24], fern ? 2 : 5, BB3.chest, 0.05);
    kette([-0.2, 1.18, 0.24], [0.21, 1.18, 0.24], fern ? 2 : 5, BB3.spine, 0.22);
    kette([-0.24, 1.18, 0.2], [-0.33, 0.62, 0.27], fern ? 1 : 5, BB3.pelvis, 0);
  }
  // --- Kopf ---
  const L0 = [0, 2.125, 0.125], LS = 0.158;
  if (V.headgear === 'void') {
    A(ball(12), '#040308', { bone: hb, p: [0, 2.13, 0.1], s: [0.135, 0.165, 0.115], noShadow: true, haut: 0, mat: 'face' });
    for (const sx of [-1, 1]) A(ball(8), C.glow, { eye: 1, bone: hb, p: [sx * 0.05, 2.145, 0.208], s: [0.034, 0.015, 0.012], r: [0, 0, sx * 0.28], mat: 'glow', noShadow: true });
  } else bkoHoehlen3(bsLocal3(b, L0, 0, 0, 0, LS), bkoKopf3(A, 'schaedel', L0, LS, bkoKnochenC3(C), { glanz: 0.3 }), C.glow, 0);
  const reif = (y, r) => bkoZug3(A, id + ':reif', Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * BGW_TAU; return [Math.sin(a) * r, y - 0.022 * Math.cos(a), 0.11 + Math.cos(a) * r * 1.04]; }), (v) => 0.017 * (1 + 0.16 * Math.sin(v * 75)), 36, 6, { col: (v, a) => mixColor(C.iron, C.ironTop, 0.5 + 0.5 * Math.sin(a * 2 + v * 40)), gew: () => [[hb, 1]], haut: 0, shine: 0.85, noShadow: true });
  if (V.headgear === 'ice') {
    // Eiskrone mit hohen Zacken, Bart aus Eiszapfen
    reif(2.235, 0.142);
    for (let k = 0; k < 11; k++) { const a = (k / 11) * BGW_TAU, f = Math.max(0, Math.cos(a)); bqoKristall3(A, [Math.sin(a) * 0.138, 2.235 - 0.02 * Math.cos(a), 0.11 + Math.cos(a) * 0.144], new THREE.Vector3(Math.sin(a) * 0.24, 1, Math.cos(a) * 0.24).normalize().toArray(), 0.14 + (k % 2 ? 0.04 : 0.2) * (0.35 + 0.65 * f), 0.026, C, hb, k); }
    for (let k = 0; k < 9; k++) { const x = (k - 4) * 0.027, m = Math.abs(k - 4); bqoKristall3(A, [x, 1.985 + m * 0.007, 0.222 - m * 0.014], new THREE.Vector3(x * 1.2, -1, 0.1).normalize().toArray(), 0.23 - m * 0.034 + (k % 2) * 0.03, 0.02, C, jb, k); }
  } else if (V.headgear === 'mitre') {
    // Mitra: zwei gewölbte, spitz zulaufende Hälften mit Goldborten
    for (const h of [0, 1]) bgwStoff3(A, id + ':mitra' + h, (u, v) => { const e = 2 * u - 1, a = e * 1.5 + (h ? Math.PI : 0), hoch = 0.09 + 0.31 * (1 - Math.pow(Math.abs(e), 1.5)), R = 0.145 * (1 + 0.1 * Math.sin(v * Math.PI)); return [Math.sin(a) * R * (1 - 0.12 * v), 2.2 + v * hoch, 0.115 + Math.cos(a) * R * (1.04 - 0.72 * v * v)]; }, { nu: 18, nv: 7, tief: 0, hin: [0, 2.3, 0.115], col: C.mitre, kamm: C.mitreTop, innen: darker(C.mitre, 0.4), borte: { col: C.gold, r: 0.011, seiten: 1, oben: 1 }, gew: () => [[hb, 1]], haut: 0.2, glanz: 0.3, ton: (u, v, f, c) => { if (Math.abs(u - 0.5) < 0.075 || (v < 0.26 && v > 0.02)) c.set(C.gold); } });
    bgwBrosche3(A, [0, 2.33, 0.262], [0, 0.35, 1], 0.026, { trim: C.gold, gem: C.glow, gemTop: '#ffffff' }, hb);
    for (const sx of [-1, 1]) bgwBrosche3(A, [sx * 0.07, 2.235, 0.247], [sx * 0.5, 0.1, 1], 0.014, { trim: C.gold, gem: C.glow, gemTop: '#ffffff' }, hb);
  } else if (kapuze) bgwKapuze3(A, id, [0, 2.105, 0.095], 0.15, J, { col: C.hood || C.robe, kamm: C.hoodTop || C.robeTop, tal, rand, fetzen: 1, vor: V.headgear === 'void' ? 0.42 : 0.3, ende: geist, gugelL: 0.26 });
  else {
    // Dornenkrone mit Seelensteinen
    reif(2.235, 0.142);
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * BGW_TAU, f = Math.max(0, Math.cos(a)), l = 0.13 + 0.15 * f + (k % 2 ? 0 : 0.03), x = Math.sin(a), z = Math.cos(a);
      bkoZug3(A, id + ':dorn' + k, [[x * 0.138, 2.225 - 0.02 * z, 0.11 + z * 0.144], [x * 0.172, 2.235 + l * 0.45, 0.11 + z * 0.178], [x * 0.16, 2.235 + l, 0.1 + z * 0.16]], (v) => 0.021 * Math.pow(1 - v, 0.8) + 0.001, 8, 6, { col: (v) => mixColor(C.iron, C.ironTop, v), gew: () => [[hb, 1]], haut: 0, shine: 0.85, noShadow: true });
      if (k % 3 === 0) bgwBrosche3(A, [x * 0.158, 2.235 - 0.02 * z, 0.11 + z * 0.165], [x, 0.1, z], 0.017, { trim: C.ironTop, gem: C.glow, gemTop: '#ffffff' }, hb);
    }
  }
  // --- Kragen aus Leder und Dornen hinter dem Kopf ---
  if (!V.noCollar) {
    bgwKragen3(A, id, J, { w: 2.05, h: kapuze ? 0.3 : 0.4, weit: 0.2, zacken: 1, col: C.cape, kamm: C.capeEdge, tal: darker(C.cape, 0.4), innen: C.robe, rand: C.iron });
    for (let k = 0; k < 7; k++) { const a = Math.PI + (k - 3) * 0.44, x = Math.sin(a), z = Math.cos(a), h = 0.45 - Math.abs(k - 3) * 0.055; bkoZug3(A, id + ':kragendorn' + k, [[x * 0.12, 1.9, 0.07 + z * 0.11], [x * 0.21, 1.92 + h * 0.5, 0.07 + z * 0.19], [x * 0.33, 1.92 + h, 0.05 + z * 0.3]], (v) => 0.024 * Math.pow(1 - v, 0.75) + 0.001, 9, 6, { col: (v) => mixColor(C.iron, C.ironTop, v * v), gew: () => [[BB3.chest, 1]], haut: 0, shine: 0.8, noShadow: true }); }
  } else if (!kapuze) bgwGugel3(A, id, [0, 2.13, 0.09], 0.16, J, { col: C.cape, kamm: C.capeEdge, tal: darker(C.cape, 0.4), rand, gugelL: 0.24 });
  // --- Schultern, Ärmel, Knochenarme ---
  for (const sx of [-1, 1]) {
    const [ub] = bsArmB3(sx), S = P[sx].S;
    if (!V.noCollar) {
      bkoSchulter3(A, sx, S, P[sx].E, 0.165, C, { col: C.iron, top: C.ironTop, kante: C.ironTop });
      const q = [S[0] + sx * 0.085, S[1] + 0.13, S[2] + 0.1];
      bkoHoehlen3(bsLocal3(b, q, 0, 0, 0, 0.074), bkoKopf3(A, 'schaedel', q, 0.074, bkoKnochenC3(C), { klein: 1, nr: () => ub }), C.glow, 0, ub);
      for (let k = 0; k < 2; k++) bkoZug3(A, id + ':schulterdorn' + sx + k, [[S[0] + sx * (0.03 + 0.09 * k), S[1] + 0.13 - 0.03 * k, S[2] - 0.04], [S[0] + sx * (0.08 + 0.13 * k), S[1] + 0.25 - 0.05 * k, S[2] - 0.08], [S[0] + sx * (0.09 + 0.2 * k), S[1] + 0.34 - 0.06 * k, S[2] - 0.17]], (v) => 0.028 * Math.pow(1 - v, 0.8) + 0.001, 8, 6, { col: (v) => mixColor(C.iron, C.ironTop, v), gew: () => [[ub, 1]], haut: 0, shine: 0.8, noShadow: true });
    }
    bgwAermel3(A, id, sx, P, J, { r: [0.12, 0.108, 0.18], kuppe: V.noCollar ? 0.6 : 0.8, puff: 0.012, weit: 1.9, bis: 0.8, col: C.sleeve || C.robe, kamm: C.robeTop, tal, ende: geist, endeV: 0.62, endeK: 0.6, innen: darker(C.robe, 0.45), fetzen: 0.2, sat: sx });
    bgwKnochenarm3(A, id, sx, P, C, sx < 0);
  }
  // --- Stab in der rechten Hand ---
  const G = BS_LICH_G3, hbR = BB3.haR, O = [G[0], G[1], G[2] + 1.22], um = () => [[hbR, 1]], holz = V.staff === 'crozier' ? [C.gold, lighter(C.gold, 0.35), 0.9] : [C.wood, lighter(C.wood, 0.3), 0.15];
  const gold = (v, a) => mixColor(holz[0], holz[1], 0.5 + 0.5 * Math.sin(a * 2 + v * 34));
  bkoZug3(A, id + ':stab', [[G[0], G[1], G[2] - 0.98], [G[0] + 0.018, G[1], G[2] - 0.35], [G[0] - 0.016, G[1], G[2] + 0.4], [G[0], G[1], G[2] + 1.0]], (v) => 0.033 * (1 - 0.5 * Math.max(0, 0.1 - v) / 0.1) * (1 + 0.1 * Math.sin(v * 47)), 40, 7, { col: gold, gew: um, haut: V.staff === 'crozier' ? 0 : 0.5, shine: holz[2] });
  for (const z of [-0.2, 0.2, 0.93]) A(cyl3(1, 1, 1, fern ? 6 : 12), C.iron, { bone: hbR, p: [G[0], G[1], G[2] + z], r: [Math.PI / 2, 0, 0], s: [0.043, 0.035, 0.043], shine: 0.9, top: C.ironTop, noShadow: true, haut: 0 });
  if (V.staff === 'ice') {
    bqoKristall3(A, [O[0], O[1], O[2] - 0.24], [0, 0, 1], 0.5, 0.082, C, hbR, 0);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * BGW_TAU; bqoKristall3(A, [O[0] + Math.cos(a) * 0.04, O[1] + Math.sin(a) * 0.04, O[2] - 0.22], new THREE.Vector3(Math.cos(a) * 0.85, Math.sin(a) * 0.85, 1).normalize().toArray(), 0.22 - 0.04 * (k % 2), 0.032, C, hbR, k + 1); }
  } else if (V.staff === 'crozier') {
    // Krummstab: goldene Schnecke mit Blättern, darin der Seelenstein
    bkoZug3(A, id + ':krumm', [[G[0], G[1], G[2] + 0.98], [G[0], G[1] - 0.01, G[2] + 1.17], [G[0], G[1] + 0.07, G[2] + 1.36], [G[0], G[1] + 0.22, G[2] + 1.42], [G[0], G[1] + 0.34, G[2] + 1.32], [G[0], G[1] + 0.34, G[2] + 1.17], [G[0], G[1] + 0.24, G[2] + 1.1], [G[0], G[1] + 0.16, G[2] + 1.17], [G[0], G[1] + 0.18, G[2] + 1.26]], (v) => 0.032 * (1 - 0.62 * v), 34, 7, { col: gold, gew: um, haut: 0, shine: 0.9 });
    for (let k = 0; k < 5; k++) { const w = -0.5 + k * 0.62, m = [G[0], G[1] + 0.2, G[2] + 1.27], n = [0, Math.sin(w + 0.4), Math.cos(w + 0.4)]; bsSpike3(A, 0.09, 0.02, C.gold, [m[0], m[1] + n[1] * 0.16, m[2] + n[2] * 0.15], [0, n[1] + 0.5 * n[2], n[2] - 0.5 * n[1]], { bone: hbR, shine: 1, top: lighter(C.gold, 0.3) }); }
    bgwBrosche3(A, [G[0], G[1] + 0.235, G[2] + 1.255], [1, 0, 0], 0.045, { trim: C.gold, gem: C.glow, gemTop: '#ffffff' }, hbR);
    A(ball(8), C.glow, { bone: hbR, p: [G[0], G[1] + 0.235, G[2] + 1.255], s: 0.042, mat: 'glow', noShadow: true });
  } else if (V.staff === 'lantern') {
    // Seelenlaterne: hängt an einer Kette vom gebogenen Stabende
    bkoZug3(A, id + ':haken', [[G[0], G[1], G[2] + 0.98], [G[0], G[1] + 0.05, G[2] + 1.2], [G[0], G[1] + 0.2, G[2] + 1.36], [G[0], G[1] + 0.32, G[2] + 1.36], [G[0], G[1] + 0.34, G[2] + 1.26]], (v) => 0.03 * (1 - 0.7 * v), 16, 6, { col: gold, gew: um, haut: 0.5 });
    bsChainLinks3(A, [G[0], G[1] + 0.3, G[2] + 1.33], [G[0], G[1] + 0.08, G[2] + 1.33], 4, 0.018, C.ironTop, hbR);
    const L = [G[0], G[1] - 0.07, G[2] + 1.33];
    A(ball(12), C.glow, { bone: hbR, p: L, s: [0.062, 0.078, 0.062], mat: 'glow', noShadow: true });
    for (let k = 0; k < 6; k++) { const a = (k / 6) * BGW_TAU, x = Math.cos(a), z = Math.sin(a); A(tube3([[L[0] + x * 0.05, L[1] - 0.11, L[2] + z * 0.05], [L[0] + x * 0.092, L[1] - 0.02, L[2] + z * 0.092], [L[0] + x * 0.045, L[1] + 0.1, L[2] + z * 0.045]], 0.009, 0.009, 7, 4), C.iron, { bone: hbR, shine: 0.8, noShadow: true, haut: 0 }); }
    for (const [y, r, h] of [[-0.115, 0.07, 0.03], [0.1, 0.075, 0.035]]) A(cyl3(1, 1, 1, fern ? 7 : 14), C.iron, { bone: hbR, p: [L[0], L[1] + y, L[2]], s: [r, h, r], shine: 0.9, top: C.ironTop, haut: 0 });
    A(lathe3('bgw:laternendach', [[1, 0], [0.62, 0.35], [0.22, 0.75], [0, 1]], fern ? 7 : 14), C.iron, { bone: hbR, p: [L[0], L[1] + 0.115, L[2]], s: [0.085, 0.09, 0.085], shine: 0.9, top: C.ironTop, haut: 0 });
  } else if (V.staff === 'bell') {
    // Glockenstab (Kantor): Bügel aus zwei Rippen, darin eine Glocke mit leuchtendem Klöppel
    for (const s of [-1, 1]) bkoZug3(A, id + ':buegel' + s, [[G[0], G[1], G[2] + 0.98], [G[0], G[1] + s * 0.17, G[2] + 1.07], [G[0], G[1] + s * 0.21, G[2] + 1.24], [G[0], G[1] + s * 0.1, G[2] + 1.4], [G[0], G[1] + (s > 0 ? 0.02 : 0.04), G[2] + 1.43]], (v) => 0.028 * (1 - 0.55 * v), 18, 7, { col: (v) => mixColor(C.bone, C.boneTop, v), gew: um, haut: 0.4, shine: 0.25 });
    A(lathe3('bgw:glocke', [[0.92, 0.02], [1, 0], [0.98, 0.06], [0.76, 0.24], [0.62, 0.55], [0.54, 0.8], [0.36, 0.95], [0, 1]], fern ? 9 : 20), C.metal, { bone: hbR, p: [O[0], O[1] - 0.12, O[2]], s: [0.125, 0.2, 0.125], top: C.metalTop, shine: 1, haut: 0 });
    A(ball(8), C.glow, { bone: hbR, p: [O[0], O[1] - 0.12, O[2]], s: [0.045, 0.06, 0.045], mat: 'glow', noShadow: true });
  } else {
    // Seelenkäfig: Schädel, darüber fünf gebogene Dornen um das Seelenfeuer
    bkoHoehlen3(bsLocal3(b, [G[0], G[1] + 0.02, G[2] + 0.98], 0, 0, 0, 0.082), bkoKopf3(A, 'schaedel', [G[0], G[1] + 0.02, G[2] + 0.98], 0.082, bkoKnochenC3(C), { klein: 1, nr: () => hbR }), C.glow, 0, hbR);
    for (let k = 0; k < 5; k++) { const a = (k / 5) * BGW_TAU + 0.3, x = Math.cos(a), y = Math.sin(a); bkoZug3(A, id + ':kaefig' + k, [[G[0] + x * 0.045, G[1] + y * 0.045, G[2] + 1.03], [O[0] + x * 0.165, O[1] + y * 0.165, O[2] - 0.04], [O[0] + x * 0.135, O[1] + y * 0.135, O[2] + 0.17], [O[0] + x * 0.03, O[1] + y * 0.03, O[2] + 0.32]], (v) => 0.022 * Math.pow(1 - v, 0.6) + 0.001, 14, 6, { col: (v) => mixColor(C.iron, C.ironTop, v), gew: um, haut: 0, shine: 0.85, noShadow: k % 2 === 1 }); }
    A(ball(12), C.glow, { bone: hbR, p: O, s: 0.1, mat: 'glow', noShadow: true });
  }
  // --- Umhang; Orgelpfeifen aus Knochen (Kantor) ---
  if (C.cape) bgwUmhang3(A, id, { T, kleidSchleppe: 0.14, sX: J.shX * (kapuze || V.noCollar ? 0.94 : 1), y1: kapuze || V.noCollar ? 1.8 : 1.93, zS: -0.1, weit: 0.62, col: C.cape, kamm: lighter(C.cape, 0.16), tal: darker(C.cape, 0.5), innen: darker(C.capeEdge, 0.35), ende: C.capeEdge, endeV: 0.45, endeK: 0.75, fetzen: 0.32, y0: 0.0 });
  if (V.pipes) {
    for (let k = 0; k < 7; k++) {
      const x = (k - 3) * 0.092, h = 0.5 + 0.42 * Math.cos((k - 3) * 0.5), z = -0.275 + 0.012 * (k - 3) ** 2, y = 1.42 + 0.03 * Math.abs(k - 3);
      bkoZug3(A, id + ':pfeife' + k, [[x * 0.8, y, z + 0.02], [x * 0.95, y + h * 0.5, z - 0.05], [x * 1.12, y + h, z - 0.13]], (v) => 0.04 * (0.62 + 0.38 * Math.exp(-((v / 0.1) ** 2)) + 0.2 * Math.exp(-(((v - 0.5) / 0.05) ** 2)) + 0.45 * Math.exp(-(((1 - v) / 0.1) ** 2))), 16, 8, { col: (v) => mixColor(C.bone, C.boneTop, 0.3 + 0.6 * v), gew: () => [[BB3.chest, 1]], haut: 0.45, shine: 0.2 });
      A(ball(8), C.glow, { bone: BB3.chest, p: [x * 1.12, y + h, z - 0.13], s: [0.036, 0.016, 0.036], r: [-0.2, 0, 0], mat: 'glow', noShadow: true });
    }
    for (const y of [1.5, 1.78]) A(tube3([[-0.31, y, -0.16], [-0.16, y, -0.305], [0, y, -0.335], [0.16, y, -0.305], [0.31, y, -0.16]], 0.018, 0.018, 12, 5), C.metal, { bone: BB3.chest, shine: 0.8, noShadow: true, haut: 0 });
  }
  return bsRes3(id, rig, J, 2.5, V.worldH);
}
const BS_MORRAK3 = {
  robe: '#26281e', robeTop: '#46483a', bone: '#d8d0b8', boneTop: '#f0ead8', iron: '#2a2c26', ironTop: '#5a5e50', glow: '#8fe36a', wood: '#2a2218',
  cape: '#1a1c16', capeEdge: '#2e3a22', skin: '#26281e', skinTop: '#46483a', worldH: 8.6
};
MON3_BUILD.morrak = (b) => bsLich3(b, 'morrak', BS_MORRAK3);
BOSS3.morrak = {
  kind: 'biped', fx: 'seele', melee: ['chop', 'claw', 'sweep'], emit: 'weapon', cape: true, float: 0.32, blob: 1.2, dome: 1.35,
  pts: BS_LICH_PTS3, deathPts: ['core', 'mouth', 'back', 'weapon'], skyAt: 'sky', emi: [0.03, 0.08, 0.02], gait: 0.6,
  base: { aRx: -0.25, aRe: -1.25, aRz: 0.15, aLx: -0.45, aLe: -0.9, aLz: 0.3, lean: 0.05 },
  // Seelenfeuer: grüne Flammen am Stab und im Schädel, Seelen kreisen um ihn
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.morrak, 'weapon', _b3P);
    for (let i = 0; i < 4; i++) {
      const v = (t * 1.4 + i / 4) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.2) * 0.12, _b3P.y + v * 0.9, _b3P.z + Math.cos(i * 1.4) * 0.12, 0.6 * (1 - v * 0.6), 'flame', i % 2 ? th.mid : th.core, 0.7 * (1 - v));
    }
    bsSprite3(h, _b3P.x, _b3P.y, _b3P.z, 1.2, 'disc', th.mid, 0.35);
    bsPtA3(a, BOSS3.morrak, 'core', _b3P);
    for (let i = 0; i < 3; i++) {
      const ang = t * 0.9 + i * 2.1;
      const y = _b3P.y - 0.5 + Math.sin(t * 1.3 + i) * 0.6;
      bsSprite3(h, _b3P.x + Math.cos(ang) * 2.2, y, _b3P.z + Math.sin(ang) * 2.2, 0.55, 'flame', th.mid, 0.55);
      bsSprite3(h, _b3P.x + Math.cos(ang - 0.25) * 2.2, y - 0.1, _b3P.z + Math.sin(ang - 0.25) * 2.2, 0.3, 'disc', th.mid, 0.3);
    }
  }
};

// ============================================================================================================
// Ursus, der Waldtyrann (Karte 4) und Brakkur, der Kohlenfürst (Karte 12): Riesenbären, Körper in js/bosse3d-tiere.js
// ============================================================================================================
BOSS3.ursus = Object.assign({}, BS_BEAR_BOSS3, {
  fx: 'wald', emi: [0.04, 0.07, 0.02],
  // Sporen und Blätter rieseln vom Rücken
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.ursus, 'back', _b3P);
    for (let i = 0; i < 5; i++) {
      const v = (t * 0.4 + i / 5) % 1;
      bsSprite3(h, _b3P.x + Math.sin(i * 2.3 + v * 3) * 1.2, _b3P.y + 0.5 + v * 1.4, _b3P.z + Math.cos(i * 1.9) * 1.2, 0.16, 'spark', th.mid, 0.8 * Math.sin(Math.PI * v));
    }
  }
});
BOSS3.brakkur = Object.assign({}, BS_BEAR_BOSS3, {
  fx: 'glut', emi: [0.12, 0.04, 0.01],
  // Rauch und Glut steigen von den Kohlekristallen auf, Glut tropft aus dem Maul
  ambient(h, a, e, t, th) {
    if (!a.bones) return;
    bsPtA3(a, BOSS3.brakkur, 'back', _b3P);
    for (let i = 0; i < 5; i++) {
      const v = (t * 0.45 + i / 5) % 1;
      const ox = Math.sin(i * 2.3) * 0.7, oz = Math.cos(i * 1.7) * 1.0;
      bsSmoke3(h, _b3P.x + ox, _b3P.y + v * 2.2, _b3P.z + oz, 0.6 + v * 1.4, '#2a2220', 0.4 * Math.sin(Math.PI * v));
      bsSprite3(h, _b3P.x + ox * 0.7, _b3P.y + v * 1.6, _b3P.z + oz * 0.7, 0.2, 'flame', th.mid, 0.8 * (1 - v));
    }
    bsPtA3(a, BOSS3.brakkur, 'mouth', _b3P);
    const v = (t * 1.2) % 1;
    bsSprite3(h, _b3P.x, _b3P.y - v * 1.2, _b3P.z, 0.15, 'spark', th.core, 0.9 * (1 - v));
  }
});
