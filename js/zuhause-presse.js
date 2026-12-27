'use strict';
// Zuhause, Teil 22: die Saftpresse (seit 16.68)
//   Bauteil zhpresse, 2 × 2 Kacheln: Spindelpresse mit Korb aus Holzstäben, Tisch mit Flaschen, Fass mit Zapfhahn, Kiste mit Möhren
// Rezepte, Fenster und Wirkung stehen in zuhause-saft.js. Mitte bei 0, vorn ist +z.
// Fest steht alles außer Spindel, Griff und Pressteller (saftSpindel3) und dem Saft im Kübel: die bewegen sich, wenn gepresst wird
// (saftLauf) – in 3D je Bild, in 2D aus ein paar fertigen Bildern (zuhause-bauleute2d.js malt sie aus dem 3D-Modell).
const SAFT3 = {
  boden: 0.105,                      // Oberkante des Podests
  presse: { x: -0.36, z: -0.24 },    // Achse der Spindel
  korb: { y: 0.36, h: 0.42, r: 0.3 },
  joch: 1.26,                        // Mitte des Querbalkens
  teller: [0.99, 0.7],               // Pressteller oben und ganz unten
  obst: [0.675, 0.79],               // Früchte im Korb: Boden und höchste Stelle, darunter wird gepresst
  kuebel: { x: -0.36, z: 0.44 },
  tisch: { x: 0.56, z: 0.02 },
  fass: { x: 0.52, z: -0.62 },
  kiste: { x: 0.5, z: 0.66 },
  korb2: { x: -0.78, z: 0.6 },
  dauer: 4.4,                        // Sekunden: drehen, auspressen, zurückdrehen
  c: '#ee7d1c'                       // Farbe im Kübel, solange noch nichts gepresst wurde
};
const SAFT_HOLZ = ['#b8844c', '#a57240', '#c69258', '#94653a'];
const saftH = (k) => SAFT_HOLZ[((k % 4) + 4) % 4];
const SAFT_EISEN = '#59606d';

// --- Kleinteile ------------------------------------------------------------------------------------------------------------
function saftMoehre(b, M, p, r, g = 1, kraut = 1) {
  const Q = ztLage(M, p, r);
  b.add(lathe3('saftmoehre', [[0, 0], [0.012, 0.012], [0.024, 0.09], [0.036, 0.19], [0.034, 0.215], [0.015, 0.228], [0, 0.228]], 8), '#f07f22', { parent: Q, s: g, mat: 'detail', top: '#ffa54a', topK: 0.35 });
  for (const y of [0.07, 0.13, 0.18]) b.add(cyl3(0.014 + y * 0.12, 0.013 + y * 0.12, 0.005, 7), '#cf6413', { parent: Q, p: [0, y * g, 0], s: g, mat: 'detail' });
  if (kraut) for (let i = 0; i < 5; i++) {
    const a = i * 1.257 + 0.4;
    b.add(ztSpitze(0.022, 0.012, 0.15), i % 2 ? '#5fae3f' : '#478f30', { parent: Q, p: [Math.cos(a) * 0.01 * g, 0.222 * g, Math.sin(a) * 0.01 * g], s: g, r: [Math.sin(a) * 0.42, 0, -Math.cos(a) * 0.42], mat: 'detail' });
  }
}
// Flasche mit Korken und Schild; f Saftfarbe
function saftFlasche(b, M, x, y, z, f, g = 1, dreh = 0) {
  const Q = ztLage(M, [x, y, z], [0, dreh, 0]);
  b.add(lathe3('saftflasche', [[0, 0], [0.05, 0], [0.058, 0.014], [0.058, 0.14], [0.046, 0.176], [0.021, 0.21], [0.02, 0.262], [0.028, 0.267], [0.028, 0.285], [0, 0.285]], 11), f, { parent: Q, s: g, shine: 1, top: lighter(f, 0.4), topK: 0.5 });
  b.add(cyl3(0.02, 0.018, 0.034, 7), '#c99a62', { parent: Q, p: [0, 0.3 * g, 0], s: g, mat: 'detail' });
  b.add(gmQ(0.066, 0.062, 0.012), '#f4ead2', { parent: Q, p: [0, 0.082 * g, 0.052 * g], s: g, mat: 'detail' });
  b.add(gmQ(0.03, 0.03, 0.006), darker(f, 0.12), { parent: Q, p: [0, 0.082 * g, 0.06 * g], s: g, r: [0, 0, 0.785], mat: 'detail' });
  // Glanzlicht am Glas
  b.add(gmQ(0.01, 0.09, 0.006), '#ffffff', { parent: Q, p: [-0.036 * g, 0.1 * g, 0.045 * g], s: g, mat: 'detail' });
}
// Glas mit Saft, oben schwimmt eine Scheibe
function saftGlas(b, M, x, y, z, f, g = 1) {
  b.add(lathe3('saftglas', [[0, 0], [0.03, 0], [0.042, 0.09], [0.046, 0.115], [0.04, 0.115], [0.036, 0.1], [0, 0.1]], 10), '#e4f2f6', { parent: M, p: [x, y, z], s: g, shine: 1 });
  b.add(cyl3(0.0455, 0.0345, 0.078, 10), f, { parent: M, p: [x, y + 0.052 * g, z], s: g, mat: 'detail' });
  b.add(cyl3(0.039, 0.039, 0.008, 10), lighter(f, 0.25), { parent: M, p: [x, y + 0.099 * g, z], s: g, mat: 'detail' });
}
// Dauben und Reifen eines offenen Gefäßes (Wanne, Kübel): r unten, R oben
function saftDauben(b, M, x, y, z, r, R, h, n, f0) {
  b.add(lathe3(`saftd${r},${R},${h}`, [[0, 0.004], [r - 0.012, 0.004], [R - 0.012, h - 0.006], [R - 0.034, h - 0.006], [r - 0.03, 0.03], [0, 0.03]], 18), darker(saftH(f0), 0.32), { parent: M, p: [x, y, z] });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const m = (r + R) / 2;
    const q = zuHash(i, f0 + 5);
    b.add(gmQ(+((2 * Math.PI * R) / n * 0.93).toFixed(3), +(h + q * 0.012).toFixed(3), 0.022), saftH(i + f0 + (q > 0.6 ? 1 : 0)), ztQ(BAU3_HOLZ, { parent: ztLage(M, [x + Math.sin(a) * m, y + h / 2, z + Math.cos(a) * m], [Math.atan2(R - r, h), a, 0]) }));
  }
}
const saftReif = (b, M, x, y, z, r, h = 0.036, f = SAFT_EISEN) => b.add(lathe3(`saftreif${r.toFixed(3)},${h}`, [[r - 0.012, 0], [r, 0], [r, h], [r - 0.012, h]], 20), f, { parent: M, p: [x, y, z], shine: 0.9 });

