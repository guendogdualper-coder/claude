'use strict';
// Harpyien (seit 16.86): Vogelfrauen, deren Arme Flügel sind – Oberarm, Unterarm und Hand mit einzeln gelegten Schwung- und
// Deckfedern. Sieben „Fächerstrahlen“ je Flügel (HAR.feder) drehen die Federn für sich: So fächern sie sich im Abschlag auf,
// schieben sich beim Aufschlag zusammen und liegen beim Landen übereinander wie beim echten Vogel.
//
// Bauplan: Rumpf (harRumpf3), Federkleid, Flügel (harFluegel3), Vogelbeine mit Knie, Ferse und Zehen (harBein3), Fächerschwanz,
// Kopf je Art (HAR_KOPF3: Haube, Eule, Kamm, Schweif, Falke). Eintrag über harReg3 in GMO3 (js/mobs3d.js).
// Bewegung: harAnim3 (def.lauf in bossAnim3). Ohne Gegner landet sie, faltet die Flügel, putzt sich und ruckt mit dem Kopf;
// mit Gegner steht sie rüttelnd in der Luft, schlägt Böen und tritt aus der Nähe mit den Krallen zu.

// Knochen: 0–6 wie BB3, 7–12 Flügelarme (bsArmB3), 13–18 Schenkel, Schiene, Lauf (bsLegB3), 19–21 Schwanz
const HAR = { schwanz: 19, faecher: 22, zehen: 24, schopf: 28, halb: 29, feder: 31, n: 45 };
const HAR_J3 = { hipY: 0.95, spineY: 1.07, chestY: 1.2, shY: 1.4, shX: 0.165, neckY: 1.47, headY: 1.57, headZ: 0.02, jawY: 1.645, jawZ: 0.045 };
const HAR_BEIN3 = { H: [0.095, 0.92, 0], K: [0.122, 0.72, 0.125], A: [0.12, 0.4, -0.075], F: [0.126, 0.058, 0.03] };
const HAR_ARM3 = { S: [0.165, 1.4, -0.03], E: [0.385, 1.295, -0.07], W: [0.64, 1.455, -0.045], T: [0.885, 1.425, -0.045] };
// Lage entlang des Arms (0 Schulter … 1 Handspitze): Ellbogen und Handgelenk; Fächerstrahlen mit Winkel (Grad in der Flügelebene,
// 0 = nach außen, −90 = zum Schwanz) ausgebreitet und gefaltet und mit Federlänge
const HAR_EW = [0.3, 0.62];
const HAR_FS = [0.12, 0.33, 0.47, 0.59, 0.66, 0.83, 1];
const HAR_FA = [-98, -94, -89, -81, -69, -41, -11];
const HAR_FZ = [-99, -97, -96, -95, -95, -94, -93];
const HAR_FL = [0.42, 0.47, 0.49, 0.52, 0.6, 0.72, 0.64];
const HAR_ELTERN = [0, 1, 1, 1, 2, 2, 2];
// Querschnitte des Rumpfs [Höhe, Mitte z, halbe Breite, vorn, hinten]
const HAR_RUMPF3 = {
  frau: [[0.78, -0.01, 0.045, 0.04, 0.05], [0.83, -0.01, 0.118, 0.095, 0.112], [0.92, -0.005, 0.158, 0.124, 0.14], [1.01, 0, 0.143, 0.113, 0.118], [1.1, 0.004, 0.124, 0.107, 0.095], [1.2, 0.01, 0.138, 0.134, 0.1], [1.3, 0.012, 0.166, 0.152, 0.114], [1.38, 0.006, 0.178, 0.132, 0.116], [1.44, 0, 0.158, 0.1, 0.104], [1.49, 0, 0.1, 0.074, 0.084], [1.54, 0.006, 0.058, 0.054, 0.06], [1.6, 0.014, 0.047, 0.044, 0.05]],
  vogel: [[0.76, -0.02, 0.05, 0.045, 0.055], [0.82, -0.02, 0.122, 0.1, 0.12], [0.93, -0.01, 0.172, 0.148, 0.156], [1.06, 0, 0.19, 0.178, 0.152], [1.19, 0.01, 0.196, 0.192, 0.146], [1.31, 0.012, 0.188, 0.178, 0.136], [1.41, 0.008, 0.158, 0.14, 0.124], [1.49, 0.008, 0.128, 0.118, 0.114], [1.57, 0.018, 0.112, 0.106, 0.11], [1.62, 0.028, 0.098, 0.092, 0.098], [1.68, 0.04, 0.05, 0.05, 0.05]]
};
BGW_FT3[8] = [0, 0.1, 0.24, 0.38, 0.52, 0.66, 0.79, 0.91, 1];

const harTab3 = (T, s) => { let j = 0; while (j < 5 && s > HAR_FS[j + 1]) j++; const t = bwKlemm((s - HAR_FS[j]) / (HAR_FS[j + 1] - HAR_FS[j]), 0, 1); return T[j] + (T[j + 1] - T[j]) * t; };
// Maße des Flügels je Art: Arm als Kurve, Vorderkante (Spannhaut zwischen Schulter und Handgelenk), Richtung und Länge der Federn
function harMass3(C) {
  if (C.mass3) return C.mass3;
  const k = C.spann || 1, S = HAR_ARM3.S, q = (p) => bsAdd3(S, bsAdd3(p, S, -1), k), E = q(HAR_ARM3.E), W = q(HAR_ARM3.W), T = q(HAR_ARM3.T), [e, w] = HAR_EW;
  const K = new THREE.CatmullRomCurve3([S, E, W, T].map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), v = new THREE.Vector3();
  const arm = (s) => { K.getPoint(bwKlemm(s < e ? s / e / 3 : s < w ? (1 + (s - e) / (w - e)) / 3 : (2 + (s - w) / (1 - w)) / 3, 0, 1), v); return [v.x, v.y, v.z]; };
  const kante = (s) => { if (s >= w) { const p = arm(s); return [p[0], p[1] + 0.014 * k, p[2]]; } const t = s / w, p = bsLerp3(S, W, t), h = Math.sin(t * Math.PI); return [p[0], p[1] + 0.018 + 0.024 * h, p[2] + 0.02 * h]; };
  const richt = (s) => { const a = harTab3(C.faecherA || HAR_FA, s) * Math.PI / 180; return bgwNorm3([Math.cos(a), Math.sin(a), -0.13]); };
  const lang = (s) => harTab3(C.federL || HAR_FL, s) * k * (C.lang || 1);
  return (C.mass3 = { S, E, W, T, k, arm, kante, richt, lang });
}

function harSkelett3(C) {
  const J = HAR_J3, M = harMass3(C), L = [], k = (i, pos, parent, halb) => { L[i] = halb ? { pos, parent, halb } : { pos, parent }; };
  k(0, [0, 0, 0], -1);
  k(BB3.pelvis, [0, J.hipY, 0], 0);
  k(BB3.spine, [0, J.spineY, 0], 1);
  k(BB3.chest, [0, J.chestY, 0], 2);
  k(BB3.neck, [0, J.neckY, 0], 3);
  k(BB3.head, [0, J.headY, J.headZ], 4);
  k(BB3.jaw, [0, J.jawY, J.jawZ], 5);
  for (const sx of [1, -1]) {
    const m = (v) => [sx * v[0], v[1], v[2]], [o, u, h] = bsArmB3(sx), [th, sh, ft] = bsLegB3(sx), q = sx > 0 ? 0 : 1, B = HAR_BEIN3;
    k(o, m(M.S), BB3.chest);
    k(u, m(M.E), o);
    k(h, m(M.W), u);
    k(th, m(B.H), BB3.pelvis);
    k(sh, m(B.K), th);
    k(ft, m(B.A), sh);
    k(HAR.zehen + q * 2, m(B.F), ft);
    k(HAR.zehen + q * 2 + 1, m(B.F), ft);
    k(HAR.faecher + q, [0, 0.95, -0.1], HAR.schwanz);
    k(HAR.halb + q, m(M.S), BB3.chest, o);
    HAR_FS.forEach((s, i) => k(HAR.feder + q * 7 + i, m(M.arm(s)), [o, u, h][HAR_ELTERN[i]]));
  }
  k(HAR.schwanz, [0, 0.95, -0.1], BB3.pelvis);
  k(HAR.schwanz + 1, [0, 0.77, -0.2], HAR.schwanz);
  k(HAR.schwanz + 2, [0, 0.6, -0.3], HAR.schwanz + 1);
  k(HAR.schopf, [0, 1.72, -0.03], BB3.head);
  return L;
}

// Federfarbe: Ober- und Unterseite, Querbinden (o.band Anzahl), dunkle oder helle Spitze, heller Kiel
function harFarbe3(C, o = {}) {
  const a = new THREE.Color(o.col || C.feather), u = new THREE.Color(o.unten || C.featherB), b = new THREE.Color(o.bandCol || C.band), e = new THREE.Color(o.tip || C.featherTip), w = new THREE.Color('#ffffff');
  const n = o.band || 0, kr = o.kraft == null ? 0.75 : o.kraft, sp = o.spitze == null ? 0.8 : o.spitze, ab = o.ab == null ? 0.72 : o.ab, hell = o.hell || 1, ph = o.ph || 0;
  return (t, i, seite, c) => {
    c.copy(seite > 0 ? a : u);
    if (n) c.lerp(b, kr * (seite > 0 ? 1 : 0.6) * hautStufe3(-0.2, 0.7, -Math.cos(BGW_TAU * (t * n + ph))) * hautStufe3(0.05, 0.25, t));
    c.lerp(e, sp * hautStufe3(ab, 1, t));
    if (!i) c.lerp(w, 0.13);
    c.multiplyScalar(hell * (i ? 0.95 : 1.05) * (0.78 + 0.22 * hautStufe3(0, 0.3, t)));
  };
}

