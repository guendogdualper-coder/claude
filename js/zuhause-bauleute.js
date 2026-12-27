'use strict';
// =====================================================================
// Zuhause, Teil 17: die Bauleute (seit 16.63)
//
// Solange etwas gebaut oder verbessert wird (Mainbase, Türme, Goldmine, Mauern), arbeiten kleine Handwerker daran:
//   0 Zimmermann (Schlapphut, Zunftweste)      1 Säger (Strohhut, grüne Schürze)   2 Maurer (rotes Kopftuch, Vollbart)
//   3 Träger (Wollmütze, Schulterpolster)       4 Seilzieher (Glatze, Stirnband)    5 Polier (hoher Hut, Bauplan)
//   6 Lehrling (Schiebermütze, Hosenträger)
// Sie hängen an den Gerüsten (Weltobjekt 'zhgeruest'), nicht an den Bauaufträgen selbst – so sehen sie auch Gäste.
// Während eines Überfalls sind sie weg, danach machen sie weiter. Körper aus denselben Bausteinen wie die Turmbesatzung
// (zuhause-besatzung.js), Haltungen und Plätze weiter unten. Alles hängt nur von der Zeit ab, nichts vom Zufall.
// =====================================================================

const BL = { gr: 0.66, modelle: new Map(), gen: -1 };

// === Aussehen ==============================================================================================================
// Kopf ohne Kopfbedeckung: vorn schließt er an die Stirn an, hinten geht er bis in den Nacken
const blSchaedel = (K, f, dick = 0, yHinten = -0.74) => K(bzFlaeche(16, 7, (u, v) => {
  const a = u * 6.283 - Math.PI;
  const vorn = bzGlatt(1.8, 1.25, Math.abs(a));
  const yu = 0.64 * vorn + yHinten * (1 - vorn);
  const p = v * Math.acos(Math.max(-1, Math.min(1, yu / 1.05)));
  const s = Math.sin(p);
  return [Math.sin(a) * s * (0.94 + dick), Math.cos(p) * (1.05 + dick), Math.cos(a) * s * (Math.cos(a) > 0 ? 0.93 : 1.05 + dick) - 0.03];
}, { zu: true, kante: 0.35, ton: 0.03, f }), null);
const blOhren = (K, f) => { for (const s of [-1, 1]) K(bzStrang([[s * 0.9, 0.14, 0.02], [s * 1.12, 0.03, -0.1], [s * 0.96, -0.26, 0.0]], 0.11, 0.05, [0, 0, 1], { n: 5, m: 3, f }), null, { mat: 'face' }); };
// Hut aus Ringen [Halbmesser, Höhe]; ab 1.15 ist es Krempe. o: wirr (Wellen), vorn (Krempe vorn runter < 0), eng (Tiefe)
const blHut = (K, E, f, o = {}) => K(bzFlaeche(o.nu || 16, E.length - 1, (u, v) => {
  const [q, y] = E[Math.round(v * (E.length - 1))];
  const a = u * 6.283;
  const w = q > 1.15 ? (q - 1.1) * 2 : 0;
  return [Math.sin(a) * q, y + (o.wirr || 0) * Math.sin(a * 3 + (o.ph || 0.7)) * w + (o.vorn || 0) * Math.cos(a) * w + (o.hoch || 0) * Math.sin(a) ** 2 * w - (o.kniff || 0) * Math.exp(-((Math.sin(a) * q) ** 2) * 9) * (q < 0.6 ? 1 : 0), Math.cos(a) * q * (o.eng || 1.05)];
}, { zu: true, kante: 0.4, ton: o.ton == null ? 0.05 : o.ton, f }), null, o.o || {});
// Vollbart: ein geschlossener Körper vom Ohr zum Kinn, darüber Zottel in Reihen
const blBart = (K, f, l, breit = 1) => {
  K(bzStrang([[-0.86, 0.02, 0.2], [-0.72, -0.5, 0.52], [-0.4, -0.86, 0.82], [0, -0.98, 0.92], [0.4, -0.86, 0.82], [0.72, -0.5, 0.52], [0.86, 0.02, 0.2]], (t) => 0.1 + 0.17 * Math.sin(Math.PI * t), 0.13, [0, 0, 1], { n: 5, m: 12, f: (t, i) => bzHell(f, i % 2 ? 0.74 : 0.88) }), null);
  const L = [];
  for (const [y, z, w, n, k] of [[-0.62, 0.92, 0.74, 6, 0.8], [-0.82, 0.94, 0.62, 6, 1], [-0.98, 0.78, 0.46, 5, 1.05]]) for (let i = 0; i < n; i++) {
    const q = (i / (n - 1)) * 2 - 1;
    L.push([[q * w * breit, y + 0.2 * q * q, z - 0.46 * q * q], [q * 0.3, -1, 0.3 - 0.3 * Math.abs(q)], [q * 0.8, 0.1, 1], l * k * (1 - 0.3 * q * q), 0.18, bzHell(f, 0.8 + 0.2 * bzZufall(i * 3 + y * 7)), bzHell(f, 1.18)]);
  }
  K(bzZotteln(L, { hinten: true }), null, { mat: 'face' });
};
const blSchnauz = (K, f, l = 0.6, haeng = 0.25, d = 0.1) => { for (const s of [-1, 1]) K(bzStrang([[s * 0.02, -0.46, 1.08], [s * 0.26, -0.49, 1.02], [s * l, -0.5 - haeng, 0.8], [s * (l + 0.07), -0.6 - haeng * 1.5, 0.76]], (t) => d * Math.sin(Math.PI * (0.24 + 0.7 * t)) + 0.012, 0.085, [0, 0, 1], { n: 5, m: 6, f: (t, i) => bzHell(f, i % 2 ? 1.1 : 0.84) }), null); };
// Koteletten und Haarsaum unter dem Hut
const blHaarsaum = (K, f, l = 0.3) => {
  const L = [];
  for (let i = 0; i < 13; i++) { const a = 1.25 + (i / 12) * (6.283 - 2.5); L.push([[Math.sin(a) * 0.98, 0.16 - 0.2 * Math.max(0, -Math.cos(a)), Math.cos(a) * 1.02 - 0.02], [Math.sin(a) * 0.25, -1, Math.cos(a) * 0.25], [Math.sin(a), 0, Math.cos(a)], l * (0.8 + 0.5 * bzZufall(i * 2.7)) * (Math.cos(a) < -0.2 ? 1.5 : 1), 0.2, bzHell(f, 0.8), bzHell(f, 1.12)]); }
  K(bzZotteln(L, { hinten: true }), null, { mat: 'face' });
};
const blAugen = (K, iris, braue, o = {}) => { for (const s of [-1, 1]) { bzAuge(K, s, Object.assign({ iris }, o)); bzBraue(K, s, braue, { d: o.bd || 0.09, h: o.bh || 0.03, zorn: !!o.zorn }); } };
// Band über den Körper: Punkte in Winkel und Höhe auf dem Rumpf
const blBand = (A, F, L, b, f, o = {}) => A(bzStrang(L.map(([a, y, d = 0.012]) => F(y, a, 1, d)), b, 0.006, (t) => { const k = Math.min(L.length - 1, Math.round(t * (L.length - 1))); return [Math.sin(L[k][0]), 0.05, Math.cos(L[k][0])]; }, { n: 4, m: o.m || L.length * 2, f }), null, o.o || {});
// Hosenträger: vorn vom Bund über die Schulter, hinten gekreuzt
const blTraeger = (A, G, F, f, metall) => {
  for (const s of [-1, 1]) {
    const x = s * G.shX;
    A(bzStrang([F(G.hipY + 0.09, s * 0.62, 1, 0.012), F(G.shY - 0.1, s * 0.6, 1, 0.012), [x * 0.6, G.shY + 0.07, 0.055], [x * 0.56, G.shY + 0.075, -0.05], F(G.shY - 0.09, Math.PI - s * 0.42, 1, 0.012), F(G.hipY + 0.09, Math.PI + s * 0.5, 1, 0.012)], 0.02, 0.007, (t) => [0, Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.6 - 0.25))) + 0.05, t < 0.5 ? 1 : -1], { n: 4, m: 12, f }), null, { mat: 'face' });
    if (metall) A(gmQ(0.034, 0.026, 0.012), metall, { p: F(G.hipY + 0.1, s * 0.62, 1, 0.02), r: [0, s * 0.6, 0], mat: 'face', shine: 1 });
  }
};
const blFlicken = (A, F, a, y, w, h, f, faden) => {
  const p = F(y, a, 1, 0.007);
  A(gmQ(w, h, 0.007), f, { p, r: [0, a * 0.95, 0.08], mat: 'face' });
  for (const [dx, dy, hoch] of [[-w / 2, 0.2 * h, 0], [-w / 2, -0.25 * h, 0], [w / 2, 0.1 * h, 0], [0.15 * w, h / 2, 1], [-0.2 * w, -h / 2, 1]]) A(gmQ(hoch ? 0.005 : 0.016, hoch ? 0.016 : 0.005, 0.005), faden, { p: [p[0] + Math.cos(a) * dx, p[1] + dy, p[2] + 0.005 - Math.sin(a) * dx], r: [0, a * 0.95, 0.08], mat: 'face' });
};
// Flicken auf dem Knie
const blKnie = (b, G, s, f) => bzAn(b, s > 0 ? G.J.shin[0] : G.J.shin[1])(gmQ(0.075, 0.07, 0.02), f, { p: [s * G.hipX, G.J.kneeY - 0.005, 0.066], r: [0.1, 0, s * 0.12], mat: 'face' });
// hochgekrempelter Ärmel, darunter nackter Arm
const blArme = (hemd, haut, k = 1) => ({
  aermel: [[-0.03, 0.074 * k], [0.13, 0.086 * k], [0.3, 0.078 * k], [0.41, 0.081 * k], [0.45, 0.06 * k, -0.003], [0.62, 0.064 * k, 0.002], [0.8, 0.054 * k], [0.95, 0.04 * k]],
  aermelF: (u, v, i, j) => (j < 4 ? (i % 4 === 1 ? bzHell(hemd, 0.86) : hemd) : j === 4 ? bzHell(hemd, 1.12) : haut)
});

// Werkzeuge für die rechte Hand (Rahmen der Faust: Stange entlang y, Unterarm nach +z)
const blHammer = (H, o = {}) => {
  H(bzStrang([[0, -0.1, 0.07], [0, 0.1, 0.07], [0, 0.3, 0.07]], (t) => 0.017 + 0.004 * Math.cos(t * 6), 0.015, [0, 0, 1], { n: 5, m: 4, f: (t) => (t < 0.45 ? '#8a5c34' : '#c39057') }), null);
  H(gmQ(0.075, 0.075, 0.13), '#6d747f', { p: [0, 0.31, 0.085], shine: 1 });
  H(cyl3(0.043, 0.046, 0.05, 8), '#a9b2bd', { p: [0, 0.31, 0.17], r: [Math.PI / 2, 0, 0], shine: 1 });
  H(bzStrang([[0, 0.31, 0.03], [0, 0.32, -0.05], [0, 0.29, -0.1]], (t) => 0.034 - 0.02 * t, (t) => 0.034 - 0.024 * t, [0, 1, 0], { n: 4, m: 3, f: '#7e858f' }), null, { shine: 1 });
};
const blSaege = (H) => {
  // Fuchsschwanz: Griff aus Holz mit Loch, breites Blatt, helle Schneide mit Zähnen
  H(bzStrang([[0, -0.075, 0.05], [0, 0.0, 0.072], [0, 0.085, 0.05], [0, 0.1, 0.12], [0, 0.02, 0.16], [0, -0.07, 0.13], [0, -0.08, 0.05]], 0.02, 0.018, [1, 0, 0], { n: 5, m: 12, f: '#a5642c' }), null);
  H(bzFlaeche(7, 3, (u, v) => { const z = 0.13 + u * 0.56; const h0 = 0.075 - 0.055 * u; const h1 = -0.075; return [0.0045 * (v < 0.5 ? 1 : -1) * 0 + 0.004, h0 + (h1 - h0) * v, z]; }, { um: false, kante: 0.7, ton: 0.02, innen: '#c3ccd6', f: (u, v, i, j) => (j === 2 ? '#eef3f7' : j === 0 ? '#9aa4b0' : '#c3ccd6') }), null, { shine: 1 });
  for (let k = 0; k < 13; k++) H(gmQ(0.008, 0.026, 0.026), '#dfe6ec', { p: [0.004, -0.078, 0.16 + k * 0.042], r: [0.785, 0, 0], mat: 'face', shine: 1 });
  for (const [y, z] of [[0.045, 0.155], [-0.03, 0.155]]) H(ball(0), '#e2b85a', { p: [0.012, y, z], s: 0.012, mat: 'face', shine: 1 });
};
const blKelle = (H) => {
  H(cyl3(0.017, 0.02, 0.16, 7), '#a5642c', { p: [0, -0.01, 0.07] });
  H(cyl3(0.021, 0.021, 0.02, 7), '#d8b45a', { p: [0, 0.075, 0.07], mat: 'face', shine: 1 });
  H(bzStrang([[0, 0.08, 0.07], [0, 0.13, 0.07], [0, 0.145, 0.105], [0, 0.19, 0.115]], 0.009, 0.009, [1, 0, 0], { n: 4, m: 6, f: '#8d96a2' }), null, { mat: 'face', shine: 1 });
  // Blatt vorn spitz, darauf ein Klecks Mörtel
  H(bzFlaeche(4, 4, (u, v) => { const w = [0.055, 0.078, 0.066, 0.04, 0.004][Math.round(v * 4)]; return [(u * 2 - 1) * w, 0.17 + v * 0.21, 0.117 - 0.006 * Math.cos((u * 2 - 1) * 1.5)]; }, { kante: 0.6, innen: '#aab4c0', f: (u, v, i, j) => (i === 0 || i === 3 ? '#8d96a2' : '#c3ccd6') }), null, { shine: 1 });
  H(bzFlaeche(6, 3, (u, v) => { const a = u * 6.283; const r = [0.0, 0.03, 0.045, 0.05][Math.round(v * 3)] * (1 + 0.2 * Math.sin(a * 3)); return [Math.cos(a) * r, 0.25 + Math.sin(a) * r * 1.25, 0.113 - [0.036, 0.03, 0.014, 0][Math.round(v * 3)]]; }, { zu: true, kante: 0.4, f: '#cfc8ba' }), null, { mat: 'face' });
};