// --- Bauteile ---------------------------------------------------------------------------------------------------------------
function saftPodest(b, M) {
  for (const s of [-1, 0, 1]) gmBrett(b, M, 0.12, 0.075, 1.64, [s * 0.7, 0.036, 0], [0, 0, 0], '#6d4a2a');
  for (let i = 0; i < 8; i++) {
    const q = zuHash(i, 61);
    const z = -0.735 + i * 0.21;
    const f = saftH(i * 3 + (q > 0.5 ? 1 : 0));
    gmBrett(b, M, +(1.76 + q * 0.1).toFixed(2), 0.042, 0.2, [(q - 0.5) * 0.05, 0.08 + q * 0.008, z], [0, (q - 0.5) * 0.018, 0], darker(f, 0.1), { top: f, topK: 0.4 });
    for (const s of [-1, 1]) b.add(gmQ(0.022, 0.008, 0.022), '#4a4640', { parent: M, p: [s * 0.7 + (q - 0.5) * 0.04, 0.104 + q * 0.008, z], mat: 'detail' });
  }
}
function saftGestell(b, M) {
  const Q = ztLage(M, [SAFT3.presse.x, SAFT3.boden, SAFT3.presse.z]);
  const balken = (w, h, d, p, f, o) => b.add(ztKante(w, h, d), f, ztQ(BAU3_BALKEN, Object.assign({ parent: Q, p, shade: 0.2 }, o)));
  for (const s of [-1, 1]) {
    balken(0.13, 0.1, 0.72, [s * 0.48, 0.05, 0], '#7f5933');
    balken(0.11, 1.2, 0.11, [s * 0.48, 0.68, 0], '#9a6d3e');
    for (const q of [-1, 1]) ztStab(b, Q, [s * 0.48, 0.09, q * 0.29], [s * 0.48, 0.44, q * 0.045], 0.03, '#86602f', { kant: 1, o: ztQ(BAU3_HOLZ, {}) });
    // Eisenband und Bolzen, wo der Querbalken sitzt
    b.add(gmQ(0.125, 0.05, 0.125), SAFT_EISEN, { parent: Q, p: [s * 0.48, SAFT3.joch - 0.15, 0], shine: 0.9 });
    b.add(gmQ(0.125, 0.045, 0.125), SAFT_EISEN, { parent: Q, p: [s * 0.48, 0.34, 0], shine: 0.9 });
    b.add(sphere3(0.022, 6, 4), '#7c8492', { parent: Q, p: [s * 0.48, SAFT3.joch, 0.092], mat: 'detail' });
  }
  // Querbalken unten (trägt die Wanne) und oben (hält die Spindel)
  balken(0.98, 0.13, 0.2, [0, 0.225, 0], '#86602f');
  balken(1.24, 0.17, 0.17, [0, SAFT3.joch, 0], '#8d6236', { top: '#bd8c56', topK: 0.45 });
  for (const s of [-1, 1]) for (const [g, f] of [[1, '#d5a970'], [0.6, '#b98750'], [0.3, '#d5a970']]) b.add(gmQ(0.006, +(0.14 * g).toFixed(3), +(0.14 * g).toFixed(3)), f, { parent: Q, p: [s * (0.622 + (1 - g) * 0.004), SAFT3.joch, 0], mat: 'detail' });
  b.add(gmQ(0.21, 0.185, 0.186), SAFT_EISEN, { parent: Q, p: [0, SAFT3.joch, 0], shine: 0.9 });
  for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(sphere3(0.014, 5, 4), '#8d95a3', { parent: Q, p: [s * 0.075, SAFT3.joch + q * 0.06, 0.096], mat: 'detail' });
  b.add(cyl3(0.068, 0.08, 0.055, 6), '#727a88', { parent: Q, p: [0, SAFT3.joch + 0.115, 0], shine: 1 });
}
// Wanne mit Ausguss, Korb aus Stäben, darin das Obst
function saftKorb(b, M) {
  const K = SAFT3.korb;
  const Q = ztLage(M, [SAFT3.presse.x, SAFT3.boden, SAFT3.presse.z]);
  b.add(lathe3('saftwanne', [[0, 0], [0.4, 0], [0.435, 0.02], [0.45, 0.1], [0.42, 0.102], [0.405, 0.05], [0, 0.045]], 20), '#a5723f', ztQ(BAU3_HOLZ, { parent: Q, p: [0, 0.29, 0], shade: 0.25, top: '#c6935a', topK: 0.4 }));
  saftReif(b, Q, 0, 0.325, 0, 0.451);
  // Saft, der in der Wanne steht
  b.add(cyl3(0.408, 0.408, 0.01, 20), '#ea7a18', { parent: Q, p: [0, 0.35, 0], mat: 'detail' });
  // Ausguss nach vorn
  const A = ztLage(Q, [0, 0.33, 0.43], [0.16, 0, 0]);
  gmBrett(b, A, 0.1, 0.022, 0.2, [0, -0.02, 0.07], [0, 0, 0], '#8d6236');
  for (const s of [-1, 1]) gmBrett(b, A, 0.02, 0.055, 0.2, [s * 0.048, 0, 0.07], [0, 0, 0], '#b8844c');
  b.add(gmQ(0.072, 0.008, 0.19), '#f0a040', { parent: A, p: [0, -0.002, 0.072], mat: 'detail' });
  // Trester im Korb, darüber Obst
  b.add(cyl3(K.r - 0.025, K.r - 0.03, 0.3, 16), '#7a3a18', { parent: Q, p: [0, K.y + 0.15, 0] });
  b.add(cyl3(K.r - 0.03, K.r - 0.03, 0.02, 16), '#c8641e', { parent: Q, p: [0, K.y + 0.305, 0], mat: 'detail' });
  const n = 18;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    const q = zuHash(i, 23);
    b.add(gmQ(0.078, +(K.h + q * 0.02).toFixed(3), 0.024), saftH(i * 5 + (q > 0.55 ? 1 : 0)), ztQ(BAU3_HOLZ, { parent: Q, p: [Math.sin(a) * K.r, K.y + K.h / 2 + q * 0.01, Math.cos(a) * K.r], r: [0, a, 0], top: '#d9ad74', topK: 0.5 }));
  }
  for (const y of [0.07, 0.31]) saftReif(b, Q, 0, K.y + y, 0, K.r + 0.026, 0.042);
  // Schloss am Reifen
  for (const y of [0.09, 0.33]) b.add(gmQ(0.07, 0.056, 0.03), '#7c8492', { parent: Q, p: [0.12, K.y + y, 0.305], r: [0, 0.38, 0], shine: 1 });
}
// Möhren und Äpfel, die noch gepresst werden: Ursprung auf der Achse am Boden des Obstes, der Teller drückt sie flach (scale.y)
function saftObst3(b) {
  const M = placeAt(0, 0, 0);
  const oben = 0.015;
  for (const [x, z, ry, rz] of [[-0.1, 0.12, 0.3, 1.35], [0.09, 0.16, 2.2, 1.45], [0.02, -0.12, 1.2, 1.4]]) saftMoehre(b, M, [x + Math.cos(ry) * 0.1, oben + 0.012, z - Math.sin(ry) * 0.1], [0, ry, rz], 0.95, 0);
  for (const [x, z, f, g] of [[-0.17, 0.02, '#d8362c', 0.062], [0.17, 0.02, '#f0b02e', 0.058], [0.0, 0.05, '#e8582e', 0.055], [-0.05, 0.2, '#f0b02e', 0.05], [0.16, -0.14, '#d8362c', 0.055]]) {
    b.add(sphere3(1, 9, 7), f, { parent: M, p: [x, oben + g * 0.6, z], s: [g, g * 0.92, g], mat: 'detail', top: lighter(f, 0.3), topK: 0.45 });
    b.add(gmQ(0.008, 0.03, 0.008), '#5a3a1e', { parent: M, p: [x, oben + g * 1.5, z], r: [0.2, 0, 0.3], mat: 'detail' });
  }
}
const saftTellerY = (u) => SAFT3.teller[0] + (SAFT3.teller[1] - SAFT3.teller[0]) * u;
// wie flach das Obst schon ist (1 wie hineingelegt)
const saftFlach = (u) => Math.max(0.16, Math.min(1, (saftTellerY(u) - SAFT3.obst[0]) / (SAFT3.obst[1] - SAFT3.obst[0])));
// Alles, was sich dreht: Ursprung auf der Achse in Höhe des Tellers
function saftSpindel3(b) {
  const M = placeAt(0, 0, 0);
  const lang = SAFT3.joch + 0.12 + (SAFT3.teller[0] - SAFT3.teller[1]) - SAFT3.teller[0] + 0.12;
  // Pressteller: zwei Hälften mit Klötzen darauf
  b.add(cyl3(0.262, 0.262, 0.045, 18), '#a57240', ztQ(BAU3_HOLZ, { parent: M, p: [0, 0.022, 0], top: '#cf9c62', topK: 0.5 }));
  b.add(gmQ(0.5, 0.006, 0.012), '#5d3f22', { parent: M, p: [0, 0.047, 0], mat: 'detail' });
  for (const s of [-1, 1]) b.add(ztKante(0.075, 0.05, 0.44), '#8d6236', ztQ(BAU3_BALKEN, { parent: M, p: [s * 0.12, 0.07, 0], top: '#b8844c', topK: 0.4 }));
  b.add(ztKante(0.34, 0.05, 0.1), '#7f5933', ztQ(BAU3_BALKEN, { parent: M, p: [0, 0.115, 0] }));
  // Gewinde
  const P = [[0, 0.1]];
  for (let y = 0.12; y < lang - 0.02; y += 0.04) P.push([0.044, y], [0.033, y + 0.02]);
  P.push([0.036, lang], [0, lang]);
  b.add(lathe3('saftgewinde', P, 9), '#7e8694', { parent: M, shine: 1, shade: 0.2 });
  // Kopf mit Querstange
  b.add(lathe3('saftkopf', [[0, 0], [0.05, 0], [0.066, 0.03], [0.066, 0.075], [0.045, 0.1], [0.02, 0.118], [0, 0.118]], 10), SAFT_EISEN, { parent: M, p: [0, lang - 0.01, 0], shine: 1 });
  ztStab(b, M, [-0.42, lang + 0.042, 0], [0.42, lang + 0.042, 0], 0.024, '#b8844c', { seg: 8 });
  for (const s of [-1, 1]) {
    b.add(sphere3(0.042, 9, 7), '#8d6236', { parent: M, p: [s * 0.425, lang + 0.042, 0], s: [1.15, 1, 1], top: '#c69258', topK: 0.4 });
    b.add(cyl3(0.031, 0.031, 0.03, 9), SAFT_EISEN, { parent: M, p: [s * 0.1, lang + 0.042, 0], r: [0, 0, Math.PI / 2], shine: 1 });
  }
}
function saftKuebel(b, M) {
  const { x, z } = SAFT3.kuebel;
  const y = SAFT3.boden;
  saftDauben(b, M, x, y, z, 0.125, 0.16, 0.2, 12, 1);
  saftReif(b, M, x, y + 0.03, z, 0.143, 0.028);
  saftReif(b, M, x, y + 0.135, z, 0.163, 0.028);
  for (const s of [-1, 1]) b.add(gmQ(0.03, 0.06, 0.03), '#8d6236', { parent: M, p: [x + s * 0.155, y + 0.215, z], mat: 'detail' });
  // Henkel, nach hinten umgelegt
  b.add(torus3(0.152, 0.009, Math.PI, 4, 10), '#6d7482', { parent: M, p: [x, y + 0.222, z], r: [-1.15, 0, 0], mat: 'detail' });
}
// Saftspiegel im Kübel: bei Höhe 0, wird in der Höhe verschoben
const saftSpiegel3 = (f) => (b) => {
  b.add(cyl3(0.138, 0.13, 0.012, 14), darker(f, 0.06), { p: [0, 0, 0], mat: 'detail' });
  b.add(gmQ(0.07, 0.004, 0.016), lighter(f, 0.45), { p: [-0.055, 0.008, 0.045], r: [0, 0.7, 0], mat: 'detail' });
};
function saftTisch(b, M) {
  const T = SAFT3.tisch;
  const Q = ztLage(M, [T.x, SAFT3.boden, T.z], [0, -0.03, 0]);
  const h = 0.4;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(ztKante(0.055, h, 0.055), '#7f5933', ztQ(BAU3_HOLZ, { parent: Q, p: [sx * 0.24, h / 2, sz * 0.22] }));
  for (const s of [-1, 1]) gmBrett(b, Q, 0.5, 0.05, 0.03, [0, h - 0.05, s * 0.23], [0, 0, 0], '#86602f');
  for (let k = 0; k < 4; k++) gmBrett(b, Q, 0.62, 0.036, 0.142, [(zuHash(k, 9) - 0.5) * 0.02, h + 0.012, -0.222 + k * 0.148], [0, 0, 0], saftH(k * 3 + 1), { top: lighter(saftH(k * 3 + 1), 0.12), topK: 0.4 });
  // Läufer in Blau und Weiß, hängt vorn über
  for (let k = 0; k < 5; k++) {
    const f = k % 2 ? '#f3ede0' : '#4a78b4';
    b.add(gmQ(0.052, 0.008, 0.6), f, { parent: Q, p: [-0.104 + k * 0.052, h + 0.035, 0.005], mat: 'detail' });
    b.add(gmQ(0.052, 0.11, 0.008), f, { parent: Q, p: [-0.104 + k * 0.052, h - 0.018, 0.31], mat: 'detail' });
  }
  const y = h + 0.032;
  // die Säfte: hinten in einer Reihe, davor zwei gefüllte Gläser und ein Brett mit angeschnittener Frucht
  [['#f0912e', -0.23], ['#8cc63f', -0.115], ['#f2738c', 0.0], ['#d63a2e', 0.115], ['#9b5de5', 0.23]].forEach(([f, x], i) => saftFlasche(b, Q, x, y, -0.17 + (i % 2) * 0.03, f, 1.06, (zuHash(i, 3) - 0.5) * 0.7));
  saftGlas(b, Q, -0.17, y, 0.1, '#f0912e', 1.1);
  saftGlas(b, Q, -0.05, y, 0.17, '#f2738c', 1.1);
  gmBrett(b, Q, 0.23, 0.02, 0.17, [0.16, y + 0.01, 0.12], [0, 0.22, 0], '#d8ab70');
  for (const [x, z, k] of [[0.11, 0.1, 0], [0.19, 0.15, 1]]) {
    b.add(lathe3('safthalb', [[0, 0], [0.03, 0.006], [0.045, 0.028], [0.046, 0.04], [0, 0.04]], 10), '#f4a62a', { parent: Q, p: [x, y + 0.02, z], r: [k ? 0.5 : 0, 0, 0], mat: 'detail' });
    b.add(cyl3(0.038, 0.038, 0.006, 10), k ? '#ffe08a' : '#ffd25a', { parent: Q, p: [x, y + 0.063 + (k ? -0.004 : 0), z + (k ? 0.018 : 0)], r: [k ? 0.5 : 0, 0, 0], mat: 'detail' });
  }
  b.add(gmQ(0.1, 0.008, 0.02), '#dfe6ee', { parent: Q, p: [0.2, y + 0.026, 0.07], r: [0, 0.5, 0], mat: 'detail' });
  b.add(gmQ(0.055, 0.014, 0.018), '#5a3822', { parent: Q, p: [0.265, y + 0.028, 0.035], r: [0, 0.5, 0], mat: 'detail' });
}
// liegendes Fass auf einem Bock, der Zapfhahn zeigt nach vorn
function saftFass(b, M) {
  const F = SAFT3.fass;
  const Q = ztLage(M, [F.x, SAFT3.boden, F.z]);
  for (const s of [-1, 1]) {
    gmBrett(b, Q, 0.52, 0.07, 0.06, [0, 0.035, s * 0.15], [0, 0, 0], '#7f5933');
    for (const q of [-1, 1]) ztStab(b, Q, [q * 0.23, 0.05, s * 0.15], [q * 0.13, 0.2, s * 0.15], 0.026, '#86602f', { kant: 1, o: ztQ(BAU3_HOLZ, {}) });
  }
  const L = ztLage(Q, [0, 0.36, -0.26], [Math.PI / 2, 0, 0]);
  b.add(lathe3('saftfass', [[0, 0.02], [0.18, 0.02], [0.185, 0], [0.205, 0], [0.24, 0.14], [0.252, 0.26], [0.24, 0.38], [0.205, 0.52], [0.185, 0.52], [0.18, 0.5], [0, 0.5]], 18), '#a5723f', ztQ(BAU3_HOLZ, { parent: L, shade: 0.12 }));
  // Dauben als dunkle Fugen, Reifen
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; b.add(gmQ(0.008, 0.36, 0.006), '#6d4a2a', { parent: L, p: [Math.sin(a) * 0.249, 0.26, Math.cos(a) * 0.249], r: [0, a, 0], mat: 'detail' }); }
  for (const [y, r] of [[0.05, 0.222], [0.16, 0.247], [0.33, 0.25], [0.44, 0.226]]) saftReif(b, L, 0, y, 0, r, 0.034);
  // Deckel aus Brettern, Hahn mit Griff
  for (let k = 0; k < 4; k++) gmBrett(b, Q, 0.084, k === 0 || k === 3 ? 0.24 : 0.34, 0.014, [-0.129 + k * 0.086, 0.36, 0.246], [0, 0, 0], saftH(k * 3 + 2));
  ztStab(b, Q, [0, 0.27, 0.24], [0, 0.265, 0.36], 0.02, '#c8963c', { seg: 8, o: { shine: 1 } });
  ztStab(b, Q, [0, 0.265, 0.345], [0, 0.2, 0.352], 0.016, '#c8963c', { seg: 7, o: { shine: 1 } });
  ztStab(b, Q, [0, 0.28, 0.32], [0, 0.34, 0.32], 0.01, '#c8963c', { seg: 6, o: { shine: 1 } });
  b.add(gmQ(0.075, 0.02, 0.022), '#8d6236', { parent: Q, p: [0, 0.346, 0.32], mat: 'detail' });
  // Zeichen auf dem Deckel: ein Tropfen
  b.add(lathe3('safttropfen', [[0, 0], [0.028, 0.012], [0.034, 0.034], [0.02, 0.068], [0, 0.098]], 9), '#e8842a', { parent: Q, p: [0, 0.385, 0.252], s: [1, 1, 0.22], mat: 'detail' });
}
// Kiste mit Möhren
function saftKiste(b, M) {
  const K = SAFT3.kiste;
  const Q = ztLage(M, [K.x, SAFT3.boden, K.z], [0, 0.08, 0]);
  const [w, d, h] = [0.58, 0.3, 0.2];
  b.add(gmQ(w - 0.04, 0.09, d - 0.04), '#4f3a22', { parent: Q, p: [0, 0.06, 0] });
  for (let j = 0; j < 2; j++) {
    const y = 0.055 + j * 0.1;
    for (const s of [-1, 1]) {
      gmBrett(b, Q, w, 0.084, 0.022, [0, y, s * d / 2], [0, 0, (zuHash(j, s + 4) - 0.5) * 0.02], saftH(j * 3 + s + 1));
      gmBrett(b, Q, 0.022, 0.084, d - 0.02, [s * (w / 2 - 0.01), y, 0], [0, 0, 0], saftH(j + s + 2));
    }
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) gmBrett(b, Q, 0.04, h + 0.02, 0.04, [sx * (w / 2 - 0.035), h / 2, sz * (d / 2 - 0.028)], [0, 0, 0], '#86602f');
  for (let i = 0; i < 9; i++) {
    const q = zuHash(i, 31);
    const x = -0.21 + (i % 5) * 0.105 + (i > 4 ? 0.05 : 0);
    // liegen schräg übereinander, das Kraut schaut nach hinten heraus
    saftMoehre(b, Q, [x, 0.13 + (i > 4 ? 0.055 : 0) + q * 0.02, 0.1 - (i > 4 ? 0.02 : 0)], [-1.22 - q * 0.18, (q - 0.5) * 0.5, 0], 1.02, 1);
  }
}
// Laterne am Querbalken, Zwiebelzopf, Eimer mit Tomaten, Gras am Rand
// Grasbüschel am Podest: x, z, Größe, Farbe
const SAFT_GRAS = [[-0.93, 0.82, 0.2, '#6fa343'], [0.94, 0.3, 0.17, '#5f9438'], [0.9, 0.86, 0.19, '#7cb04c'], [-0.95, -0.3, 0.18, '#5f9438'], [0.96, -0.72, 0.2, '#6fa343'], [-0.2, 0.87, 0.14, '#7cb04c']];
function saftBeiwerk(b, M, ohneGras) {
  const Q = ztLage(M, [SAFT3.presse.x, SAFT3.boden, SAFT3.presse.z]);
  fwLaterne(b, ztDreh(ztLage(Q, [0.6, SAFT3.joch - 0.22, 0]), Math.PI / 2), 0, 0, 0);
  // Kräuterbund am anderen Ende
  zwStab(b, Q, [-0.57, SAFT3.joch - 0.08, 0.1], [-0.57, SAFT3.joch - 0.2, 0.11], 0.006, '#d9c79a', { mat: 'detail' });
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9;
    b.add(ztSpitze(0.05, 0.03, 0.2), i % 2 ? '#7fae4a' : '#5c8f37', { parent: Q, p: [-0.57 + Math.cos(a) * 0.018, SAFT3.joch - 0.19, 0.11 + Math.sin(a) * 0.018], r: [Math.PI + Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3], mat: 'detail' });
  }
  fwKorb(b, ztLage(M, [0, SAFT3.boden, 0]), SAFT3.korb2.x, SAFT3.korb2.z, 1.05, 0.5, ['#d8362c', '#e8582e', '#c92f38']);
  if (!ohneGras) for (const [x, z, s, f] of SAFT_GRAS) gmBuschel(b, M, x, 0.005, z, s, f);
}
function saftPresse3(b, M, ohneGras) {
  saftPodest(b, M);
  saftGestell(b, M);
  saftKorb(b, M);
  saftKuebel(b, M);
  saftTisch(b, M);
  saftFass(b, M);
  saftKiste(b, M);
  saftBeiwerk(b, M, ohneGras);
}
// Spindel und Saft in Ruhe (Bild im Laden, Stück in der Hand, Karte)
function saftStill3(b, M) {
  const teil = (bau, m) => { const c = new Bake3(false); bau(c); b.addTemplate(c.raw(), new THREE.Matrix4().multiplyMatrices(M, m)); };
  teil(saftSpindel3, ztLage(placeAt(0, 0, 0), [SAFT3.presse.x, SAFT3.boden + SAFT3.teller[0], SAFT3.presse.z], [0, 0.42, 0]));
  teil(saftObst3, ztLage(placeAt(0, 0, 0), [SAFT3.presse.x, SAFT3.boden + SAFT3.obst[0], SAFT3.presse.z]));
  teil(saftSpiegel3(SAFT3.c), ztLage(placeAt(0, 0, 0), [SAFT3.kuebel.x, saftSpiegelY(SAFT_AN.voll), SAFT3.kuebel.z]));
}
if (typeof PROP3 !== 'undefined') PROP3.zhpresse = (b, M) => saftPresse3(b, zwM(M));