// Punkt auf dem Rumpf: Höhe y, Winkel a (0 vorn, + links), k Abstand; dazu Richtung nach unten und Normale
function harAuf3(R, y, a, k = 1) {
  const ca = Math.cos(a), f = mkrTab3(R, y, 3), h = mkrTab3(R, y, 4);
  return [Math.sin(a) * mkrTab3(R, y, 2) * k, y, mkrTab3(R, y, 1) + ca * (h + (f - h) * hautStufe3(0.2, 0.8, 0.5 + 0.5 * ca)) * k];
}
function harOrt3(R, y, a, k) {
  const p = harAuf3(R, y, a, k), q = harAuf3(R, y - 0.02, a, k), s = harAuf3(R, y, a + 0.06, k), d = bgwNorm3([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), w = [s[0] - p[0], s[1] - p[1], s[2] - p[2]];
  let n = bgwNorm3([d[1] * w[2] - d[2] * w[1], d[2] * w[0] - d[0] * w[2], d[0] * w[1] - d[1] * w[0]]);
  if (n[0] * Math.sin(a) + n[2] * Math.cos(a) < 0) n = [-n[0], -n[1], -n[2]];
  return { p, d, n };
}
const _harG = Array.from({ length: 4 }, () => [0, 0]);
// Gewichte des Rumpfs nach der Höhe; an den Schultern ein Teil vom halben Oberarm
function harGew3(x, y) {
  const G = _harG, a = hautStufe3(0.99, 1.12, y), b = hautStufe3(1.12, 1.25, y), k = 0.85 * hautStufe3(1.53, 1.62, y), n = hautStufe3(1.43, 1.54, y) - k, h = 0.55 * hautStufe3(0.09, 0.17, Math.abs(x)) * hautStufe3(1.24, 1.38, y) * (1 - hautStufe3(1.43, 1.54, y));
  if (k > 0) { G[0][0] = BB3.head; G[0][1] = k; G[1][1] = 0; G[2][1] = 0; G[3][0] = BB3.neck; G[3][1] = n; return G; }
  G[0][0] = y < 1.12 ? BB3.pelvis : x > 0 ? HAR.halb : HAR.halb + 1;
  G[0][1] = y < 1.12 ? 1 - a : h;
  G[1][0] = BB3.spine; G[1][1] = a * (1 - b);
  G[2][0] = BB3.chest; G[2][1] = b * (1 - n) * (1 - h);
  G[3][0] = BB3.neck; G[3][1] = n;
  return G;
}

function harRumpf3(Q) {
  const { A, id, C, fern } = Q, R = Q.R = HAR_RUMPF3[C.vogel ? 'vogel' : 'frau'], y1 = R[R.length - 1][0], y0 = R[0][0], ber = y1 - y0;
  const ruecken = new THREE.Color(C.feather), brust = new THREE.Color(C.brust), haut = new THREE.Color(C.skin), hd = new THREE.Color(darker(C.skin, 0.3));
  const pt = (v, k) => harAuf3(R, y1 - ber * v, k * BGW_TAU), n = fern ? 11 : 15, m = fern ? 9 : 13;
  A(mkrRinge3(id + ':rumpf', n, m, pt, (c, v, k) => {
    const y = y1 - ber * v, h = hautStufe3(-0.15, 0.55, Math.cos(k * BGW_TAU));
    c.copy(ruecken).lerp(brust, h).multiplyScalar(0.72 + 0.1 * h);
    if (!C.vogel && y > 1.47) c.lerp(y > 1.55 ? hd : haut, hautStufe3(1.485, 1.51, y));
  }, (v, k) => harGew3(pt(v, k)[0], y1 - ber * v), () => 0, 0.06), null, { ao: 0, noShadow: true, mat: 'face' });
  if (!fern) A(mkrRinge3(id + ':rumpfschatten', 6, 7, pt, (c) => c.set('#000000'), (v, k) => harGew3(pt(v, k)[0], y1 - ber * v), () => 0, 0), null, { mat: 'shadow', ao: 0 });
  // --- Federkleid: Reihen kleiner Federn wie Dachziegel, vorn hell mit dunkler Sperberung, hinten in der Rückenfarbe ---
  const rnd = (i, q) => bkoZufall3(i * 5 + q * 23 + 3), reihen = C.vogel ? (fern ? 7 : 10) : fern ? 6 : 8, oben = C.vogel ? 1.6 : 1.45, unten = fern ? 0.9 : 0.93;
  bgwGefieder3(A, id + ':kleid', (E) => {
    for (let r = reihen - 1; r >= 0; r--) {
      const y = oben - ((oben - unten) * r) / (reihen - 1), mm = fern ? 12 : 16;
      for (let i = 0; i < mm; i++) {
        const a = ((i + (r % 2) / 2) / mm) * BGW_TAU, q = harOrt3(R, y, a, 1.0), h = hautStufe3(-0.15, 0.55, Math.cos(a)), z = rnd(i, r), ab = fern ? 0.2 : 0.16;
        const col = mixColor(C.feather, C.brust, h), band = mixColor(C.band, C.brustBand || C.feather, h);
        bgwFeder3(E, q.p, [q.d[0] + q.n[0] * ab, q.d[1] + q.n[1] * ab, q.d[2] + q.n[2] * ab], q.n, (fern ? 0.18 : 0.13 + 0.02 * z) * (C.vogel ? 1.12 : 1), fern ? 0.06 : 0.041, {
          m: 3, leicht: fern, zwei: 0, krumm: 0.12, spitz: C.spitzkleid || 0.15, gew: (t) => harGew3(q.p[0], y - 0.08 * t),
          farbe: harFarbe3(C, { col, tip: h > 0.5 ? C.brustTip || C.brust : C.featherTip, bandCol: band, band: fern ? 0 : 1.45, ph: 0.06, kraft: C.sperber == null ? 0.62 : C.sperber, spitze: 0.45, ab: 0.8, hell: 0.9 + 0.16 * z })
        });
      }
    }
    // Hüftfedern: decken den Übergang vom Rumpf zur Federhose
    for (const [r, y, l] of fern ? [[0, 0.965, 0.23], [1, 1.035, 0.21]] : [[0, 0.95, 0.2], [1, 1.0, 0.19], [2, 1.05, 0.17]]) { const mm = fern ? 12 : 16; for (let i = 0; i < mm; i++) {
      const a = ((i + (r % 2) / 2) / mm) * BGW_TAU, q = harOrt3(R, y, a, 1.03), h = hautStufe3(-0.15, 0.55, Math.cos(a)), s = Math.abs(Math.sin(a)), z = rnd(i, r + 31), col = mixColor(C.feather, C.brust, h);
      bgwFeder3(E, q.p, [q.n[0] * (0.3 + 0.12 * s), -1, q.n[2] * 0.3 + 0.05], q.n, l * (0.92 + 0.16 * z) * (1 + 0.15 * s), fern ? 0.06 : 0.044, { m: 3, leicht: fern, zwei: 0, krumm: 0.16, spitz: 0.3, farbe: harFarbe3(C, { col, tip: h > 0.5 ? C.brustTip || C.brust : C.featherTip, bandCol: mixColor(C.band, C.brustBand || C.feather, h), band: fern ? 0 : 1.45, ph: 0.06, kraft: C.sperber == null ? 0.62 : C.sperber, spitze: 0.45, ab: 0.8, hell: 0.92 + 0.16 * z }), gew: (t) => { const u = 0.55 * hautStufe3(0.1, 1, t), w = hautStufe3(-0.05, 0.05, q.p[0]); return [[BB3.pelvis, 1 - u], [BB3.thL, u * w], [BB3.thR, u * (1 - w)]]; } });
    } }
  }, { mat: 'face' });
}

// Halskrause, Schulterfedern (halten das Gelenk verdeckt)
function harKragen3(Q) {
  const { A, id, C, R, fern } = Q, rnd = (i, q) => bkoZufall3(i * 7 + q * 31 + 11);
  if (!C.vogel) bgwGefieder3(A, id + ':krause', (E) => {
    const nz = fern ? 13 : 17;
    for (const [r, l, y] of fern ? [[0, 0.2, 1.485]] : [[0, 0.21, 1.455], [1, 0.16, 1.48], [2, 0.11, 1.5]]) for (let i = 0; i < nz; i++) {
      const a = ((i + r * 0.33) / nz) * BGW_TAU, q = harOrt3(R, y, a, 1.02), s = Math.abs(Math.sin(a)), v = Math.max(0, Math.cos(a)), z = rnd(i, r);
      bgwFeder3(E, q.p, [Math.sin(a) * (0.8 + 0.3 * s), -0.75 - 0.15 * v, Math.cos(a) * 0.85], [q.n[0] * 0.5, 1, q.n[2] * 0.5], l * (0.93 + 0.14 * z) * (C.krauseL || 1), fern ? 0.046 : 0.036, { m: 3, leicht: fern, zwei: fern || r ? 0 : 1, krumm: 0.32, spitz: 0.45, farbe: harFarbe3(C, { col: r === 1 ? C.krause2 || C.featherB : r || fern ? C.krause || C.feather : mixColor(C.feather, C.brust, hautStufe3(-0.15, 0.55, Math.cos(a))), tip: r || fern ? C.featherTip : mixColor(C.featherTip, C.brust, hautStufe3(-0.15, 0.55, Math.cos(a))), spitze: r ? 0.75 : 0.3, ab: 0.5, hell: 0.94 + 0.12 * z }), gew: (t) => harGew3(q.p[0] * (1 + t), Math.max(1.36, y - 0.1 * t)) });
    }
  });
  for (const sx of [1, -1]) bgwGefieder3(A, id + ':schulter' + sx, (E) => {
    const hs = HAR.halb + (sx > 0 ? 0 : 1), [ob] = bsArmB3(sx), M = harMass3(C);
    for (const [r, l, y] of fern ? [[0, 0.25, 1.385], [1, 0.21, 1.44]] : [[0, 0.24, 1.38], [1, 0.22, 1.42], [2, 0.18, 1.455]]) { const mm = fern ? 8 : 10; for (let i = 0; i < mm; i++) {
      // von vorn über die Schulter nach hinten
      const a = 0.9 + (1.95 * i) / (mm - 1), z = rnd(i, r + 5), c = Math.cos(a), s = Math.sin(a), k = 1.03 - 0.02 * r, v = hautStufe3(0.25, 0.7, c), p = [sx * (0.112 + 0.07 * s) * k, y - 0.03 * v, 0.004 + 0.118 * c * k - 0.02];
      bgwFeder3(E, p, [sx * (0.42 * s + 0.12), -1, 0.32 * c - 0.1], [sx * s, 0.35, c], l * (0.92 + 0.16 * z) * (1 - 0.35 * v), fern ? 0.052 : 0.038, { m: 3, leicht: fern, zwei: 0, krumm: 0.16, spitz: 0.3, farbe: harFarbe3(C, { col: mixColor(C.deck || C.feather, C.brust, 0.9 * v), tip: mixColor(C.featherTip, C.brust, v), spitze: 0.5, ab: 0.6, hell: 0.95 + 0.14 * z }), gew: (t) => { const h = 0.5 + 0.2 * t, o = 0.25 * t; return [[BB3.chest, 1 - h - o], [hs, h], [ob, o]]; } });
    } }
  }, { mat: 'face' });
}

function harFluegel3(Q, sx) {
  const { A, id, C, fern } = Q, M = harMass3(C), q = sx > 0 ? 0 : 1, [ob, ub, hb] = bsArmB3(sx), hs = HAR.halb + q, f0 = HAR.feder + q * 7, m = (v) => [sx * v[0], v[1], v[2]], [e, w] = HAR_EW, k = M.k;
  const armG = (s) => { const a = hautStufe3(e - 0.05, e + 0.05, s), b = hautStufe3(w - 0.045, w + 0.045, s), h = 0.7 * (1 - hautStufe3(0.02, 0.13, s)); return [[hs, h], [ob, (1 - a) * (1 - h)], [ub, a * (1 - b)], [hb, b]]; };
  const fedG = (s) => { let j = 0; while (j < 5 && s > HAR_FS[j + 1]) j++; const t = bwKlemm((s - HAR_FS[j]) / (HAR_FS[j + 1] - HAR_FS[j]), 0, 1); return [[f0 + j, 1 - t], [f0 + j + 1, t]]; };
  const rnd = (i, z = 0) => bkoZufall3(i * 7 + z * 41 + (sx > 0 ? 3 : 91));
  // Dicke nach oben (Rücken, −z) und unten; innere Federn liegen weiter oben, damit sie sich gefaltet sauber stapeln
  const tief = (s) => -0.045 * (1 - s), schraeg = (d, z, seite) => { const o = [0, 0, -seite], x = [d[1] * -1, -d[0] * -1, 0]; return [o[0] + x[0] * z * seite, o[1] + x[1] * z * seite, o[2]]; };
  const ufer = new THREE.Color(C.feather), hell = new THREE.Color(C.featherB), dick = (s) => (0.041 * (1 - 0.8 * Math.pow(s, 0.8)) + 0.005 * Math.exp(-(((s - w) / 0.05) ** 2))) * k;
  bkoZug3(A, id + ':arm' + sx, [0, 0.15, e, 0.46, w, 0.8, 0.97].map((s) => m(M.arm(s))), (v) => dick(v), 12, 6, { col: (v, a) => '#' + ufer.clone().lerp(hell, 0.35 + 0.3 * Math.sin(a)).getHexString(), gew: (v) => armG(v * 0.97), haut: 0, mat: 'face', noShadow: true });
  // --- Schwungfedern: neun am Arm, zehn an der Hand; außen schmal und mit Lücken wie gespreizte Finger ---
  const nA = fern ? 8 : 9, nH = fern ? 8 : 10;
  const feder = (E, i, extra) => {
    const hand = i >= nA, s = hand ? 0.645 + (0.355 * (i - nA)) / (nH - 1) : 0.085 + (0.535 * i) / (nA - 1), h = hautStufe3(0.62, 0.95, s), r = rnd(i), d = M.richt(s), p = M.arm(s);
    p[2] += tief(s) + (extra ? extra.z : 0);
    const g = fedG(s), sp = C.spitzfeder || 0.3;
    bgwFeder3(E, m(p), m([d[0], d[1] + (r - 0.5) * 0.04, d[2]]), m(schraeg(d, 0.13, extra ? extra.seite : 1)), M.lang(s) * (extra ? 0.9 : 0.975 + 0.05 * r), extra ? extra.b : (fern ? 0.056 - 0.006 * h : 0.046 - 0.007 * h) * k * (C.federB || 1), Object.assign({ m: 6, leicht: fern, krumm: 0.07 - 0.1 * h, seit: -sx * 0.06 * (1 - 0.5 * h), schmal: sx, spitz: sp + (0.85 - sp) * h, glanz: 0.18, farbe: harFarbe3(C, { band: fern ? 0 : C.baender == null ? 3.6 : C.baender, ph: 0.1, spitze: 0.9, ab: 0.74, hell: 0.95 + 0.1 * r }), gew: () => g }, extra && extra.o));
  };
  bgwGefieder3(A, id + ':schwingen' + sx, (E) => { for (let i = 0; i < nA + nH; i++) feder(E, i); });
  // Leuchtende Kiele (Blitzharpyie) bzw. Lichtsaum
  if (C.kielglut) bgwGefieder3(A, id + ':kiele' + sx, (E) => { const cg = new THREE.Color(C.kielglut), cw = new THREE.Color('#ffffff'); for (let i = fern ? nA : 2; i < nA + nH; i++) for (const seite of fern ? [1] : [1, -1]) feder(E, i, { z: -seite * 0.012, seite, b: fern ? 0.012 : 0.007, o: { m: 4, leicht: fern, zwei: 0, spitz: 1, schmal: 0, farbe: (t, j, u, c) => { c.copy(cg).lerp(cw, 0.4 * (1 - t)); } } }); }, { mat: 'glow' });
  // --- Deckfedern: große, mittlere und kleine Reihe, oben und unten ---
  const deck = (E, nz, ort, L, b, seite, hub, gw, o) => {
    for (let i = 0; i < nz; i++) {
      const s = o.von + ((o.bis - o.von) * (i + (o.v || 0))) / (nz - 1 + (o.v || 0) * 2), r = rnd(i, nz + (seite > 0 ? 1 : 2)), d = M.richt(s), p = ort(s), g = gw(s);
      p[2] += (o.arm ? 0.4 : 1) * tief(s) - seite * ((o.arm ? dick(s) * o.arm + 0.004 : hub) + 0.003 * (i % 2));
      bgwFeder3(E, m(p), m([d[0], d[1], d[2] + seite * 0.05]), m(schraeg(d, 0.1, seite)), L * M.lang(s) * (0.93 + 0.14 * r), b * k, { m: 3, leicht: fern, zwei: 0, krumm: 0.05, spitz: 0.12, farbe: harFarbe3(C, { col: seite > 0 ? o.col || C.feather : C.deckB || C.featherB, unten: C.featherB, band: fern ? 0 : o.band || 0, ph: 0.05, kraft: 0.45, tip: o.tip, spitze: o.sp == null ? 0.4 : o.sp, ab: 0.62, hell: (o.hell || 1) * (0.94 + 0.12 * r) }), gew: () => g });
    }
  };
  const vor = (z) => (s) => bsLerp3(M.arm(s), M.kante(s), z), kG = (z) => (s) => { if (s >= w) return armG(s); const a = armG(s), t = hautStufe3(0.12, 0.88, s / w); return [[hs, a[0][1] * (1 - z)], [ob, a[1][1] * (1 - z) + (1 - t) * z], [ub, a[2][1] * (1 - z) + t * z], [hb, a[3][1] * (1 - z)]]; };
  bgwGefieder3(A, id + ':deck' + sx, (E) => {
    const D = C.deck || C.feather, Dt = C.deckTip || C.featherTip;
    for (const seite of [1, -1]) {
      if (fern) {
        deck(E, 12, vor(0), 0.53, 0.056, seite, 0.012, fedG, { von: 0.06, bis: 0.99, col: D, tip: Dt });
        if (seite > 0) deck(E, 11, vor(0.2), 0.3, 0.05, seite, 0.026, kG(0.2), { arm: 1.02, von: 0.03, bis: 0.96, col: D, tip: Dt, v: 0.5, hell: 1.05 });
        deck(E, 9, vor(0.75), 0.3, 0.05, seite, 0.032, kG(0.75), { arm: 1.04, von: 0.02, bis: 0.87, col: D, tip: Dt, hell: 1.1 });
        continue;
      }
      const o = seite > 0 ? 0 : 3; // unten genügen weniger Federn
      deck(E, 16 - o, vor(0), 0.52, 0.041, seite, 0.011, fedG, { von: 0.06, bis: 0.99, col: D, tip: Dt, band: 2.4 });
      deck(E, 15 - o, vor(0.1), 0.33, 0.037, seite, 0.021, fedG, { von: 0.05, bis: 0.96, col: D, tip: Dt, v: 0.5, sp: 0.6, hell: 1.04 });
      deck(E, 14 - o, vor(0.25), 0.25, 0.033, seite, 0.03, kG(0.25), { arm: 1.02, von: 0.02, bis: 0.96, col: D, tip: Dt, hell: 1.08 });
      if (!o) deck(E, 13, vor(0.62), 0.21, 0.031, seite, 0.032, kG(0.62), { arm: 1.08, von: 0.03, bis: 0.9, col: D, tip: Dt, v: 0.5, hell: 1.11 });
      deck(E, 13 - o, vor(1), o ? 0.38 : 0.17, o ? 0.036 : 0.028, seite, 0.032, kG(1), { arm: 0.6, von: 0.02, bis: 0.86, col: D, tip: Dt, hell: 1.14 });
    }
  }, { mat: 'face' });
  // --- Daumenfittich und Flügelkralle am Handgelenk ---
  if (!fern) {
    bgwGefieder3(A, id + ':daumen' + sx, (E) => { for (let i = 0; i < 3; i++) { const p = M.kante(0.655 + 0.02 * i); bgwFeder3(E, m([p[0], p[1] + 0.004, p[2] - 0.012 - 0.006 * i]), m([1, -0.02 + 0.09 * i, -0.06]), m([0.1, 0.35, -1]), (0.2 - 0.035 * i) * k, 0.02 * k, { m: 4, krumm: 0.05, spitz: 0.6, farbe: harFarbe3(C, { spitze: 0.8, ab: 0.5 }), gew: () => [[hb, 1]] }); } });
    if (C.claw && !C.vogel) for (let i = 0; i < 2; i++) { const p = M.kante(0.62 + 0.03 * i); bkoZug3(A, id + ':fluegelkralle' + sx + i, [m([p[0], p[1] - 0.004, p[2]]), m([p[0] + 0.012, p[1] + 0.035, p[2] + 0.018]), m([p[0] + 0.034, p[1] + 0.05, p[2] + 0.034])], (v) => 0.01 * Math.pow(1 - v, 0.8) + 0.0008, 6, 5, { col: (v) => mixColor(C.claw, lighter(C.claw, 0.3), v), gew: () => [[hb, 1]], haut: 0, shine: 0.8, mat: 'face', noShadow: true }); }
    // grobes Schattennetz: folgt Arm und Fächerstrahlen
    A(geo3('har:' + id + ':schatten' + sx, () => {
      const pos = [], si = [], sw = [], idx = [];
      HAR_FS.forEach((s, i) => { const p = M.kante(s), d = M.richt(s), l = M.lang(s) * 0.93; pos.push(...m(p), ...m([p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l])); aelPushW3(si, sw, armG(s)); aelPushW3(si, sw, [[f0 + i, 1]]); });
      for (let i = 0; i < 6; i++) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2, a, a + 3, a + 1, a, a + 2, a + 3); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
      g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }), '#000000', { mat: 'shadow', ao: 0 });
  }
}