// Rührstab für die Mörtelwanne: Stange nach unten (−y), unten ein Blatt mit zwei Löchern
const BL_STAB = 0.94;
const blStab = (H) => {
  H(bzStrang([[0, 0.17, 0.07], [0, -0.3, 0.07], [0, -BL_STAB + 0.12, 0.07]], 0.019, 0.018, [0, 0, 1], { n: 5, m: 4, f: (t) => (t < 0.3 ? '#a5753f' : '#c39057') }), null);
  H(gmQ(0.15, 0.13, 0.024), '#8d96a2', { p: [0, -BL_STAB + 0.06, 0.07], shine: 0.8 });
  H(gmQ(0.11, 0.05, 0.03), '#d6cfc0', { p: [0, -BL_STAB + 0.03, 0.07], mat: 'face' });
};
// Zange in der Linken: hält das glühende Werkstück
const blZange = (HL) => {
  for (const s of [-1, 1]) HL(bzStrang([[s * 0.02, 0, -0.04], [s * 0.024, 0, 0.14], [-s * 0.012, 0, 0.26], [-s * 0.03, 0, 0.32], [-s * 0.012, 0, 0.39]], 0.013, 0.013, [0, 1, 0], { n: 4, m: 7, f: '#4a515c' }), null, { shine: 0.7 });
  HL(cyl3(0.02, 0.02, 0.03, 6), '#8d96a2', { p: [0, 0, 0.23], mat: 'face', shine: 1 });
};
const BL_WZ = {
  hammer: (H) => blHammer(H), schmied: (H, HL) => { blHammer(H); blZange(HL); }, saege: (H) => blSaege(H), kelle: (H) => blKelle(H), stab: (H) => blStab(H)
};