// === Pressen: der Ablauf ===================================================================================================
// Eine Pressung dauert SAFT3.dauer Sekunden: Der Griff dreht sich in fünf halben Runden, der Teller sinkt, vorn läuft der Saft in den
// Kübel, dann dreht sich alles zurück. Nur zum Ansehen: Der Saft liegt schon im Vorrat (zuhause-saft.js)
const SAFT_AN = { seit: -99, c: SAFT3.c, alt: SAFT3.c, dann: '', voll: 0.65, aus: false, aus2: false };
const saftUhr = () => performance.now() / 1000;
const saftGlatt = (k) => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
function saftStart(c) {
  // läuft sie gerade, kommt der nächste Kübel gleich danach (höchstens einer wartet)
  if (SAFT_AN.seit > 0 && saftUhr() - SAFT_AN.seit < SAFT3.dauer - 0.1) { SAFT_AN.dann = c || SAFT3.c; return; }
  SAFT_AN.dann = '';
  SAFT_AN.alt = SAFT_AN.c;
  SAFT_AN.c = c || SAFT3.c;
  SAFT_AN.seit = saftUhr();
}
// Stand nach T Sekunden: u wie weit unten (0–1), w Drehung des Griffs, s Strahl am Ausguss (0–1), k Füllung des Kübels (0–1), c Farbe
function saftLauf(T) {
  const A = SAFT_AN;
  if (!(T >= 0) || T >= SAFT3.dauer) return { an: false, u: 0, w: 0.42, s: 0, k: T >= SAFT3.dauer && A.seit > 0 ? 1 : A.voll, c: A.c };
  let u;
  if (T < 2.5) {
    // fünf Züge, jeder kurz angesetzt
    const q = T / 0.5;
    const i = Math.floor(q);
    u = (i + (q - i) * 0.3 + saftGlatt(q - i) * 0.7) / 5;
  } else u = T < 2.85 ? 1 : 1 - saftGlatt((T - 2.85) / (SAFT3.dauer - 2.95));
  const s = saftGlatt((T - 0.35) / 0.4) * (1 - saftGlatt((T - 2.75) / 0.7));
  // der Kübel wird erst ausgekippt, dann läuft er voll
  const k = T < 0.35 ? (A.seit > 0 ? 1 - saftGlatt(T / 0.3) : 0) : saftGlatt((T - 0.5) / 2.7);
  return { an: true, u, w: 0.42 + u * Math.PI * 5, s, k, c: T < 0.35 ? A.alt : A.c };
}
// Gepresst wird nur daheim: beim Besuch steht die Presse still
const saftStand = (g) => {
  if (!(typeof zuMeinS === 'function' && game.world && game.world.zg && game.world.zg[zuMeinS()] === g)) return saftLauf(-1);
  if (SAFT_AN.dann && saftUhr() - SAFT_AN.seit >= SAFT3.dauer) saftStart(SAFT_AN.dann);
  return saftLauf(saftUhr() - SAFT_AN.seit);
};
const saftSpiegelY = (k) => SAFT3.boden + 0.045 + 0.115 * k;