function harBein3(Q, sx) {
  const { A, id, C, fern } = Q, B = HAR_BEIN3, m = (v) => [sx * v[0], v[1], v[2]], [th, sh, ft] = bsLegB3(sx), q = sx > 0 ? 0 : 1, zv = HAR.zehen + q * 2, zh = zv + 1, H = m(B.H), K = m(B.K), N = m(B.A), F = m(B.F);
  const rnd = (i, z) => bkoZufall3(i * 9 + z * 13 + (sx > 0 ? 1 : 57)), weit = C.vogel ? 1.12 : 1, bis = C.stiefel ? 1 : 0.8;
  // Federhose: Schenkel und Schiene, läuft über der Ferse schmal aus
  const mitte = [H, bsLerp3(H, K, 0.6), bsLerp3(bsLerp3(H, K, 0.9), N, 0.18), bsLerp3(K, N, 0.55), bsLerp3(K, N, 0.9)], hose = (v) => weit * (0.102 * (0.62 + 0.38 * hautStufe3(0, 0.24, v)) * (1 - 0.1 * v) * (1 - 0.68 * hautStufe3(0.42, 1, v)) + 0.004);
  const gew = (v) => { const p = 0.45 * (1 - hautStufe3(0, 0.28, v)), k = hautStufe3(0.36, 0.56, v); return [[BB3.pelvis, p], [th, (1 - p) * (1 - k)], [sh, (1 - p) * k]]; };
  const hc = C.hose || C.feather, hb = C.hoseB || C.brust;
  bkoZug3(A, id + ':hose' + sx, [[H[0] * 0.8, H[1] + 0.02, H[2] - 0.01], ...mitte.slice(1)], hose, 12, 9, { col: (v, a) => mixColor(hc, hb, 0.35 + 0.25 * Math.cos(a)), gew, haut: 0, mat: 'face', schatten: [4, 5] });
  const KV = new THREE.CatmullRomCurve3(mitte.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), pv = new THREE.Vector3(), tv = new THREE.Vector3();
  bgwGefieder3(A, id + ':hosenfedern' + sx, (E) => {
    const rs = fern ? [0.05, 0.3, 0.55, 0.78] : [0.05, 0.23, 0.42, 0.61, 0.79], mm = fern ? 7 : 9;
    for (const [r, hy, R, ab, l] of fern ? [[0, 0.085, 0.05, 1.1, 0.18], [1, 0.035, 0.098, 0.42, 0.21]] : [[0, 0.092, 0.03, 1.5, 0.16], [1, 0.07, 0.074, 0.8, 0.18], [2, 0.03, 0.102, 0.36, 0.18]]) for (let i = 0; i < mm; i++) {
      const a = ((i + (r % 2) / 2) / mm) * BGW_TAU, z = rnd(i, r + 7), n = [Math.sin(a), 0.5, Math.cos(a)], h = hautStufe3(-0.2, 0.7, Math.cos(a));
      bgwFeder3(E, [H[0] * 0.92 + n[0] * R * weit, H[1] + hy, H[2] + 0.012 + n[2] * R * weit * 1.05], [n[0] * ab, -1, n[2] * ab + 0.12], n, l * weit * (0.92 + 0.16 * z), (fern ? 0.056 : 0.041) * weit, { m: 3, leicht: fern, zwei: 0, krumm: 0.2, spitz: 0.25, farbe: harFarbe3(C, { col: mixColor(hc, hb, 0.6 * h), tip: C.hoseTip, band: fern ? 0 : 1.45, ph: 0.06, bandCol: C.brustBand || C.band, kraft: 0.4, spitze: 0.5, hell: 0.92 + 0.14 * z }), gew: (t) => { const q = 0.6 - 0.35 * t; return [[BB3.pelvis, q], [th, 1 - q]]; } });
    }
    rs.forEach((v, r) => { KV.getPointAt(v, pv); KV.getTangentAt(v, tv); for (let i = 0; i < mm; i++) {
      const a = ((i + (r % 2) / 2) / mm) * BGW_TAU, z = rnd(i, r), n = [Math.sin(a), 0.1, Math.cos(a)], R = hose(v) * 0.96, h = hautStufe3(-0.2, 0.7, Math.cos(a));
      bgwFeder3(E, [pv.x + n[0] * R, pv.y, pv.z + n[2] * R], [tv.x + n[0] * 0.2, tv.y, tv.z + n[2] * 0.2 - 0.1], n, (fern ? 0.17 - 0.012 * r : 0.135 - 0.01 * r) * weit * (0.92 + 0.16 * z), (fern ? 0.05 - 0.004 * r : 0.036 - 0.0025 * r) * weit, { m: 3, leicht: fern, zwei: 0, krumm: 0.12, spitz: 0.25, farbe: harFarbe3(C, { col: mixColor(hc, hb, 0.6 * h), tip: C.hoseTip, band: fern ? 0 : 1.45, ph: 0.06, bandCol: C.brustBand || C.band, kraft: 0.4, spitze: 0.5, hell: 0.92 + 0.14 * z }), gew: (t) => gew(Math.min(1, v + 0.25 * t)) });
    } });
  }, { mat: 'face' });
  // Lauf mit Schildchen, Zehen mit Ballen, gebogene Krallen
  const ring = (v, n) => Math.pow(Math.abs(Math.sin(v * n * Math.PI)), 0.5), lc = (n) => (v, a) => mixColor(C.legD, C.leg, (Math.cos(a) > -0.2 ? 0.3 + 0.7 * ring(v, n) : 0.7) * (0.8 + 0.2 * Math.cos(a)));
  bkoZug3(A, id + ':lauf' + sx, [bsLerp3(K, N, 0.8), N, bsLerp3(N, F, 0.5), [F[0], F[1] + 0.02, F[2] + 0.002]], (v) => 0.0205 * (1 - 0.14 * Math.sin(v * Math.PI)) * (0.94 + 0.08 * ring(v, 10)) + 0.006 * Math.exp(-(((v - 0.2) / 0.09) ** 2)) + 0.007 * hautStufe3(0.84, 1, v), fern ? 12 : 17, 7, { col: C.stiefel ? (v) => mixColor(hb, C.leg, hautStufe3(0.75, 1, v)) : lc(10), gew: (v) => { const t = hautStufe3(0.1, 0.3, v); return [[sh, 1 - t], [ft, t]]; }, haut: 0, shine: 0.3, schatten: [4, 5] });
  if (C.stiefel && !fern) bgwGefieder3(A, id + ':stiefelfedern' + sx, (E) => { for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const a = ((i + (r % 2) / 2) / 6) * BGW_TAU, c = bsLerp3(N, F, 0.08 + r * 0.24), n = [Math.sin(a), 0.1, Math.cos(a)]; bgwFeder3(E, [c[0] + n[0] * 0.024, c[1], c[2] + n[2] * 0.024], [n[0] * 0.25, -1, n[2] * 0.25 + 0.25], n, 0.12, 0.026, { m: 2, zwei: 0, krumm: 0.1, farbe: harFarbe3(C, { col: hb, spitze: 0.3, hell: 0.95 + 0.1 * rnd(i, r) }), gew: () => [[ft, 1]] }); } }, { mat: 'face' });
  for (const [w, l, z] of [[-0.52, 0.125, 0], [0.02, 0.155, 1], [0.55, 0.13, 2], [Math.PI, 0.085, 3]]) {
    const s = Math.sin(w * sx), c = Math.cos(w), at = [F[0], F[1], F[2]], e = [at[0] + s * l, 0.03, at[2] + c * l], b = z === 3 ? zh : zv;
    bkoZug3(A, id + ':zehe' + sx + z, [at, [at[0] + s * l * 0.45, 0.062, at[2] + c * l * 0.45], e], (v) => 0.0215 * (1 - 0.32 * v) * (0.88 + 0.18 * Math.abs(Math.cos(v * 3 * Math.PI))), fern ? 5 : 7, 6, { col: lc(5), gew: () => [[b, 1]], haut: 0, shine: 0.3, noShadow: true });
    bkoZug3(A, id + ':kralle' + sx + z, [[e[0] - s * 0.01, 0.036, e[2] - c * 0.01], [e[0] + s * 0.036, 0.046, e[2] + c * 0.036], [e[0] + s * 0.064, 0.022, e[2] + c * 0.064], [e[0] + s * 0.068, -0.012, e[2] + c * 0.068]], (v) => 0.0145 * Math.pow(1 - v, 0.7) + 0.001, fern ? 4 : 6, 5, { col: (v) => mixColor(C.claw, lighter(C.claw, 0.4), v), gew: () => [[b, 1]], haut: 0, shine: 0.9, mat: 'face', noShadow: true });
  }
  if (C.fussring && !fern) A(torus3(0.03, 0.009, BGW_TAU, 5, 14), C.fussring, { bone: ft, p: bsLerp3(N, F, 0.62), r: [Math.PI / 2 - 0.3, 0, 0], shine: 1, top: C.fussringTop || '#ffffff', noShadow: true, haut: 0 });
}