// Die sieben Leute. k: Breite, gr: Größe
const BL_MANN = [
  { k: 1.06, gr: 1.0 }, { k: 0.98, gr: 1.0 }, { k: 1.16, gr: 1.0 }, { k: 1.12, gr: 1.03 }, { k: 1.26, gr: 1.06 }, { k: 1.04, gr: 1.04 }, { k: 0.86, gr: 0.88 }
];
// Farben für alle, die es mehrmals geben kann: jede Baustelle hat ihre eigenen Leute (v 0–2)
const BL_FARBEN = {
  0: [{ hut: '#38343c', band: '#6a4a3a', haar: '#a8521e', weste: '#3c3a42', hemd: '#efe7d6', hose: '#4a4650' },
    { hut: '#6e4d31', band: '#c4362c', haar: '#463429', weste: '#55683f', hemd: '#dfe6ea', hose: '#5c4c3a' },
    { hut: '#47593f', band: '#e0b04a', haar: '#c49a4c', weste: '#84433a', hemd: '#f2e6c8', hose: '#4c5668' }],
  2: [{ tuch: '#c4362c', haar: '#33292a', hemd: '#d8d0c0', hose: '#6a6e78' }, { tuch: '#2f6fa8', haar: '#7a4a2a', hemd: '#c9d2c4', hose: '#6e5c48' }, { tuch: '#d08a2a', haar: '#8d867e', hemd: '#d6c6ae', hose: '#58616a' }],
  3: [{ hemd: '#c8713a', hut: '#3f6ea5', haar: '#5a3a24', hose: '#4f5a48' }, { hemd: '#6f8a58', hut: '#a8402f', haar: '#9a6a34', hose: '#54483c' }, { hemd: '#8a7aa6', hut: '#3d7a5c', haar: '#2f2826', hose: '#5c5244' }],
  4: [{ weste: '#d8a437', hose: '#5d4a6a', haar: '#a04a20', tuch: '#c4362c' }, { weste: '#8a5f3e', hose: '#4c525c', haar: '#3a2c26', tuch: '#2f6fa8' }, { weste: '#7d9a4c', hose: '#6a5038', haar: '#c89a4a', tuch: '#e8dcc0' }],
  6: [{ hose: '#5a6f8a', tuch: '#3f8a78', traeger: '#c4362c', haar: '#e0b04a', hut: '#a8894c' }, { hose: '#75603f', tuch: '#c4583a', traeger: '#3f6ea5', haar: '#a8582a', hut: '#6f7f8c' }, { hose: '#5d6b4c', tuch: '#d8a437', traeger: '#6b4526', haar: '#4a3426', hut: '#93594a' }]
};
function blMann(b, art, wz, v = 0) {
  const M = BL_MANN[art];
  const C = BL_FARBEN[art] ? BL_FARBEN[art][v % 3] : null;
  const G = bzGeruest({ legLen: 0.37, armLen: 0.4, shX: 0.218 * M.k, hipX: 0.1, hr: [0.19, 0.188, 0.19, 0.188, 0.192, 0.186, 0.196][art], neckUp: -0.018, kopfZ: 0.012, zusatz: (q) => ({ [BH.tail]: [[0, q.neckY + 0.36, -0.02], BH.head] }) });
  const { hipY, shY, hc, hr } = G;
  const A = bzAn(b, BH.chest);
  const K = bzAn(b, BH.head, bzOrt(hc, [0, 0, 0], hr));
  const H = bzAn(b, BH.handR, bzOrt([-G.shX, shY - G.armLen, 0]));
  const HL = bzAn(b, BH.handL, bzOrt([G.shX, shY - G.armLen, 0]));
  let F;
  if (art === 0) {
    // Zimmermann auf der Walz: schwarzer Schlapphut, Weste mit acht hellen Knöpfen, weites weißes Hemd, Schlaghose
    const haut = '#d99a70';
    const cord = C.weste;
    const hemd = C.hemd;
    F = bzKoerper(b, G, {
      k: M.k, haut, hose: C.hose, weit: 1.12, hand: haut, handSpitze: '#e3ab84', stiefel: { f: '#5d3d24', h: 0.09, g: 1.04, riemen: [[0.1, 0.3]] },
      rumpf: (u, v, i, j) => { const q = Math.abs(u - 0.5); return j < 1 ? hemd : q < 0.105 - j * 0.014 ? (j % 2 ? hemd : bzHell(hemd, 0.9)) : j >= 9 ? C.hose : i % 2 ? bzHell(cord, 0.86) : bzHell(cord, 1.12); },
      aermel: [[-0.03, 0.076], [0.14, 0.092], [0.4, 0.084], [0.6, 0.088], [0.78, 0.082], [0.87, 0.052], [0.95, 0.05]], aermelF: (u, v, i, j) => (j >= 9 ? '#d9cfb8' : i % 3 ? hemd : bzHell(hemd, 0.88))
    });
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) A(ball(0), '#f4eeda', { p: F(shY - 0.115 - k * 0.055, s * 0.32, 1, 0.012), s: 0.0135, mat: 'face', shine: 1 });
    // Hosenschlag über dem Stiefel, Uhrkette, Zollstock in der Beintasche
    for (const s of [-1, 1]) bzAn(b, G.J.shin[s > 0 ? 0 : 1])(bzFlaeche(9, 3, (u, v) => { const a = u * 6.283; const r = 0.07 + 0.028 * v; return [s * G.hipX + Math.sin(a) * r, 0.205 - v * 0.115, 0.012 + Math.cos(a) * r * 1.15]; }, { zu: true, kante: 0.4, f: (u, v, i) => (i % 2 ? C.hose : bzHell(C.hose, 0.86)), innen: bzHell(C.hose, 0.5) }), null);
    A(bzStrang([F(hipY + 0.16, -0.3, 1, 0.014), F(hipY + 0.115, -0.02, 1, 0.02), F(hipY + 0.165, 0.42, 1, 0.014)], 0.007, 0.007, [0, 0, 1], { n: 4, m: 6, f: (t, i) => (Math.round(t * 6) % 2 ? '#ffe08a' : '#c9922e') }), null, { mat: 'face', shine: 1 });
    bzAn(b, BH.legL)(gmQ(0.02, 0.13, 0.034), '#f0c33c', { p: [G.hipX + 0.088, hipY - 0.07, 0.0], r: [0.08, 0, -0.06], mat: 'face' });
    bzGuertel(b, F, hipY + 0.055, 0.02, '#6b4526', '#d8b45a', 0.166);
    bzGesicht(K, { haut, wange: '#d6704c', nase: 1.16, nb: 1.35, kiefer: 1.02 });
    blOhren(K, haut);
    K(torus3(0.09, 0.028, Math.PI * 2, 4, 8), '#f0c33c', { p: [1.05, -0.36, -0.03], r: [0, 1.2, 0], mat: 'face', shine: 1 });
    blAugen(K, '#4a6a8a', C.haar, { bd: 0.1 });
    blHaarsaum(K, bzHell(C.haar, 1.1), 0.34);
    blSchnauz(K, bzHell(C.haar, 1.22), 0.74, 0.32, 0.15);
    K(bzZotteln([[[0, -0.72, 0.98], [0, -1, 0.25], [0, 0, 1], 0.36, 0.14, C.haar, bzHell(C.haar, 1.45)]], { hinten: true }), null, { mat: 'face' });
    blHut(K, [[0.02, 1.2], [0.42, 1.26], [0.78, 1.18], [0.95, 0.86], [1.0, 0.52], [1.32, 0.42], [1.78, 0.26], [1.8, 0.2], [1.02, 0.4]], (u, v, i, j) => (j === 3 ? C.band : j === 7 ? bzHell(C.hut, 0.55) : i % 4 === 1 ? bzHell(C.hut, 0.82) : C.hut), { wirr: 0.09, vorn: 0.02, hoch: 0.05, kniff: 0.2, eng: 1.0, o: { p: [0, 0.12, -0.12], r: [-0.4, 0, 0.06] } });
    blSchaedel(K, (u, v, i) => (i % 2 ? C.haar : bzHell(C.haar, 1.1)), -0.02, -0.5);
    K(bzStrang([[1.02, 0.18, 0.1], [0.86, 0.3, 0.62]], 0.05, 0.05, [0, 1, 0], { n: 6, m: 1, f: '#e8b23c' }), null, { mat: 'face' });
  } else if (art === 1) {
    // Säger: breiter Strohhut mit Band, gestreiftes Hemd, grüne Schürze voller Späne
    const haut = '#c98a5e';
    const hemd = '#dfe4e2';
    const blau = '#5c86b0';
    const gruen = '#4f7d42';
    F = bzKoerper(b, G, Object.assign({
      k: M.k, haut, hose: '#7a5d3e', hand: haut, handSpitze: '#d69c72', stiefel: { f: '#6b4526', h: 0.1, stulpe: '#8d6238', riemen: [] },
      rumpf: (u, v, i, j) => (j >= 9 ? '#7a5d3e' : i % 3 === 1 ? blau : hemd)
    }, blArme(hemd, haut), { aermelF: (u, v, i, j) => (j < 4 ? (i % 3 === 1 ? blau : hemd) : j === 4 ? '#b9c8d2' : haut) }));
    // Schürze: Latz und Schoß, Tasche mit Zwinge und Bleistift
    const S = (u, y, d = 0) => { const w = y > hipY + 0.13 ? 0.55 + 0.36 * bzGlatt(shY - 0.02, hipY + 0.13, y) : 0.92; const p = F(Math.max(hipY - 0.03, y), (u * 2 - 1) * w, 1.02, 0.014 + d); const t = Math.max(0, hipY - y); return [p[0] * (1 + t * 0.5), y, p[2] + t * 0.12]; };
    A(bzFlaeche(8, 10, (u, v, i) => S(u, shY - 0.045 - v * (shY - 0.045 - (hipY - 0.17 - (i % 3 === 1 ? 0.014 : 0)))), { kante: 0.35, ton: 0.05, innen: '#2f4c28', f: (u, v, i, j) => (i === 0 || i === 7 || j === 0 || j === 9 ? '#3d6433' : i === 3 ? bzHell(gruen, 1.08) : gruen) }), null, { shade: 0.12 });
    for (const [u, y, w] of [[0.3, 0.16, 0.5], [0.66, 0.2, -0.4], [0.42, 0.06, 1.1], [0.72, 0.03, 0.2], [0.24, -0.04, -0.7], [0.6, -0.09, 0.9]]) A(gmQ(0.026, 0.009, 0.006), '#f0d898', { p: S(u, hipY + y, 0.006), r: [0, 0, w], mat: 'face', ao: 0 });
    for (const s of [-1, 1]) A(bzStrang([S(s > 0 ? 0.94 : 0.06, shY - 0.05, 0.004), [s * 0.12, shY + 0.075, 0.05], [s * 0.06, shY + 0.07, -0.08]], 0.015, 0.006, (t) => [0, 0.3 + t, 1 - t], { n: 4, m: 5, f: '#d9c08a' }), null, { mat: 'face' });
    A(bzFlaeche(4, 2, (u, v) => S(0.34 + u * 0.32, hipY + 0.06 - v * 0.09, 0.008 + 0.006 * Math.sin(u * 3.14)), { f: (u, v, i, j) => (j ? '#456e3a' : '#2f4c28'), innen: '#1f331a' }), null, { mat: 'face' });
    A(gmQ(0.012, 0.09, 0.012), '#f0b43c', { p: S(0.42, hipY + 0.07, 0.016), r: [0, 0, 0.12], mat: 'face' });
    A(gmQ(0.014, 0.075, 0.014), '#c84a34', { p: S(0.55, hipY + 0.075, 0.016), r: [0, 0, -0.1], mat: 'face' });
    bzGuertel(b, F, hipY + 0.085, 0.012, '#d9c08a', '#d9c08a', 0.152, 0.024);
    bzGesicht(K, { haut, wange: '#c0603c', nase: 1.28, nb: 1.15, kiefer: 0.94, ernst: -0.02 });
    blOhren(K, haut);
    blAugen(K, '#4a3a24', '#5a3a20', { bh: 0.06 });
    blHaarsaum(K, '#6b4526', 0.36);
    // Stoppeln am Kiefer und ein Strohhalm im Mundwinkel
    K(bzStrang([[-0.76, -0.3, 0.44], [-0.54, -0.82, 0.68], [0, -1.02, 0.84], [0.54, -0.82, 0.68], [0.76, -0.3, 0.44]], (t) => 0.06 + 0.05 * Math.sin(Math.PI * t), 0.05, [0, 0, 1], { n: 4, m: 9, f: '#8a5d3e' }), null, { mat: 'face' });
    K(bzStrang([[0.22, -0.62, 0.92], [0.44, -0.66, 1.2], [0.62, -0.56, 1.5]], 0.018, 0.018, [0, 1, 0], { n: 4, m: 4, f: '#e8c86a' }), null, { mat: 'face' });
    blHut(K, [[0.02, 1.3], [0.46, 1.27], [0.78, 1.12], [0.9, 0.82], [0.98, 0.5], [1.22, 0.43], [1.4, 0.37], [1.58, 0.29], [1.59, 0.24], [1.0, 0.38]], (u, v, i, j) => (j === 3 ? (i % 2 ? '#b8322a' : '#a02820') : j === 8 ? '#a87f38' : bzHell('#e6bd62', (j % 2 ? 1.08 : 0.9) * (i % 3 ? 1 : 0.94))), { wirr: 0.05, vorn: 0.05, nu: 18, ton: 0.05, o: { p: [0, 0.16, -0.24], r: [-0.62, 0, -0.06] } });
    blSchaedel(K, (u, v, i) => (i % 2 ? '#5f3d22' : '#6b4526'), -0.02, -0.5);
    // abstehende Halme am Rand
    K(bzZotteln(Array.from({ length: 11 }, (_, i) => { const a = i * 0.571 + 0.2; return [[Math.sin(a) * 1.54, 0.36 + 0.9 * Math.cos(a), Math.cos(a) * 1.3 - 0.08], [Math.sin(a + 0.3), -0.2 + 0.5 * bzZufall(i), Math.cos(a + 0.3)], [0, 1, 0], 0.3 + 0.2 * bzZufall(i * 3), 0.05, '#c99a45', '#f2d58a']; }), { glatt: true, hinten: true }), null, { mat: 'face' });
  } else if (art === 2) {
    // Maurer: rotes Kopftuch, schwarzer Vollbart, ärmelloser Kittel mit Mörtelflecken, dicke Arme, Lederbänder
    const haut = '#b9774c';
    const kittel = C.hemd;
    F = bzKoerper(b, G, {
      k: M.k, bauch: 0.02, weit: 1.08, haut, hose: C.hose, hand: haut, handSpitze: '#cfc8ba', handG: 1.16, stiefel: { f: '#5a4a3c', h: 0.1, kappe: '#cfc8ba', riemen: [[0.1, 0.3]], g: 1.08 },
      rumpf: (u, v, i, j) => (j < 1 && Math.abs(u - 0.5) < 0.12 ? haut : i % 3 === 1 ? bzHell(kittel, 0.9) : kittel),
      aermel: [[-0.03, 0.08], [0.1, 0.094], [0.17, 0.092], [0.2, 0.08], [0.4, 0.076, -0.004], [0.5, 0.068, -0.006], [0.64, 0.074], [0.82, 0.06], [0.95, 0.044]],
      aermelF: (u, v, i, j) => (j < 2 ? kittel : j === 2 ? bzHell(kittel, 0.76) : haut)
    });
    bzRock(b, F, G, hipY + 0.05, hipY - 0.13, [[0.62, 0.6, 0, 5], [-0.62, 0.6, 0.012, 5], [1.95, 0.7, 0.01, 5], [-1.95, 0.7, 0, 5], [Math.PI, 0.5, 0, 4]], { k: 1.1, bauch: 0.02, nv: 4, f: (u, v, i, j, a) => (j === 3 ? bzHell(kittel, 0.72) : bzHell(kittel, i % 2 ? 0.92 : 1)), innen: '#7d776b' });
    A(bzStrang(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 6.283; return F(hipY + 0.06 + 0.005 * Math.sin(a * 3), a, 1, 0.014); }), 0.018, 0.015, [0, 1, 0], { n: 5, m: 20, f: (t, i) => ((Math.round(t * 20) + i) % 2 ? '#c9a873' : '#94733f') }), null);
    // Mörtelspritzer
    for (const [y, a, g] of [[0.27, 0.3, 1], [0.2, -0.42, 1.3], [0.14, 0.62, 0.9], [0.24, -0.75, 0.8], [0.1, 0.08, 1.1]]) A(ball(0), '#f6f2e8', { p: F(hipY + y, a, 1, 0.004), s: [0.016 * g, 0.02 * g, 0.006], mat: 'face', ao: 0 });
    // Lot an der Seite: Schnur und Bleigewicht
    const Lo = bzAn(b, BH.hips, bzOrt([-0.205, hipY + 0.03, 0.05]));
    Lo(gmQ(0.006, 0.13, 0.006), '#efe6d0', { p: [0, -0.065, 0], mat: 'face' });
    Lo(bzStrang([[0, -0.12, 0], [0, -0.15, 0], [0, -0.2, 0]], (t) => 0.024 * (1 - t * 0.9), (t) => 0.024 * (1 - t * 0.9), [0, 0, 1], { n: 6, m: 3, f: '#d8a83c' }), null, { shine: 1 });
    for (const s of [-1, 1]) bzAermel(b, G, s, [[0.66, 0.08], [0.8, 0.074], [0.88, 0.06]], { nv: 3, falten: 0, kante: 0.5, f: (u, v, i, j) => (j === 1 ? '#7a5030' : '#5d3d24') });
    bzGesicht(K, { haut, wange: '#a8543a', nase: 1.2, nb: 1.6, mundlos: true, kiefer: 1.1 });
    blOhren(K, haut);
    blAugen(K, '#3a2818', bzHell(C.haar, 0.7), { zorn: true, bd: 0.12 });
    blBart(K, C.haar, 0.72, 1.08);
    blSchnauz(K, bzHell(C.haar, 1.2), 0.6, 0.24, 0.12);
    // Kopftuch: liegt eng an, Falten zum Knoten im Nacken, zwei Zipfel
    K(bzFlaeche(16, 6, (u, v) => {
      const a = u * 6.283 - Math.PI;
      const vorn = Math.max(0, Math.cos(a));
      const yu = 0.44 * bzGlatt(-0.4, 0.6, Math.cos(a)) + -0.2 * (1 - bzGlatt(-0.4, 0.6, Math.cos(a)));
      const p = v * Math.acos(yu / 1.1);
      const q = Math.sin(p) * (1.04 + 0.02 * Math.sin(a * 5));
      return [Math.sin(a) * q * 0.99, Math.cos(p) * 1.12, Math.cos(a) * q * (vorn > 0 ? 0.98 : 1.06) - 0.02];
    }, { zu: true, kante: 0.45, f: (u, v, i, j) => (j === 5 ? bzHell(C.tuch, 0.72) : i % 3 === 1 ? bzHell(C.tuch, 0.9) : C.tuch) }), null);
    for (const [a, h] of [[0, 0.72], [0.62, 0.62], [-0.62, 0.62], [0.32, 0.92], [-0.36, 0.95], [1.2, 0.7], [-1.2, 0.7], [0.95, 0.96], [-0.95, 0.98]]) { const q = Math.sqrt(Math.max(0, 1 - (h / 1.13) ** 2)) * 1.06; K(ball(0), '#f6ecd8', { p: [Math.sin(a) * q, h, Math.cos(a) * q * 0.98 - 0.02], s: 0.062, mat: 'face', ao: 0 }); }
    K(ball(1), bzHell(C.tuch, 0.86), { p: [0.1, -0.12, -1.08], s: [0.2, 0.16, 0.15] });
    for (const [x, w] of [[-0.1, -0.35], [0.24, 0.3]]) K(bzStrang([[0.1, -0.14, -1.12], [x + 0.05, -0.42, -1.3], [x + w * 0.5, -0.86, -1.24]], (t) => 0.05 + 0.12 * Math.sin(Math.PI * Math.min(1, t * 0.75 + 0.1)), 0.025, [0, 0.2, 1], { n: 4, m: 5, f: (t, i) => (i % 2 ? C.tuch : bzHell(C.tuch, 0.86)) }), null);
  } else if (art === 3) {
    // Träger: blaue Wollmütze, orangebraunes Hemd, auf der linken Schulter ein dickes Lederpolster, Stoppelbart
    const haut = '#d08f64';
    const hemd = C.hemd;
    F = bzKoerper(b, G, Object.assign({
      k: M.k, haut, hose: C.hose, hand: '#6b4526', handSpitze: '#8d6238', handG: 1.1, stiefel: { f: '#4a3222', h: 0.12, stulpe: '#6b4a30', riemen: [[0.1, 0.3]], g: 1.08 },
      rumpf: (u, v, i, j) => (j < 2 && Math.abs(u - 0.5) < 0.075 - j * 0.02 ? haut : j >= 9 ? C.hose : (i % 6 === 2 || j % 4 === 2) ? bzHell(hemd, 0.8) : hemd)
    }, blArme(hemd, haut, 1.05)));
    for (const s of [-1, 1]) blKnie(b, G, s, s > 0 ? '#8a7a4a' : '#6e7860');
    // Polster: zwei gesteppte Kissen über der linken Schulter mit Riemen quer über Brust und Rücken
    A(bzFlaeche(9, 6, (u, v) => { const x = 0.055 + u * 0.21 * M.k; const w = (v * 2 - 1) * 2.05; const h = 0.082 + 0.018 * Math.abs(Math.sin(u * 9.42)) - 0.05 * bzGlatt(0.5, 1, u); return [x + 0.012, shY + 0.012 - 0.03 * u + Math.cos(w) * h * (Math.abs(w) > 1.57 ? 1.4 : 1), Math.sin(w) * 0.128]; }, { um: false, kante: 0.4, innen: '#3a2618', f: (u, v, i, j) => (j === 0 || j === 5 || i === 0 || i === 8 ? '#6b4526' : i % 3 === 2 ? '#8d6238' : '#a57444') }), null, { misch: [BH.armL, 0.2] });
    blBand(A, F, [[0.75, shY - 0.03, 0.02], [0.1, shY - 0.17, 0.014], [-0.75, hipY + 0.13, 0.014], [-1.7, hipY + 0.1, 0.014]], 0.022, '#5d3d24');
    blBand(A, F, [[2.4, shY - 0.03, 0.02], [3.14, shY - 0.17, 0.014], [3.9, hipY + 0.13, 0.014], [4.58, hipY + 0.1, 0.014]], 0.022, '#5d3d24');
    A(gmQ(0.045, 0.05, 0.014), BZ.gold, { p: F(shY - 0.17, 0.12, 1, 0.022), r: [0, 0.1, 0.7], mat: 'face', shine: 1 });
    bzGuertel(b, F, hipY + 0.055, 0.022, '#4a3222', BZ.eisen, 0.17);
    bzGesicht(K, { haut, wange: '#c8623e', nase: 1.05, nb: 1.5, kiefer: 1.12, ernst: 0.03 });
    blOhren(K, haut);
    blAugen(K, '#4c6a34', C.haar, { bd: 0.11 });
    K(bzStrang([[-0.82, -0.12, 0.34], [-0.66, -0.6, 0.62], [-0.36, -0.9, 0.86], [0, -0.98, 0.94], [0.36, -0.9, 0.86], [0.66, -0.6, 0.62], [0.82, -0.12, 0.34]], (t) => 0.09 + 0.12 * Math.sin(Math.PI * t), 0.06, [0, 0, 1], { n: 4, m: 11, f: (t, i) => (Math.round(t * 11) % 2 ? bzHell(C.haar, 1.35) : bzHell(C.haar, 1.18)) }), null);
    blHaarsaum(K, C.haar, 0.22);
    // Mütze: gestrickte Rippen, dicker Umschlag, Bommel
    blHut(K, [[0.02, 1.36], [0.34, 1.36], [0.72, 1.22], [0.98, 0.88], [1.06, 0.55], [1.1, 0.42]], (u, v, i, j) => bzHell(C.hut, i % 2 ? 1.08 : 0.9), { nu: 18 });
    blHut(K, [[1.02, 0.62], [1.12, 0.6], [1.14, 0.42], [1.1, 0.26], [1.0, 0.27]], (u, v, i, j) => (i % 2 ? '#e8dcc0' : '#cdbd98'), { nu: 20 });
    K(bzZotteln(Array.from({ length: 16 }, (_, i) => { const a = i * 2.4; const p = Math.acos(1 - (i + 0.5) / 9); const d = [Math.sin(a) * Math.sin(p), Math.cos(p), Math.cos(a) * Math.sin(p)]; return [[d[0] * 0.05, 1.46 + d[1] * 0.05, d[2] * 0.05], d, [d[1], d[2], d[0]], 0.32, 0.12, '#cdbd98', '#fff6e0']; }), { hinten: true }), null, { mat: 'face' });
  } else if (art === 4) {
    // Seilzieher: Glatze mit rotem Stirnband, geflochtener Schnauzer, nackte Arme, breiter Hebergürtel
    const haut = '#c67f55';
    const weste = C.weste;
    F = bzKoerper(b, G, {
      k: M.k, bauch: 0.035, weit: 1.14, haut, hose: C.hose, hand: haut, handSpitze: '#d8956a', handG: 1.24, stiefel: { f: '#3f3128', h: 0.11, riemen: [[0.1, 0.3], [0.16, -0.3]], metall: BZ.gold, g: 1.12 },
      rumpf: (u, v, i, j) => { const q = Math.abs(u - 0.5); return j < 5 && q < 0.13 - j * 0.02 ? (j > 0 && j < 4 && i % 2 ? '#a8623e' : haut) : j >= 9 ? C.hose : i % 4 === 1 ? bzHell(weste, 0.85) : weste; },
      aermel: [[-0.03, 0.086], [0.12, 0.103], [0.26, 0.094], [0.4, 0.082, -0.004], [0.5, 0.072, -0.006], [0.64, 0.083], [0.82, 0.066], [0.95, 0.05]], aermelF: (u, v, i, j) => (j < 1 ? weste : haut)
    });
    blBand(A, F, [[0.42, shY + 0.01, 0.01], [0.3, shY - 0.1, 0.012], [0.12, shY - 0.2, 0.014], [0.02, hipY + 0.14, 0.016]], 0.014, bzHell(C.weste, 0.62));
    blBand(A, F, [[-0.42, shY + 0.01, 0.01], [-0.3, shY - 0.1, 0.012], [-0.12, shY - 0.2, 0.014], [-0.02, hipY + 0.14, 0.016]], 0.014, bzHell(C.weste, 0.62));
    // Hebergürtel: hinten hoch, zwei Schnallen
    A(bzFlaeche(16, 3, (u, v) => { const a = u * 6.283 - Math.PI; const h = 0.045 + 0.04 * Math.max(0, -Math.cos(a)); return F(hipY + 0.075 + h * (1 - 2 * v), a, 1, 0.018); }, { zu: true, kante: 0.5, f: (u, v, i, j) => (j === 1 ? '#7a4a2a' : '#54361f') }), null);
    for (const y of [0.052, 0.098]) A(gmQ(0.05, 0.03, 0.016), BZ.gold, { p: [0, hipY + y, F(hipY + y, 0, 1, 0.026)[2]], shine: 1, mat: 'face' });
    for (const s of [-1, 1]) {
      bzAermel(b, G, s, [[0.66, 0.088], [0.8, 0.082], [0.9, 0.064]], { nv: 4, falten: 0, kante: 0.5, f: (u, v, i, j) => (j % 2 ? '#8d6238' : '#5d3d24') });
      // Tätowierung: ein Anker auf dem Oberarm
      const T = bzAn(b, s > 0 ? BH.armL : BH.armR, bzOrt([s * (G.shX + 0.098), shY - 0.085, 0.022], [0, s * 1.35, 0]));
      if (s > 0) { T(gmQ(0.01, 0.06, 0.006), '#3a5a7a', { mat: 'face' }); T(gmQ(0.036, 0.009, 0.006), '#3a5a7a', { p: [0, 0.018, 0], mat: 'face' }); for (const q of [-1, 1]) T(gmQ(0.03, 0.009, 0.006), '#3a5a7a', { p: [q * 0.013, -0.025, 0], r: [0, 0, q * 0.7], mat: 'face' }); }
    }
    bzGesicht(K, { haut, wange: '#b8563a', nase: 1.22, nb: 1.75, kiefer: 1.14, ernst: 0.05 });
    blSchaedel(K, (u, v, i, j) => (j === 1 && i > 5 && i < 8 ? bzHell(haut, 1.14) : j > 5 && (i < 4 || i > 11) ? bzHell(haut, 0.92) : haut));
    blOhren(K, haut);
    blAugen(K, '#5a4024', bzHell(C.haar, 0.76), { zorn: true, bd: 0.13 });
    blSchnauz(K, C.haar, 0.66, 0.1, 0.14);
    for (const s of [-1, 1]) {
      K(bzStrang([[s * 0.66, -0.6, 0.82], [s * 0.76, -0.95, 0.92], [s * 0.7, -1.3, 0.94]], (t) => 0.12 - 0.05 * t, 0.1, [0, 0, 1], { n: 5, m: 5, f: (t, i) => bzHell(C.haar, (Math.round(t * 5) + i) % 2 ? 1.2 : 0.8) }), null);
      K(cyl3(0.095, 0.095, 0.09, 7), BZ.gold, { p: [s * 0.71, -1.2, 0.94], mat: 'face', shine: 1 });
    }
    K(bzFlaeche(16, 2, (u, v) => { const a = u * 6.283; return [Math.sin(a) * 0.98, 0.5 - v * 0.24 - 0.05 * Math.max(0, -Math.cos(a)), Math.cos(a) * (Math.cos(a) > 0 ? 0.96 : 1.1) - 0.02]; }, { zu: true, kante: 0.5, f: (u, v, i) => (i % 3 ? C.tuch : bzHell(C.tuch, 0.78)) }), null);
    for (const [x, w] of [[-0.08, -0.3], [0.12, 0.34]]) K(bzStrang([[0, 0.32, -1.12], [x, 0.08, -1.34], [x + w * 0.5, -0.36, -1.36]], (t) => 0.06 + 0.07 * t, 0.025, [0, 0.2, 1], { n: 4, m: 4, f: bzHell(C.tuch, 0.9) }), null);
  } else if (art === 5) {
    // Polier: hoher Filzhut mit Feder, grauer Spitzbart, weinroter Gehrock mit Messingknöpfen, in der Linken der Bauplan
    const haut = '#dba57e';
    const rock = '#7d2f38';
    const grau = '#b9b4ac';
    F = bzKoerper(b, G, {
      k: M.k, bauch: 0.03, haut, hose: '#d9cdb0', hand: haut, handSpitze: '#e8b892', stiefel: { f: '#2f2724', h: 0.13, stulpe: '#8a5a34', metall: BZ.gold, riemen: [[0.1, 0.3]] },
      rumpf: (u, v, i, j) => { const q = Math.abs(u - 0.5); return q < 0.1 - j * 0.006 ? (j < 2 ? '#f2ece0' : j % 2 ? '#c9a23c' : '#b58e2e') : i % 5 === 2 ? bzHell(rock, 0.84) : rock; },
      aermel: [[-0.03, 0.076], [0.14, 0.088], [0.4, 0.072, -0.004], [0.6, 0.068], [0.78, 0.066], [0.8, 0.084], [0.93, 0.08], [0.96, 0.05]], aermelF: (u, v, i, j) => (j >= 8 ? '#e6d9b8' : i % 3 ? rock : bzHell(rock, 0.84))
    });
    bzRock(b, F, G, hipY + 0.07, hipY - 0.21, [[1.15, 0.72, 0, 5], [-1.15, 0.72, 0, 5], [2.5, 0.58, 0.006, 5], [-2.5, 0.58, 0.006, 5]], { k: 1.08, bauch: 0.03, nv: 5, f: (u, v, i, j) => (j === 4 ? '#c9a23c' : bzHell(rock, i % 2 ? 0.9 : 1.04)), innen: '#3c161b' });
    // Kragen und Revers, Knöpfe, Uhrkette
    for (const s of [-1, 1]) {
      A(bzFlaeche(2, 5, (u, v) => { const a = s * (0.34 + u * 0.36 * (1 - v * 0.7) + 0.1 * (1 - v)); const y = shY + 0.045 - v * 0.24; return F(y, a, 1, 0.014 + 0.008 * u); }, { um: s < 0, kante: 0.5, innen: '#3c161b', f: (u, v, i) => bzHell('#5e222a', i ? 1 : 1.2) }), null);
      for (let k = 0; k < 4; k++) A(ball(0), BZ.goldH, { p: F(shY - 0.15 - k * 0.055, s * 0.62, 1, 0.012), s: 0.0145, mat: 'face', shine: 1 });
    }
    A(bzStrang([[-0.05, shY + 0.055, 0.105], [0, shY + 0.02, 0.135], [0.05, shY + 0.055, 0.105]], 0.03, 0.02, [0, 0, 1], { n: 5, m: 4, f: '#f2ece0' }), null, { mat: 'face' });
    A(bzStrang([F(hipY + 0.15, 0.05, 1, 0.016), F(hipY + 0.11, 0.24, 1, 0.022), F(hipY + 0.155, 0.46, 1, 0.022)], 0.007, 0.007, [0, 0, 1], { n: 4, m: 6, f: '#ffe08a' }), null, { mat: 'face', shine: 1 });
    bzGesicht(K, { haut, wange: '#d6785c', nase: 1.3, nb: 1.2, kiefer: 0.96 });
    blOhren(K, haut);
    blAugen(K, '#5a7a98', grau, { bd: 0.12, bh: 0.05 });
    blHaarsaum(K, grau, 0.34);
    blSchnauz(K, '#cfcac2', 0.6, 0.02, 0.11);
    K(bzStrang([[0, -0.74, 1.0], [0, -1.1, 1.12], [0.02, -1.5, 1.08], [0.0, -1.75, 0.98]], (t) => 0.24 * (1 - t) + 0.02, (t) => 0.16 * (1 - t) + 0.02, [0, 0, 1], { n: 5, m: 6, f: (t, i) => bzHell('#c4bfb6', i % 2 ? 1.1 : 0.86) }), null);
    // Kneifer auf der Nase
    for (const s of [-1, 1]) K(torus3(0.17, 0.026, Math.PI * 2, 4, 9), BZ.gold, { p: [s * 0.35, -0.02, 0.99], r: [0, s * 0.22, 0], mat: 'face', shine: 1 });
    blHut(K, [[0.02, 1.86], [0.44, 1.88], [0.72, 1.8], [0.84, 1.3], [0.98, 0.72], [1.02, 0.46], [1.3, 0.4], [1.56, 0.36], [1.57, 0.29], [1.02, 0.4]], (u, v, i, j) => (j === 4 ? '#c9a23c' : j === 8 ? '#26402f' : i % 4 === 1 ? '#335841' : '#3f6a4e'), { vorn: 0, hoch: 0.2, kniff: 0.1, o: { p: [0, 0.1, -0.1], r: [-0.32, 0, 0] } });
    K(gmQ(0.2, 0.24, 0.05), '#ffe08a', { p: [0, 0.98, 0.71], r: [-0.5, 0, 0], mat: 'face', shine: 1 });
    blSchaedel(K, (u, v, i) => (i % 2 ? '#a8a39b' : grau), -0.03, -0.5);
    bzAn(b, BH.tail)(bzStrang([[-0.17, hc[1] + hr * 0.62, 0.0], [-0.2, hc[1] + hr * 1.3, -0.05], [-0.18, hc[1] + hr * 2.0, -0.15], [-0.14, hc[1] + hr * 2.3, -0.26]], (t) => 0.034 * Math.sin(Math.PI * (0.1 + 0.84 * t)) + 0.003, 0.008, [1, 0, 0.3], { n: 4, m: 8, f: (t) => (t > 0.76 ? '#c4362c' : t > 0.6 ? '#f2ead8' : '#e8e0cc') }), null);
    // Bauplan: gewölbtes Blatt, von der linken Faust gehalten, blaue Linien (auch hinten zu sehen)
    const P = (u, v) => [0.05 - u * 0.42, 0.17 - v * 0.33, 0.082 + 0.045 * Math.sin(u * 3.14) + 0.018 * Math.cos(v * 5)];
    HL(bzFlaeche(9, 6, P, { kante: 0.3, ton: 0.02, innen: '#d8c89c', f: (u, v, i, j) => (i === 0 || i === 8 || j === 0 || j === 5 ? '#d9c48e' : '#f2e6c4') }), null);
    for (const d of [0.004, -0.004]) for (const [a, c] of [[[0.2, 0.8], [0.2, 0.42]], [[0.2, 0.42], [0.5, 0.2]], [[0.5, 0.2], [0.8, 0.42]], [[0.8, 0.42], [0.8, 0.8]], [[0.2, 0.8], [0.8, 0.8]], [[0.44, 0.8], [0.44, 0.58]], [[0.58, 0.8], [0.58, 0.58]], [[0.44, 0.58], [0.58, 0.58]]]) {
      const [p, q] = [P(...a), P(...c)];
      HL(bzStrang([[p[0], p[1], p[2] + d * 1.4], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, P((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)[2] + d * 1.4], [q[0], q[1], q[2] + d * 1.4]], 0.0055, 0.002, [0, 0, 1], { n: 4, m: 2, f: '#2f5f9a' }), null, { mat: 'face', ao: 0 });
    }
  } else {
    // Lehrling: viel zu große Schiebermütze, blonde Fransen, Sommersprossen, rote Hosenträger, geflickte Knie
    const haut = '#eab48c';
    const hemd = '#f0ead8';
    F = bzKoerper(b, G, Object.assign({
      k: M.k, haut, hose: C.hose, weit: 0.98, hand: haut, handSpitze: '#f2c4a0', stiefel: { f: '#7a4e2c', h: 0.07, riemen: [] },
      rumpf: (u, v, i, j) => (j < 2 && Math.abs(u - 0.5) < 0.06 ? haut : j >= 8 ? C.hose : i % 4 === 1 ? bzHell(hemd, 0.9) : hemd)
    }, blArme(hemd, haut, 0.86)));
    blTraeger(A, G, F, C.traeger, BZ.gold);
    for (const s of [-1, 1]) blKnie(b, G, s, s > 0 ? '#c9a24a' : '#8a5a34');
    // Halstuch
    A(bzStrang(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * 6.283; return [Math.sin(a) * 0.088, shY + 0.08 + 0.01 * Math.sin(a * 2), 0.012 + Math.cos(a) * 0.09]; }), 0.028, 0.024, [0, 1, 0], { n: 5, m: 12, f: (t, i) => (i % 2 ? C.tuch : bzHell(C.tuch, 0.8)) }), null);
    A(bzStrang([[0, shY + 0.075, 0.1], [0.03, shY + 0.01, 0.14], [0.045, shY - 0.06, 0.148]], (t) => 0.016 + 0.022 * t, 0.01, [0, 0, 1], { n: 4, m: 3, f: C.tuch }), null, { mat: 'face' });
    bzGesicht(K, { haut, wange: '#e88a6a', nase: 0.86, nb: 1.0, kiefer: 0.92, ernst: -0.05 });
    blOhren(K, haut);
    blAugen(K, '#4a8ab8', bzHell(C.haar, 0.86), { bh: 0.08, bd: 0.07 });
    for (const [x, y] of [[0.3, -0.24], [0.42, -0.3], [0.36, -0.38], [0.5, -0.22], [-0.3, -0.26], [-0.44, -0.24], [-0.38, -0.36]]) K(gmQ(0.045, 0.045, 0.02), '#b8683c', { p: [x, y, 0.93 - Math.abs(x) * 0.2], r: [0, x * 0.8, 0.4], mat: 'face', ao: 0 });
    blHaarsaum(K, C.haar, 0.42);
    K(bzZotteln([[-0.5, 0.36, 0.72, -0.3], [-0.18, 0.4, 0.92, -0.15], [0.12, 0.42, 0.95, 0.2], [0.42, 0.38, 0.82, 0.35]].map(([x, y, z, w], i) => [[x, y, z], [w, -1, 0.35], [x * 0.5, 0.2, 1], 0.34 + 0.06 * (i % 2), 0.17, bzHell(C.haar, 0.86), bzHell(C.haar, 1.16)]), { hinten: true }), null, { mat: 'face' });
    // Mütze: acht Teile, Knopf obenauf, vorn der Schirm, sitzt schief
    const S = bzAn(b, BH.head, bzOrt([hc[0], hc[1] + 0.018, hc[2] - 0.03], [-0.52, 0.25, 0.1], hr));
    blSchaedel(K, (u, v, i) => (i % 2 ? bzHell(C.haar, 0.86) : C.haar), -0.03, -0.5);
    blHut(S, [[0.02, 1.26], [0.55, 1.24], [1.0, 1.06], [1.24, 0.78], [1.2, 0.56], [1.04, 0.44], [1.0, 0.32]], (u, v, i, j) => (j >= 5 ? bzHell(C.hut, 0.66) : i % 4 < 2 ? C.hut : bzHell(C.hut, 0.87)), { nu: 16, eng: 1.08 });
    S(ball(0), bzHell(C.hut, 0.66), { p: [0, 1.29, 0], s: 0.1, mat: 'face' });
    S(bzFlaeche(8, 3, (u, v) => { const a = (u * 2 - 1) * 1.05; const q = 1.02 + 0.56 * v * Math.cos(a * 1.1); return [Math.sin(a) * q * 0.98, 0.42 - 0.13 * v - 0.05 * Math.cos(a) * v, Math.cos(a) * q * 1.06]; }, { kante: 0.4, innen: bzHell(C.hut, 0.45), f: (u, v, i, j) => (j === 2 ? bzHell(C.hut, 0.56) : bzHell(C.hut, 0.76)) }), null);
  }
  if (BL_WZ[wz]) BL_WZ[wz](H, HL, bzAn(b, BH.handR, bzOrt([-G.shX, shY - G.armLen, 0])));
  bzGewichte(b, G);
  return { rig: G.rig, joints: G.J, shX: G.shX, shY, hipY, armLen: G.armLen, hc, hr, height: 1.35, art };
}