// === 3D: Spindel, Saft und Laterne je Bild =================================================================================
const saftStrahl3 = (f) => (b) => b.add(lathe3('saftstrahl', [[0, 0], [0.013, 0], [0.016, 0.3], [0.024, 1], [0, 1]], 7), f, { mat: 'detail', top: lighter(f, 0.25), topK: 0.6 });
const saftTropfen3 = (f) => (b) => b.add(sphere3(0.017, 6, 5), f, { s: [1, 1.35, 1], mat: 'detail', top: lighter(f, 0.4), topK: 0.5 });
function saftTick3(h, t, low) {
  const w = game.world;
  if (!w || !w.zg) return;
  for (const g of w.zg) {
    const pr = g && g.props.find((q) => q.type === 'zhpresse');
    if (!pr || (typeof v3InView === 'function' && !v3InView(pr.x, pr.y, 140))) continue;
    const L = saftStand(g);
    const x = pr.x * U3;
    const z = (pr.y - 0.25 * TILE) * U3;
    const rot = pr.rot || 0;
    const [cs, sn] = [Math.cos(rot), Math.sin(rot)];
    const teil = (name, bau, a, y, c, ry) => {
      const o = ztTeil(h, name, bau);
      o.position.set(x + a * cs + c * sn, y, z + c * cs - a * sn);
      o.rotation.set(0, rot + ry, 0);
      o.scale.setScalar(1);
      return o;
    };
    const P = SAFT3.presse;
    const K = SAFT3.kuebel;
    teil('saftspindel', saftSpindel3, P.x, SAFT3.boden + saftTellerY(L.u), P.z, L.w);
    teil('saftobst', saftObst3, P.x, SAFT3.boden + SAFT3.obst[0], P.z, 0).scale.y = saftFlach(L.u);
    const spiegel = saftSpiegelY(L.k);
    if (L.k > 0.02) teil('saftspiegel' + L.c, saftSpiegel3(L.c), K.x, spiegel, K.z, 0);
    // Strahl vom Ausguss: fällt nach vorn in den Kübel, wabert ein wenig
    const [ay, az] = [0.375, 0.375];
    if (L.s > 0.03) {
      const d = L.s * (0.86 + 0.14 * Math.sin(t * 21));
      const o = teil('saftstrahl' + L.c, saftStrahl3(L.c), P.x, spiegel, az + 0.05, 0);
      o.scale.set(0.5 + d * 0.9, ay - spiegel, 0.5 + d * 0.9);
      o.rotation.x = -0.16;
      if (!low) for (let i = 0; i < 4; i++) {
        const q = (t * 2.3 + i * 0.25) % 1;
        const a = zuHash(Math.floor(t * 2.3 + i * 0.25) * 4 + i, 7) * 6.283;
        const p = teil('safttropfen' + L.c, saftTropfen3(L.c), K.x + Math.cos(a) * 0.13 * q, spiegel + 0.02 + 0.34 * q * (1 - q) * d, K.z + Math.sin(a) * 0.13 * q, 0);
        p.scale.setScalar(0.45 + 0.55 * (1 - q));
      }
    } else if (!low && !L.an) {
      // ab und zu löst sich ein Tropfen
      const q = (t * 0.36 + (pr.x % 7) * 0.1) % 1;
      if (q < 0.14) {
        const v = q / 0.14;
        const o = teil('safttropfen' + L.c, saftTropfen3(L.c), P.x, ay - 0.01 - (ay - spiegel) * Math.max(0, v - 0.35) ** 2 * 2.36, az + 0.05, 0);
        o.scale.setScalar(0.5 + Math.min(1, v * 2.6) * 0.6);
      }
    }
    if (low) continue;
    // fertig: es blitzt kurz über dem Kübel
    const T = L.an ? saftUhr() - SAFT_AN.seit : -1;
    if (T > 2.9 && T < 4) for (let i = 0; i < 4; i++) {
      const q = (T - 2.9 - i * 0.12) / 0.7;
      if (q <= 0 || q >= 1) continue;
      const a = i * 1.7 + 0.6;
      ztFunke(h, x + (K.x + Math.cos(a) * 0.14) * cs + (K.z + 0.05) * sn, 0.34 + 0.3 * q + 0.05 * i, z + (K.z + 0.05) * cs - (K.x + Math.cos(a) * 0.14) * sn, 0.2 * Math.sin(q * Math.PI), lighter(L.c, 0.5), Math.sin(q * Math.PI));
    }
    const nacht = V3.nightK || 0;
    if (nacht > 0.05) {
      const p = 0.5 + 0.3 * Math.sin(t * 8.1) + 0.2 * Math.sin(t * 15.3);
      ztGlow(h, x + 0.41 * cs - 0.24 * sn, 1.145, z - 0.24 * cs - 0.41 * sn, 1.3, '#ffae4a', (0.44 + 0.1 * p) * nacht);
    }
  }
}
if (typeof ztTuerme3 === 'function') {
  const _saftTuerme3 = ztTuerme3;
  // eslint-disable-next-line no-global-assign
  ztTuerme3 = function (h, t, low) {
    _saftTuerme3(h, t, low);
    if (SAFT_AN.aus) return;
    try { saftTick3(h, t, low); } catch (err) { SAFT_AN.aus = true; console.warn('Saftpresse:', err); }
  };
}