function harSchwanz3(Q) {
  const { A, id, C, fern } = Q, t1 = HAR.schwanz, L = (C.schwanzL || 0.66), n = fern ? 8 : 9, oben = [0, 0.5, -0.86];
  const gw = (e) => { const s = Math.abs(e), f = HAR.faecher + (e > 0 ? 0 : 1), z = hautStufe3(0.05, 0.75, s); return (t) => { const x = hautStufe3(0.1, 0.5, t) * (1 - z), y = hautStufe3(0.5, 0.95, t); return [[t1, (1 - z) * (1 - hautStufe3(0.1, 0.5, t))], [f, z], [t1 + 1, x * (1 - y)], [t1 + 2, x * y]]; }; };
  const lage = (E, m, l, b, hub, o) => { for (let i = 0; i < m; i++) {
    const e = m > 1 ? (i / (m - 1)) * 2 - 1 : 0, a = e * (C.schwanzW || 0.42), z = bkoZufall3(i * 11 + m), gab = C.gabel ? 0.62 + 0.62 * Math.pow(Math.abs(e), 1.5) : 1 - 0.16 * e * e;
    bgwFeder3(E, [Math.sin(a) * 0.045 + e * 0.02, 0.965 - 0.006 * Math.abs(e) + oben[1] * hub, -0.105 + oben[2] * hub - 0.01 * (1 - Math.abs(e))], [Math.sin(a), -0.86 * Math.cos(a), -0.5 * Math.cos(a)], [-e * 0.16, oben[1] * o.seite, oben[2] * o.seite], l * gab * (0.97 + 0.06 * z), b * (fern ? 1.18 : 1), { m: o.m, leicht: fern, zwei: o.zwei, krumm: -0.05, spitz: C.gabel ? 0.75 : 0.2, seit: e * 0.03, glanz: 0.18, farbe: harFarbe3(C, { col: o.col, band: fern ? 0 : o.band, ph: 0.1, spitze: 0.9, ab: 0.8, hell: 0.95 + 0.1 * z }), gew: gw(e) });
  } };
  bgwGefieder3(A, id + ':schwanz', (E) => {
    lage(E, n, L, 0.045, 0, { seite: 1, m: 6, band: C.baender == null ? 3.6 : C.baender });
    if (!fern) for (const seite of [1, -1]) lage(E, 7, L * 0.42, 0.036, seite * 0.014, { seite, m: 3, zwei: 0, col: seite > 0 ? C.feather : C.deckB || C.featherB, band: 0 });
  });
}

// --- Köpfe ---
function harGesicht3(Q) {
  const { A, C, K0, KS, AH } = Q, ort = bkoKopf3(A, 'frau', K0, KS, C, { haar: C.hair, haut: 0, muskel: 0.35, glanz: 0.12, lippe: C.lippe || mixColor(C.skin, '#7a2a44', 0.42) });
  const [x, y, z] = BKO_AUGEN.frau, k = C.augeK || 1;
  for (const sx of [-1, 1]) {
    const q = ort(sx * x, y, z);
    AH(ball(8), C.lid || '#1a1016', { bone: BB3.head, p: [q[0], q[1], q[2] - 0.045], s: [0.165 * (0.7 + 0.3 * k), 0.105 * k, 0.075], r: [0, sx * 0.25, sx * 0.24], mat: 'face', noShadow: true, haut: 0 });
    AH(ball(8), C.eye, { eye: 1, bone: BB3.head, p: [q[0], q[1], q[2] + 0.012], s: [0.1 * (C.irisK || 1), 0.068 * (C.irisK || 1), 0.045], r: [0, sx * 0.25, sx * 0.22], mat: 'glow', noShadow: true });
    AH(ball(6), '#0c0608', { eye: 1, bone: BB3.head, p: [q[0], q[1], q[2] + 0.044], s: [0.042 * (C.irisK || 1), 0.046 * (C.irisK || 1), 0.022], mat: 'face', noShadow: true, haut: 0 });
  }
  return ort;
}
const harKopfP3 = (K0, KS) => (ph, a, k = 1.05) => { const n = [Math.sin(a) * Math.sin(ph), Math.cos(ph), -Math.cos(a) * Math.sin(ph)]; return { p: [K0[0] + n[0] * k * KS, K0[1] + n[1] * 1.12 * k * KS, K0[2] - 0.06 * KS + n[2] * k * KS], n }; };
// Federhaar: Lagen von der Stirn bis in den Nacken; L = [Polwinkel, Breite, Anzahl, Länge, Neigung, Schwung]
function harHaar3(Q, L, o = {}) {
  const { A, id, C, K0, KS } = Q, kp = harKopfP3(K0, KS), hb = BB3.head, rnd = (i, q) => bkoZufall3(i * 3 + q * 17 + 5), Ch = { feather: C.hair, featherB: darker(C.hair, 0.25), featherTip: C.hairTop, band: C.hair };
  bgwGefieder3(A, id + ':haar', (E) => { for (const [ph, w, m, l, dy, sch, br] of L) for (let i = 0; i < m; i++) {
    const a = m > 1 ? -w + (2 * w * i) / (m - 1) : 0, q = kp(ph, a), hin = 1 - 0.14 * Math.abs(a), z = rnd(i, m);
    bgwFeder3(E, q.p, [q.n[0] * (o.breit || 0.55) + 0.1 * (rnd(i, 9) - 0.5), dy + 0.22 * (rnd(i, 7) - 0.5), -hin], q.n, l * (1 - 0.05 * Math.abs(a)) * (0.92 + 0.16 * z), br || (Q.fern ? 0.044 : 0.027), { m: 3, leicht: Q.fern, krumm: 0.12, spitz: 0.7, farbe: harFarbe3(Ch, { spitze: 0.75, ab: 0.35, hell: 0.92 + 0.16 * z }), gew: (t) => { const x = 0.6 * hautStufe3(0.3, 1, t) * sch; return [[hb, 1 - x], [BB3.neck, x]]; } });
  } });
}
const HAR_HAAR3 = (fern) => fern ? [[1.45, 1.35, 7, 0.35, -1.15, 1], [1.0, 1.9, 9, 0.31, -0.5, 0.75], [0.58, 2.35, 8, 0.25, 0.04, 0.4]] : [[1.6, 1.25, 9, 0.35, -1.35, 1], [1.28, 1.55, 11, 0.35, -0.95, 1], [0.95, 1.95, 12, 0.3, -0.42, 0.7], [0.62, 2.35, 11, 0.24, 0.02, 0.4], [0.34, 2.5, 8, 0.19, 0.25, 0.2], [-0.34, 1.0, 7, 0.17, 0.3, 0.1]];
// Schopffedern hängen am Schopfknochen: sie stellen sich bei Drohung auf
function harSchopf3(Q, L) {
  const { A, id, C } = Q;
  bgwGefieder3(A, id + ':schopf', (E) => L.forEach(([p, d, n, l, b, o = {}], i) => bgwFeder3(E, p, d, n, l, b * (Q.fern ? 1.3 : 1), { m: 6, leicht: Q.fern, krumm: o.k == null ? 0.1 : o.k, spitz: o.spitz == null ? 0.35 : o.spitz, seit: o.seit || 0, farbe: harFarbe3(C, { col: C.schopf || C.feather, unten: C.schopfB || C.featherB, tip: C.schopfTip || C.featherTip, band: Q.fern ? 0 : o.band || 0, kraft: 0.6, spitze: 0.9, ab: o.ab || 0.62, hell: 0.95 + 0.1 * bkoZufall3(i + 7) }), gew: () => [[HAR.schopf, 1]] })));
}
const HAR_KOPF3 = {
  // Haube: zwei Fächer breiter Federn wie beim Harpyienadler
  haube(Q) {
    harGesicht3(Q);
    harHaar3(Q, HAR_HAAR3(Q.fern));
    const kp = harKopfP3(Q.K0, Q.KS), L = [], n = Q.fern ? 3 : 8;
    for (const sx of [-1, 1]) for (let i = 0; i < n; i++) { const u = i / (n - 1), a = sx * (0.42 + 0.7 * u), q = kp(0.4 + 0.4 * u, a, 0.98); L.push([q.p, [sx * (0.14 + 0.5 * u), 0.66 - 0.4 * u, -0.8], [sx * 0.3, 0.55, 0.85], 0.25 - 0.05 * Math.abs(u - 0.35) - 0.03 * bkoZufall3(i * 5 + sx), 0.0235, { k: 0.14, spitz: 0.6 }]); }
    harSchopf3(Q, L);
  },
  // Eule: Gesichtsschleier aus Federn, Ohrbüschel
  eule(Q) {
    const { A, id, C, K0, KS, fern } = Q;
    harGesicht3(Q);
    harHaar3(Q, HAR_HAAR3(fern).map((r) => [r[0], r[1] * 0.92, r[2], r[3] * 0.72, r[4], r[5]]));
    // Gesichtsscheibe: flache, herzförmige Schale mit Strahlen, dunkler Rand, außen ein feiner Saum aus Federn
    const herz = (a) => { const c = Math.cos(a), x = Math.sin(a); return (1 - 0.17 * Math.exp(-((x / 0.3) ** 2)) * (c > 0 ? 1 : 0.2)) * (1 + 0.05 * Math.abs(x)); }, hellS = new THREE.Color(C.schleier), dunS = new THREE.Color(C.schleierTip), stich = new THREE.Color(C.skin);
    const rand = (a, u, dz = 0) => { const r = (0.8 + 0.56 * u) * herz(a) * KS, c = Math.cos(a); return [K0[0] + Math.sin(a) * r * 0.98, K0[1] + c * r * (c > 0 ? 1.0 : 1.1) - 0.06 * KS, K0[2] + (0.3 + 0.12 * u) * KS - 0.16 * KS * Math.abs(Math.sin(a)) + dz]; };
    A(mkrRinge3(id + ':scheibe', fern ? 5 : 8, fern ? 14 : 28, (v, k) => { const a = -k * BGW_TAU; return v < 0.62 ? rand(a, v / 0.62) : rand(a, 1 - (v - 0.62) / 0.38 * 0.75, -0.02 - 0.03 * (v - 0.62)); }, (c, v, k) => {
      const u = v / 0.62;
      if (u > 1) c.copy(dunS).multiplyScalar(0.8); else c.copy(stich).lerp(hellS, hautStufe3(0, 0.25, u)).multiplyScalar(0.8).lerp(dunS, 0.9 * hautStufe3(0.78, 1, u));
    }, () => [[BB3.head, 1]], () => 0, 0), null, { ao: 0, mat: 'face', noShadow: true });
    bgwGefieder3(A, id + ':schleier', (E) => {
      const reihe = (m, u, dz, l, b, o) => { for (let i = 0; i < m; i++) { const a = ((i + (o.v || 0)) / m) * BGW_TAU, p = rand(a, u, dz), sa = Math.sin(a), ca = Math.cos(a), z = bkoZufall3(i + m); bgwFeder3(E, p, [sa, ca, o.z || 0.1], [-sa * 0.12, -ca * 0.12, 1], l * herz(a) * (0.88 + 0.24 * z), b, { m: 2, zwei: o.zwei || 0, krumm: o.k || 0.05, spitz: 0.35, glanz: 0.05, farbe: harFarbe3(C, { col: o.col, unten: C.feather, tip: o.tip, spitze: o.sp, ab: 0.5, hell: 0.92 + 0.14 * z }), gew: () => [[BB3.head, 1]] }); } };
      if (fern) { reihe(16, 0.75, 0.003, 0.085, 0.022, { col: C.schleier, tip: C.schleierTip, sp: 0.85, zwei: 1 }); return; }
      reihe(44, 0.92, -0.008, 0.05, 0.0095, { col: C.schleierTip, tip: C.feather, sp: 0.7, z: -0.3, zwei: 1, k: 0.15 });
      reihe(46, 0.46, 0.004, 0.058, 0.0095, { col: C.schleier, tip: C.schleierTip, sp: 0.75, v: 0.5 });
      reihe(38, 0.02, 0.006, 0.05, 0.0095, { col: C.schleier, tip: C.schleier, sp: 0 });
    }, { mat: 'face' });
    const L = [], n = fern ? 2 : 4;
    for (const sx of [-1, 1]) for (let i = 0; i < n; i++) { const u = i / Math.max(1, n - 1); L.push([[K0[0] + sx * KS * (0.52 + 0.24 * u), K0[1] + KS * (1.02 - 0.18 * u), K0[2] + KS * (0.12 - 0.2 * u)], [sx * (0.35 + 0.45 * u), 1 - 0.3 * u, -0.25 - 0.3 * u], [0, 0.2, 1], 0.17 - 0.025 * i, 0.024, { spitz: 0.8, k: 0.05 }]); }
    harSchopf3(Q, L);
  },
  // Kamm: spitzer, hoher Schopf wie beim Häher
  kamm(Q) {
    harGesicht3(Q);
    harHaar3(Q, HAR_HAAR3(Q.fern));
    const { K0, KS } = Q, kp = harKopfP3(K0, KS), L = [], n = Q.fern ? 4 : 8;
    for (let i = 0; i < n; i++) { const u = i / (n - 1), q = kp(-0.42 + 1.35 * u, 0, 0.98); L.push([[(i % 2 ? 1 : -1) * 0.006, q.p[1], q.p[2]], [0.03 * Math.sin(i * 5), 0.95 - 0.8 * u, -0.35 - 0.75 * u], [1, 0, 0], 0.14 + 0.12 * Math.sin((0.25 + 0.6 * u) * Math.PI), 0.028, { k: 0.02 * (i % 2 ? 1 : -1), spitz: 0.6 }]); }
    if (!Q.fern) for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const u = i / 3, q = kp(0.3 + 0.5 * u, sx * 0.5, 0.99); L.push([q.p, [sx * 0.14, 0.7 - 0.55 * u, -0.9], [sx, 0.4, 0], 0.18 - 0.025 * i, 0.026, { spitz: 0.6 }]); }
    harSchopf3(Q, L);
  },
  // Schweif: lange, schmale Schmuckfedern mit Paddelspitzen, nach hinten wehend
  schweif(Q) {
    harGesicht3(Q);
    harHaar3(Q, HAR_HAAR3(Q.fern));
    const kp = harKopfP3(Q.K0, Q.KS), L = [], n = Q.fern ? 4 : 9;
    for (let i = 0; i < n; i++) { const e = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, r = i % 2, q = kp(0.62 + 0.42 * r, e * 1.35, 0.98); L.push([q.p, [e * 0.55, 0.42 - 0.5 * r - 0.12 * Math.abs(e), -1], [e * 0.4, 1, 0.3], 0.33 - 0.05 * Math.abs(e) - 0.05 * r, 0.02, { k: 0.2, spitz: 0.2, ab: 0.68 }]); }
    harSchopf3(Q, L);
  },
  falke(Q) { harFalke3(Q); }
};