// === Modelle und Figuren ===================================================================================================
// Ein Modell je Handwerker, gemeinsam für alle Baustellen (wie twModell3)
function blModell3(art, wz = '', v = 0) {
  if (BL.gen !== (V3.ctxGen || 0)) {
    BL.modelle.clear();
    BL.gen = V3.ctxGen || 0;
  }
  const key = art + wz + (v ? 'v' + v : '');
  let m = BL.modelle.get(key);
  if (m) return m;
  const b = new Bake3(true);
  const alt = GEO3_LOD;
  let info;
  GEO3_LOD = 0.6;
  try {
    info = blMann(b, art, wz, v);
  } finally {
    GEO3_LOD = alt;
  }
  m = Object.assign({ geos: finishGeos3(b.build(), -1) }, info, { key: 'bl' + key, scale: 1 });
  for (const g of Object.values(m.geos)) if (g) g.shared = true;
  BL.modelle.set(key, m);
  return m;
}

// === Haltungen (Raum der Figur: +z nach vorn, +x ihre linke Seite) =========================================================
const blWeich = twGlatt;
// Stufenkurve durch Stützpunkte [Anteil, x, y, z], dazwischen weich
const _blP = [0, 0, 0];
function blBahn(K, q) {
  let i = 0;
  while (i < K.length - 2 && q > K[i + 1][0]) i++;
  const [A, C] = [K[i], K[i + 1]];
  const k = blWeich((q - A[0]) / Math.max(1e-4, C[0] - A[0]));
  for (let j = 0; j < 3; j++) _blP[j] = A[j + 1] + (C[j + 1] - A[j + 1]) * k;
  return _blP;
}
const blRest = (t, P) => ((t % P) + P) % P;
// Grundstellung: Füße stehen fest [x, z, auswärts, Ferse hoch], ab: in die Knie, hz: Hüfte nach vorn, hd: Hüfte gedreht
const BL_LI = [0.13, 0.08, 0.38, 0];
const BL_RE = [-0.13, -0.07, -0.42, 0];
function blStand3(a, t, sd, o) {
  const B = a.bones;
  for (let i = 0; i < B.length; i++) {
    B[i].position.copy(a.rest[i]);
    B[i].quaternion.identity();
    B[i].scale.set(1, 1, 1);
  }
  const J = a.model.joints;
  const H = B[BH.hips];
  H.position.y -= o.ab || 0;
  H.position.x += (o.hx || 0) + 0.008 * Math.sin(t * 0.9 + sd);
  H.position.z += o.hz || 0;
  H.rotation.set(0, o.hd || 0, 0);
  const li = o.li || BL_LI;
  const re = o.re || BL_RE;
  legIK3(a, 0, li[0], J.ankleY + li[3] * 0.09, li[1], 1);
  footFlat3(a, 0, li[2], li[3] * 0.7, 1);
  legIK3(a, 1, re[0], J.ankleY + re[3] * 0.09, re[1], 1);
  footFlat3(a, 1, re[2], re[3] * 0.7, 1);
  B[BH.chest].rotation.x = 0.012 * Math.sin(t * 2.1 + sd);
}
// Werkzeugarm: Handgelenk nach W, Stange nach Y, Schlagfläche nach Z
const blArm3 = (a, side, x, y, z, Z, Y, px = 0.85, py = -0.55, pz = -0.35) => { twHand3(a, side, x, y, z, side ? -px : px, py, pz); bzZeig3(a, side, Z[0], Z[1], Z[2], Y[0], Y[1], Y[2]); };
// Kopf: schaut um x gesenkt und um y gedreht, gleich wie der Oberkörper steht
function blKopf3(a, x, y, z = 0) {
  const c = a.bones[BH.chest].rotation;
  a.bones[BH.head].rotation.set(x - 0.16 - c.x * 0.85, y - c.y * 0.85, z);
}
// Arme hoch gegen die Stirn: Schweiß abwischen (links), k Anteil
const blWisch3 = (a, t, k) => { twHand3(a, 0, 0.1 + 0.05 * Math.sin(t * 7) * k, 1.0, 0.24, 0.9, 0.1, 0.1); bzGriff3(a, 0, 0.5, 0.75, 0.1); };