// === 3D: Schatten am Boden =================================================================================================
if (typeof PROP_CASTER3 !== 'undefined') PROP_CASTER3.zhpresse = [0, 0.01, 0];
function saftWirft3(out, x, z, rot) {
  const r = Math.round((rot || 0) / (Math.PI / 2)) & 3;
  const O = (px, pz) => { const [a, c] = zuUm(px, pz, r); return [x + a, z + c]; };
  const K = 0.42;
  const S3 = ([px, y, pz]) => { const [a, c] = O(px, pz); return [a + SUN_DX * y, c + SUN_DZ * y]; };
  const huelle = (L) => shdBox3(out, L.map(S3), 0, K);
  const stab = (a, c, w) => shdSeg3(out, ...S3(a), ...S3(c), w * 0.5, K);
  const kasten = (px, pz, a, c, y0, y1) => { const L = []; for (const sx of [-a, a]) for (const sz of [-c, c]) L.push([px + sx, y0, pz + sz], [px + sx, y1, pz + sz]); huelle(L); };
  const rund = (px, pz, q, y0, y1) => huelle([...ztVieleck(px, pz, q, 8).map(([a, c]) => [a, y0, c]), ...ztVieleck(px, pz, q, 8).map(([a, c]) => [a, y1, c])]);
  const P = SAFT3.presse;
  const b = SAFT3.boden;
  kasten(0, 0, 0.9, 0.82, 0, b);
  shdBox3(out, ztViereck(...O(0, 0), r & 1 ? 0.82 : 0.9, r & 1 ? 0.9 : 0.82), 0, 0.3, 0.07);
  for (const s of [-1, 1]) stab([P.x + s * 0.48, b, P.z], [P.x + s * 0.48, b + SAFT3.joch, P.z], 0.12);
  kasten(P.x, P.z, 0.62, 0.09, b + SAFT3.joch - 0.09, b + SAFT3.joch + 0.09);
  rund(P.x, P.z, 0.44, b + 0.29, b + 0.4);
  rund(P.x, P.z, 0.33, b + 0.36, b + 0.8);
  stab([P.x, b + 0.8, P.z], [P.x, b + 1.85, P.z], 0.09);
  stab([P.x - 0.38, b + 1.85, P.z + 0.17], [P.x + 0.38, b + 1.85, P.z - 0.17], 0.06);
  rund(SAFT3.kuebel.x, SAFT3.kuebel.z, 0.16, b, b + 0.2);
  kasten(SAFT3.tisch.x, SAFT3.tisch.z, 0.31, 0.3, b + 0.36, b + 0.46);
  kasten(SAFT3.tisch.x, SAFT3.tisch.z - 0.16, 0.27, 0.05, b + 0.46, b + 0.72);
  rund(SAFT3.fass.x, SAFT3.fass.z, 0.25, b + 0.1, b + 0.6);
  kasten(SAFT3.kiste.x, SAFT3.kiste.z, 0.3, 0.16, b, b + 0.26);
  rund(SAFT3.korb2.x, SAFT3.korb2.z, 0.18, b, b + 0.2);
}
if (typeof shadowCasters === 'function') {
  const _saftEcken = shadowCasters;
  // eslint-disable-next-line no-global-assign
  shadowCasters = function (x0, y0, x1, y1) {
    const out = _saftEcken(x0, y0, x1, y1);
    const w = game.world;
    if (w && w.zg) for (const g of w.zg) {
      const pr = g && g.props.find((q) => q.type === 'zhpresse');
      if (!pr) continue;
      const [x, z] = [pr.x * U3, pr.y * U3 - 0.25];
      if (x < x0 - 3 || x > x1 + 3 || z < y0 - 3 || z > y1 + 3) continue;
      const r = Math.round((pr.rot || 0) / (Math.PI / 2)) & 3;
      for (const [px, pz, h, R, k] of [[SAFT3.presse.x, SAFT3.presse.z, 0.75, 0.62, 0.36], [SAFT3.tisch.x, -0.25, 0.4, 0.55, 0.32]]) {
        const [a, c] = zuUm(px, pz, r);
        out.push(x + a + SUN_DX * h, z + c + SUN_DZ * h, R, k, x + a, z + c, R * 0.6, k * 0.6);
      }
    }
    return out;
  };
}
if (typeof shadeCasters3 === 'function' && typeof shdBox3 === 'function') {
  const _saftWerfer = shadeCasters3;
  // eslint-disable-next-line no-global-assign
  shadeCasters3 = function (x0, y0, x1, y1) {
    const out = _saftWerfer(x0, y0, x1, y1);
    const w = game.world;
    if (w && w.zg) for (const g of w.zg) {
      const pr = g && g.props.find((q) => q.type === 'zhpresse');
      if (!pr) continue;
      const [x, z] = [pr.x * U3, pr.y * U3 - 0.25];
      if (x > x0 - 3 && x < x1 + 3 && z > y0 - 3 && z < y1 + 3) saftWirft3(out, x, z, pr.rot);
    }
    return out;
  };
}