// Falkenkopf: flacher Scheitel, Brauenwulst, großes dunkles Auge im Lichtring, Bartstreif, Hakenschnabel mit Wachshaut
function harFalke3(Q) {
  const { A, id, C, K0, fern } = Q, hb = BB3.head, R = 0.118;
  const T = [[0, 0.02, 0.022, 0.02, 0.022], [0.08, 0.012, 0.074, 0.066, 0.078], [0.25, 0.004, 0.106, 0.096, 0.108], [0.45, 0, 0.114, 0.102, 0.112], [0.62, -0.002, 0.104, 0.09, 0.1], [0.78, -0.006, 0.08, 0.066, 0.078], [0.9, -0.01, 0.055, 0.046, 0.058], [1, -0.012, 0.039, 0.032, 0.044]];
  const z = (v) => K0[2] - 0.13 + 0.25 * v, pt = (v, k) => { const a = k * BGW_TAU, c = Math.cos(a), s = Math.sin(a); return [s * mkrTab3(T, v, 2), K0[1] + mkrTab3(T, v, 1) + c * mkrTab3(T, v, c > 0 ? 3 : 4), z(v)]; };
  const sch = new THREE.Color(C.schopf || C.feather), wan = new THREE.Color(C.brust), str = new THREE.Color(C.band);
  A(mkrRinge3(id + ':kopf', fern ? 8 : 16, fern ? 10 : 18, pt, (c, v, k) => {
    const a = Math.abs(k > 0.5 ? k - 1 : k) * 360, o = 1 - hautStufe3(52, 84, a + 16 * v);
    c.copy(wan).lerp(sch, o);
    // Bartstreif unter dem Auge, dunkler Augenstrich nach hinten
    c.lerp(str, 0.85 * Math.exp(-(((v - 0.66 + 0.0009 * (a - 90)) / 0.055) ** 2)) * hautStufe3(66, 84, a) * (1 - hautStufe3(120, 150, a)));
    c.lerp(str, 0.6 * Math.exp(-(((a - 72) / 9) ** 2)) * hautStufe3(0.3, 0.55, v) * (1 - hautStufe3(0.62, 0.7, v)));
    c.multiplyScalar(0.86 + 0.14 * gdrRausch3(k * 26, v * 9, 4));
  }, () => [[hb, 1]], () => 0, 0.08), null, { ao: 0, mat: 'face', noShadow: true });
  if (!fern) A(ball(8), '#000000', { mat: 'shadow', bone: hb, p: [0, K0[1], K0[2]], s: [0.1, 0.1, 0.13] });
  // Federn: kurzer Scheitel, lange goldene Nackenfedern am Schopfknochen
  if (!fern) bgwGefieder3(A, id + ':scheitel', (E) => { for (const [v, m, w, l] of [[0.72, 5, 0.8, 0.09], [0.56, 7, 1.0, 0.11], [0.4, 9, 1.25, 0.13], [0.24, 11, 1.7, 0.15]]) for (let i = 0; i < m; i++) { const k = ((i / (m - 1)) * 2 - 1) * w / BGW_TAU, p = pt(v, k), a = k * BGW_TAU; bgwFeder3(E, p, [Math.sin(a) * 0.3, 0.12, -1], [Math.sin(a), Math.cos(a), 0.15], l, 0.026, { m: 2, zwei: 0, krumm: 0.16, spitz: 0.4, farbe: harFarbe3(C, { col: C.schopf || C.feather, tip: C.schopfTip || C.featherTip, spitze: 0.4, ab: 0.5, hell: 0.92 + 0.14 * bkoZufall3(i + m) }), gew: () => [[hb, 1]] }); } }, { mat: 'face' });
  const L = [], n = fern ? 5 : 11;
  for (let i = 0; i < n; i++) { const e = (i / (n - 1)) * 2 - 1, r = i % 2, a = e * 1.55; L.push([[Math.sin(a) * 0.09, K0[1] + 0.03 + 0.03 * Math.cos(a) - 0.04 * r, K0[2] - 0.1 + 0.03 * Math.abs(e)], [Math.sin(a) * 0.55, -0.45 - 0.35 * r, -1], [Math.sin(a) * 0.7, 0.7, -0.5], 0.23 - 0.03 * r, 0.03, { k: 0.12, spitz: 0.65 }]); }
  harSchopf3(Q, L);
  // Schnabel
  const y = K0[1] - 0.012, z1 = K0[2] + 0.112, wachs = C.wachs || C.leg, sb = C.schnabel || '#4a3a2a', horn = (v) => (v < 0.24 ? wachs : mixColor(lighter(sb, 0.15), darker(sb, 0.45), hautStufe3(0.24, 0.95, v)));
  bkoZug3(A, id + ':schnabel', [[0, y + 0.004, z1 - 0.014], [0, y + 0.007, z1 + 0.018], [0, y - 0.004, z1 + 0.043], [0, y - 0.031, z1 + 0.054], [0, y - 0.057, z1 + 0.047]], (v) => 0.036 * Math.pow(1 - v, 0.7) + 0.0008, 14, 9, { col: horn, gew: () => [[hb, 1]], haut: 0, shine: 0.7, mat: 'face', noShadow: true });
  bkoZug3(A, id + ':unterschnabel', [[0, y - 0.024, z1 - 0.016], [0, y - 0.029, z1 + 0.012], [0, y - 0.031, z1 + 0.034]], (v) => 0.023 * Math.pow(1 - v, 0.55) + 0.0008, 6, 7, { col: (v) => mixColor(wachs, darker(sb, 0.2), hautStufe3(0.1, 0.5, v)), gew: () => [[BB3.jaw, 1]], haut: 0, shine: 0.5, mat: 'face', noShadow: true });
  for (const sx of [-1, 1]) {
    const p = pt(0.665, sx * 0.196), n = bgwNorm3([sx * 0.86, 0.12, 0.5]);
    A(ball(10), C.lid || '#1a1008', { bone: hb, p: bsAdd3(p, n, -0.012), s: [0.03, 0.03, 0.03], mat: 'face', noShadow: true, haut: 0 });
    A(ball(10), C.eye, { eye: 1, bone: hb, p: bsAdd3(p, n, -0.004), s: [0.025, 0.025, 0.025], mat: 'glow', noShadow: true });
    A(ball(10), '#120a04', { eye: 1, bone: hb, p: bsAdd3(p, n, 0.0065), s: [0.018, 0.018, 0.018], mat: 'face', noShadow: true, haut: 0 });
    // Brauenwulst: beschattet das Auge und macht den Blick streng
    bkoZug3(A, id + ':braue' + sx, [[sx * 0.044, K0[1] + 0.05, z(0.9)], [sx * 0.082, K0[1] + 0.057, z(0.76)], [sx * 0.108, K0[1] + 0.05, z(0.56)], [sx * 0.112, K0[1] + 0.034, z(0.42)]], (v) => 0.0135 * Math.sin((0.12 + 0.8 * v) * Math.PI) + 0.002, 8, 6, { col: (v) => mixColor(C.schopf || C.feather, C.band, 0.3 + 0.2 * v), gew: () => [[hb, 1]], haut: 0, mat: 'face', noShadow: true });
  }
}