// Hub eines Schlags: ausholen, kurz stehen, zuschlagen, leicht zurückprallen
const blHub = (q) => (q < 0.46 ? blWeich(q / 0.46) : q < 0.55 ? 1 : q < 0.7 ? 1 - ((q - 0.55) / 0.15) ** 2 : 0.13 * Math.sin((Math.PI * (q - 0.7)) / 0.3));
// n Schläge im Takt, dann Pause: hub, p (0…1 in der Pause), alt (Sekunden seit dem letzten Treffer), nr (Durchgang)
function blTakt(t, n, takt, pause) {
  const P = n * takt + pause;
  const u = blRest(t, P);
  const nr = Math.floor(t / P);
  if (u >= n * takt) return { hub: 0, p: (u - n * takt) / pause, alt: 0.3 * takt + u - n * takt, nr, k: n - 1 };
  const k = Math.floor(u / takt);
  const q = u / takt - k;
  return { hub: blHub(q), p: 0, alt: q >= 0.7 ? (q - 0.7) * takt : k ? (q + 0.3) * takt : 9, nr, k: q >= 0.7 ? k : k - 1 };
}
// Hämmern. o: T Ziel, flach 1 = gegen Pfosten oder Wand (sonst von oben), n, takt, pause, zange: Linke hält das Werkstück
const BL_TAKT = { buehne: [3, 0.6, 1.7], rahmen: [3, 0.58, 1.9], amboss: [4, 0.7, 1.4] };
const BL_SCHLAG_LI = [0.13, 0.14, 0.3, 0];
const BL_SCHLAG_RE = [-0.14, -0.13, -0.5, 0.25];
function blHaemmern3(a, t, sd, o) {
  const S = o.S;
  const B = a.bones;
  const fl = o.flach ? 1 : 0;
  const ruh = S.p > 0 ? blWeich(S.p / 0.16) * (1 - blWeich((S.p - 0.84) / 0.16)) : 0;
  const hub = S.hub;
  const wucht = S.alt < 0.3 ? Math.exp(-S.alt * 16) : 0;
  blStand3(a, t, sd, { ab: 0.035 + (fl ? 0.012 : 0.045) * (1 - hub) * (1 - ruh), hz: 0.03 * (1 - hub), li: BL_SCHLAG_LI, re: BL_SCHLAG_RE });
  const c = B[BH.chest].rotation;
  c.x += (fl ? 0.06 : 0.3) * (1 - 0.72 * ruh) - (fl ? 0.12 : 0.22) * hub + 0.03 * wucht;
  c.y = (0.2 - 0.52 * hub) * (1 - ruh);
  c.z = 0.05 * hub;
  const [x, y, z] = o.T;
  // Stiel im Winkel ph: 0 zeigt nach vorn (Schlag nach unten), π/2 nach oben (Schlag nach vorn)
  const p0 = fl ? Math.PI / 2 : 0;
  const ph = p0 + hub * (fl ? 1.35 : 2.15) + ruh * (fl ? -0.9 : 0.35);
  const Y = [0.05, Math.sin(ph), Math.cos(ph)];
  const Z = [0.02 * hub, -Math.cos(ph), Math.sin(ph)];
  const wx = x + 0.0;
  const wy = y - 0.31 * Math.sin(p0) + 0.2 * Math.cos(p0);
  const wz = z - 0.31 * Math.cos(p0) - 0.2 * Math.sin(p0);
  const [ox, oy, oz] = fl ? [-0.33, 0.86, -0.02] : [-0.3, 1.02, 0.06];
  const k = 1 - hub;
  // Bogen vom Ziel über vorn nach oben hinter die Schulter
  const bx = -0.29;
  const by = fl ? wy + 0.12 : wy + 0.26;
  const bz = fl ? wz - 0.08 : wz + 0.06;
  let hx = wx * k * k + 2 * bx * k * hub + ox * hub * hub;
  let hy = wy * k * k + 2 * by * k * hub + oy * hub * hub;
  let hz = wz * k * k + 2 * bz * k * hub + oz * hub * hub;
  hx += (-0.25 - hx) * ruh;
  hy += (0.55 - hy) * ruh;
  hz += (0.2 - hz) * ruh;
  blArm3(a, 1, hx, hy, hz, Z, Y, 0.8, -0.6 + 0.5 * hub, -0.4);
  // Linke: hält den Nagel oder das Brett; in der Pause wischt sie über die Stirn oder holt einen neuen Nagel vom Gürtel
  if (o.zange) blArm3(a, 0, 0.17, y + 0.16, z - 0.31, [-0.5, -0.42, 0.75], [0.1, 0.9, 0.4], 0.9, -0.5, -0.3);
  else if (ruh > 0 && S.nr % 2) {
    const q = blWeich(ruh * 1.4);
    twHand3(a, 0, (x + 0.09) * (1 - q) + 0.1 * q + 0.05 * Math.sin(t * 7) * q, (y + 0.05) * (1 - q) + 1.0 * q, (z - 0.05) * (1 - q) + 0.23 * q, 0.9, -0.4 + 0.5 * q, -0.2);
    bzGriff3(a, 0, 0.4 * q, 1, 0.1);
  } else {
    const q = ruh;
    twHand3(a, 0, (x + 0.09) * (1 - q) + 0.23 * q, (y + (fl ? -0.02 : 0.05)) * (1 - q) + 0.47 * q, (z - 0.06) * (1 - q) + 0.08 * q, 0.9, -0.5, -0.3);
    bzGriff3(a, 0, 0, 1, 0.12);
  }
  blKopf3(a, (fl ? -0.1 : 0.12) * (1 - ruh) - 0.12 * ruh + 0.05 * wucht, (0.05 + (fl ? 0 : x * 0.4)) * (1 - ruh) + (S.nr % 2 ? 0.05 : 0.5) * ruh, 0.06 * hub);
}
// Sägen: o { T Schnitt oben auf dem Balken }. 6,4 s sägen, dann die Säge heben und den Schnitt freipusten
const BL_SAEGE = { d: 8.4, an: 6.4, takt: 0.86 };
function blSaegeStand(t) {
  const u = blRest(t, BL_SAEGE.d);
  const an = u < BL_SAEGE.an ? blWeich(u / 0.4) * (1 - blWeich((u - BL_SAEGE.an + 0.4) / 0.4)) : 0;
  return { an, hub: Math.sin((u / BL_SAEGE.takt) * 6.283) * an, tief: u < BL_SAEGE.an ? (u / BL_SAEGE.an) * 0.1 : 0, u };
}
const BL_SAEGE_LI = [0.15, 0.17, 0.25, 0];
const BL_SAEGE_RE = [-0.13, -0.14, -0.55, 0.2];
function blSaegen3(a, t, sd, o) {
  const S = o.S;
  const s = S.hub;
  const f = 1 - S.an;
  const B = a.bones;
  blStand3(a, t, sd, { ab: 0.05, hz: 0.03 + 0.018 * s, li: BL_SAEGE_LI, re: BL_SAEGE_RE });
  const c = B[BH.chest].rotation;
  c.x += 0.36 + 0.06 * s - 0.1 * f;
  c.y = 0.1 + 0.16 * s;
  const [x, y, z] = o.T;
  const D = [0, -0.42 + 0.42 * f, 0.907];
  const Y = [0, 0.907, 0.42 - 0.42 * f];
  const k = 0.44 - 0.14 * s;
  // hängt die Säge im Schnitt, folgt sie genau dem Spalt; in der Pause liegt sie darüber
  blArm3(a, 1, x, y - S.tief * 0.6 - D[1] * k + 0.078 * Y[1] + 0.12 * f, z - D[2] * k + 0.078 * Y[2], D, Y, 0.75, 0.1, -0.7);
  blArm3(a, 0, x + 0.33, y + 0.06, z - 0.05, [-0.45, -0.35, 0.8], [0.1, 0.9, 0.4], 0.9, -0.2, -0.4);
  // pusten: der Kopf geht dicht heran
  blKopf3(a, -0.06 + 0.03 * s + 0.12 * f, -0.3 - 0.05 * s, 0.1 - 0.06 * f);
}
// Mauern: o { q 0…1 im Stein, S Ort des Steins, K Kübel, V Vorrat }. Mörtel holen, verstreichen, Stein setzen, festklopfen
const BL_MAUER = { d: 5.6, greif: 0.5, setz: 0.66, klopf: 0.7, fertig: 0.9 };
function blMauern3(a, t, sd, o) {
  const { q, S, K, V } = o;
  const B = a.bones;
  const [x, y, z] = S;
  const holt = blWeich((q - 0.02) / 0.1) * (1 - blWeich((q - 0.2) / 0.1));
  const vorrat = blWeich((q - 0.4) / 0.1) * (1 - blWeich((q - 0.54) / 0.1));
  const klopf = q > BL_MAUER.klopf && q < BL_MAUER.fertig ? Math.abs(Math.sin(((q - BL_MAUER.klopf) / (BL_MAUER.fertig - BL_MAUER.klopf)) * Math.PI * 4)) : 0;
  const schau = blWeich((q - 0.91) / 0.04) * (1 - blWeich((q - 0.97) / 0.03));
  blStand3(a, t, sd, { ab: 0.05 + 0.05 * Math.max(holt, vorrat), hx: -0.05 * holt + 0.05 * vorrat, hz: 0.02 });
  const c = B[BH.chest].rotation;
  c.x += 0.3 + 0.14 * Math.max(holt, vorrat) - 0.22 * schau;
  c.y = -0.5 * holt + 0.5 * vorrat;
  c.z = 0.16 * holt - 0.16 * vorrat;
  // rechts die Kelle: Kübel, Bett aufziehen, Griff klopft auf den Stein
  const kx = Math.max(-0.52, Math.min(-0.16, K[0]));
  const kz = Math.max(0.12, Math.min(0.4, K[2]));
  const st = q > 0.3 && q < 0.46 ? Math.sin((q - 0.3) * 58) : 0;
  const R = blBahn([[0, -0.25, 0.66, 0.24], [0.1, kx, 0.72, kz], [0.15, kx, 0.6, kz], [0.21, kx + 0.03, 0.74, kz], [0.3, x - 0.02, y + 0.17, z - 0.3], [0.46, x - 0.02, y + 0.15, z - 0.3], [0.56, -0.24, 0.68, 0.24], [0.69, x - 0.06, y + 0.36, z - 0.12], [0.9, x - 0.06, y + 0.36, z - 0.12], [1, -0.25, 0.66, 0.24]], q);
  const ein = blWeich((q - 0.05) / 0.05) * (1 - blWeich((q - 0.15) / 0.05));
  const kopfueber = blWeich((q - 0.6) / 0.08) * (1 - blWeich((q - 0.92) / 0.06));
  const Y = [0.1 - 0.2 * ein, 0.05 - 0.95 * ein + 1 * kopfueber, 1 - 0.75 * ein - 0.8 * kopfueber];
  const Z = [0, -1 + 0.8 * ein + 0.9 * kopfueber, 0.05 + 0.9 * ein + 0.7 * kopfueber];
  blArm3(a, 1, R[0] + 0.11 * st, R[1] - 0.1 * klopf, R[2], Z, Y, 0.85, -0.3, -0.35);
  // links der Stein: vom Vorrat auf die Mauer, dann festhalten
  const vx = Math.max(0.2, Math.min(0.5, V[0]));
  const vz = Math.max(0.14, Math.min(0.42, V[2]));
  const L = blBahn([[0, 0.27, 0.6, 0.24], [0.4, 0.25, 0.62, 0.26], [BL_MAUER.greif, vx, 0.42, vz], [0.56, vx * 0.8, 0.66, vz], [BL_MAUER.setz, x + 0.04, y + 0.17, z - 0.06], [0.9, x + 0.04, y + 0.17, z - 0.06], [1, 0.27, 0.6, 0.24]], q);
  o.hand = [L[0], L[1], L[2]];
  blArm3(a, 0, L[0], L[1], L[2], [-0.3, -0.6, 0.7], [0.1, 0.75, 0.6], 0.9, -0.3, -0.3);
  blKopf3(a, 0.1 - 0.16 * schau, -0.5 * holt + 0.45 * vorrat + 0.1 * schau * Math.sin(t * 3) + x * 0.3 * (1 - holt - vorrat), 0.1 * schau);
}
// Rühren in der Wanne: o { E Mitte der Wanne }
const BL_RUEHR_LI = [0.16, 0.1, 0.4, 0];
const BL_RUEHR_RE = [-0.16, -0.05, -0.4, 0];
function blRuehren3(a, t, sd, o) {
  const w = t * 2.5 + sd;
  const [ex, ey, ez] = o.E;
  const B = a.bones;
  const x = ex + 0.17 * Math.cos(w);
  const z = ez + 0.1 * Math.sin(w);
  blStand3(a, t, sd, { ab: 0.05 + 0.015 * Math.sin(w), hx: 0.025 * Math.cos(w), hz: 0.03 + 0.012 * Math.sin(w), li: BL_RUEHR_LI, re: BL_RUEHR_RE });
  const c = B[BH.chest].rotation;
  c.x += 0.2 + 0.07 * Math.sin(w);
  c.y = -0.1 + 0.16 * Math.cos(w);
  c.z = -0.05 * Math.cos(w);
  // oben die Rechte, 0,3 tiefer die Linke; die Stange reicht genau bis in den Mörtel
  const ux = -0.03 + 0.07 * Math.cos(w);
  const uz = 0.2 + 0.05 * Math.sin(w);
  let dx = x - ux;
  let dz = z - uz;
  const dy = -Math.sqrt(Math.max(0.05, BL_STAB ** 2 - dx * dx - dz * dz));
  const uy = Math.min(1.02, ey - dy);
  const l = 1 / Math.hypot(dx, uy - ey, dz);
  dx *= l; dz *= l;
  const vy = (ey - uy) * l;
  twHand3(a, 1, ux, uy, uz - 0.07, -0.95, -0.1, -0.2);
  bzGriff3(a, 1, -dx, -vy, -dz);
  twHand3(a, 0, ux + dx * 0.32, uy + vy * 0.32, uz + dz * 0.32 - 0.06, 0.9, -0.5, -0.3);
  bzGriff3(a, 0, -dx, -vy, -dz);
  const schau = blWeich(Math.sin(t * 0.37 + sd) * 3 - 2);
  blKopf3(a, -0.02 - 0.12 * schau, 0.12 * Math.cos(w) + 0.6 * schau, 0.05 * Math.cos(w));
}
// Am Seil: o { P Rolle, l gezogenes Seil (Länge im Raum der Figur), zug −1…1 }. Hand über Hand, die Hände folgen dem Seil
const BL_GRIFF = 0.52;
const BL_ZIEH_LI = [0.15, 0.15, 0.2, 0];
const BL_ZIEH_RE = [-0.15, -0.15, -0.5, 0];
function blZiehen3(a, t, sd, o) {
  const B = a.bones;
  const zug = o.zug;
  const u = o.l / BL_GRIFF;
  const w = Math.sin(u * 6.283);
  blStand3(a, t, sd, { ab: 0.05 + 0.03 * Math.abs(zug) * (0.5 + 0.5 * w), hz: -0.03 * zug, li: BL_ZIEH_LI, re: BL_ZIEH_RE });
  const c = B[BH.chest].rotation;
  c.x += 0.02 - 0.1 * Math.max(0, zug) + 0.09 * zug * w;
  c.y = 0.2 * Math.cos(u * 6.283) * Math.abs(zug);
  // Seil von der Rolle zu den Händen
  const [fx, fy, fz] = [0, 0.5, 0.2];
  const l = 1 / Math.hypot(o.P[0] - fx, o.P[1] - fy, o.P[2] - fz);
  const [dx, dy, dz] = [(o.P[0] - fx) * l, (o.P[1] - fy) * l, (o.P[2] - fz) * l];
  for (const side of [0, 1]) {
    const p = blRest(u + side * 0.5, 1);
    // greift oben (0), zieht bis unten (0,58), fasst nach
    const s = p < 0.58 ? 0.56 - (p / 0.58) * 0.44 : 0.12 + 0.44 * blWeich((p - 0.58) / 0.42);
    const ab = p < 0.58 ? 0 : Math.sin(((p - 0.58) / 0.42) * Math.PI);
    twHand3(a, side, fx + dx * s + (side ? -1 : 1) * (0.02 + 0.07 * ab), fy + dy * s, fz + dz * s - 0.06 - 0.03 * ab, side ? -0.9 : 0.9, -0.45, -0.2);
    bzGriff3(a, side, dx, dy, dz);
  }
  blKopf3(a, -0.3 + 0.05 * w * zug, 0.05, 0.03 * w);
}
// Gang: phi Schrittzyklen, v 0 steht … 1 geht, last 1 = etwas liegt auf der linken Schulter
function blGang3(a, t, sd, o) {
  const B = a.bones;
  const J = a.model.joints;
  const v = o.v;
  const ph = o.phi * 6.283;
  blStand3(a, t, sd, { ab: 0.012 + 0.03 * v });
  const H = B[BH.hips];
  H.position.y += 0.014 * v * Math.cos(ph * 2 + 0.9);
  H.position.x += 0.024 * v * Math.sin(ph + 0.6);
  H.position.z += 0.02 * v;
  H.rotation.set(0.05 * v, 0.13 * v * Math.cos(ph), 0.05 * v * Math.sin(ph + 0.6));
  for (const side of [0, 1]) {
    const s = side ? -1 : 1;
    const p = blRest(o.phi + side * 0.5, 1);
    let z;
    let y = 0;
    let kipp;
    if (p < 0.6) {
      const k = p / 0.6;
      z = 0.15 - 0.35 * k;
      const h = blWeich((k - 0.6) / 0.4);
      y = 0.05 * h;
      kipp = 0.55 * h - 0.28 * (1 - blWeich(k / 0.16));
    } else {
      const k = (p - 0.6) / 0.4;
      z = -0.2 + 0.35 * blWeich(k);
      y = 0.05 * (1 - k) + 0.085 * Math.sin(Math.PI * k);
      kipp = 0.55 * (1 - blWeich(k / 0.6)) - 0.28 * blWeich((k - 0.55) / 0.45);
    }
    legIK3(a, side, s * (0.105 + 0.02 * (1 - v)), J.ankleY + y * v, z * v + (1 - v) * s * 0.06, 1);
    footFlat3(a, side, s * 0.2, kipp * v, 1);
  }
  const c = B[BH.chest].rotation;
  c.x += 0.05 + 0.05 * v;
  c.y = -0.2 * v * Math.cos(ph) * (1 - 0.5 * o.last);
  c.z = -0.04 * v * Math.sin(ph + 0.6) - 0.09 * o.last;
  // rechts schwingt der Arm, links hält die Last oder schwingt auch
  const sw = Math.cos(ph) * v;
  twHand3(a, 1, -0.29, 0.44 + 0.03 * Math.abs(sw), 0.05 + 0.16 * sw, -0.6, -0.1, -0.9);
  bzGriff3(a, 1, 0, 0.4, 0.92);
  const L = o.last;
  twHand3(a, 0, 0.29 - 0.02 * L, 0.44 + 0.03 * Math.abs(sw) + (0.5 - 0.03 * Math.abs(sw)) * L, (0.05 - 0.16 * sw) * (1 - L) + 0.24 * L, 0.7, -0.4 + 0.1 * L, -0.8 + 0.9 * L);
  bzGriff3(a, 0, 0.9 * L, 0.4 * (1 - L) + 0.1, 0.92 * (1 - L) + 0.3 * L);
  blKopf3(a, -0.1 - 0.03 * v, 0.1 * L + (1 - v) * 0.3 * Math.sin(t * 0.7 + sd), 0.07 * L);
}
// Bücken und aufheben bzw. ablegen: k 0 steht … 1 ganz unten, danach dieselbe Haltung wie beim Tragen (L)
function blBuecken3(a, t, sd, o) {
  const k = o.k;
  blGang3(a, t, sd, { phi: 0, v: 0, last: o.last });
  const B = a.bones;
  const J = a.model.joints;
  B[BH.hips].position.y -= 0.13 * k;
  B[BH.hips].position.z -= 0.07 * k;
  legIK3(a, 0, 0.15, J.ankleY, 0.06, 1);
  footFlat3(a, 0, 0.35, 0, 1);
  legIK3(a, 1, -0.15, J.ankleY, -0.04, 1);
  footFlat3(a, 1, -0.4, 0, 1);
  B[BH.chest].rotation.x += 0.62 * k;
  for (const side of [0, 1]) {
    const s = side ? -1 : 1;
    // Hände: unten am Brett, auf dem Weg nach oben zur Schulter
    const x = s * 0.24 * (1 - o.hoch) + (side ? -0.02 : 0.27) * o.hoch;
    const y = o.y + (side ? 0.8 - o.y : 0.95 - o.y) * o.hoch;
    const z = 0.34 * (1 - o.hoch) + (side ? 0.26 : 0.24) * o.hoch;
    if (o.frei && side) continue;
    twHand3(a, side, x, y, z, s * 0.8, -0.2, -0.5);
    bzGriff3(a, side, 1, 0.1, 0.1);
  }
  blKopf3(a, 0.12 * k - 0.1, 0, 0);
}
// Polier: o { k: Zeit im Ablauf }. Plan lesen, zur Baustelle schauen, mit dem Arm dorthin zeigen, nicken
const BL_PLAN = 9.5;
function blPolier3(a, t, sd, o) {
  const u = blRest(t + sd * 3, BL_PLAN);
  const B = a.bones;
  const zeig = blWeich((u - 4.4) / 0.35) * (1 - blWeich((u - 7.4) / 0.4));
  const schau = blWeich((u - 3.4) / 0.4) * (1 - blWeich((u - 8.6) / 0.4));
  blStand3(a, t, sd, { ab: 0.012, hx: 0.02 * Math.sin(t * 0.6) });
  const c = B[BH.chest].rotation;
  c.x += 0.06 - 0.1 * schau;
  c.y = 0.1 - 0.34 * zeig + 0.2 * schau;
  // links der Plan, vor der Brust; beim Zeigen sinkt er
  blArm3(a, 0, 0.2, 0.74 - 0.14 * schau, 0.24 - 0.02 * schau, [-0.55, 0.05, 0.8], [0.05, 0.86, 0.45], 0.9, -0.55, -0.2);
  // rechts: ein Finger am Plan, dann der ausgestreckte Arm mit zwei Stößen
  const st = zeig * Math.max(0, Math.sin((u - 4.8) * 5.2)) * 0.05;
  const x = -0.02 * (1 - zeig) + (-0.44 + o.wo * 0.2) * zeig;
  const y = (0.7 - 0.06 * schau + 0.012 * Math.sin(t * 2.3)) * (1 - zeig) + (0.98 + st) * zeig;
  const z = 0.31 * (1 - zeig) + (0.26 + st) * zeig;
  blArm3(a, 1, x, y, z, [-0.5 * zeig + 0.7 * (1 - zeig), 0.25 * zeig, 0.75], [0.1, 0.95, -0.2], 0.85, -0.5, -0.3);
  blKopf3(a, 0.1 * (1 - schau) - 0.2 * schau + 0.05 * zeig * Math.sin(u * 5.2), 0.2 * (1 - schau) - 0.62 * zeig + 0.1 * schau, 0.03 * Math.sin(t * 0.8));
}
// Geschafft: beide Arme hoch, zwei, drei Hüpfer
function blJubel3(a, t, sd) {
  const h = Math.abs(Math.sin(t * 5.4));
  blStand3(a, t, sd, { ab: 0.07 * (1 - h) });
  const c = a.bones[BH.chest].rotation;
  c.x -= 0.1 * h;
  c.y = 0.16 * Math.sin(t * 5.4);
  for (const side of [0, 1]) {
    const s = side ? -1 : 1;
    twHand3(a, side, s * (0.33 + 0.03 * Math.sin(t * 10.8)), 1.02 + 0.12 * h, 0.08, s, 0.1, -0.2);
    bzGriff3(a, side, s * -0.35, 1, 0.1);
  }
  blKopf3(a, -0.32, 0, 0.08 * Math.sin(t * 5.4));
  return h * 0.13;
}