// === 2D ====================================================================================================================
// In Ruhe ein Bild (Laden, Hand, Karte, Welt). Beim Pressen das Bild ohne Spindel, darüber die Spindel in vierzig Stellungen: Was davon
// hinter Balken und Korb steckt, lässt der Zeichner weg (Tiefe des Gestells wird einmal gemerkt).
const SAFT2D = { roh: null, tief: new Map(), schritte: 40, F: { k: 1.28, g: 1.02, dy: 3 } };
const saftMat = (q) => zqMat(q, { k: q & 1 ? 1.15 : SAFT2D.F.k, g: SAFT2D.F.g, dy: SAFT2D.F.dy, w: 0 });
function saftRoh() {
  if (!SAFT2D.roh) {
    const eins = placeAt(0, 0, 0);
    SAFT2D.roh = {
      alles: b2Roh((b) => saftPresse3(b, eins, true)).R, still: b2Roh((b) => saftStill3(b, eins)).R,
      vorn: b2Roh((b) => { saftGestell(b, eins); saftKorb(b, eins); }).R, spindel: b2Roh(saftSpindel3).R, obst: b2Roh(saftObst3).R
    };
  }
  return SAFT2D.roh;
}
const saftBild = (q, leer) => b2Bild('p:zhpresse:' + (leer ? 'leer' : '') + ':r' + q, () => [{ R: saftRoh().alles, M: saftMat(q) }].concat(leer ? [] : [{ R: saftRoh().still, M: saftMat(q) }]));
// Spindel und Obst in Stellung i von 0 (oben) bis 40 (unten)
function saftSpindelBild(q, i) {
  const S = 6;
  const u = i / SAFT2D.schritte;
  let G = SAFT2D.tief.get(q);
  if (!G) {
    // Rahmen: jede Stellung passt hinein
    const rand = b2Rand([[0, 0], [1, 0.8], [0, 1.57], [1, 2.4]].map(([v, w]) => ({ R: saftRoh().spindel, M: saftMat(q).multiply(ztLage(placeAt(0, 0, 0), [SAFT3.presse.x, SAFT3.boden + saftTellerY(v), SAFT3.presse.z], [0, w, 0])) })));
    b2Raster([{ R: saftRoh().vorn, M: saftMat(q), nur: true }], rand, S);
    SAFT2D.tief.set(q, G = { rand, tief: b2Raster.tief });
  }
  return getSprite('saftspindel:' + q + ':' + i, G.rand, (ctx) => {
    const P = SAFT3.presse;
    const M = saftMat(q).multiply(ztLage(placeAt(0, 0, 0), [P.x, SAFT3.boden + saftTellerY(u), P.z], [0, 0.42 + u * Math.PI * 5, 0]));
    const O = saftMat(q).multiply(ztLage(placeAt(0, 0, 0), [P.x, SAFT3.boden + SAFT3.obst[0], P.z])).multiply(new THREE.Matrix4().makeScale(1, saftFlach(u), 1));
    ctx.drawImage(b2Raster([{ R: saftRoh().spindel, M }, { R: saftRoh().obst, M: O }], G.rand, S, G.tief), G.rand.x, G.rand.y, G.rand.w, G.rand.h);
  });
}
// Ort im Modell → Punkt neben pr.x, pr.y
function saftOrt2(q, x, y, z) {
  const e = saftMat(q).elements;
  return b2Punkt(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
}
// Saft im Kübel: nur, was über den vorderen Rand hinweg zu sehen ist
function saftSpiegel2(ctx, pr, q, L) {
  const K = SAFT3.kuebel;
  const [kx, ky] = saftOrt2(q, K.x, saftSpiegelY(L.k), K.z);
  if (L.k > 0.02) {
    const ry = 4.2 * (q & 1 ? 0.69 : 0.77);
    const [rx, rand] = saftOrt2(q, K.x, SAFT3.boden + 0.2, K.z);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(pr.x + rx, pr.y + rand, 4.2, ry, 0, 0, 7);
    ctx.clip();
    ctx.fillStyle = L.c;
    ctx.beginPath();
    ctx.ellipse(pr.x + kx, pr.y + ky, 4.2, ry, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  return [kx, ky];
}
function saftMalen2(ctx, pr, L) {
  const q = zqViertel(pr.rot || 0);
  const mal = (sp) => { const b = sp.bounds; ctx.drawImage(sp.img, pr.x + b.x, pr.y + b.y, b.w, b.h); };
  mal(saftBild(q, true));
  mal(saftSpindelBild(q, Math.round(L.u * SAFT2D.schritte)));
  // Saft im Kübel, Strahl und Spritzer; von hinten verdeckt sie die Wanne
  if (q !== 2) {
    const P = SAFT3.presse;
    const [kx, ky] = saftSpiegel2(ctx, pr, q, L);
    if (L.s > 0.03) {
      const [ax, ay] = saftOrt2(q, P.x, 0.385, 0.38);
      ctx.strokeStyle = L.c;
      ctx.lineCap = 'round';
      ctx.lineWidth = 0.8 + 0.9 * L.s;
      ctx.beginPath();
      ctx.moveTo(pr.x + ax, pr.y + ay);
      ctx.quadraticCurveTo(pr.x + (ax * 0.25 + kx * 0.75), pr.y + ay + 0.4, pr.x + kx, pr.y + ky);
      ctx.stroke();
      ctx.strokeStyle = lighter(L.c, 0.4);
      ctx.lineWidth = 0.6;
      ctx.stroke();
      const t = saftUhr();
      ctx.fillStyle = lighter(L.c, 0.2);
      for (let i = 0; i < 4; i++) {
        const v = (t * 2.3 + i * 0.25) % 1;
        const a = zuHash(Math.floor(t * 2.3 + i * 0.25) * 4 + i, 7) * 6.283;
        ctx.fillRect(pr.x + kx + Math.cos(a) * 5 * v - 0.7, pr.y + ky - 14 * v * (1 - v) * L.s - 0.7, 1.4, 1.4);
      }
    }
  }
}
// Gras am Rand gleich ins Bild gemalt (als Teil des Stücks bekäme jeder Halm einen dicken Umriss)
function saftGras2(ctx, pr, q, vorn) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const [x, z, s, f] of SAFT_GRAS) {
    const [ox, oy] = saftOrt2(q, x * 1.03, 0, z * 1.03);
    const [, my] = saftOrt2(q, 0, 0, 0);
    if (oy >= my !== vorn) continue;
    for (let i = 0; i < 5; i++) {
      const n = (i - 2) * 0.42;
      const l = s * (30 + 9 * zuHash(i, x * 31 + z * 7));
      ctx.strokeStyle = i % 2 ? lighter(f, 0.14) : darker(f, 0.12);
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(pr.x + ox + n * 2.2, pr.y + oy);
      ctx.quadraticCurveTo(pr.x + ox + n * 3, pr.y + oy - l * 0.6, pr.x + ox + n * 6.5, pr.y + oy - l);
      ctx.stroke();
    }
  }
  ctx.restore();
}
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.zhpresse = (ctx, pr) => { const sp = saftBild(zqViertel((pr && pr.rot) || 0)); const b = sp.bounds; ctx.drawImage(sp.img, b.x, b.y, b.w, b.h); };
  PROP_BOUNDS.zhpresse = { x: -36, y: -72, w: 72, h: 88 };
}
if (typeof propSprite === 'function') {
  const _saftPropSprite = propSprite;
  // eslint-disable-next-line no-global-assign
  propSprite = function (pr) {
    return pr && pr.type === 'zhpresse' ? saftBild(zqViertel(pr.rot || 0)) : _saftPropSprite.apply(this, arguments);
  };
}
if (typeof drawWorldObject === 'function') {
  const _saftDraw = drawWorldObject;
  // eslint-disable-next-line no-global-assign
  drawWorldObject = function (ctx, o) {
    if (o.worldObj !== 'prop' || o.prop.type !== 'zhpresse' || SAFT_AN.aus2) return _saftDraw.apply(this, arguments);
    const pr = o.prop;
    if (SAFT_AN.dann && saftUhr() - SAFT_AN.seit >= SAFT3.dauer) saftStart(SAFT_AN.dann);
    const T = saftUhr() - SAFT_AN.seit;
    let r;
    if (T >= 0 && T < SAFT3.dauer) {
      try {
        softShadow(ctx, pr.x + 3, pr.y - 4, 31, 15, 0.3);
        saftGras2(ctx, pr, zqViertel(pr.rot || 0), false);
        saftMalen2(ctx, pr, saftLauf(T));
      } catch (err) { SAFT_AN.aus2 = true; console.warn('Saftpresse 2D:', err); }
    } else {
      softShadow(ctx, pr.x + 3, pr.y - 4, 31, 15, 0.3);
      saftGras2(ctx, pr, zqViertel(pr.rot || 0), false);
      r = _saftDraw.apply(this, arguments);
      // was zuletzt gepresst wurde, steht noch im Kübel
      const q = zqViertel(pr.rot || 0);
      if (SAFT_AN.seit > 0 && q !== 2) saftSpiegel2(ctx, pr, q, saftLauf(T));
    }
    saftGras2(ctx, pr, zqViertel(pr.rot || 0), true);
    // Laterne am Querbalken
    const [lx, ly] = saftOrt2(zqViertel(pr.rot || 0), 0.4, 1.13, -0.24);
    glow(ctx, pr.x + lx, pr.y + ly, 9, '#ffcf6a', 0.3 + 0.06 * Math.sin(game.time * 4));
    return r;
  };
}