// --- Schmuck: Halsreif, Anhänger, Zähne an einer Schnur ---
// Punkt auf dem Halsansatz über der Krause: Winkel a (0 vorn), k Abstand
const harHals3 = (Q, y, a, k = 1.12) => harAuf3(Q.R, y, a, k);
function harReif3(Q, o) {
  const { A, id, fern } = Q, y = o.y || 1.515, n = 9, p = [];
  for (let i = 0; i <= n; i++) { const a = (i / n) * BGW_TAU, q = harHals3(Q, y - (o.vorn || 0.018) * (0.5 + 0.5 * Math.cos(a)), a, o.k || 1.12); p.push(q); }
  bkoZug3(A, id + ':reif' + (o.nr || ''), p, [o.d || 0.0105, o.d || 0.0105], 24, 6, { col: (v, a) => (o.dreh ? mixColor(o.col, o.top, 0.5 + 0.5 * Math.sin(v * BGW_TAU * o.dreh + a)) : mixColor(o.col, o.top, 0.5 + 0.5 * Math.sin(a + 0.8))), gew: () => [[BB3.chest, 0.35], [BB3.neck, 0.65]], haut: 0, shine: o.glanz == null ? 0.9 : o.glanz, mat: 'face', noShadow: true });
}
function harZaehne3(Q, o) {
  const { A, fern } = Q, n = fern ? 3 : o.n || 7, w = o.w || 1.15;
  for (let i = 0; i < n; i++) {
    const e = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, a = e * w, p = harHals3(Q, 1.497 - 0.006 * Math.cos(a), a, 1.2), l = (o.l || 0.085) * (1 - 0.42 * Math.abs(e)) * (0.92 + 0.16 * bkoZufall3(i + 2));
    bsSpike3(A, l, (o.r || 0.0135) * (fern ? 1.4 : 1), mixColor(o.col, o.top || lighter(o.col, 0.2), bkoZufall3(i)), p, [Math.sin(a) * 0.8, -0.72, Math.cos(a) * 0.8], { bone: BB3.chest, mat: 'face', shine: 0.5, noShadow: true, haut: 0, seg: 5 });
    if (!fern) A(ball(5), o.perle || o.col, { bone: BB3.chest, p: bsAdd3(p, [Math.sin(a), 0.3, Math.cos(a)], 0.004), s: 0.0135, mat: 'face', shine: 0.4, noShadow: true, haut: 0 });
  }
}
const HAR_SCHMUCK3 = {
  zaehne(Q) { harReif3(Q, { col: '#3a2418', top: '#7a5236', d: 0.007, dreh: 9, glanz: 0.1 }); harZaehne3(Q, { n: 7, col: '#d9c7a0', top: '#f2e6c8', perle: '#9a5a34' }); },
  // Nebel: Schnur aus Holzperlen, daran ein matt leuchtender Stein
  stein(Q) {
    const { A, fern } = Q, n = fern ? 0 : 11;
    harReif3(Q, { col: '#4a4438', top: '#8d8468', d: 0.006, dreh: 7, glanz: 0.05 });
    for (let i = 0; i < n; i++) { const e = (i / (n - 1)) * 2 - 1, a = e * 1.5; if (Math.abs(e) > 0.12) A(ball(6), i % 2 ? '#6e5c40' : '#9aa79c', { bone: BB3.chest, p: harHals3(Q, 1.488, a, 1.24), s: 0.0175 - 0.006 * Math.abs(e), mat: 'face', shine: 0.3, noShadow: true, haut: 0 }); }
    A(bsOcta3(), '#9fc8bb', { bone: BB3.chest, p: harHals3(Q, 1.462, 0, 1.5), s: [0.02, 0.034, 0.016], mat: 'glow', noShadow: true });
  },
  // Blitz: gedrehter Kupferreif mit drei Kristallen
  kristall(Q) {
    const { A } = Q, G = { gem: '#4aa6ff', gemTop: '#e2f6ff', glow: '#9fe0ff' };
    harReif3(Q, { col: '#8a4a24', top: '#f0a868', d: 0.0115, dreh: 12 });
    [[0, 0.1, 0.021], [0.62, 0.07, 0.016], [-0.62, 0.07, 0.016]].forEach(([a, l, r], i) => bqoKristall3(A, harHals3(Q, 1.494, a, 1.2), bgwNorm3([Math.sin(a) * 0.75, -0.62, Math.cos(a) * 0.75]), l, r, G, BB3.chest, i));
  },
  // Sturm: Silberreif mit blauem Stein
  silber(Q) {
    const { A } = Q;
    harReif3(Q, { col: '#7c8894', top: '#ffffff', d: 0.012 });
    bgwBrosche3(A, harHals3(Q, 1.478, 0, 1.34), bgwNorm3([0, 0.12, 1]), 0.033, { trim: '#c3ced9', gem: '#1f6fc4', gemTop: '#a8e4ff' }, BB3.chest);
    if (!Q.fern) harZaehne3(Q, { n: 6, w: 1.2, l: 0.055, r: 0.0095, col: '#aebac6', top: '#f2f6fa', perle: '#7c8894' });
  },
  // Licht: breiter Goldkragen mit Sonnenscheibe
  sonne(Q) {
    const { A, id, fern } = Q, bone = BB3.chest, m = harHals3(Q, 1.372, 0, 1.17);
    for (const [y, d, i] of [[1.505, 0.013, 0], [1.468, 0.0105, 1]]) harReif3(Q, { nr: i, y, k: 1.17, vorn: 0.05, d, col: i ? '#a86a1a' : '#c98a24', top: i ? '#2f8f9c' : '#fff0b0' });
    const A2 = bsLocal3(Q.b, m, -0.22, 0, 0, 1);
    A2(cyl3(0.052, 0.052, 0.012, fern ? 8 : 18), '#d89a2c', { bone, r: [Math.PI / 2, 0, 0], shine: 1, top: '#ffe9a0', mat: 'face', noShadow: true, haut: 0 });
    A2(ball(fern ? 6 : 10), '#f08a24', { bone, p: [0, 0, 0.005], s: [0.033, 0.033, 0.014], top: '#ffe08a', shine: 1, mat: 'face', noShadow: true, haut: 0 });
    if (!fern) for (let i = 0; i < 12; i++) { const a = (i / 12) * BGW_TAU, l = i % 2 ? 0.026 : 0.04; bsSpike3(A2, l, 0.011, i % 2 ? '#b87818' : '#e8b040', [Math.sin(a) * 0.05, Math.cos(a) * 0.05, 0], [Math.sin(a), Math.cos(a), 0], { bone, mat: 'face', shine: 1, noShadow: true, haut: 0 }); }
  }
};

function harBau3(b, id, C) {
  const K0 = C.vogel ? [0, 1.685, 0.058] : [0, 1.665, 0.035], KS = C.kopfK || 0.109;
  bkoHaut3(b, { C, hautArt: 'feder', hautMass: 2.4, hautKraft: 0.5, hautStd: 0 });
  const Q = { b, A: adder(b, null), AH: bsLocal3(b, K0, 0, 0, 0, KS), id, C, K0, KS, J: HAR_J3, fern: GEO3_LOD < 1 };
  harRumpf3(Q);
  harKragen3(Q);
  for (const sx of [1, -1]) { harFluegel3(Q, sx); harBein3(Q, sx); }
  harSchwanz3(Q);
  HAR_KOPF3[C.kopf](Q);
  if (C.schmuck) HAR_SCHMUCK3[C.schmuck](Q);
  return { rig: harSkelett3(C), J: HAR_J3, height: C.hoehe || 1.86, noFlair: true };
}

// ================================================== Bewegung ==================================================
// Kanäle: f… Flügel gefaltet (0 weit, 1 angelegt), h… Flügel heben, v… Flügel nach hinten (+) oder vorn (−) führen, amp Schlagweite,
// b1–b3 Winkel von Schenkel, Schiene und Lauf gegen die Senkrechte (+ = nach vorn), zeh Neigung der Zehen, kr Krallen (+ offen, − zu)
const HAR_DEF3 = {
  lean: 0.5, side: 0, twist: 0, headUp: 0.02, kopfG: 0, kopfZ: 0, jaw: 0.03, look: 1, glow: 0, vor: 0, hoch: 0,
  fL: 0.03, fR: 0.03, hL: 0.12, hR: 0.12, vL: 0.05, vR: 0.05, amp: 1, spreiz: 0.2,
  b1: 1.02, b2: -0.52, b3: 0.12, zeh: 0.7, kr: -0.35, sfan: 0.25, sheb: 0, haube: 0
};
const HAR_F3 = bsTafel3({
  lean: 4.4, side: 4, twist: 5, headUp: 6, kopfG: 6, kopfZ: 6, jaw: 9, look: 5, glow: 4, vor: 6.5, hoch: 3.4,
  fL: 5.6, fR: 5.6, hL: 5.4, hR: 5.4, vL: 5.4, vR: 5.4, amp: 5, spreiz: 5,
  b1: 5.4, b2: 5.4, b3: 5.6, zeh: 6, kr: 9, sfan: 4, sheb: 4, haube: 7
});
const HAR_STAND3 = { lean: 0.44, fL: 1, fR: 1, hL: -0.05, hR: -0.05, vL: -1.3, vR: -1.3, amp: 0, spreiz: 0, b1: 0.86, b2: -0.72, b3: 0.4, zeh: 0, kr: 0.1, sfan: 0, sheb: 0.05, headUp: 0 };
const HAR_HIEB3 = {
  // Böe: Flügel weit nach hinten oben, dann schlagen beide nach vorn und treiben Wind und Federn zum Ziel
  boe: {
    A: { lean: 0.1, headUp: 0.08, hL: 0.5, hR: 0.5, vL: 0.85, vR: 0.85, fL: 0, fR: 0, amp: 0.12, spreiz: 0.7, b1: 0.95, b2: -0.2, b3: 0.1, zeh: 0.4, kr: 0.6, haube: 1, jaw: 0.3, hoch: 0.2, vor: -0.18, sfan: 0.8, glow: 0.4, look: 1 },
    B: { lean: 0.66, headUp: 0.12, hL: -0.22, hR: -0.22, vL: -1.05, vR: -1.05, fL: 0, fR: 0, amp: 0, spreiz: 1, b1: 0.35, b2: -0.9, b3: -0.7, zeh: 1.1, kr: -0.3, haube: 0.7, jaw: 0.85, hoch: 0.04, vor: 0.12, sfan: 0.5, glow: 1 },
    C: { lean: 0.42, hL: 0.05, hR: 0.05, vL: -0.45, vR: -0.45, jaw: 0.2, vor: -0.12, hoch: 0.1 }
  },
  // Schrei: Kopf zurück, dann stößt sie ihn vor und kreischt, die Haube steht
  schrei: {
    A: { lean: 0.7, headUp: -0.3, hL: 0, hR: 0, vL: -0.45, vR: -0.45, fL: 0.42, fR: 0.42, amp: 0.45, jaw: 0, haube: 0, vor: -0.12, hoch: 0.05, sfan: 0.3 },
    B: { lean: 0.3, headUp: 0.22, hL: 0.42, hR: 0.42, vL: 0.3, vR: 0.3, fL: 0, fR: 0, amp: 0.25, jaw: 1.15, haube: 1, vor: 0.3, hoch: 0.12, sfan: 0.9, spreiz: 0.8, b1: 1, b2: -0.3, b3: 0, kr: 0.7, glow: 0.8 },
    C: { jaw: 0.5, vor: 0.05, amp: 0.7 }
  },
  // Krallen: bäumt sich auf und tritt mit beiden Fängen nach vorn
  krallen: {
    A: { lean: 0.02, headUp: 0.1, hL: 0.55, hR: 0.55, vL: 0.5, vR: 0.5, fL: 0.05, fR: 0.05, amp: 0.4, b1: 1.25, b2: 0.1, b3: 0.35, zeh: -0.2, kr: 1, haube: 1, jaw: 0.35, hoch: 0.24, vor: -0.25, sfan: 0.9 },
    B: { lean: -0.42, headUp: 0.18, hL: 0.4, hR: 0.4, vL: 0.8, vR: 0.8, fL: 0, fR: 0, amp: 0, b1: 1.6, b2: 0.95, b3: 1.25, zeh: -0.95, kr: 1, haube: 1, jaw: 0.8, hoch: 0.02, vor: 0.95, sfan: 1 },
    C: { kr: -0.9, vor: 0.45, lean: 0.1, b1: 1.2, b2: 0.2, b3: 0.4 }
  }
};
// Ruhegesten am Boden: [Dauer, f(T, k, u, s)]
const HAR_GESTEN3 = [
  // Gefieder putzen: der Kopf greift unter den leicht gelüfteten Flügel
  [3.4, (T, k, u, s) => { const n = Math.sin(u * 46) * hautStufe3(0.2, 0.4, u) * (1 - hautStufe3(0.7, 0.85, u)); T.kopfG += 1.25 * s * k; T.headUp -= (0.55 + 0.09 * n) * k; T.kopfZ += (0.35 * s + 0.08 * n) * k; T.twist += 0.3 * s * k; T.look *= 1 - k; T.jaw += 0.12 * Math.max(0, n) * k; if (s > 0) { T.fL -= 0.16 * k; T.hL += 0.16 * k; T.vL += 0.25 * k; } else { T.fR -= 0.16 * k; T.hR += 0.16 * k; T.vR += 0.25 * k; } }],
  // Flügel und Bein strecken
  [3, (T, k, u, s) => { T.lean += 0.12 * k; T.side -= 0.1 * s * k; T.sfan += 0.7 * k; T.sheb += 0.2 * k; if (s > 0) { T.fL -= 0.85 * k; T.hL -= 0.42 * k; T.vL += 1.05 * k; } else { T.fR -= 0.85 * k; T.hR -= 0.42 * k; T.vR += 1.05 * k; } T.spreiz += 0.5 * k; T.headUp += 0.08 * k; }],
  // Federn schütteln
  [1.5, (T, k, u) => { const z = Math.sin(u * 62) * k; T.twist += 0.16 * z; T.side += 0.06 * z; T.fL -= 0.2 * k; T.fR -= 0.2 * k; T.vL += 0.35 * k + 0.1 * z; T.vR += 0.35 * k - 0.1 * z; T.kopfZ -= 0.22 * z; T.haube += 0.8 * k; T.sfan += 0.5 * k; T.lean -= 0.08 * k; }],
  // Aufrichten und kurz flattern
  [2, (T, k) => { T.lean -= 0.3 * k; T.fL -= 1 * k; T.fR -= 1 * k; T.hL += 0.35 * k; T.hR += 0.35 * k; T.vL += 1.1 * k; T.vR += 1.1 * k; T.amp += 0.75 * k; T.spreiz += 0.4 * k; T.sfan += 0.6 * k; T.haube += 0.6 * k; T.jaw += 0.2 * k; }],
  // Ruf: Haube auf, Schnabel oder Mund weit
  [1.7, (T, k, u) => { T.headUp += 0.32 * k; T.jaw += (0.55 + 0.3 * Math.sin(u * 30)) * k; T.haube += 1 * k; T.fL -= 0.1 * k; T.fR -= 0.1 * k; T.lean -= 0.1 * k; T.look *= 1 - 0.7 * k; }],
  // Kopf schief legen
  [1.6, (T, k, u, s) => { T.kopfZ += 0.62 * s * k; T.headUp -= 0.1 * k; T.haube += 0.3 * k; }]
];