// === Plätze ================================================================================================================
// Wer arbeitet wo? Aus den Gerüsten und Bauhof-Stücken eines Grundstücks (zuhause-bauhof.js), Wichtiges zuerst (rang).
// x, y, z: Welt in Kacheln (y Höhe), ry: Blick (0 nach Süden zur Kamera), G: Maße des Gerüsts, pr: das Stück
const BL_HOCH = () => { const g = typeof opts !== 'undefined' ? opts.graphics : 'hoch'; return g === 'niedrig' ? 5 : g === 'mittel' ? 9 : 14; };
function blOrte(g) {
  if (g.blFuer === g.props && g.blL) return g.blL;
  const L = [];
  // jede Baustelle hat ihre eigenen Leute: v aus der Lage
  const farbe = (pr, q) => ((Math.round(pr.x / TILE) * 5 + Math.round(pr.y / TILE) * 7 + q) % 3 + 3) % 3;
  const neu = (o) => { o.v = BL_FARBEN[o.art] ? farbe(o.pr, o.k === 'amboss' ? 1 : o.rang === 6 ? 2 : 0) : 0; o.sd = ((o.x * 1.37 + o.z * 0.73 + o.art * 1.9) % 5 + 5) % 5; o.key = o.k + '|' + Math.round(o.x * 8) + '|' + Math.round(o.z * 8) + '|' + o.art; L.push(o); };
  for (const pr of g.props) {
    const x = pr.x * U3;
    const z = (pr.y - 0.25 * TILE) * U3;
    if (pr.type === 'zhgeruest') {
      const R = zwGeruestRoof(pr.roof);
      const G = bhMass(R[0], R[1], R[2], R[3], R[4], R[5]);
      const holz = !(R[4] > 0);
      const by = G.y1 + (G.eng ? 0.047 : 0.052);
      const zm = (G.zi + G.za) / 2;
      // auf der Bühne: hämmert am Pfosten beim Kran
      const px = G.kp + G.sp * 0.44;
      neu({ k: 'buehne', rang: 0, art: 0, wz: 'hammer', x: x + px, y: by, z: z + zm - 0.06, ry: Math.atan2(-G.sp * 0.44, G.za - zm + 0.06 - 0.1), T: [0, 0.62, 0.62], pr });
      if (pr.bh !== 0) neu({ k: 'seil', rang: 1, art: 4, wz: '', x: x + G.kx - G.sp * 0.6, y: 0, z: z + G.za + 0.24, ry: G.sp * 1.0, G, pr, st: R[4] || 0, X: x, Z: z });
      if (R[0] > 5) {
        // große Baustelle: noch jemand am anderen Ende der Bühne
        const V = G.V[G.sp > 0 ? G.V.length - 1 : 0];
        const vx = G.sp > 0 ? V[0] : V[1];
        neu({ k: 'buehne', rang: 6, art: holz ? 6 : 2, wz: holz ? 'hammer' : 'kelle', x: x + vx + G.sp * 0.46, y: by, z: z + zm - 0.06, ry: Math.atan2(-G.sp * 0.46, G.za - zm - 0.04), T: [0, 0.62, 0.64], pr });
      }
    } else if (pr.type === 'zhbau') {
      const [k, st] = bhBauRoof(pr.roof);
      const O = BH_ORT;
      if (k === 'saege') { const [a, c] = bhSaegeOrt(O.saege[0] + 0.14, O.saege[2] - 0.47); const [sx, sz] = bhSaegeOrt(O.saege[0], O.saege[2]); neu({ k, rang: 3, art: 1, wz: 'saege', x: x + a, y: 0, z: z + c, ry: BH_SAEGE, P: [sx, O.saege[1], sz], pr }); }
      else if (k === 'rahmen') neu({ k, rang: 2, art: 6, wz: 'hammer', x: x + O.rahmen[0] + 0.12, y: 0, z: z + O.rahmen[2] - 0.4, ry: 0, P: O.rahmen, pr });
      else if (k === 'amboss') neu({ k, rang: 2, art: 4, wz: 'schmied', x: x + O.amboss[0] + 0.13, y: 0, z: z + O.amboss[2] - 0.45, ry: 0, P: O.amboss, pr });
      else if (k === 'mauer') neu({ k, rang: 2, art: 2, wz: 'kelle', x: x - 0.12, y: 0, z: z + 0.2 - 0.42, ry: 0, st, pr });
      else if (k === 'moertel') neu({ k, rang: 5, art: 6, wz: 'stab', x: x + O.wanne[0] + 0.02, y: 0, z: z + O.wanne[2] - 0.43, ry: 0, P: O.wanne, pr });
      else if (k === 'tisch') neu({ k, rang: 4, art: 5, wz: '', x: x - 0.04, y: 0, z: z - 0.32, ry: 0, wo: ((pr.bhX || 0) - pr.x) * U3 > 0 ? 1 : -1, pr });
      else if (k === 'holz' && pr.weg && pr.weg.length > 1) neu({ k, rang: 3.5, art: 3, wz: '', x, y: 0, z, ry: 0, weg: blWegBauen(pr.weg), pr });
    }
  }
  g.blFuer = g.props;
  g.blL = L;
  return L;
}
// Weg als Linienzug mit Längen; blWegOrt: Ort und Blick bei der Strecke s, an den Ecken gerundet
function blWegBauen(P) {
  const l = [0];
  for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, l, L: l[l.length - 1] };
}
function blAufWeg(W, s) {
  const q = Math.max(0, Math.min(W.L, s));
  let i = 1;
  while (i < W.l.length - 1 && W.l[i] < q) i++;
  const k = (q - W.l[i - 1]) / Math.max(1e-4, W.l[i] - W.l[i - 1]);
  return [W.P[i - 1][0] + (W.P[i][0] - W.P[i - 1][0]) * k, W.P[i - 1][1] + (W.P[i][1] - W.P[i - 1][1]) * k];
}
function blWegOrt(W, s) {
  const r = Math.min(0.3, W.L * 0.2);
  const a = blAufWeg(W, s - r);
  const c = blAufWeg(W, s + r);
  const m = blAufWeg(W, s);
  const q = s < r || s > W.L - r ? 1 - Math.min(s, W.L - s) / r : 0;
  const x = (a[0] + c[0]) / 2;
  const z = (a[1] + c[1]) / 2;
  return [x + (m[0] - x) * q, z + (m[1] - z) * q, Math.atan2(c[0] - a[0], c[1] - a[1])];
}
const blDreh = (a, b, k) => { let d = (b - a) % 6.2832; if (d > Math.PI) d -= 6.2832; else if (d < -Math.PI) d += 6.2832; return a + d * k; };

// === Abläufe (für 3D und 2D gleich) ========================================================================================
// Seil: hoch 5 s, oben leeren, hinunter, unten füllen. Liefert Höhe des Eimers 0…1, gezogene Länge, Zugrichtung, voll
const BL_SEIL = { hoch: 5.2, oben: 1.5, runter: 2.6, unten: 1.3 };
function blSeil(t) {
  const S = BL_SEIL;
  const u = blRest(t, S.hoch + S.oben + S.runter + S.unten);
  if (u < S.hoch) {
    // Zug um Zug: jeder Griff bringt den Eimer ein Stück höher
    const k = u / S.hoch;
    return { h: k - 0.012 * Math.sin(k * 62.8), zug: 1, voll: true };
  }
  if (u < S.hoch + S.oben) return { h: 1, zug: 0, voll: u - S.hoch < 0.8 };
  if (u < S.hoch + S.oben + S.runter) return { h: 1 - blWeich((u - S.hoch - S.oben) / S.runter), zug: -0.7, voll: false };
  return { h: 0, zug: 0, voll: u - S.hoch - S.oben - S.runter > 0.7 };
}
// Träger: aufheben, tragen, ablegen, zurück. ph: 'auf' | 'hin' | 'ab' | 'her'
const BL_TRAG = { auf: 1.7, ab: 1.5, v: 0.52, zyk: 0.39 };
function blTrag(t, W) {
  const T = BL_TRAG;
  const g = W.L / T.v;
  const u = blRest(t, T.auf + T.ab + 2 * g);
  if (u < T.auf) return { ph: 'auf', k: u / T.auf, s: 0, d: 0 };
  if (u < T.auf + g) return { ph: 'hin', k: (u - T.auf) / g, s: ((u - T.auf) / g) * W.L, d: u - T.auf, e: T.auf + g - u };
  if (u < T.auf + g + T.ab) return { ph: 'ab', k: (u - T.auf - g) / T.ab, s: W.L, d: 0 };
  const w = u - T.auf - g - T.ab;
  return { ph: 'her', k: w / g, s: W.L * (1 - w / g), d: w, e: g - w };
}
// Maurer: Steine der obersten Lage, einer nach dem anderen; ist die Lage voll, beginnt sie von vorn
function blMauerStand(t, st) {
  const [w, h] = BH_STEIN[st];
  const n = Math.max(3, Math.round(1.12 / w));
  const N = n + 1;
  const u = blRest(t / BL_MAUER.d, N);
  const nr = Math.floor(u);
  const lagen = bhLagen(st);
  const ort = (k) => -0.14 + (k - (n - 1) / 2 + (lagen % 2 ? 0.22 : 0)) * w;
  // im letzten Durchgang tritt er zurück und begutachtet die Reihe
  return { n, nr, q: u - nr, fertig: Math.min(nr, n), schau: nr >= n, y: 0.055 + lagen * h, h, ort };
}

// === 3D: Teile, die sich bewegen ===========================================================================================
const blTeil3 = {
  seil: (b) => b.add(cyl3(0.013, 0.013, 1, 5), '#e2d3a8', { p: [0, 0.5, 0], mat: 'detail' }),
  eimer: (b) => { bhEimer(b, null, 0, -0.3, 0, 1.1); },
  eimerv: (b, st) => {
    bhEimer(b, null, 0, -0.3, 0, 1.1, '#cfc8ba');
    if (st === 0) for (const [x, r] of [[-0.03, 0.2], [0.03, -0.15], [0, 0.06]]) b.add(gmQ(0.035, 0.3, 0.06), '#d6b17c', ztQ(BAU3_BALKEN, { p: [x, -0.1, x * 0.6], r: [0, x * 9, r] }));
    else for (const [x, y, z, v] of [[-0.03, -0.17, 0.02, 0], [0.035, -0.12, -0.02, 1]]) bhBlock(b, null, st, x, y, z, v, 0.55, v * 0.8 + 0.3);
  },
  brett: (b) => { for (const [x, y, v] of [[0, 0, 0], [0.02, 0.036, 2]]) b.add(gmQ(0.13, 0.034, 1.12), BH_BRETT[v], ztQ(BAU3_BALKEN, { p: [x, y, 0.02 * v] })); },
  span: (b) => { for (let i = 0; i < 6; i++) b.add(gmQ(0.026, 0.01, 0.014), i % 2 ? '#f6e2ae' : '#e2be7c', { p: [(bhZ(i) - 0.5) * 0.16, (bhZ(i + 9) - 0.5) * 0.12, (bhZ(i + 5) - 0.5) * 0.12], r: [i, i * 2, i * 3], mat: 'grass' }); }
};
const blHol = (h, art, st) => ztTeil(h, 'bl' + art + (st == null ? '' : st), (b) => blTeil3[art](b, st));
const blSetz = (o, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); return o; };
const _blA = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _blB = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
// Seilstück zwischen zwei Punkten (Welt)
function blSeilstueck(h, x1, y1, z1, x2, y2, z2) {
  const o = blHol(h, 'seil');
  _blA.set(x2 - x1, y2 - y1, z2 - z1);
  const l = _blA.length();
  o.position.set(x1, y1, z1);
  o.quaternion.setFromUnitVectors(_blB.set(0, 1, 0), _blA.multiplyScalar(1 / Math.max(1e-4, l)));
  o.scale.set(1, l, 1);
}
// Punkt im Raum der Figur → Welt
const blWelt = (O, gr, x, y, z) => { const c = Math.cos(O.ry); const s = Math.sin(O.ry); return [O.x + (x * c + z * s) * gr, O.y + y * gr, O.z + (z * c - x * s) * gr]; };
// Welt → Raum der Figur
const blFig = (O, gr, x, y, z) => { const c = Math.cos(O.ry); const s = Math.sin(O.ry); const dx = (x - O.x) / gr; const dz = (z - O.z) / gr; return [dx * c - dz * s, (y - O.y) / gr, dx * s + dz * c]; };

// Haltung an ihrem Platz (für 3D und 2D gleich). P: sichtbarer Ort { x, y, z, ry } – der Maurer rückt nach, der Träger läuft.
// Liefert, was die beweglichen Teile brauchen; D.hit, D.klang: Zeit seit dem letzten Schlag und sein Geräusch
function blHaltung(a, t, sd, O, P, gr, D) {
  const T = t + sd * 3.1;
  const E = { X: O.pr.x * U3, Z: (O.pr.y - 0.25 * TILE) * U3 };
  const ziel = () => blFig(P, gr, E.X + O.P[0], O.P[1], E.Z + O.P[2]);
  if (O.k === 'buehne') {
    if (O.wz === 'kelle') blVerputzen3(a, t, sd, O);
    else {
      const S = E.S = blTakt(T, 3 + (Math.round(sd * 7) % 2), 0.6, 1.7);
      blHaemmern3(a, t, sd, { S, T: O.T, flach: 1 });
      D.hit = S.alt; D.klang = 'holz';
    }
  } else if (O.k === 'rahmen' || O.k === 'amboss') {
    const eisen = O.k === 'amboss';
    const S = E.S = blTakt(T, ...(eisen ? BL_TAKT.amboss : BL_TAKT.rahmen));
    blHaemmern3(a, t, sd, { S, T: ziel(), zange: eisen });
    D.hit = S.alt; D.klang = eisen ? 'eisen' : 'holz';
  } else if (O.k === 'saege') {
    const S = E.S = blSaegeStand(T);
    blSaegen3(a, t, sd, { S, T: ziel() });
    D.hit = S.an > 0.5 ? blRest(T / BL_SAEGE.takt, 1) * BL_SAEGE.takt : 9; D.klang = 'saege';
  } else if (O.k === 'mauer') {
    const M = E.M = blMauerStand(T, O.st);
    blMauerRuck(M, P);
    const o = { q: M.schau ? 0.94 : M.q, S: blFig(P, gr, E.X + M.ort(Math.min(M.n - 1, M.nr)), M.y, E.Z + 0.2), K: blFig(P, gr, E.X + BH_ORT.kuebel[0], BH_ORT.kuebel[1], E.Z + BH_ORT.kuebel[2]), V: blFig(P, gr, E.X + 0.58, 0.1, E.Z - 0.1) };
    blMauern3(a, t, sd, o);
    // der Stein, den er in der Hand hat
    if (!M.schau && M.q > BL_MAUER.greif && M.q < BL_MAUER.setz) E.stein = [...blWelt(P, gr, o.hand[0] - 0.05, o.hand[1] - 0.14, o.hand[2] + 0.07), 0.3 * (1 - blWeich((M.q - 0.56) / 0.1))];
    D.hit = M.q > BL_MAUER.klopf && M.q < BL_MAUER.fertig && !M.schau ? blRest((M.q - BL_MAUER.klopf) * BL_MAUER.d, 0.28) : 9; D.klang = 'stein';
  } else if (O.k === 'moertel') blRuehren3(a, T, 0, { E: ziel() });
  else if (O.k === 'tisch') blPolier3(a, t, sd, { wo: O.wo });
  else if (O.k === 'seil') {
    const S = E.S = blSeil(T);
    Object.assign(E, blEimer(O, S.h));
    blZiehen3(a, t, sd, { P: blFig(P, gr, ...E.R), l: E.l / gr, zug: S.zug });
    E.hand = blWelt(P, gr, 0, 0.5, 0.2);
    E.wx = 0.03 * Math.sin(t * 1.7 + sd) * (0.4 + S.h);
  } else if (O.k === 'holz') E.brett = blTragen(a, t, sd, O, P, gr, T);
  return E;
}
// Rolle, Höhe des Eimers und gezogenes Seil; h: 0 am Boden, 1 oben
function blEimer(O, h) {
  const G = O.G;
  const R = [O.X + G.kx, G.ky - 0.12, O.Z + G.za + 0.1];
  const l = (Math.min(G.y2 + 0.1, R[1] - 0.35) - 0.36) * h;
  return { R, y: 0.36 + l, l };
}
// er steht hinter dem Stein, den er gerade setzt, und rückt dazwischen nach; am Ende begutachtet er die Reihe
function blMauerRuck(M, P) {
  const steh = (k) => 0.62 * (M.ort(Math.min(M.n - 1, k)) + 0.14);
  const nach = blWeich((M.q - 0.92) / 0.08);
  P.x += M.schau ? steh(M.n - 1) * (1 - blWeich(M.q * 3)) + steh(0) * blWeich((M.q - 0.8) / 0.2) : steh(M.nr) + (M.nr + 1 < M.n ? (steh(M.nr + 1) - steh(M.nr)) * nach : 0);
  P.z -= M.schau ? 0.1 * Math.sin(Math.PI * M.q) : 0;
}
// Jubel, wenn alles steht: von der Bühne springt man vor das Gerüst. u: Sekunden seit dem letzten Handgriff
function blFreude(a, t, sd, P, gr, D, u) {
  const k = blWeich(u / 0.45);
  const oben = D.y > 0.1;
  Object.assign(P, { x: D.x, y: D.y * (1 - k) + (oben ? 0.5 * Math.sin(Math.PI * Math.min(1, u / 0.45)) : 0), z: D.z + (oben ? 0.75 * k : 0), ry: blDreh(D.ry, 0.2 * Math.sin(sd * 9), k) });
  P.y += blJubel3(a, t, sd) * gr;
}
// Träger mit Brett zwischen Holzstapel und Baustelle. Liefert die Lage des Bretts [x, y, z, Drehung um y, Neigung] oder null
function blTragen(a, t, sd, O, P, gr, T) {
  const W = O.weg;
  const S = blTrag(T, W);
  const [x, z, r] = blWegOrt(W, S.s);
  P.x = x; P.z = z;
  const vorn = (O.pr.y - 0.25 * TILE) * U3;
  // Blick: am Stapel zu ihm, am Ziel zur Baustelle, dazwischen in Laufrichtung
  const amStapel = vorn > W.P[0][1] ? 0.12 * Math.sign(O.pr.x * U3 - W.P[0][0]) : Math.PI;
  const amZiel = Math.PI;
  const e = W.P[W.P.length - 1];
  const boden = [e[0], 0.03, e[1] - 0.3, Math.PI / 2 + 0.1, 0];
  if (S.ph === 'hin' || S.ph === 'her') {
    const hin = S.ph === 'hin';
    const v = Math.min(1, S.d * 3, S.e * 3);
    P.ry = blDreh(hin ? amStapel : amZiel, hin ? r : r + Math.PI, blWeich(S.d / 0.45));
    P.ry = blDreh(P.ry, hin ? amZiel : amStapel, blWeich(1 - S.e / 0.4));
    const phi = (hin ? S.s : W.L - S.s) / (BL_TRAG.zyk * BL_MANN[3].gr);
    blGang3(a, t, sd, { phi, v, last: hin ? 1 : 0 });
    return hin ? blSchulter(P, gr, 0.014 * v * Math.cos(phi * 12.566 + 0.9)) : boden;
  }
  P.ry = S.ph === 'auf' ? amStapel : amZiel;
  return blHeben(a, t, sd, P, gr, S.ph === 'auf' ? S.k : 1 - S.k, S.ph === 'auf') || (S.ph === 'ab' ? boden : null);
}
const blSchulter = (P, gr, dy = 0) => [...blWelt(P, gr, 0.235, 0.93 + dy, 0.08), P.ry, -0.07];
// Bücken (0…0,45), hochheben (bis 1); beim Ablegen rückwärts. Vom Boden (quer vor ihm) auf die Schulter (längs)
function blHeben(a, t, sd, P, gr, k, auf) {
  const tief = k < 0.42 ? blWeich(k / 0.42) : 1 - blWeich((k - 0.42) / 0.45);
  const hoch = blWeich((k - 0.45) / 0.42);
  const y0 = auf ? 0.42 : 0.18;
  const fasst = k > 0.34;
  blBuecken3(a, t, sd, { k: tief, hoch: fasst ? hoch : 0, y: fasst ? y0 : y0 + (0.5 - y0) * (1 - tief), last: hoch });
  return fasst ? [...blWelt(P, gr, 0.235 * hoch, (y0 + 0.03) * (1 - hoch) + 0.93 * hoch, 0.42 * (1 - hoch) + 0.08 * hoch), P.ry + (Math.PI / 2) * (1 - hoch), 0] : null;
}