// Blick wie ein Vogel: der Kopf ruckt, steht still, ruckt weiter; am Ziel hält er fest
function harBlick3(a, e, c, k) {
  const S = c.S;
  let y = 0, x = 0;
  if (c.foe) {
    y = bwKlemm(bwWinkel(Math.atan2(c.foe.x - e.x, c.foe.y - e.y) - a.heading), -1.3, 1.3);
    x = Math.max(0, 0.5 - hyp(c.foe.x - e.x, c.foe.y - e.y) * U3 * 0.08);
    S.hbZ = 0;
  } else {
    if (c.now > (S.hbAb || 0) || S.hbAb > c.now + 5) {
      S.hbAb = c.now + 0.3 + Math.random() * Math.random() * 2.2;
      S.hbY = Math.random() < 0.25 ? 0 : (Math.random() - 0.5) * 2.1;
      S.hbX = (Math.random() - 0.35) * 0.35;
      S.hbZ = Math.random() < 0.3 ? (Math.random() - 0.5) * 0.9 : 0;
    }
    y = (S.hbY || 0) * (c.moving ? 0.4 : 1);
    x = S.hbX || 0;
  }
  if (c.dt <= 0) return;
  const F = bwFeder(c.foe ? 10 : 19, 0.95).takt(c.dt), z = S.hbW || (S.hbW = bwWert());
  S.lookY = bwZieh(S.lY, y * k, F);
  S.lookX = bwZieh(S.lX, x * k, F);
  bwZieh(z, (S.hbZ || 0) * k, F);
}

const HAR_GR = Math.PI / 180;
// Lage eines Flügels. L: f Ellbogen gefaltet, g Hand gefaltet, h heben, v nach hinten, x drehen, n Nachlauf der Federn, sp spreizen
function harFluegelLage3(B, sx, L) {
  const [o, u, h] = bsArmB3(sx), f0 = HAR.feder + (sx > 0 ? 0 : 7), ro = -79 * L.f, ru = 46 * L.f, rh = ru - 139 * L.g;
  B[o].rotation.set(L.x, sx * L.v, sx * (ro * HAR_GR + L.h));
  B[u].rotation.set(0, sx * (0.05 * L.n - 0.1 * L.f), sx * (ru - ro) * HAR_GR);
  B[h].rotation.set(0, sx * (0.22 * L.n + 0.06 * L.g), sx * (rh - ru) * HAR_GR);
  for (let i = 0; i < 7; i++) {
    const t = i < 4 ? L.f : L.g, auf = i > 3 ? L.sp * (i - 3) * 3.4 : 0, al = (HAR_FZ[i] - HAR_FA[i]) * t + auf * (1 - t), rp = i < 1 ? ro : i < 4 ? ru : rh, z = (al - rp) * HAR_GR * 0.5;
    // Biegung quer zur Feder, in der Flügelebene ausgerichtet
    const be = (HAR_FA[i] + al - rp) * HAR_GR, d = L.n * (0.1 + 0.26 * HAR_FS[i]) * 0.5, s = Math.sin(d), w1 = Math.cos(d), x1 = -Math.sin(be) * s, y1 = Math.cos(be) * s, z2 = Math.sin(z), w2 = Math.cos(z);
    B[f0 + i].quaternion.set(x1 * w2 + y1 * z2, sx * (y1 * w2 - x1 * z2), sx * w1 * z2, w1 * w2);
  }
}
// Bein aus drei Winkeln gegen die Senkrechte; nick = Neigung des Beckens
const HAR_BW3 = [Math.atan2(0.125, 0.2), Math.atan2(-0.2, 0.32), Math.atan2(0.105, 0.342)];
function harBeinLage3(B, sx, b1, b2, b3, zeh, kr, nick, aus) {
  const [th, sh, ft] = bsLegB3(sx), z = HAR.zehen + (sx > 0 ? 0 : 2), r1 = HAR_BW3[0] - b1, r2 = HAR_BW3[1] - b2, r3 = HAR_BW3[2] - b3;
  B[th].rotation.set(r1 - nick, 0, sx * aus);
  B[sh].rotation.x = r2 - r1;
  B[ft].rotation.x = r3 - r2;
  B[z].rotation.x = zeh - r3 - 0.55 * Math.max(0, kr) + 0.9 * Math.max(0, -kr);
  B[z + 1].rotation.x = zeh - r3 + 0.5 * Math.max(0, kr) - 1.1 * Math.max(0, -kr);
}
const harTiefe3 = (b1, b2, b3) => 0.2358 * Math.cos(b1) + 0.3774 * Math.cos(b2) + 0.3578 * Math.cos(b3);

const _harL = [{}, {}];
function harAnim3(a, e, dt, corpse) {
  const def = a.model.def3, DEF = def.dfl || (def.dfl = Object.assign({}, HAR_DEF3, def.base)), c = bsPrelude3(a, e, dt, corpse, def, DEF);
  const { S, now, zt, atem } = c, B = a.bones, P = S.P, T = S.T, C = def.C, sc = a.model.scale;
  if (S.flug == null) Object.assign(S, { flug: c.moving || c.foe ? 1 : 0, wp: Math.random() * 6, amp0: 0, luft: 1, landAb: 0, hov: 0 });
  const ort = bsOrt3(a, e, c), h = a.heading, sh = Math.sin(h), ch = Math.cos(h), k5 = 1 - Math.exp(-c.dt * 6);
  S.gv = (S.gv || 0) + (bwKlemm(ort.x.v * sh + ort.z.v * ch, -7, 7) - (S.gv || 0)) * k5;
  S.gq = (S.gq || 0) + (bwKlemm(ort.x.v * ch - ort.z.v * sh, -7, 7) - (S.gq || 0)) * k5;
  S.spd = S.gv;
  bsTraeg3(S, c);
  const fahrt = bwKlemm(S.gv / Math.max(0.8, sc) / 3.6, -0.4, 1.15), w1 = bwWehen(zt * 0.8, 3), w2 = bwWehen(zt * 0.62, 8), w3 = bwWehen(zt * 0.7, 14);
  // aus der Nähe tritt sie zu, sonst Böe und Schrei
  if (c.sl && c.sl.neu && def.nah && c.foe && hyp(c.foe.x - e.x, c.foe.y - e.y) * U3 < 1.6 + sc) S.kind = Math.random() < 0.75 ? def.nah : S.kind;
  // --- Fliegen oder stehen ---
  const wach = !corpse && (c.moving || c.foe || c.wind > 0 || c.hit > 0 || c.roar < 2 || c.cast);
  if (wach) S.landAb = now + 1 + Math.random() * 2.2;
  if (!corpse && c.dt > 0) S.flug = bwKlemm(S.flug + (wach || now < S.landAb ? c.dt / 0.42 : -c.dt / 0.95), 0, 1);
  const fl = S.flug * S.flug * (3 - 2 * S.flug), auf = 4 * S.flug * (1 - S.flug);
  if (corpse) {
    const u = now - e.start, n = Math.max(0, u - 0.4);
    if (!S.beinA) S.beinA = e.flip ? 1 : -1;
    S.liegt = bwStufe(0.12, 0.44, u);
    S.stoss = 0.075 * Math.exp(-7 * n) * Math.abs(Math.sin(12 * n));
    harFall3(T, u, S.beinA);
  }
  else {
    if (fl < 1) for (const k in HAR_STAND3) T[k] += (HAR_STAND3[k] - T[k]) * (1 - fl);
    if (e.stun > 0 || c.stagger) Object.assign(T, { headUp: -0.25, kopfZ: 0.5 * Math.sin(now * 2.3), look: 0.1, jaw: 0.25, side: 0.16 * Math.sin(now * 2.1), hoch: -0.2 * fl, haube: 0.2 });
    else if (c.roar < 1.95) {
      const k = 1 - bwStufe(1.4, 1.95, c.roar);
      Object.assign(T, { lean: 0.5 - 0.42 * k, headUp: 0.3 * k, jaw: 1.1 * k, haube: k, hoch: 0.16 * k, hL: 0.12 + 0.42 * k, hR: 0.12 + 0.42 * k, vL: 0.05 + 0.4 * k, vR: 0.05 + 0.4 * k, fL: 0, fR: 0, amp: 1 - 0.7 * k, spreiz: 0.8 * k, sfan: 0.8 * k, kr: 0.8 * k, b1: 0.95, look: 0.4, glow: 0.8 * k });
      c.beben = 0.8 * k * bwStufe(0.15, 0.4, c.roar);
    } else if (c.moving) {
      // Streckenflug: flach liegen, Beine unter den Schwanz, zwischendurch gleiten
      const v = bwKlemm(fahrt, 0, 1);
      if (c.now > (S.gleitAb || 0) + 1.1 || S.gleitAb > c.now + 6) S.gleitAb = c.now + 1.2 + Math.random() * 1.8;
      const gl = c.foe ? 0 : bwStufe(0, 0.2, c.now - S.gleitAb) * (1 - bwStufe(0.75, 1.05, c.now - S.gleitAb)) * bwStufe(0.7, 0.95, v);
      Object.assign(T, { lean: 0.5 + 0.55 * v, b1: 1.02 - 0.62 * v, b2: -0.52 - 0.81 * v, b3: 0.12 - 1.62 * v, zeh: 0.7 + 0.8 * v, kr: -0.35 - 0.3 * v, amp: (0.95 - 0.1 * v) * (1 - 0.9 * gl), hL: 0.12 + 0.02 * v + 0.05 * gl, hR: 0.12 + 0.02 * v + 0.05 * gl, vL: 0.05 + 0.16 * gl, vR: 0.05 + 0.16 * gl, sfan: 0.25 - 0.2 * v + 0.3 * gl, sheb: -0.06 * v, spreiz: 0.2 + 0.3 * gl });
      if (c.foe) Object.assign(T, { haube: 0.45, jaw: 0.12 });
    } else if (c.foe) Object.assign(T, { haube: 0.5 + 0.2 * w2, side: 0.1 * w3, twist: 0.12 * w2, lean: 0.46 + 0.06 * w1, jaw: 0.1 + 0.08 * w1, sfan: 0.45, kr: 0.25 + 0.2 * w3, glow: 0.25, b1: 1.08 + 0.12 * w1 });
    else if (S.flug < 0.02) harRuhe3(T, c, S);
    if (auf > 0.02) {
      // Abheben: kräftige Schläge; Landen: aufrichten, bremsen, Beine nach vorn
      if (wach) { T.amp += 0.35 * auf; T.lean += 0.1 * auf; T.hL += 0.12 * auf; T.hR += 0.12 * auf; }
      else Object.assign(T, { lean: T.lean - 0.4 * auf, amp: T.amp + 0.7 * auf, hL: T.hL + 0.3 * auf, hR: T.hR + 0.3 * auf, vL: T.vL + 0.3 * auf, vR: T.vR + 0.3 * auf, sfan: T.sfan + 0.7 * auf, b1: T.b1 + 0.3 * auf, b2: T.b2 + 0.25 * auf, b3: T.b3 + 0.2 * auf, zeh: T.zeh - 0.4 * auf, kr: T.kr + 0.6 * auf });
    }
    if (def.haltung) def.haltung(T, c, S, fl);
    if (c.wind > 0 || c.hit > 0) {
      bsHieb3(T, (def.hieb && def.hieb[S.kind]) || HAR_HIEB3[S.kind], c, S);
      T.side += 0.12 * S.va * Math.max(c.wind, c.hit);
      c.beben = Math.max(c.beben, (S.kind === 'schrei' ? 0.7 : 0.25) * Math.max(c.wind * (1 - c.hit), S.kind === 'schrei' ? c.hit : 0));
    }
  }
  bsFolge3(S, T, HAR_F3, c);
  harBlick3(a, e, c, bwKlemm(P.look, 0, 1));
  // --- Flügelschlag: Winkel, Falten beim Aufschlag, Nachlauf der Federn ---
  const takt = (C.takt || 2) * (1 + 0.22 * Math.max(0, fahrt) + 0.3 * auf) * (e.stun > 0 ? 0.6 : 1), amp = Math.max(0, P.amp);
  S.wp += c.dt * takt * BGW_TAU * (amp > 0.03 ? 1 : 0.25);
  const p = S.wp + 0.32 * Math.sin(S.wp + 0.4), st = Math.sin(p), v0 = Math.cos(p), up = Math.max(0, v0), ab = Math.max(0, -v0), up2 = Math.max(0, Math.cos(p - 0.55)), weit = (C.schlag || 0.68) * amp;
  const zit = c.beben * 0.012, lean = P.lean + S.lehn.x * 0.8 + 0.035 * amp * v0, tau = Math.max(0.1, Math.min(1.45, lean + 0.42)), ct = Math.cos(tau), si = Math.sin(tau);
  const roll = P.side + 0.03 * w3 * fl - bwKlemm(0.16 * S.hvW.x, -0.5, 0.5) * fl * (0.4 + 0.6 * Math.max(0, fahrt)) - 0.04 * bwKlemm(S.gq / Math.max(0.8, sc), -3, 3) * fl;
  for (const sx of BS_SIDES3) {
    const q = sx > 0 ? 'L' : 'R', L = _harL[sx > 0 ? 0 : 1], f = P['f' + q], phi = weit * (st + 0.12) * (1 + 0.12 * sx * bwKlemm(S.hvW.x, -2, 2)), zi = zit * 2.2 * Math.sin(c.t * 57 + sx);
    L.f = bwKlemm(f + amp * 0.3 * Math.pow(up, 0.8) * (1 - f), -0.04, 1.04);
    L.g = bwKlemm(f + amp * 0.44 * Math.pow(up2, 0.8) * (1 - f), -0.04, 1.04);
    L.h = P['h' + q] + phi * ct * 0.95 + zi - 0.22 * bwKlemm(S.V['h' + q] || 0, -3, 3) * 0.1;
    L.v = P['v' + q] + phi * si;
    L.x = (0.16 * ab - 0.2 * up) * amp * 0.8;
    L.n = amp * (1.15 * ab - 0.55 * up) - bwKlemm(0.32 * (S.V['v' + q] || 0), -1.6, 1.6) + zi * 4;
    L.sp = P.spreiz + 0.5 * ab * amp;
    harFluegelLage3(B, sx, L);
  }
  // --- Rumpf ---
  const lie = corpse ? S.liegt || 0 : 0, pb = B[BB3.pelvis], boden = 0.058 + 0.03 * Math.cos(lean * 0.45) + harTiefe3(P.b1, P.b2, P.b3);
  pb.position.y = (boden * (1 - fl) + HAR_J3.hipY * fl) * (1 - lie) + 0.135 * lie + zit * Math.sin(c.t * 61) + (corpse ? S.stoss || 0 : 0);
  pb.position.z += -0.05 * (1 - fl) * (1 - lie);
  pb.position.x += zit * Math.sin(c.t * 53) + 0.018 * w2 * (1 - fl) * (1 - lie);
  const nick = lean * (0.5 + 0.5 * lie);
  pb.rotation.set(nick, P.twist * 0.25, roll * 0.75);
  B[BB3.spine].rotation.set(lean * 0.26 * (1 - lie), P.twist * 0.35, roll * 0.25);
  const cb = B[BB3.chest];
  cb.rotation.set(lean * 0.24 * (1 - lie) - 0.02 * atem, P.twist * 0.4, 0);
  cb.scale.set(1 + 0.012 * atem, 1, 1 + 0.024 * atem);
  // Kopf bleibt ruhig, während der Rumpf auf und ab geht
  const hoch = lean * (1 - lie) + P.headUp, kz = P.kopfZ + (S.hbW ? S.hbW.x : 0) * (1 - lie);
  B[BB3.neck].rotation.set(-0.45 * hoch + 0.25 * S.lookX, 0.4 * S.lookY + 0.4 * P.kopfG - 0.3 * P.twist, 0.3 * kz - 0.4 * roll);
  B[BB3.head].rotation.set(-0.55 * hoch + 0.4 * S.lookX, 0.6 * S.lookY + 0.6 * P.kopfG - 0.3 * P.twist, 0.7 * kz - 0.35 * roll + zit * 3 * Math.sin(c.t * 47));
  B[BB3.jaw].rotation.x = Math.max(0, P.jaw) * (C.vogel ? 0.62 : 0.8);
  B[HAR.schopf].rotation.set(0.78 * P.haube - 0.32 * Math.max(0, fahrt) * (1 - P.haube) - 0.05 * S.lehn.x + 0.03 * w1 - 0.04 * amp * v0, 0.06 * S.sw[0].x, 0.05 * w2);
  // --- Schwanz: Steuer und Bremse ---
  const t1 = B[HAR.schwanz], fan = Math.max(-0.1, P.sfan);
  t1.rotation.set(P.sheb + (0.06 * w1 + 0.1 * amp * Math.sin(p + 0.9)) * fl - 0.22 * fan * fl, 0.12 * S.sw[1].x, 0.1 * S.sw[1].x - 0.4 * roll * fl);
  B[HAR.schwanz + 1].rotation.set(0.07 * amp * Math.sin(p + 0.2) - 0.06 * S.lehn.x, 0, 0.05 * S.sw[2].x);
  B[HAR.schwanz + 2].rotation.x = 0.08 * amp * Math.sin(p - 0.4);
  for (const sx of BS_SIDES3) B[HAR.faecher + (sx > 0 ? 0 : 1)].rotation.set(0.05 * amp * Math.sin(p - 0.1), sx * 0.26 * fan, sx * 0.5 * fan);
  // --- Beine ---
  for (const sx of BS_SIDES3) {
    const i = sx > 0 ? 0 : 1, w = bwWehen(zt * 0.9 + i * 2.3, 13 + i) * fl, d = amp * fl * 0.07;
    harBeinLage3(B, sx, P.b1 + 0.08 * w + (i ? -0.05 : 0.08) * fl + d * Math.sin(p + 2.2) + (lie ? S.beinA * sx * 0.16 * lie : 0), P.b2 + 0.07 * w + d * Math.sin(p + 1.5), P.b3 + 0.1 * bwWehen(zt * 0.9 + i * 2.3 - 0.6, 13 + i) * fl + d * 1.4 * Math.sin(p + 1), P.zeh, P.kr, nick, 0.02 + 0.05 * fl + 0.1 * lie);
  }
  if (C.frei) C.frei(a, c, S, P, fl);
  // --- Lage ---
  const vor = P.vor * 0.5 * sc;
  if (corpse) { const u = now - e.start, g = S.hov - 7.5 * sc * u * u; bsPlace3(a, e, c, def, Math.max(0, g), P.glow, ort.x.x + sh * vor, ort.z.x + ch * vor); return S; }
  S.hov = Math.max(0, ((def.float || 0.5) + P.hoch - 0.055 * amp * Math.cos(p + 0.5) + 0.04 * w2) * fl) * sc;
  bsPlace3(a, e, c, def, S.hov, P.glow, ort.x.x + sh * vor, ort.z.x + ch * vor);
  return S;
}