// Eine Figur an ihrem Platz: Haltung und alles, was dazugehört. D: gemerkter Zustand (blWer)
function blZeichne3(h, t, low, O, D) {
  const gr = BL.gr * BL_MANN[O.art].gr;
  const m = blModell3(O.art, O.wz, O.v);
  const w = fx3Own(h, 'bl' + (low ? 'L' : '') + m.key + ':' + BL.gen, () => twFigur3(m, low));
  const a = w.userData.tw;
  const sd = O.sd;
  // sichtbarer Ort; D.x … D.ry merkt ihn sich für den Jubel
  const P = { x: O.x, y: O.y, z: O.z, ry: O.ry };
  if (D.jubel != null) blFreude(a, t, sd, P, gr, D, t - D.jubel);
  else {
    const E = blHaltung(a, t, sd, O, P, gr, D);
    if (O.k === 'amboss' && !low && E.S.alt < 0.34) {
      const [X, Z] = [E.X + O.P[0], E.Z + O.P[2]];
      const u = E.S.alt / 0.34;
      ztGlow(h, X, O.P[1] + 0.05, Z + 0.04, 0.5 * (1 - u), '#ffb04a', 0.5 * (1 - u));
      for (let i = 0; i < 5; i++) { const w1 = i * 1.27 + E.S.k * 0.9; ztFunke(h, X + Math.cos(w1) * 0.34 * u, O.P[1] + 0.03 + (0.3 + 0.1 * (i % 3)) * u - 0.5 * u * u, Z + 0.05 + Math.sin(w1) * 0.24 * u, 0.11 * (1 - u * 0.7), i % 2 ? '#ffd27a' : '#ff8a34', 1 - u); }
    } else if (O.k === 'saege' && !low && E.S.an > 0.2) {
      for (let i = 0; i < 2; i++) { const u = blRest((t + sd * 3.1) / BL_SAEGE.takt + i * 0.5, 1); blSetz(blHol(h, 'span'), E.X + O.P[0] + 0.02, O.P[1] - 0.08 - 0.24 * u * u, E.Z + O.P[2] + 0.05 + 0.1 * u, u * 2, u * 3 + i, 0, (0.5 + 0.5 * u) * E.S.an); }
    } else if (O.k === 'mauer') {
      const M = E.M;
      const reihe = blReihe(M);
      if (reihe) blSetz(ztTeil(h, 'blreihe' + O.st + '_' + reihe, (b) => blReiheBau(b, O.st, reihe, M)), E.X, M.y, E.Z + 0.2);
      if (E.stein) blSetz(ztTeil(h, 'blstein' + O.st, (b) => blSteinBau(b, O.st)), E.stein[0], E.stein[1], E.stein[2], 0, E.stein[3], 0);
    } else if (O.k === 'seil') {
      // Eimer am Seil, er schwankt ein wenig; das andere Ende läuft über die Rolle zu den Händen und weiter zum Boden
      const [rx, ry, rz] = E.R;
      const q = O.G.sp * 0.07;
      blSetz(blHol(h, E.S.voll ? 'eimerv' : 'eimer', E.S.voll ? O.st : null), rx + q + E.wx, E.y, rz, 0, t * 0.2, E.wx * 2);
      blSeilstueck(h, rx + q, ry, rz, rx + q + E.wx, E.y - 0.02, rz);
      const H = E.hand;
      blSeilstueck(h, rx - q, ry, rz, H[0], H[1], H[2]);
      if (!low) blSeilstueck(h, H[0], H[1], H[2], H[0] - O.G.sp * 0.1, 0.01, H[2] + 0.12);
    } else if (O.k === 'holz' && E.brett) {
      const o = blHol(h, 'brett');
      blSetz(o, E.brett[0], E.brett[1], E.brett[2], 0, E.brett[3], 0);
      if (E.brett[4]) o.rotateX(E.brett[4]);
    }
  }
  const s = D.s;
  w.position.set(P.x, P.y, P.z);
  w.rotation.set(0, P.ry, 0);
  w.scale.setScalar(gr * s);
  if (!low) {
    const bl = fx3Own(h, 'blschatten', () => new THREE.Mesh(blobGeo(), blobMat()));
    bl.renderOrder = 2;
    bl.position.set(P.x, (O.y > 0 && D.jubel == null ? O.y : 0) + 0.018, P.z + 0.01);
    bl.scale.setScalar(0.27 * s);
  }
  if (D.jubel == null) { D.x = P.x; D.y = P.y; D.z = P.z; D.ry = P.ry; }
}
// gesetzte Steine der obersten Lage; der Stein in der Hand
const blReihe = (M) => M.fertig + (!M.schau && M.q >= BL_MAUER.setz ? 1 : 0);
const blReiheBau = (b, st, n, M) => { for (let k = 0; k < n; k++) bhBlock(b, null, st, M.ort(k), 0, 0, k * 2 + 1, 0.97, 0.03 * ((k * 2) % 3 - 1)); };
const blSteinBau = (b, st) => bhBlock(b, null, st, 0, -BH_STEIN[st][1] / 2, 0, 1, 0.97);
// Auf der Bühne mit der Kelle: Fugen verstreichen, dazwischen neuen Mörtel vom Brett nehmen
function blVerputzen3(a, t, sd, O) {
  const u = blRest(t + sd * 2, 4.6);
  const nimmt = blWeich((u - 3.2) / 0.3) * (1 - blWeich((u - 4.2) / 0.3));
  const B = a.bones;
  blStand3(a, t, sd, { ab: 0.03, li: BL_SCHLAG_LI, re: BL_SCHLAG_RE });
  const w = u * 3.4;
  const c = B[BH.chest].rotation;
  c.x += 0.07 + 0.05 * Math.sin(w);
  c.y = 0.16 * Math.cos(w) * (1 - nimmt) + 0.3 * nimmt;
  const [x, y, z] = O.T;
  blArm3(a, 1, (x - 0.02 + 0.13 * Math.cos(w)) * (1 - nimmt) + 0.02 * nimmt, (y + 0.12 + 0.15 * Math.sin(w)) * (1 - nimmt) + 0.62 * nimmt, (z - 0.24) * (1 - nimmt) + 0.2 * nimmt, [0.25, -0.1, 1], [0.5 * nimmt, 0.95, 0.1], 0.85, -0.6, -0.3);
  twHand3(a, 0, 0.2, 0.56, 0.24, 0.9, -0.5, -0.3);
  bzGriff3(a, 0, 0, 1, 0.1);
  blKopf3(a, -0.12 + 0.05 * Math.sin(w), 0.1 * Math.cos(w) + 0.2 * nimmt, 0.03);
}

// === Kommen, arbeiten, jubeln, gehen =======================================================================================
// da: Schlüssel des Platzes → { O, s Größe 0…1, ab Zeit des Erscheinens, jubel Zeit des Jubels, weg: geht }
Object.assign(BL, { da: new Map(), neu: 0, ton: 0, fertig: -9 });
const BL_JUBEL = 2.4;
// Wer ist gerade da? Für 3D und 2D gleich: sicht(O) – im Bild?, malen(O, D, k) – k: 0…1 beim Kommen und Gehen, sonst 0
function blWer(t, dt, sicht, malen) {
  const w = game.world;
  const da = BL.da;
  if (!w || !w.zg) { da.clear(); return; }
  if (BL.welt !== w) { da.clear(); BL.welt = w; }
  const p = game.player;
  const px = p ? p.x * U3 : 0;
  const pz = p ? p.y * U3 : 0;
  const L = [];
  const jobs = new Set();
  let krieg = false;
  for (let s = 0; s < w.zg.length; s++) {
    const g = w.zg[s];
    if (!g || !g.props) continue;
    // während eines Überfalls sind alle in Sicherheit
    if (typeof ZUL !== 'undefined' && ZUL && ZUL.s === s) { krieg = true; continue; }
    for (const O of blOrte(g)) {
      jobs.add(O.pr.job);
      if (!sicht(O)) continue;
      O.d = Math.hypot(O.x - px, O.z - pz);
      O.wert = O.rang + O.d * 0.35 - (da.has(O.key) ? 1.6 : 0);
      L.push(O);
    }
  }
  const max = BL_HOCH();
  if (L.length > max) { L.sort((a, b) => a.wert - b.wert); L.length = max; }
  const jetzt = new Set();
  for (const O of L) {
    jetzt.add(O.key);
    let D = da.get(O.key);
    if (!D) {
      // höchstens eine neue Figur alle 90 ms: ihr Körper wird beim ersten Mal erst gebaut
      if (t >= BL.neu || t < BL.neu - 1) { BL.neu = t + 0.09; da.set(O.key, D = { O, s: 0, ab: t }); } else continue;
    }
    D.O = O;
    D.jubel = null;
    D.weg = false;
  }
  for (const [key, D] of da) {
    const O = D.O;
    if (!jetzt.has(key)) {
      if (D.jubel == null && !D.weg) {
        // Baustelle fertig (und nicht nur verschoben): Jubel, sonst sofort weg
        const fertig = !jobs.has(O.pr.job) && !krieg && D.s > 0.5 && (t - BL.fertig < 1 || !(typeof ZBK !== 'undefined' && ZBK.an));
        if (fertig) D.jubel = t; else D.weg = true;
      }
      if (D.weg || t - D.jubel > BL_JUBEL || t < D.jubel) D.s -= dt * 5; else D.s = Math.min(1, D.s + dt * 3);
      if (D.s <= 0) { da.delete(key); continue; }
    } else D.s = Math.min(1, D.s + dt * 3.2);
    const alt = D.hit;
    const s0 = D.s;
    // kleiner Überschwung beim Erscheinen
    if (s0 < 1 && !D.weg && D.jubel == null) D.s = Math.sin(s0 * 1.9) / Math.sin(1.9);
    malen(O, D, s0 < 1 ? s0 : 0);
    D.s = s0;
    if (D.jubel == null && D.hit < alt && O.d < 6) blTon(t, D.klang, O.d);
  }
}
function blTick3(h, t, low) {
  blWer(t, Math.min(0.1, ZT_BILD.dt || 0.016), (O) => typeof v3InView !== 'function' || v3InView(O.x * TILE, O.z * TILE, 90), (O, D, k) => {
    // Staub beim Kommen und Gehen
    if (k && !low) for (let i = 0; i < 3; i++) ztRauch(h, (D.x == null ? O.x : D.x) + (i - 1) * 0.22 * (1.4 - k), (D.y || O.y) + 0.12 + 0.2 * k, (D.z == null ? O.z : D.z) + 0.12, 0.3 + 0.3 * k, '#d9cba8', 0.4 * Math.sin(Math.PI * k));
    blZeichne3(h, t, low, O, D);
  });
  if (!low && (V3.nightK || 0) > 0.05 && game.world && game.world.zg) blLicht3(h, t, game.world);
}
// Arbeitsgeräusche: leise, nur in der Nähe und nicht dauernd (9 s Arbeit, 16 s Ruhe)
const BL_TON = { holz: ['block', 1.25, 0.16], eisen: ['amboss', 1.12, 0.2], stein: ['treffer_stein', 1.5, 0.1], saege: ['schwung_leicht', 0.62, 0.07] };
function blTon(t, art, d) {
  const K = BL_TON[art];
  if (!K || t % 25 > 9 || (t < BL.ton && BL.ton - t < 1) || typeof anTon !== 'function') return;
  BL.ton = t + 0.24;
  anTon(K[0], { vol: K[2] * Math.max(0.15, 1 - d / 6.5), rate: K[1], vary: 0.06 });
}
// Laternen am Gerüst
function blLicht3(h, t, w) {
  for (const g of w.zg) {
    if (!g || !g.props) continue;
    for (const O of g.blL || []) if (O.k === 'seil') {
      const L = bhLaterne(O.G);
      const x = O.X + L[0];
      const z = O.Z + L[2];
      if (v3InView(x * TILE, z * TILE, 60)) ztGlow(h, x, L[1], z + 0.05, 1.5 + 0.1 * Math.sin(t * 7), '#ffb04a', 0.42 * V3.nightK);
    }
  }
}
if (typeof ztTuerme3 === 'function') {
  const _blTuerme3 = ztTuerme3;
  // eslint-disable-next-line no-global-assign
  ztTuerme3 = function (h, t, low) {
    _blTuerme3(h, t, low);
    if (BL.aus) return;
    try { blTick3(h, t, low); } catch (err) { BL.aus = true; console.warn('Bauleute:', err); }
  };
}
if (typeof zaFertigFunken === 'function') {
  const _blFunken = zaFertigFunken;
  // eslint-disable-next-line no-global-assign
  zaFertigFunken = function () { BL.fertig = typeof ZT_BILD !== 'undefined' && ZT_BILD.t != null ? ZT_BILD.t : -9; return _blFunken.apply(this, arguments); };
}