function harRuhe3(T, c, S) {
  if (!S.gestAb) S.gestAb = c.now + 0.6 + Math.random() * 3;
  if (!S.geste && c.now > S.gestAb) S.geste = { g: HAR_GESTEN3[Math.floor(Math.random() * HAR_GESTEN3.length)], t0: c.now, s: Math.random() < 0.5 ? -1 : 1 };
  if (!S.geste) return;
  const u = (c.now - S.geste.t0) / S.geste.g[0];
  if (u >= 1 || u < 0) { S.geste = null; S.gestAb = c.now + 1.2 + Math.random() * 3.6; } else S.geste.g[1](T, bwStufe(0, 0.24, u) * (1 - bwStufe(0.72, 1, u)), u, S.geste.s);
}

// Tod: getroffen, die Flügel klappen hoch, sie stürzt und bleibt mit ausgebreiteten Flügeln liegen
const HAR_TOD3 = { a: 0.3, at: 0.5, dur: 0.5 };
function harFall3(T, u, s) {
  if (u < 0.14) Object.assign(T, { lean: -0.1, headUp: 0.35, jaw: 1.1, haube: 1, hL: 0.5, hR: 0.45, vL: 0.5, vR: 0.6, fL: 0.2, fR: 0.25, amp: 0, look: 0, b1: 1.1, b2: 0, b3: 0.2, kr: 0.9, side: 0.2 * s });
  else if (u < 0.44) Object.assign(T, { lean: 1.2, headUp: -0.1, jaw: 0.7, haube: 0.4, hL: 0.35 + 0.2 * s, hR: 0.35 - 0.2 * s, vL: 0.95, vR: 0.95, fL: 0.3, fR: 0.3, amp: 0, look: 0, b1: 0.2, b2: -0.7, b3: -0.6, kr: 0.2, side: 0.3 * s });
  else Object.assign(T, { lean: 1.52, headUp: -0.12, kopfG: 0.75 * s, kopfZ: 0.12 * s, jaw: 0.3, haube: 0, hL: s > 0 ? 0.28 : -0.3, hR: s > 0 ? -0.3 : 0.28, vL: -0.14, vR: -0.14, fL: s > 0 ? 0.06 : 0.5, fR: s > 0 ? 0.5 : 0.06, amp: 0, look: 0, b1: -1.35, b2: -1.5, b3: -1.42, zeh: 1.5, kr: -0.5, side: 0, sfan: 0.5, sheb: -0.46, spreiz: 0.3, glow: -1 });
}

function harReg3(id, C, D) {
  C.id = id;
  C.bau = harBau3;
  C.def = Object.assign({ kind: 'harpyie', lauf: harAnim3, mob: 1, tod: HAR_TOD3, bruell: 0.55, blob: 0.85, float: 0.5, melee: ['boe', 'schrei', 'boe'], nah: 'krallen', emi: [0.05, 0.05, 0.08], C }, D);
  GMO3[id] = C;
}

// ==================================================== Arten ====================================================
harReg3('harpyie', {
  kopf: 'haube', schmuck: 'zaehne', h: 1.72, feather: '#5b3f78', featherB: '#a08bb6', band: '#33224a', featherTip: '#2a1b3d', brust: '#b8a4c8', brustBand: '#5b3f78', deck: '#6a4a8a', deckTip: '#3a2750', deckB: '#b7a4c9',
  krause: '#4a3164', krause2: '#a08bb6', schopf: '#4a3164', schopfB: '#8a72a4', schopfTip: '#1f142e', hair: '#3a2350', hairTop: '#6f4c90', skin: '#c59c86', eye: '#ffb52a', leg: '#b98a3a', legD: '#6e4a1c', claw: '#1c1720', fussring: '#a8763a', fussringTop: '#e0b468'
});
harReg3('nebelharpyie', {
  kopf: 'eule', schmuck: 'stein', h: 1.8, spann: 1.06, federB: 1.12, spitzfeder: 0.12, takt: 1.7, feather: '#74827d', featherB: '#c2ccc7', band: '#4a5652', featherTip: '#cfd9d4', brust: '#cbd5d0', brustBand: '#74827d', deck: '#87958f', deckTip: '#d5deda', deckB: '#d3dcd7',
  krause: '#8b9993', krause2: '#d3dcd7', schleier: '#d3dcd6', schleierTip: '#59655f', schopf: '#74827d', schopfTip: '#dfe7e2', hair: '#93a19b', hairTop: '#d9e2dd', skin: '#a9afa6', lippe: '#7a7470', eye: '#e2fff4', lid: '#141a18', leg: '#8a7f58', legD: '#4a4632', claw: '#23262a', stiefel: 1, hose: '#87958f', hoseB: '#d3dcd7', augeK: 1.35, irisK: 0.72
});
harReg3('i_blitzharpyie', {
  kopf: 'kamm', schmuck: 'kristall', h: 1.72, takt: 2.2, feather: '#2b4a9c', featherB: '#86a4dc', band: '#14265c', featherTip: '#dcebff', brust: '#9db4e2', brustBand: '#2b4a9c', deck: '#3560b8', deckTip: '#16295f', deckB: '#a4bdea',
  krause: '#1f3a80', krause2: '#dcebff', schopf: '#2f58b4', schopfB: '#5f86d8', schopfTip: '#0f1d48', hair: '#1a2c68', hairTop: '#4b74cf', skin: '#c79f8c', eye: '#fff27a', leg: '#4a5064', legD: '#262a38', claw: '#cfe4ff', kielglut: '#8fd4ff', fussring: '#8a93a8', fussringTop: '#d8e4f8'
});
harReg3('i_sturmharpyie', {
  kopf: 'schweif', schmuck: 'silber', h: 1.76, spann: 1.1, federB: 0.92, spitzfeder: 0.6, gabel: 1, schwanzL: 0.82, schwanzW: 0.34, feather: '#8593a2', featherB: '#dde6ee', band: '#46525f', featherTip: '#333d48', brust: '#e2e8ee', brustBand: '#8593a2', deck: '#a3b0be', deckTip: '#46525f', deckB: '#eef3f7',
  krause: '#c9d3dd', krause2: '#6b7886', schopf: '#c3ced9', schopfB: '#e6edf4', schopfTip: '#39444f', hair: '#66737f', hairTop: '#c3ced9', skin: '#c7a390', eye: '#8fe0ff', leg: '#6a7480', legD: '#343b44', claw: '#1a1f26', fussring: '#9aa6b4', fussringTop: '#f2f6fa'
});
harReg3('i_lichtfalke', {
  kopf: 'falke', schmuck: 'sonne', vogel: 1, h: 1.74, hoehe: 1.86, spitzfeder: 0.55, takt: 2.1, feather: '#c99d50', featherB: '#fbe8c4', band: '#8c5a22', featherTip: '#fff2d2', brust: '#f6e2bd', brustBand: '#a4661f', sperber: 0.8, deck: '#dcb266', deckTip: '#9a6528', deckB: '#fff0d4',
  schopf: '#d3a453', schopfB: '#f4dcae', schopfTip: '#fff0cc', skin: '#fbeacb', hair: '#d3a453', hairTop: '#fff0cc', eye: '#ffb733', wachs: '#e8a92c', schnabel: '#5a4a3a', leg: '#e0a030', legD: '#8a5a16', claw: '#1e1812', fussring: '#d8a030', fussringTop: '#ffe9a8'
});
