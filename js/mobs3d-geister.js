'use strict';
// Geister (seit 16.85): schwebende Gestalten aus Stoff, Licht und Dunst statt gefalteter Kegel. Jeder Geist trägt ein
// Gewand mit gerechneten Falten, das unten in lange Zungen ausläuft und in Schein übergeht; weite Ärmel hängen von
// eigenen Knochen und folgen der Schwerkraft, nicht dem Arm. Kein Gang: Der Geist schwebt, lehnt sich in die Bewegung
// und zieht das Gewand hinter sich her.
//
// Aufbau (geiBau3): Kopf (GEI_KOPF3), Gewand, Ärmel, Hände, Schein und Zubehör je Art; Eintrag über geiReg3 in GMO3
// (js/mobs3d.js). Die Knochen 0–12, 26–29 heißen wie bei den Zweibeinern (BB3), damit Köpfe und Stoffhelfer passen.
// Bewegung: geiAnim3 (def.lauf in bossAnim3), Hände über Zielpunkte (geiArm3), Schweif und Saum als Kette mit Federn.

const GEI = { ring: 13, schweif: 19, aermel: 24, c1: 26, c2: 27, halb: 28, finger: 30, haar: 32, licht: 34, frei: 35, n: 38 };
const GEI_J3 = { hipY: 0.95, spineY: 1.1, chestY: 1.26, shY: 1.4, shX: 0.205, neckY: 1.52, headY: 1.62, headZ: 0.03, jawY: 1.6, jawZ: 0.06 };
// Arme in Ruhe halb erhoben: Oberarm hängt, Unterarm zeigt nach vorn, die Hand hängt etwas
const geiArmLage3 = (k = 1) => {
  const L = (sx) => {
    const S = [sx * 0.205, 1.4, -0.012], E = [S[0] + sx * 0.125 * k, S[1] - 0.262 * k, S[2] - 0.06 * k], W = [E[0] - sx * 0.03 * k, E[1] + 0.03 * k, E[2] + 0.3 * k];
    return { S, E, W, Hd: [W[0] - sx * 0.012, W[1] - 0.06, W[2] + 0.17] };
  };
  return { [-1]: L(-1), 1: L(1) };
};
// Querschnitt des Gewands: [Höhe, Mitte z, halbe Breite, vorn, hinten], von unten nach oben
const GEI_GEWAND3 = {
  kutte: [[0.04, -0.32, 0.34, 0.2, 0.22], [0.2, -0.22, 0.345, 0.225, 0.24], [0.4, -0.12, 0.315, 0.232, 0.245], [0.6, -0.05, 0.262, 0.208, 0.218], [0.8, -0.015, 0.205, 0.164, 0.174], [0.97, 0, 0.176, 0.133, 0.146], [1.12, 0, 0.182, 0.128, 0.142], [1.27, 0, 0.212, 0.134, 0.155], [1.38, -0.005, 0.226, 0.122, 0.148], [1.455, -0.01, 0.184, 0.105, 0.132], [1.52, -0.005, 0.108, 0.084, 0.098], [1.57, 0, 0.066, 0.066, 0.072]],
  // schmale Taille, weit ausschwingender Saum
  kleid: [[0.04, -0.34, 0.39, 0.235, 0.255], [0.2, -0.235, 0.36, 0.24, 0.255], [0.4, -0.13, 0.298, 0.222, 0.236], [0.6, -0.055, 0.23, 0.184, 0.194], [0.8, -0.015, 0.174, 0.14, 0.15], [0.97, 0, 0.144, 0.112, 0.122], [1.12, 0, 0.15, 0.114, 0.12], [1.27, 0, 0.19, 0.13, 0.14], [1.38, -0.005, 0.212, 0.118, 0.14], [1.455, -0.01, 0.172, 0.1, 0.122], [1.52, -0.005, 0.092, 0.074, 0.088], [1.57, 0, 0.058, 0.058, 0.064]],
  // hager, unten schmal wie ein Schweif
  schmal: [[0.04, -0.4, 0.2, 0.12, 0.13], [0.2, -0.27, 0.225, 0.145, 0.155], [0.4, -0.145, 0.222, 0.16, 0.17], [0.6, -0.06, 0.198, 0.156, 0.164], [0.8, -0.02, 0.166, 0.134, 0.142], [0.97, 0, 0.15, 0.116, 0.126], [1.12, 0, 0.172, 0.12, 0.136], [1.27, 0, 0.212, 0.13, 0.156], [1.38, -0.005, 0.23, 0.12, 0.15], [1.455, -0.01, 0.186, 0.104, 0.132], [1.52, -0.005, 0.108, 0.082, 0.098], [1.57, 0, 0.066, 0.064, 0.072]]
};
const GEI_RING_Y = 0.74, GEI_SCHWEIF_Y = [0.82, 0.64, 0.46, 0.3, 0.16];

function geiSkelett3(P, C) {
  const J = GEI_J3, L = [];
  const k = (i, pos, parent, halb) => { L[i] = halb ? { pos, parent, halb } : { pos, parent }; };
  k(0, [0, 0, 0], -1);
  k(BB3.pelvis, [0, J.hipY, 0], 0);
  k(BB3.spine, [0, J.spineY, 0], 1);
  k(BB3.chest, [0, J.chestY, 0], 2);
  k(BB3.neck, [0, J.neckY, 0], 3);
  k(BB3.head, [0, J.headY, J.headZ - 0.02], 4);
  k(BB3.jaw, [0, J.jawY, J.jawZ], 5);
  for (const sx of [1, -1]) {
    const [u, f, h] = bsArmB3(sx), q = sx > 0 ? 0 : 1, Q = P[sx];
    k(u, Q.S, BB3.chest);
    k(f, Q.E, u);
    k(h, Q.W, f);
    k(GEI.aermel + q, bsLerp3(Q.E, Q.W, 0.62), f);
    k(GEI.halb + q, Q.S, BB3.chest, u);
    k(GEI.finger + q, bsLerp3(Q.W, Q.Hd, 0.52), h);
  }
  // Schweif: Kette in der Mitte; Saum: sechs Bahnen rundum
  const T = GEI_GEWAND3.kutte;
  GEI_SCHWEIF_Y.forEach((y, i) => k(GEI.schweif + i, [0, y, mkrTab3(T, y, 1)], i ? GEI.schweif + i - 1 : BB3.pelvis));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * BGW_TAU; k(GEI.ring + i, [Math.sin(a) * 0.17, GEI_RING_Y, -0.02 + Math.cos(a) * 0.14], GEI.schweif); }
  k(GEI.c1, [0, 1.42, -0.13], BB3.chest);
  k(GEI.c2, [0, 1.02, -0.17], GEI.c1);
  k(GEI.haar, C.haar ? [0, 1.63, -0.12] : [0, 1.76, -0.09], BB3.head);
  k(GEI.haar + 1, C.haar ? [0, 1.36, -0.26] : [0, 1.7, -0.24], GEI.haar);
  k(GEI.licht, [0, 1.2, 0.42], BB3.chest);
  for (let i = 0; i < 3; i++) k(GEI.frei + i, [0, 1.2, 0], BB3.chest);
  return L;
}
// Gewichte des Gewands: oben Rumpf, unten Schweifkette und Saumbahnen
const _geiG = Array.from({ length: 4 }, () => [0, 0]);
function geiGewicht3(a, y, saum = 0.62) {
  const G = _geiG;
  if (y > 0.86) {
    const J = GEI_J3, t = y > J.chestY ? 1 : hautStufe3(J.spineY - 0.05, J.chestY, y), s = hautStufe3(0.86, J.spineY, y);
    G[0][0] = BB3.pelvis; G[0][1] = 1 - s;
    G[1][0] = BB3.spine; G[1][1] = s * (1 - t);
    G[2][0] = BB3.chest; G[2][1] = s * t;
    G[3][0] = 0; G[3][1] = 0;
    return G;
  }
  // Kette: zwischen den Gelenken weich überblenden
  let i = 0;
  while (i < 4 && y < GEI_SCHWEIF_Y[i + 1]) i++;
  const y0 = GEI_SCHWEIF_Y[i], t = hautStufe3(y0 + 0.07, y0 - 0.07, y), w = saum * hautStufe3(0.76, 0.34, y);
  let u = (a / BGW_TAU) * 6;
  u -= Math.floor(u / 6) * 6;
  const r = Math.floor(u) % 6, q = u - Math.floor(u);
  G[0][0] = i ? GEI.schweif + i - 1 : BB3.pelvis; G[0][1] = (1 - t) * (1 - w);
  G[1][0] = GEI.schweif + i; G[1][1] = t * (1 - w);
  G[2][0] = GEI.ring + r; G[2][1] = w * (1 - q);
  G[3][0] = GEI.ring + ((r + 1) % 6); G[3][1] = w * q;
  return G;
}

// --- Stoff ----------------------------------------------------------------------------------------------------
// Grundform des Gewands; k weitet sie, tiefer reicht unter den Saum hinaus (für den Schein)
function geiForm3(C, k = 1, plus = 0) {
  const T = C.schnitt || GEI_GEWAND3.kutte, w = C.weit || 1;
  return (a, y) => {
    const ca = Math.cos(a), q = Math.max(T[0][0], y), un = Math.max(0, T[0][0] - y), f = mkrTab3(T, q, 3), h = mkrTab3(T, q, 4), b = 1 + (w - 1) * hautStufe3(0.95, 0.4, q);
    return [Math.sin(a) * (mkrTab3(T, q, 2) * k + plus) * b, y, mkrTab3(T, q, 1) - un * 0.5 + ca * ((h + (f - h) * hautStufe3(0.25, 0.75, 0.5 + 0.5 * ca)) * k + plus) * b];
  };
}
// Saum: n breite, runde Zungen, je Zunge verschieden lang (0 … 1, so viel fehlt an der Länge)
const geiSaum3 = (u, s, n) => { const w = BGW_TAU * u, z = 0.5 + 0.5 * Math.cos(n * w + 0.9 * Math.sin(2 * w + s) + s); return (0.74 * z * z + 0.26 * (0.5 + 0.5 * Math.cos((2 * n - 1) * w + s * 2.3))) * (0.72 + 0.28 * Math.sin(3 * w + s * 1.7)); };
function geiGewand3(Q) {
  const { A, C, id } = Q, F = geiForm3(C), y1 = 1.565, y0 = C.unten == null ? 0.04 : C.unten, sat = C.saat || 0.6, fz = C.fetzen == null ? 0.36 : C.fetzen, zn = C.zungen || 6, dr = C.dreh || 0;
  // C.dreh: Falten winden sich um den Leib (Umdrehungen von oben nach unten); das Netz dreht sich mit, damit sie sauber bleiben
  const saum = (u, v, s, f) => y1 + (y0 - y1) * v * (1 - f * geiSaum3(u, s, zn) * v * v * v);
  Q.gewandP = (u, v) => F(u * BGW_TAU, saum(u, v, sat, fz));
  bgwStoff3(A, id + ':gewand', dr ? (u, v) => Q.gewandP(u - dr * v, v) : Q.gewandP, Object.assign({
    zu: 1, nu: Math.round(60 * (C.fein || 1)), nv: Math.round(25 * (C.fein || 1)), falte: bgwFalten3(C.falten || 8, sat, 1.2), tief: (u, v) => 0.003 + (C.tief || 0.04) * hautStufe3(0.12, 0.95, v), hin: [0, 1, -0.05],
    gew: (u, v, p) => geiGewicht3((u - dr * v) * BGW_TAU, p[1]), col: C.stoff, kamm: C.stoffTop, tal: C.stoffD || darker(C.stoff, 0.5), innen: C.innen || darker(C.stoff, 0.72), ende: C.saum, endeV: 0.5, endeK: 0.9, haut: C.stoffK == null ? 0.4 : C.stoffK, glanz: C.stoffGlanz || 0.05
  }, C.gewand));
  // Schein: der Saum löst sich nach unten in Licht auf (nur Farbe, die gegen Schwarz verschwindet)
  if (C.schein === 0) return;
  const S = geiForm3(C, 1.03, 0.014), c1 = new THREE.Color(C.schein || C.saum || C.licht), ys = y0 - 0.2, top = 0.86, fs = (u) => 1 - 0.4 * geiSaum3(u, sat, zn) - 0.1 * geiSaum3(u, sat + 1.7, zn + 3);
  bgwStoff3(A, id + ':schein', (u, v) => S(u * BGW_TAU, top + (ys - top) * v * fs(u)), {
    zu: 1, nu: 48, nv: 11, falte: bgwFalten3(C.falten || 8, sat, 1.2), tief: 0.035, hin: [0, 0.4, -0.1], gew: (u, v, p) => geiGewicht3(u * BGW_TAU, p[1]), col: '#ffffff', mat: 'aura', schatten: 0, haut: 0,
    ton: (u, v, f, c) => { const k = Math.pow(hautStufe3(0.25, 0.74, v), 1.4) * hautStufe3(1, 0.76, v) * (0.55 + 0.45 * Math.max(0, f)); c.copy(c1).multiplyScalar(k * (C.scheinK || 0.75)); }
  });
}
// Weiter Ärmel: eng an der Schulter, zum Handgelenk hin offen, unten hängt der Stoff in einer Spitze herab
function geiAermel3(Q, sx) {
  const { A, C, P, id } = Q, S = P[sx].S, E = P[sx].E, W = P[sx].W, [ub, fb] = bsArmB3(sx), hb = GEI.halb + (sx > 0 ? 0 : 1), sb = GEI.aermel + (sx > 0 ? 0 : 1), o = C.aermel || {}, lang = o.lang == null ? 0.34 : o.lang, off = o.offen || 0.118, eng = o.eng || 0.088, bis = o.bis || 0.93;
  const L = (v) => { const t = Math.max(0, Math.min(1, v)); return t < 0.44 ? bsLerp3(S, E, t / 0.44) : bsLerp3(E, W, ((t - 0.44) / 0.56) * bis); };
  const mitte = (v) => { const d = 0.09 * Math.min(1, v / 0.12) * Math.min(1, (1 - v) / 0.09 + 0.001), a = L(v - d), b = L(v + d); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; };
  const hang = (v) => lang * Math.pow(hautStufe3(0.36, 1, v), 1.25);
  const fz = o.fetzen == null ? 0.14 : o.fetzen;
  const pt = (u, v0) => {
    const v = v0 * (1 - fz * geiSaum3(u, 2.2 + sx, 4) * v0 * v0 * v0), a = u * BGW_TAU, sa = Math.sin(a), ca = Math.cos(a), M = mitte(v), e = 0.02, p = mitte(Math.max(0, v - e)), q = mitte(Math.min(1, v + e));
    let tx = q[0] - p[0], ty = q[1] - p[1], tz = q[2] - p[2];
    const l = Math.hypot(tx, ty, tz) || 1;
    tx /= l; ty /= l; tz /= l;
    const xl = Math.sqrt(1 - tx * tx), X = [xl, (-tx * ty) / xl, (-tx * tz) / xl], Y = [ty * X[2] - tz * X[1], tz * X[0] - tx * X[2], tx * X[1] - ty * X[0]];
    const rk = v < 0.13 ? Math.sqrt(Math.max(0, 1 - (1 - v / 0.13) ** 2)) : 1, hoch = v < 0.13 ? eng * 0.75 * (1 - rk) + 0.008 : 0;
    const w = (eng + (off - eng) * Math.pow(hautStufe3(0.42, 1, v), 1.2)) * rk, h = w * (ca > 0 ? 0.86 : 0.95), un = Math.pow(Math.max(0, -ca), 1.35) * hang(v);
    return [M[0] + X[0] * sa * w * (1 - 0.35 * Math.max(0, -ca) * hautStufe3(0.5, 1, v)) + Y[0] * ca * h - tx * hoch, M[1] + X[1] * sa * w + Y[1] * ca * h - ty * hoch - un, M[2] + X[2] * sa * w + Y[2] * ca * h - tz * hoch - un * 0.28];
  };
  const T = [[hb, 0], [ub, 0], [fb, 0], [sb, 0]];
  (Q.aermelP = Q.aermelP || {})[sx] = pt;
  bgwStoff3(A, id + ':aermel' + sx, pt, Object.assign({
    zu: 1, nu: 26, nv: 16, dicht: 1.12, falte: bgwFalten3(4, 1.1 + sx, 1.8), tief: (u, v) => 0.003 + 0.017 * hautStufe3(0.3, 0.9, v) + 0.007 * Math.exp(-(((v - 0.44) / 0.09) ** 2)), hin: bsLerp3(S, W, 0.5),
    gew: (u, v) => {
      const un = Math.pow(Math.max(0, -Math.cos(u * BGW_TAU)), 1.35) * hang(v), e = hautStufe3(0.35, 0.53, v), s = 0.6 * (1 - hautStufe3(0.03, 0.22, v)), z = hautStufe3(0.02, 0.2, un) * hautStufe3(0.5, 0.75, v);
      T[0][1] = s; T[1][1] = (1 - s) * (1 - e); T[2][1] = (1 - s) * e * (1 - z); T[3][1] = (1 - s) * e * z;
      return T;
    },
    col: C.aermelF || C.stoff, kamm: C.aermelTop || C.stoffTop, tal: C.stoffD || darker(C.stoff, 0.5), innen: C.innen || darker(C.stoff, 0.72), ende: C.saum, endeV: 0.6, endeK: 0.7,
    haut: C.stoffK == null ? 0.4 : C.stoffK, glanz: C.stoffGlanz || 0.05
  }, o.stoff));
}
// Tiefe Kapuze; der Zipfel (o.zipfel) fällt nach hinten und hängt an den Haarknochen
function geiKapuze3(Q, o = {}) {
  const { A, C, K0, KS, id } = Q, z = o.zipfel == null ? 0.7 : o.zipfel, off = o.offen == null ? 0 : o.offen, vor = o.vor == null ? 0.16 : o.vor, T = [[BB3.head, 0], [GEI.haar, 0], [GEI.haar + 1, 0]];
  const zipf = (th, ph) => Math.exp(-(((ph - 2.2) / 0.5) ** 2)) * Math.pow(Math.max(0, Math.cos(th)), 1.6);
  const win = (u, v) => { const th = (u - 0.5) * BGW_TAU, ct = Math.cos(th), f0 = 0.98 + off - 0.16 * Math.max(0, ct) - 0.14 * Math.max(0, -ct); return [th, f0 + (Math.PI - 0.02 - f0) * v]; };
  bgwStoff3(A, id + ':kapuze', (u, v) => {
    const [th, ph] = win(u, v), ct = Math.cos(th), st = Math.sin(th), ob = Math.max(0, ct), un = Math.max(0, -ct), sp = Math.sin(ph), cp = Math.cos(ph), q = zipf(th, ph) * z, lip = 0.06 * Math.exp(-v * 14);
    return [K0[0] + st * sp * (1.13 + 0.2 * un + lip) * KS * (1 - 0.22 * Math.min(1, q)), K0[1] + (ct * sp * (1.32 + 0.42 * un + lip) + 0.02 + 0.3 * q - 0.24 * q * q) * KS, K0[2] + (cp * 1.36 - 0.05 + vor * ob * (1 - v) + 0.05 * un - 1.05 * q) * KS];
  }, Object.assign({
    nu: 34, nv: 14, falte: bgwFalten3(6, 0.4, 1.2), tief: (u, v) => KS * 0.05 * hautStufe3(0.03, 0.5, v) * (1 - 0.8 * hautStufe3(0.75, 1, v)), hin: K0, col: C.haube || C.stoff, kamm: C.haubeTop || C.stoffTop, tal: C.stoffD || darker(C.haube || C.stoff, 0.5), innen: '#0a0b12',
    borte: { col: C.rand || C.stoffTop, r: 0.042 * KS, unten: 0, oben: 1, shine: 0.25 }, haut: C.stoffK == null ? 0.4 : C.stoffK, glanz: C.stoffGlanz || 0.05,
    gew: (u, v) => { const [th, ph] = win(u, v), q = Math.min(1, zipf(th, ph) * 1.25) * (z > 0.35 ? 1 : 0); T[0][1] = 1 - q; T[1][1] = q * (1 - 0.55 * q); T[2][1] = q * 0.55 * q; return T; }
  }, o.stoff));
}
// Kragen der Kapuze: legt sich über Schultern, Gewand und Ärmelansatz
function geiGugel3(Q, o = {}) {
  const { A, C, K0, KS, id } = Q, J = GEI_J3, sX = J.shX, y1 = K0[1] - 0.66 * KS, y0 = J.shY - (o.lang == null ? 0.14 : o.lang), T = [[BB3.neck, 0], [BB3.chest, 0], [GEI.halb, 0], [GEI.halb + 1, 0]];
  const fz = o.fetzen == null ? 0.42 : o.fetzen, zn = o.zungen || 5;
  bgwStoff3(A, id + ':gugel', Q.gugelP = (u, v0) => {
    const v = v0 * (1 - fz * geiSaum3(u, 3.1, zn) * v0 * v0), a = Math.PI + u * BGW_TAU, sa = Math.sin(a), ca = Math.cos(a), t = Math.pow(v, 0.8), vo = Math.max(0, ca), s = hautStufe3(0, 0.72, v);
    return [sa * (0.86 * KS + (sX * 1.36 + (o.weit || 0) - 0.86 * KS) * s), y1 - (o.vorn == null ? 0.55 : o.vorn) * KS * vo * vo * (1 - v) + (y0 - y1) * (0.3 * v + 0.7 * v * v) - 0.05 * vo * vo * t, -0.012 + ca * (0.92 * KS + (0.172 + 0.03 * Math.max(0, -ca) + (o.weit || 0) - 0.92 * KS) * s)];
  }, Object.assign({
    zu: 1, nu: 40, nv: 8, falte: bgwFalten3(8, 2.1), tief: (u, v) => 0.003 + 0.014 * v, col: C.haube || C.stoff, kamm: C.haubeTop || C.stoffTop, tal: C.stoffD || darker(C.haube || C.stoff, 0.5), innen: C.innen || darker(C.stoff, 0.72),
    haut: C.stoffK == null ? 0.4 : C.stoffK, glanz: C.stoffGlanz || 0.05, hin: [0, J.shY - 0.2, 0], borte: o.borte ? { col: C.rand || C.stoffTop, r: 0.011 } : null,
    gew: (u, v, p) => { const h = 0.7 * hautStufe3(0.45, 1.05, Math.abs(p[0]) / sX), n = (1 - hautStufe3(0, 0.45, v)) * (1 - h); T[0][1] = n; T[1][1] = 1 - n - h; T[2][1] = p[0] > 0 ? h : 0; T[3][1] = p[0] > 0 ? 0 : h; return T; }
  }, o.stoff));
}

// --- Hände, Augen, Seelenlicht ----------------------------------------------------------------------------------
// Lange, dünne Finger mit Gelenken; C.hand: { col, top, kralle (Farbe), r, lang, krumm, spreiz, ab (Beginn der Kralle), shine }
function geiHand3(Q, sx) {
  const { A, C, P, id, fern } = Q, H = Object.assign({ r: 0.0135, lang: 1, krumm: 1, spreiz: 1, ab: 0.7, knoten: 0.5, shine: 0.15, haut: 0.3 }, C.hand), E = P[sx].E, W = P[sx].W, Hd = P[sx].Hd, [, fb, h] = bsArmB3(sx), fi = GEI.finger + (sx > 0 ? 0 : 1);
  const top = H.top || lighter(H.col, 0.3), kr = H.kralle || darker(H.col, 0.6), d = [Hd[0] - W[0], Hd[1] - W[1], Hd[2] - W[2]], l = Math.hypot(...d);
  for (let c = 0; c < 3; c++) d[c] /= l;
  const s = [Math.sqrt(1 - d[0] * d[0]), 0, 0], n = [0, 0, 0];
  s[1] = (-d[0] * d[1]) / s[0]; s[2] = (-d[0] * d[2]) / s[0];
  n[0] = d[1] * s[2] - d[2] * s[1]; n[1] = d[2] * s[0] - d[0] * s[2]; n[2] = d[0] * s[1] - d[1] * s[0];
  const pt = (a, q, o) => [W[0] + d[0] * a + s[0] * q + n[0] * o, W[1] + d[1] * a + s[1] * q + n[1] * o, W[2] + d[2] * a + s[2] * q + n[2] * o];
  const opt = { haut: H.haut, shine: H.shine, noShadow: true, mat: H.mat }, ton = (v, a) => mixColor(H.col, top, 0.5 + 0.5 * Math.cos(a));
  // Unterarm (im Ärmel nur vorn zu sehen) und Mittelhand
  bkoZug3(A, id + ':unterarm' + sx, [bsLerp3(E, W, 0.3), bsLerp3(E, W, 0.7), pt(0.012, 0, 0)], (v) => H.r * (1.9 - 0.35 * v), 6, 7, Object.assign({ col: ton, gew: () => [[fb, 1]] }, opt));
  A(ball(10), H.col, { bone: h, p: pt(0.042, 0, -0.002), r: [Math.atan2(-d[1], d[2]), 0, 0], s: [0.037 * (0.6 + 0.4 * H.spreiz), 0.0165, 0.052], top, topK: 0.6, noShadow: true, haut: H.haut, shine: H.shine, mat: H.mat });
  const dick = (v) => H.r * (0.82 + H.knoten * Math.pow(Math.abs(Math.cos((v * 3 + 0.05) * Math.PI)), 6) * (v < 0.72 ? 1 : 0)) * (1 - 0.22 * v) * (v > H.ab ? Math.pow(Math.max(0.0008, (1 - v) / (1 - H.ab)), 0.8) : 1);
  const farbe = (v, a) => (v > H.ab - 0.08 ? mixColor(ton(v, a), kr, hautStufe3(H.ab - 0.08, H.ab + 0.08, v)) : ton(v, a)), gew = (v) => { const t = hautStufe3(0.24, 0.42, v); return [[h, 1 - t], [fi, t]]; };
  for (let k = 0; k < (fern ? 3 : 4); k++) {
    const q = (fern ? k * 1.5 : k) - 1.5, L = 0.165 * H.lang * [0.9, 1, 0.96, 0.8][Math.min(3, Math.round(q + 1.5))], w = q * 0.13 * H.spreiz, c = Math.cos(w), t = Math.sin(w), p = (x, o) => pt(0.07 + x * L * c, q * 0.021 + x * L * t, o * H.krumm);
    bkoZug3(A, id + ':finger' + sx + k, [pt(0.012, q * 0.012, 0), pt(0.07, q * 0.021, 0.004), p(0.36, 0.016), p(0.7, 0.002), p(0.98, -0.052)], dick, 15, 6, Object.assign({ col: farbe, gew }, opt));
  }
  bkoZug3(A, id + ':daumen' + sx, [pt(0.014, -sx * 0.014, 0), pt(0.045, -sx * 0.045, -0.004), pt(0.09, -sx * 0.066, -0.012 * H.krumm), pt(0.09 + 0.045 * H.lang, -sx * 0.066, -0.042 * H.krumm)], (v) => dick(v) * 1.1, 11, 6, Object.assign({ col: farbe, gew: () => [[h, 1]] }, opt));
}
// weicher Schein: gewölbte Scheibe, in der Mitte hell, am Rand schwarz (im Schein-Material unsichtbar); schaut nach +z
function geiHof3(A, col, k, o) {
  const c0 = new THREE.Color(col), n = GEO3_LOD < 1 ? 8 : 16;
  A(geo3('gei:hof' + col + k + n, () => {
    const pos = [0, 0, 0.12], cl = [c0.r * k, c0.g * k, c0.b * k], idx = [], R = [[0.3, 0.62], [0.62, 0.22], [1, 0]];
    R.forEach(([r, h], j) => { for (let i = 0; i < n; i++) { const a = (i / n) * BGW_TAU; pos.push(Math.cos(a) * r, Math.sin(a) * r, 0.12 * (1 - r * r)); cl.push(c0.r * k * h, c0.g * k * h, c0.b * k * h); const p = 1 + j * n + i, q = 1 + j * n + ((i + 1) % n); if (!j) idx.push(0, p, q); else idx.push(p - n, p, q, p - n, q, q - n); } });
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.setIndex(idx);
    G.computeVertexNormals();
    return G;
  }), null, Object.assign({ mat: 'aura', noShadow: true, ao: 0 }, o));
}
// Lichthof um einen Punkt: Hüllen ineinander, nach außen immer schwächer; R Halbmesser außen, k Stärke
function geiHuellen3(A, col, p, R, k, bone, n = 6, hoch = 1) {
  const fern = GEO3_LOD < 1, m = fern ? Math.min(4, n) : n;
  for (let i = 0; i < m; i++) { const t = (i + 0.5) / m, r = R * (0.28 + 0.72 * t) * (fern ? 0.9 : 1); A(ball(fern ? 8 : 10), mixColor('#000000', col, Math.min(1, (k * 1.9 * Math.pow(1 - t, 1.5)) * (6 / m) * 0.32 + 0.008)), { bone, p, s: [r, r * hoch, r], mat: 'aura', noShadow: true, ao: 0 }); }
}
// Schmale Flammenaugen mit Schein; o: { p: [x, y, z] im Kopf, s, wut, kern }
function geiAugen3(Q, o = {}) {
  const { A, C, K0, KS } = Q, p = o.p || [0.36, 0.1, 0.92], s = (o.s || 0.24) * KS, w = o.wut == null ? 0.34 : o.wut;
  for (const sx of [-1, 1]) {
    const at = [K0[0] + sx * p[0] * KS, K0[1] + p[1] * KS, K0[2] + p[2] * KS], bone = BB3.head;
    A(ball(8), C.eye, { bone, p: at, r: [0, sx * 0.3, sx * w], s: [s, s * (o.hoch || 0.46), s * 0.42], mat: 'glow', noShadow: true });
    if (o.kern !== 0) A(ball(6), '#ffffff', { bone, p: [at[0] - sx * s * 0.12, at[1], at[2] + s * 0.24], r: [0, sx * 0.3, sx * w], s: [s * 0.5, s * 0.24, s * 0.25], mat: 'glow', noShadow: true });
    geiHof3(A, o.schein || C.eye, 1, { bone, p: [at[0] + sx * s * 0.3, at[1] + s * 0.1, at[2] + s * 0.3], r: [-0.35, sx * 0.25, sx * w], s: [s * 2.7, s * 1.9, s] });
  }
}
// Seelenlicht zwischen den Händen: heller Kern, Hülle und drei gewundene Schlieren; Knochen GEI.licht
function geiLicht3(Q) {
  const { A, C, id } = Q, p = [0, 1.2, 0.42], bone = GEI.licht, um = () => [[bone, 1]];
  for (const r of [0.034, 0.045, 0.054]) A(ball(8), mixColor(C.licht, '#ffffff', 0.72), { bone, p, s: [r, r, r], mat: 'aura', noShadow: true });
  geiHuellen3(A, C.licht, p, 0.21, 1, bone);
  for (let k = 0; k < 3; k++) {
    const a0 = (k / 3) * BGW_TAU, pts = [0, 1, 2, 3, 4].map((i) => { const a = a0 + i * 0.75, r = 0.085 + i * 0.022; return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.9, p[2] + Math.sin(a * 1.3 + k) * 0.06]; });
    bkoZug3(A, id + ':schliere' + k, pts, (v) => 0.016 * Math.sin(Math.PI * Math.min(1, 0.08 + v)) + 0.001, 10, 4, { col: (v) => mixColor(C.licht, '#000000', 0.15 + 0.85 * v), gew: um, haut: 0, mat: 'aura', noShadow: true });
  }
}

// --- Zubehör ----------------------------------------------------------------------------------------------------
const geiNorm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
// Band aus Licht oder Stoff entlang einer Kurve, beidseitig: o { w(v) halbe Breite, n quer dazu (Richtung), farbe(v, q) → [r, g, b],
// gew(v), mat }. q läuft quer von −1 bis 1; im Schein-Material verschwindet, was schwarz ist
function geiBand3(A, key, pts, o) {
  const nv = lodSeg3(o.nv || 18, 5), nq = GEO3_LOD < 1 ? 2 : o.nq || 4;
  A(geo3('gei:band:' + key + ':' + nv + ',' + nq, () => {
    const K = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), pos = [], cl = [], nor = [], si = [], sw = [], ha = [], idx = [], P = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
    for (const s of [1, -1]) {
      const b0 = pos.length / 3;
      for (let j = 0; j <= nv; j++) {
        const v = j / nv, G = o.gew(v), n = typeof o.n === 'function' ? o.n(v) : o.n, w = o.w(v);
        K.getPointAt(v, P); K.getTangentAt(v, T);
        N.set(n[0], n[1], n[2]).addScaledVector(T, -(n[0] * T.x + n[1] * T.y + n[2] * T.z)).normalize();
        B.crossVectors(T, N);
        for (let i = 0; i <= nq; i++) {
          const q = (i / nq) * 2 - 1, f = o.farbe(v, q), wo = o.wolbe ? o.wolbe * w * (1 - q * q) : 0;
          pos.push(P.x + B.x * q * w + N.x * wo, P.y + B.y * q * w + N.y * wo, P.z + B.z * q * w + N.z * wo);
          nor.push(N.x * s, N.y * s, N.z * s);
          cl.push(f[0], f[1], f[2]);
          aelPushW3(si, sw, G);
          ha.push(Math.round(255 * (o.haut || 0)), 0, 0, 255);
        }
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nq; i++) { const a = b0 + j * (nq + 1) + i, b = a + 1, c = a + nq + 1, d = c + 1; if (s > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    G.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(ha), 4, true));
    G.setIndex(idx);
    return G;
  }), null, { ao: 0, noShadow: true, mat: o.mat || 'aura' });
}
// Farbverlauf über mehrere Stützfarben; k dunkelt ab
function geiVerlauf3(...farben) {
  const C = farben.map((f) => new THREE.Color(f)), c = new THREE.Color();
  return (v, k = 1) => { const f = bwKlemm(v, 0, 0.9999) * (C.length - 1), i = Math.floor(f); c.copy(C[i]).lerp(C[i + 1], f - i); return [c.r * k, c.g * k, c.b * k]; };
}
// Lichtvorhang wie ein Nordlicht: unten scharf und hell, nach oben strahlig verlaufend, an den Enden verlöschend
const geiVorhang3 = (V, k = 1, z = 0) => (v, q) => { const h = q < -0.55 ? (q + 1) / 0.45 : Math.pow((1 - q) / 1.55, 1.5), s = 0.72 + 0.28 * Math.sin(v * 41 + z) * Math.sin(v * 17 + z * 2); return V(v, k * h * s * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + v * 0.95)), 0.7)); };
// Weiche Lichtbahn: in der Mitte hell, Ränder und Ende verlöschen
const geiBahn3 = (V, k = 1, z = 0) => (v, q) => V(v, k * (1 - q * q) * (0.8 + 0.2 * Math.sin(v * 23 + z)) * hautStufe3(-0.02, 0.14, v) * hautStufe3(1, 0.45, v));
// Haar, das wie unter Wasser schwebt: Es fällt vom Scheitel über Nacken und Schultern (ein Tuch mit Rillen und langen
// Spitzen) und treibt erst dann nach hinten weg; dazu zwei breite Strähnen vor den Schultern und wenige lose Haare.
// o { lang, breit (halbe Breite am Rücken), treib (Zug nach hinten), heb (Spitzen steigen), vor (wie weit es um das Gesicht
// reicht, Bogenmaß), welle, locken: 0 ohne vordere Strähnen, n (lose Haare), farbe(v, c, f) Verlauf }
function geiHaar3(Q, o = {}) {
  const { A, C, id, K0, KS, fern } = Q, L = o.lang || 0.62, col = o.col || C.hair, hell = new THREE.Color(o.hell || C.hairTop || lighter(col, 0.35)), br = o.breit || 0.2, tr = o.treib == null ? 0.5 : o.treib, he = o.heb == null ? 0.3 : o.heb, we = o.welle == null ? 1 : o.welle, vo = o.vor || 1.8, v0 = 0.3;
  const wurzel = (e, t) => { const a = e * vo, ph = 0.1 + (0.98 + 0.86 * e * e - 0.1) * t, R = (1.09 + 0.07 * Math.sin(t * Math.PI)) * KS; return [K0[0] + Math.sin(a) * Math.sin(ph) * R, K0[1] + Math.cos(ph) * 1.14 * R, K0[2] - 0.05 * KS - Math.cos(a) * Math.sin(ph) * R]; };
  // Bahn: e quer (−1 rechts … 1 links), t vom Nacken (0) bis zur Spitze (1)
  const flug = (e, t) => {
    const p = wurzel(e, 1), g = hautStufe3(0, 0.4, t), a = e * (vo - (vo - 1.12) * g), rx = 1.07 * KS + (br - 1.07 * KS) * g + 0.09 * t * t, rz = 1.08 * KS + (0.225 - 1.08 * KS) * g, y1 = K0[1] - 0.26 * KS - L * (1 - he) * (1 - 0.1 * e * e);
    return [K0[0] + Math.sin(a) * rx + 0.05 * we * t * Math.sin(t * 5.4 + e * 2.2), p[1] + (y1 - p[1]) * ((t - he * t * t) / (1 - he)) + 0.025 * we * t * Math.sin(t * 7 + e * 3), (K0[2] - 0.05 * KS) * (1 - g) - 0.015 * g - Math.cos(a) * rz - tr * L * t * t * (1 - 0.25 * e * e) - 0.03 * we * t * Math.sin(t * 6 + e * 1.7)];
  };
  const T = [[BB3.head, 0], [BB3.chest, 0], [GEI.haar, 0], [GEI.haar + 1, 0]], gew = (t) => { const g = hautStufe3(0, 0.36, t), h = hautStufe3(0.32, 0.92, t), k = 0.35 * hautStufe3(0.05, 0.3, t) * hautStufe3(0.75, 0.35, t); T[0][1] = 1 - g; T[1][1] = g * k; T[2][1] = g * (1 - k) * (1 - h); T[3][1] = g * (1 - k) * h; return T; };
  bgwStoff3(A, id + ':haar', (u, v) => { const e = 2 * u - 1, v1 = v < v0 ? v : v0 + (v - v0) * (1 - 0.46 * geiSaum3(u * 0.9 + 0.05, 2.2, 8) * ((v - v0) / (1 - v0))); return v1 < v0 ? wurzel(e, v1 / v0) : flug(e, (v1 - v0) / (1 - v0)); }, {
    nu: 38, nv: 18, falte: (u, v) => 0.62 * Math.sin(BGW_TAU * 8 * u + 1.4 * Math.sin(v * 6 + u * 9)) + 0.38 * Math.sin(BGW_TAU * 15 * u + 2 * v), tief: (u, v) => 0.004 + 0.015 * hautStufe3(0.15, 0.55, v), hin: [K0[0], K0[1] - 0.35, K0[2] + 0.05],
    col, kamm: '#' + hell.getHexString(), tal: darker(col, 0.5), innen: darker(col, 0.55), haut: 0.1, glanz: 0.35, schatten: 0,
    ton: (u, v, f, c) => { const m = gdrRausch3(u * 34, v * 2.2, 3); if (o.farbe) o.farbe(v, c, f); c.multiplyScalar(0.84 + 0.3 * m); c.lerp(hell, 0.35 * hautStufe3(0.62, 0.8, m)); },
    gew: (u, v) => gew(v < v0 ? 0 : (v - v0) / (1 - v0))
  });
  const ton = (v, a, z) => { const c = new THREE.Color(col); if (o.farbe) o.farbe(0.3 + 0.7 * v, c, 0.6); c.multiplyScalar(0.72 + 0.4 * (0.5 + 0.5 * Math.sin(a * 3 + z + v * 5))).lerp(hell, 0.3 + 0.3 * Math.sin(a + 0.6)); c.r = Math.min(1, c.r); c.g = Math.min(1, c.g); c.b = Math.min(1, c.b); return c; };
  // breite Strähnen aus der Schläfe, sie legen sich vor die Schulter
  if (o.locken !== 0) for (const sx of [-1, 1]) for (let k = 0; k < (fern ? 1 : 2); k++) {
    const l = (o.locken || 0.3) * (k ? 0.72 : 1), z0 = k ? 0.12 : 0.34, x = (r) => K0[0] + sx * r;
    bkoZug3(A, id + ':locke' + sx + k, [[x(0.9 * KS), K0[1] + 0.5 * KS, K0[2] + z0 * KS], [x(1.07 * KS), K0[1] - 0.05 * KS, K0[2] + (z0 + 0.06) * KS], [x(1.08 * KS + 0.012 * k), K0[1] - 0.75 * KS, K0[2] + (z0 + 0.12) * KS], [x(0.158 + 0.035 * k), 1.45, 0.13 - 0.05 * k], [x(0.142 + 0.055 * k), 1.45 - 0.55 * l, 0.182 - 0.05 * k], [x(0.165 + 0.05 * k), 1.45 - l, 0.196 - 0.04 * k]], (v) => 0.036 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.2 + 0.8 * v)), 0.62) * (1 - 0.25 * v) + 0.0008, 18, 8, { platt: 0.5, col: (v, a) => '#' + ton(0.55 * v, a, k + sx).getHexString(), gew: (v) => { const h = hautStufe3(0.34, 0.62, v), w = 0.45 * hautStufe3(0.7, 1, v); return [[BB3.head, 1 - h], [BB3.chest, h * (1 - w)], [BB3.spine, h * w]]; }, haut: 0.1, shine: 0.4, noShadow: true, zu: 1 });
  }
  // lose Haare lösen den Umriss auf
  const S = [], n = fern ? 0 : o.n == null ? 12 : o.n, fc = new THREE.Color();
  for (let k = 0; k < n; k++) {
    const z = (q) => bkoZufall3(k * 7 + q), e = (k / (n - 1)) * 2 - 1, t0 = 0.3 + 0.35 * z(1), p = flug(e, t0), q = flug(e, t0 + 0.06);
    if (o.farbe) o.farbe(0.75, fc.set(col), 0.5);
    S.push({ p, d: [q[0] - p[0] + 0.012 * e, q[1] - p[1], q[2] - p[2] - 0.004], n: [e * 0.8, 0.6, -0.5], l: L * (0.5 + 0.35 * z(2)), b: 0.009 + 0.005 * z(4), ton: z(5), w: 0.16 * we * (z(6) < 0.5 ? 1 : -1), farbe: o.farbe ? [fc.r, fc.g, fc.b] : null, gew: (v) => gew(Math.min(1, t0 + (1 - t0) * v)).map((g) => g.slice()) });
  }
  if (n) bkoStraehnen3(A, S, { col, hell: '#' + hell.getHexString(), schwer: 0.1, mitte: K0, haut: 0.1, glanz: 0.35, wurzel: 0.62, mat: 'face', weich: 0.3 });
  if (fern) A(ball(5), col, { bone: BB3.head, p: [K0[0], K0[1] + 0.6 * KS, K0[2] - 0.4 * KS], s: 0.02, noShadow: true, haut: 0, mat: 'face' });
}
// Maske: gewölbte Schale mit Stirn, Nase, Augenhöhlen; o { h, b, tief, kinn, nase, farbe(x, y, f, c), mund }
function geiMaske3(Q, o = {}) {
  const { A, C, id, K0, KS, fern } = Q, nu = fern ? 14 : Math.round(22 * (o.fein || 1)), nv = fern ? 14 : Math.round(24 * (o.fein || 1)), at = o.at || [0, 0.02, 0.62], H = (o.h || 1.05) * KS, W = (o.b || 0.8) * KS, D = (o.tief || 0.52) * KS, kinn = o.kinn == null ? 0.42 : o.kinn, au = o.auge || [0.4, 0.14, 0.23, 0.13], wut = o.wut == null ? 0.32 : o.wut;
  const c0 = new THREE.Color(o.col || C.maske), c1 = new THREE.Color(o.top || C.maskeTop || lighter(o.col || C.maske, 0.3)), cd = new THREE.Color(o.dunkel || '#07080c'), c = new THREE.Color();
  A(geo3('gei:maske:' + id + nu, () => {
    const pos = [], cl = [], idx = [], ha = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const x = (i / nu) * 2 - 1, y = 1 - (j / nv) * 2, w = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(y), 2.3))) * (y < 0 ? 1 - kinn * y * y * 1.1 : 1 - 0.1 * y * y), px = x * w;
      const sx = px < 0 ? -1 : 1, ex = (Math.abs(px) - au[0]) / au[2], ey = (y - au[1] - (Math.abs(px) - au[0]) * wut) / au[3], loch = Math.exp(-Math.pow(ex * ex + ey * ey, 1.6));
      const nase = Math.exp(-((px / 0.13) ** 2)) * hautStufe3(-0.42, -0.24, y) * hautStufe3(0.42, 0.0, y) * (o.nase == null ? 0.24 : o.nase), brau = Math.exp(-(((y - au[1] - 0.2 - (Math.abs(px) - 0.3) * wut) / 0.1) ** 2)) * 0.1 * hautStufe3(0.85, 0.6, Math.abs(px)), mund = o.mund ? Math.exp(-((px / o.mund[1]) ** 4) - (((y - o.mund[0]) / o.mund[2]) ** 2)) : 0;
      const z = Math.pow(Math.max(0, 1 - px * px * 1.02), 0.6) * (1 - 0.35 * y * y) + nase + brau - 0.3 * loch - 0.22 * mund;
      pos.push(px * W, y * H, z * D);
      c.copy(c0).lerp(c1, hautStufe3(-0.6, 0.9, y) * 0.6 + 0.4 * hautStufe3(0.25, 0.9, z)).multiplyScalar(1 - 0.35 * hautStufe3(0.72, 1, Math.abs(x)));
      if (o.farbe) o.farbe(px, y, z, c, sx);
      c.lerp(cd, Math.min(1, Math.max(loch * 1.6, mund * 1.5)));
      cl.push(c.r, c.g, c.b);
      ha.push(Math.round(255 * (o.haut == null ? 0.2 : o.haut)), 0, 0, 255);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, e = a + nu + 1, f = e + 1; idx.push(a, e, b, b, e, f); }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(ha), 4, true));
    G.setIndex(idx);
    G.computeVertexNormals();
    return G;
  }), null, { bone: BB3.head, p: [K0[0] + at[0] * KS, K0[1] + at[1] * KS, K0[2] + at[2] * KS], r: [o.neig || 0, 0, 0], shine: o.glanz == null ? 0.4 : o.glanz, ao: 0, noShadow: true, mat: 'face' });
  // Augen glimmen in den Höhlen
  geiAugen3(Q, Object.assign({ p: [au[0] * (o.b || 0.8), at[1] + au[1] * (o.h || 1.05), at[2] + (o.tief || 0.52) * 0.66], s: au[2] * 0.62, hoch: 0.5, wut }, o.augen));
}
// Eiszapfen am Rand: L = [[Punkt, Länge, Knochen]…]
function geiZapfen3(Q, L, d = 0.13) {
  L.forEach(([p, l, bone, n], i) => bqoKristall3(Q.A, p, n || [0, -1, 0], l, Math.max(0.008, l * d), Q.C, bone, i));
}
// Zapfen an Ärmelsäumen und Kragen
function geiSaumEis3(Q, o = {}) {
  const { fern } = Q, L = [];
  for (const sx of [-1, 1]) for (let k = 0; k < (fern ? 2 : 5); k++) { const u = 0.5 + (fern ? k - 0.5 : k - 2) * 0.09, p = Q.aermelP[sx](u, 0.97); L.push([[p[0], p[1] + 0.01, p[2]], (o.l || 0.12) * (1 - 0.18 * Math.abs(k - (fern ? 0.5 : 2))), GEI.aermel + (sx > 0 ? 0 : 1)]); }
  if (Q.gugelP && o.kragen !== 0) for (let k = 0; k < (fern ? 5 : 13); k++) { const p = Q.gugelP(k / (fern ? 5 : 13), 0.97), q = 0.5 + 0.5 * bkoZufall3(k + 4); L.push([[p[0], p[1] + 0.008, p[2]], 0.085 * (0.6 + q), BB3.chest]); }
  geiZapfen3(Q, L);
}
// Splitterkrone: Zacken rings um den Kopf; o { n, l, r, weit, vorn }
function geiKrone3(Q, o = {}) {
  const { A, C, K0, KS, fern } = Q, n = fern ? Math.ceil((o.n || 11) * 0.6) : o.n || 11;
  for (let k = 0; k < n; k++) {
    const a = ((k + 0.5) / n - 0.5) * (o.bogen || 5.2), f = 0.5 + 0.5 * Math.cos(a), R = (o.R || 1.2) * KS, h = (o.l || 0.2) * (0.5 + 0.7 * Math.pow(f, 1.3)) * (k % 2 ? 0.66 : 1);
    bqoKristall3(A, [K0[0] + Math.sin(a) * R, K0[1] + ((o.y == null ? 0.72 : o.y) + 0.34 * f) * KS, K0[2] + (0.05 + Math.cos(a) * 0.95) * KS * 1.05], geiNorm3([Math.sin(a) * (o.weit || 0.5), 1, Math.cos(a) * (o.weit || 0.5) * 0.6 - 0.12]), h, (o.r || 0.024) * (0.8 + 0.5 * f), C, BB3.head, k);
  }
}
// Strick um die Hüfte mit herabhängenden Enden
function geiStrick3(Q, col, o = {}) {
  const { A, id, fern } = Q, F = geiForm3(Q.C, 1, 0.016), y = o.y || 1.03, R = [];
  for (let k = 0; k <= 16; k++) { const a = (k / 16) * BGW_TAU + 0.35; const p = F(a, y - 0.02 * Math.cos(a - 0.35)); R.push(p); }
  const ton = (v, a) => mixColor(darker(col, 0.35), lighter(col, 0.2), 0.5 + 0.5 * Math.sin(a * 2 + v * 120));
  bkoZug3(A, id + ':strick', R, (v) => 0.017 + 0.002 * Math.sin(v * 160), fern ? 20 : 40, 6, { col: ton, gew: () => [[BB3.pelvis, 0.5], [BB3.spine, 0.5]], haut: 0.3, noShadow: true });
  const p0 = F(0.35, y);
  A(ball(8), col, { bone: BB3.pelvis, p: p0, s: [0.032, 0.036, 0.026], noShadow: true, haut: 0.3 });
  for (let k = 0; k < 2; k++) { const l = 0.36 - 0.09 * k, P = [0, 0.33, 0.66, 1].map((t) => { const q = geiForm3(Q.C, 1, 0.03)(0.35 + (k - 0.5) * 0.14 * t, y - l * t); return q; }); bkoZug3(A, id + ':strickende' + k, P, (v) => (v > 0.86 ? 0.02 : 0.013), 9, 6, { col: ton, gew: (v, p) => geiGewicht3(0.35, p.y, 0.3), haut: 0.3, noShadow: true, zu: 1 }); }
}
// Blatt: gewölbte Linse mit Mittelrippe, beidseitig; L = [[Punkt, Richtung, Normale, Länge, halbe Breite, Knochen, Ton]…]
function geiBlaetter3(A, L, col, hell, o = {}) {
  const n = GEO3_LOD < 1 ? 3 : 5, pos = [], cl = [], nor = [], si = [], sw = [], idx = [], c0 = new THREE.Color(col), c1 = new THREE.Color(hell), c = new THREE.Color(), d = new THREE.Vector3(), nn = new THREE.Vector3(), q = new THREE.Vector3();
  L.forEach(([p, dir, nr, l, b, bone, ton = 0.5], k) => {
    d.set(dir[0], dir[1], dir[2]).normalize();
    nn.set(nr[0], nr[1], nr[2]).addScaledVector(d, -d.dot(nn.set(nr[0], nr[1], nr[2]))).normalize();
    q.crossVectors(d, nn);
    for (const s of [1, -1]) {
      const b0 = pos.length / 3;
      for (let j = 0; j <= n; j++) {
        const v = j / n, w = b * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 0.85) + (j === n ? 0 : 0.001), h = l * (0.16 * Math.sin(v * 2.4) - (o.haengt || 0.3) * v * v);
        for (const e of [-1, 0, 1]) {
          const u = e === 0 ? 0 : 0.22 * w;
          pos.push(p[0] + d.x * l * v + q.x * w * e + nn.x * (h + u), p[1] + d.y * l * v + q.y * w * e + nn.y * (h + u), p[2] + d.z * l * v + q.z * w * e + nn.z * (h + u));
          nor.push((nn.x - q.x * e * 0.4) * s, (nn.y - q.y * e * 0.4) * s, (nn.z - q.z * e * 0.4) * s);
          c.copy(c0).lerp(c1, bwKlemm(ton * 0.55 + (e === 0 ? 0.3 : 0) + 0.25 * v, 0, 1)).multiplyScalar(0.72 + 0.28 * v);
          cl.push(c.r, c.g, c.b);
          aelPushW3(si, sw, Array.isArray(bone) ? bone : [[bone, 1]]);
        }
      }
      for (let j = 0; j < n; j++) for (let i = 0; i < 2; i++) { const a = b0 + j * 3 + i, e = a + 1, f = a + 3, g = a + 4; if (s > 0) idx.push(a, e, f, e, g, f); else idx.push(a, f, e, e, f, g); }
    }
  });
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  G.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
  G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  G.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array((pos.length / 3) * 4), 4, true));
  G.setIndex(idx);
  A(G, null, { ao: 0, noShadow: true, mat: 'face', shine: o.glanz == null ? 0.25 : o.glanz });
}
// Rückenschleier oder Umhang an c1/c2; o { col, kamm, tal, innen, saum, breit, lang, weit, licht: Farbe → als Schein }
function geiUmhang3(Q, o = {}) {
  const { A, id } = Q, w = o.breit || 1.35, y1 = o.y1 || 1.46, y0 = o.y0 == null ? 0.1 : o.y0, F = geiForm3(Q.C, 1, 0.03), fz = o.fetzen == null ? 0.34 : o.fetzen, T = [[BB3.chest, 0], [GEI.c1, 0], [GEI.c2, 0]], cl = o.licht ? new THREE.Color(o.licht) : null;
  bgwStoff3(A, id + ':umhang' + (o.name || ''), (u, v0) => {
    const v = v0 * (1 - fz * geiSaum3(u * 0.7 + 0.1, 1.4, 6) * v0 * v0), e = 2 * u - 1, y = y1 + (y0 - y1) * v, a = Math.PI + e * w * (1 - 0.18 * v), p = F(a, y), ab = 0.016 + (o.weit == null ? 0.06 : o.weit) * v * v;
    return [p[0] * (1 + 0.16 * v) + Math.sin(a) * ab, y - 0.03 * e * e * (1 - v), p[2] + Math.cos(a) * ab];
  }, Object.assign({
    nu: 30, nv: 15, falte: bgwFalten3(5, 0.7, 1), tief: (u, v) => 0.004 + 0.036 * v, hin: [0, 1, 0.3], col: o.col || '#ffffff', kamm: o.kamm, tal: o.tal, innen: cl ? null : o.innen || darker(o.col, 0.6), ende: o.saum, endeV: 0.45, endeK: 0.85, haut: 0.35, glanz: 0.06, schatten: 0, mat: cl ? 'aura' : undefined,
    ton: cl ? (u, v, f, c) => c.copy(cl).multiplyScalar((0.25 + 0.75 * Math.max(0, f)) * hautStufe3(0, 0.25, v) * hautStufe3(1, 0.7, v) * hautStufe3(0, 0.12, u) * hautStufe3(1, 0.88, u) * (o.k || 0.7)) : null,
    gew: (u, v) => { const t = Math.min(1, v * 2.4), r = 1 - 0.35 * Math.abs(2 * u - 1) * (1 - v); T[0][1] = 1 - t * r; T[1][1] = t * r * (1 - v); T[2][1] = t * r * v; return T; }
  }, o.stoff));
}
// Kette zwischen zwei Punkten, durchhängend; bones: [Anfang, Ende]
function geiKette3(Q, p, q, n, bones, o = {}) {
  const r = o.r || 0.016, d = o.hang || 0;
  let v = p;
  for (let i = 1; i <= n; i++) { const t = i / n, m = bsLerp3(p, q, t); m[1] -= d * Math.sin(t * Math.PI); bsChainLinks3(Q.A, v, m, 1, r, o.col || Q.C.iron, t <= 0.5 ? bones[0] : bones[1]); v = m; }
}

// --- Köpfe ------------------------------------------------------------------------------------------------------
// Dunkel hinter Kapuze oder Maske
const geiLeere3 = (Q, o = {}) => Q.A(ball(12), o.col || '#04050a', { bone: BB3.head, p: [Q.K0[0], Q.K0[1] - 0.12 * Q.KS, Q.K0[2] + (o.z == null ? 0.08 : o.z) * Q.KS], s: [0.86 * Q.KS, 1.2 * Q.KS, 0.72 * Q.KS], noShadow: true, haut: 0, ao: 0, mat: 'face' });
// Haut für ein Gesicht aus Skin-Farben: { skin, skinTop } → Farbsatz für bkoKopf3
const geiHautC3 = (C, g) => Object.assign({}, C, { skin: g.col, skinTop: g.top || lighter(g.col, 0.25), skinD: g.tief || darker(g.col, 0.45), skinF: g.furche || darker(g.col, 0.3), skinB: null, furchenGlut: 0 });
const GEI_KOPF3 = {
  // Leere: nichts als Dunkel in der Kapuze und zwei Augen
  leere(Q) {
    geiLeere3(Q);
    geiAugen3(Q, Object.assign({ p: [0.36, 0.08, 0.8] }, Q.C.augen));
    if (Q.C.kapuze !== 0) geiKapuze3(Q, Q.C.kapuze);
    if (Q.C.gugel !== 0) geiGugel3(Q, Q.C.gugel);
  },
  // Schädel, mit oder ohne Kapuze (C.kapuze: 0)
  schaedel(Q) {
    const { A, b, C, K0, KS } = Q, z = C.kapuze === 0 ? 0.05 : 0.2, L = [K0[0], K0[1] + 0.04 * KS, K0[2] + z * KS], s = (C.schaedelK || 0.88) * KS, o = Object.assign({ glanz: 0.2, klein: 1 }, C.schaedel);
    Q.ort = bkoKopf3(A, 'schaedel', L, s, bkoKnochenC3(C), o);
    Q.AH = bsLocal3(b, L, 0, 0, 0, s);
    bkoHoehlen3(Q.AH, Q.ort, C.eye, 0);
    if (C.kapuze !== 0) geiKapuze3(Q, C.kapuze);
    if (C.gugel !== 0) geiGugel3(Q, C.gugel);
  },
  // Frauengesicht mit schwebendem Haar; C.gesicht: { col, top, wut, lippe, regler }, C.haar: für geiHaar3
  gesicht(Q) {
    const { A, b, C, K0, KS, fern } = Q, g = C.gesicht, s = 0.94 * KS, L = [K0[0], K0[1], K0[2] + 0.04 * KS];
    const ort = Q.ort = bkoKopf3(A, 'frau', L, s, geiHautC3(C, g), { haar: C.hair, haut: 0.1, muskel: 0.5, glanz: 0.2, lippe: g.lippe || darker(g.col, 0.35), regler: g.regler || null, klein: fern ? 1 : 0, offen: g.offen || 0 }), AH = Q.AH = bsLocal3(b, L, 0, 0, 0, s);
    bkoAugen3(AH, ort, C.eye, { s: g.auge || 0.115, wut: g.wut == null ? -0.12 : g.wut, p: BKO_AUGEN.frau, dunkel: g.dunkel || darker(g.col, 0.72) });
    if (C.haar) geiHaar3(Q, C.haar);
    if (C.gugel !== 0) geiGugel3(Q, C.gugel);
  },
  // Maske vor dem Dunkel; C.maskeO für geiMaske3
  maske(Q) {
    geiLeere3(Q, { z: -0.1, col: Q.C.hair ? darker(Q.C.hair, 0.45) : Q.C.nacken });
    geiMaske3(Q, Q.C.maskeO);
    if (Q.C.kapuze) geiKapuze3(Q, Q.C.kapuze);
    if (Q.C.haar) geiHaar3(Q, Q.C.haar);
    if (Q.C.gugel !== 0) geiGugel3(Q, Q.C.gugel);
  },
  // Schlund: hageres Gesicht mit leeren Höhlen, der Kiefer hängt weit herab, im Rachen glimmt es
  schlund(Q) {
    const { A, b, C, K0, KS, fern } = Q, g = C.gesicht, s = (g.k || 1.1) * KS, L = [K0[0], K0[1] + 0.1 * KS, K0[2] + 0.06 * KS], off = g.offen == null ? 0.7 : g.offen;
    const ort = Q.ort = bkoKopf3(A, 'mann', L, s, geiHautC3(C, g), { offen: off, haut: 0.6, muskel: 1.2, glanz: 0.3, lippe: g.lippe, klein: fern ? 1 : 0, haar: C.hair, regler: [[0, -0.8, 0.6, 0.9, 0.45, 0.8, 0.86, 1.1, 1, 0, -0.2, 0.02], [0.55, -0.22, 0.6, 0.26, 0.32, 0.32, 1, 1, 1, -0.07, 0, -0.1], [0.4, 0.34, 0.8, 0.34, 0.16, 0.26, 1, 1, 1.05, 0.02, 0.06, 0.02], [0, -0.12, 1.1, 0.24, 0.3, 0.3, 0.8, 0.85, 0.7, 0, 0.06, -0.08]] }), AH = Q.AH = bsLocal3(b, L, 0, 0, 0, s);
    // Rachen: außen dunkel, innen Licht
    const u = ort(0, -0.5, 0.9), o = ort(0, -0.6, 0.9, 1), my = (u[1] + o[1]) / 2, mh = (u[1] - o[1]) / 2;
    AH(ball(12), '#0a0310', { bone: BB3.head, p: [0, my, 0.52], s: [0.36, mh * 1.02 + 0.04, 0.32], noShadow: true, haut: 0, ao: 0, mat: 'face' });
    AH(ball(10), g.rachen || C.licht, { bone: BB3.head, p: [0, my - 0.02, 0.62], s: [0.17, mh * 0.62, 0.24], mat: 'glow', noShadow: true });
    geiHof3(AH, g.rachen || C.licht, 0.8, { bone: BB3.head, p: [0, my, 0.92], s: [0.44, mh * 1.3, 0.2] });
    const n = fern ? 5 : 9;
    for (let k = 0; k < n; k++) for (const kf of [0, 1]) { const x = (k / (n - 1) - 0.5) * 0.62, p = ort(x, kf ? -0.58 : -0.46, 0.93 - 1.0 * x * x, kf), l = (kf ? 0.2 : 0.25) * (k % 2 ? 0.75 : 1.1); bsSpike3(AH, l, 0.045, g.zahn || '#efe6d8', p, [0, kf ? 1 : -1, 0.12], { bone: kf ? BB3.jaw : BB3.head, seg: 4, noShadow: true, mat: 'face', haut: 0 }); }
    for (const sx of [-1, 1]) {
      const q = ort(sx * 0.37, 0.09, 0.8);
      AH(ball(10), '#0a0410', { bone: BB3.head, p: [q[0], q[1], q[2] - 0.04], r: [0, 0, sx * 0.35], s: [0.22, 0.165, 0.12], noShadow: true, haut: 0, ao: 0, mat: 'face' });
      AH(ball(8), C.eye, { bone: BB3.head, p: [q[0], q[1] - 0.01, q[2] + 0.05], s: [0.085, 0.07, 0.05], mat: 'glow', noShadow: true });
      geiHof3(AH, C.eye, 0.9, { bone: BB3.head, p: [q[0], q[1], q[2] + 0.1], s: [0.24, 0.19, 0.1] });
    }
    if (C.haar) geiHaar3(Q, C.haar);
    if (C.kapuze) geiKapuze3(Q, C.kapuze);
    if (C.gugel !== 0) geiGugel3(Q, C.gugel);
  },
  // Rundes Maul mit Zahnkränzen in der Kapuze, zwei Augen darüber
  rundmaul(Q) {
    const { A, C, K0, KS, fern } = Q, g = C.gesicht, m = [K0[0], K0[1] - 0.24 * KS, K0[2] + 0.62 * KS], S = fern ? 10 : 18;
    geiLeere3(Q);
    const um = (y) => (y < m[1] - 0.02 * KS ? [[BB3.jaw, 1]] : [[BB3.head, 1]]), kreis = (r, z) => Array.from({ length: S + 1 }, (_, i) => { const a = (i / S) * BGW_TAU; return [m[0] + Math.sin(a) * r * KS, m[1] + Math.cos(a) * r * 1.12 * KS, m[2] + z * KS]; });
    bkoZug3(A, Q.id + ':lippe', kreis(0.56, 0.24), (v) => KS * (0.12 + 0.02 * Math.sin(v * 60)), fern ? 12 : 26, 7, { col: (v, a) => mixColor(darker(g.col, 0.3), g.top || lighter(g.col, 0.25), 0.5 + 0.5 * Math.cos(a)), gew: (v, p) => um(p.y), haut: 0.5, shine: 0.5, noShadow: true });
    A(ball(12), '#12041a', { bone: BB3.head, p: [m[0], m[1], m[2] + 0.02 * KS], s: [0.5 * KS, 0.56 * KS, 0.2 * KS], noShadow: true, haut: 0, ao: 0, mat: 'face' });
    A(ball(10), g.rachen || C.licht, { bone: BB3.head, p: [m[0], m[1], m[2] + 0.1 * KS], s: [0.24 * KS, 0.27 * KS, 0.15 * KS], mat: 'glow', noShadow: true });
    geiHof3(A, g.rachen || C.licht, 1, { bone: BB3.head, p: [m[0], m[1], m[2] + 0.26 * KS], s: [0.5 * KS, 0.55 * KS, 0.2 * KS] });
    for (const [n, r, l, z] of fern ? [[9, 0.5, 0.3, 0.26]] : [[15, 0.5, 0.26, 0.28], [11, 0.4, 0.2, 0.14]]) for (let i = 0; i < n; i++) {
      const a = ((i + 0.5 * (n % 4 === 3)) / n) * BGW_TAU, x = Math.sin(a), y = Math.cos(a), p = [m[0] + x * r * KS, m[1] + y * r * 1.12 * KS, m[2] + z * KS];
      bsSpike3(A, l * KS * (i % 2 ? 0.8 : 1.1), 0.055 * KS, g.zahn || '#efe6d8', p, [-x, -y, 0.45], { bone: um(p[1])[0][0], seg: 5, noShadow: true, mat: 'face', haut: 0 });
    }
    geiAugen3(Q, Object.assign({ p: [0.42, 0.52, 0.72], s: 0.2, wut: 0.5 }, C.augen));
    geiKapuze3(Q, C.kapuze);
    if (C.gugel !== 0) geiGugel3(Q, C.gugel);
  },
  // Spiegelscherbe statt eines Gesichts
  spiegel(Q) {
    const { A, C, K0, KS } = Q;
    geiLeere3(Q);
    bgwSpiegel3(A, [K0[0], K0[1] - 0.05 * KS, K0[2] + 0.92 * KS], [-0.1, 0, 0], 0.6 * KS, 0.98 * KS, C, BB3.head);
    geiAugen3(Q, Object.assign({ p: [0.24, 0.14, 1.16], s: 0.17, wut: 0.2, hoch: 0.4 }, C.augen));
    if (C.kapuze !== 0) geiKapuze3(Q, C.kapuze);
    if (C.gugel !== 0) geiGugel3(Q, C.gugel);
  },
  // Flammenkopf: verkohltes Gesicht mit Glut in Augen und Maul, ringsum lodert es
  flamme(Q) {
    const { A, b, C, K0, KS, fern } = Q, g = C.gesicht, s = 0.9 * KS, L = [K0[0], K0[1], K0[2] + 0.06 * KS];
    const ort = Q.ort = bkoKopf3(A, 'schaedel', L, s, geiHautC3(C, g), { glanz: 0.1, klein: 1, haut: 0.8, offen: 0.18 }), AH = Q.AH = bsLocal3(b, L, 0, 0, 0, s);
    bkoHoehlen3(AH, ort, C.eye, 0);
    AH(ball(8), C.lava, { bone: BB3.head, p: ort(0, -0.52, 0.62), s: [0.26, 0.12, 0.14], mat: 'glow', noShadow: true });
    // Mähne aus Flammen: innen gelb, außen rot, oben am höchsten
    const F = [], n = fern ? 12 : 26;
    for (let k = 0; k < n; k++) {
      const a = Math.PI + (k / (n - 1) - 0.5) * 4.9, h = bkoZufall3(k + 2), y = 0.05 + 0.95 * ((k * 0.618) % 1), x = Math.sin(a), z = Math.cos(a), sp = Math.sqrt(Math.max(0.1, 1 - (y - 0.1) ** 2 * 0.9));
      F.push([[K0[0] + x * KS * 0.86 * sp, K0[1] + y * KS * 0.95, K0[2] + z * KS * 0.86 * sp], geiNorm3([x * 0.5, 0.75 + 0.5 * y, z * 0.55 - 0.3]), 0.16 + 0.16 * h + 0.12 * y, 0.036 + 0.014 * h, GEI.haar + (k % 3 ? 0 : 1)]);
    }
    for (let k = 0; k < (fern ? 4 : 8); k++) { const a = k * 2.4, r = 0.34 * Math.sqrt(k / 8), h = bkoZufall3(k + 60); F.push([[K0[0] + Math.sin(a) * r * KS, K0[1] + 0.84 * KS, K0[2] + (Math.cos(a) * r - 0.12) * KS], geiNorm3([Math.sin(a) * 0.22, 1, Math.cos(a) * 0.2 - 0.28]), 0.36 + 0.12 * h, 0.05, GEI.haar + (k % 2)]); }
    gmoFlammen3(Q, 'kopf', F);
    if (C.gugel !== 0) geiGugel3(Q, C.gugel);
  }
};

// Irrlicht: kein Gewand, nur eine Flamme mit einem dunklen Gesichtchen; die Spitze oben und der Schweif unten wehen
const GEI_KOERPER3 = {
  flamme(Q) {
    const { A, C, P, id, fern } = Q, n = fern ? 9 : 20, m = fern ? 9 : 18;
    // [Höhe, Mitte z, halbe Breite, halbe Tiefe]
    const T = [[0.42, -0.42, 0.004, 0.004], [0.55, -0.34, 0.06, 0.06], [0.74, -0.2, 0.13, 0.12], [0.95, -0.07, 0.215, 0.2], [1.16, 0, 0.3, 0.27], [1.36, 0.02, 0.33, 0.29], [1.56, 0.005, 0.29, 0.255], [1.74, -0.04, 0.2, 0.18], [1.9, -0.11, 0.115, 0.105], [2.04, -0.2, 0.05, 0.05], [2.14, -0.3, 0.004, 0.004]];
    const c0 = new THREE.Color(C.stoffD), c1 = new THREE.Color(C.stoff), c2 = new THREE.Color(C.stoffTop), W = [[0, 0], [0, 0], [0, 0]];
    const gew = (y) => {
      if (y < 0.95) return geiGewicht3(0, y, 0);
      const h = hautStufe3(1.1, 1.5, y), o = hautStufe3(1.66, 1.95, y), q = hautStufe3(1.85, 2.1, y);
      W[0][0] = BB3.chest; W[0][1] = 1 - h; W[1][0] = BB3.head; W[1][1] = h * (1 - o); W[2][0] = q > 0.5 ? GEI.haar + 1 : GEI.haar; W[2][1] = h * o;
      return W;
    };
    const falte = (v, k, y) => 1 + 0.05 * Math.sin(k * BGW_TAU * 5 + y * 7) * hautStufe3(1.5, 0.9, y) + 0.05 * Math.sin(k * BGW_TAU * 4 - y * 8) * hautStufe3(1.5, 1.9, y);
    A(mkrRinge3(id + ':flamme' + GEO3_LOD, n, m, (v, k) => {
      const y = 2.14 - 1.72 * v, a = k * BGW_TAU, f = falte(v, k, y);
      return [Math.sin(a) * mkrTab3(T, y, 2) * f, y, mkrTab3(T, y, 1) + Math.cos(a) * mkrTab3(T, y, 3) * f];
    }, (c, v, k) => { const y = 2.14 - 1.72 * v; c.copy(c1).lerp(c2, hautStufe3(1.0, 1.95, y) * 0.85 + 0.25 * Math.max(0, falte(v, k, y) - 1) * 8).lerp(c0, 0.75 * hautStufe3(1.0, 0.45, y)); }, (v) => gew(2.14 - 1.72 * v), () => 0, 0.5), null, { haut: 0, ao: 0 });
    // Gesicht: dunkle Mulde mit zwei runden Augen, die blinzeln, und ein kleiner Mund
    const K = [0, 1.45, 0.05];
    A(ball(14), C.gesicht.col, { bone: BB3.head, p: [K[0], K[1] - 0.01, K[2] + 0.09], s: [0.2, 0.165, 0.175], noShadow: true, haut: 0, ao: 0, mat: 'face' });
    for (const sx of [-1, 1]) {
      A(ball(10), C.eye, { eye: 1, bone: BB3.head, p: [sx * 0.078, K[1] + 0.012, K[2] + 0.243], r: [0, sx * 0.4, 0], s: [0.038, 0.052, 0.022], mat: 'glow', noShadow: true });
      geiHof3(A, C.licht, 0.7, { bone: BB3.head, p: [sx * 0.08, K[1] + 0.012, K[2] + 0.262], s: [0.075, 0.085, 0.03] });
      // Ärmchen: kurze Flammenzungen
      const S = P[sx].S, E = P[sx].E, H = P[sx].W, D = P[sx].Hd, [ub, fb, hb] = bsArmB3(sx);
      bkoZug3(A, id + ':arm' + sx, [[S[0] * 0.8, S[1] - 0.16, S[2]], [E[0], E[1] + 0.02, E[2]], H, D], (v) => 0.075 * (1 - 0.25 * v) * Math.pow(Math.max(0, 1 - v ** 5), 0.6) + 0.002, 11, 8, { col: (v) => mixColor(C.stoff, C.stoffTop, v), gew: (v) => { const e = hautStufe3(0.25, 0.42, v), h = hautStufe3(0.62, 0.8, v); return [[ub, 1 - e], [fb, e * (1 - h)], [hb, e * h]]; }, haut: 0, shine: 0.4, zu: 1, noShadow: true });
    }
    A(ball(8), C.eye, { bone: BB3.head, p: [0, K[1] - 0.075, K[2] + 0.248], s: [0.022, 0.016, 0.012], mat: 'glow', noShadow: true });
    // Züngelnde Flammen am Schopf und Schein ringsum
    const F = [], fl = fern ? 6 : 13;
    for (let k = 0; k < fl; k++) { const a = (k / fl) * BGW_TAU + 0.3, y = 1.62 + 0.16 * (k % 3), r = 0.96; F.push([[Math.sin(a) * mkrTab3(T, y, 2) * r, y, mkrTab3(T, y, 1) + Math.cos(a) * mkrTab3(T, y, 3) * r], geiNorm3([Math.sin(a) * 0.45, 1, Math.cos(a) * 0.4 - 0.35]), 0.2 + 0.1 * bkoZufall3(k), 0.05, k % 2 ? GEI.haar : BB3.head]); }
    gmoFlammen3(Q, 'schopf', F);
    [[1.16, 0.34], [1.4, 0.2], [1.75, 0.11]].forEach(([k, h], i) => { if (fern && i === 1) return; const cl = new THREE.Color(C.licht); A(mkrRinge3(id + ':hof' + i + GEO3_LOD, fern ? 7 : 11, fern ? 9 : 14, (v, j) => { const y = 2.14 - 1.72 * v, a = j * BGW_TAU, p = 0.05 * k; return [Math.sin(a) * (mkrTab3(T, y, 2) * k + p), 1.3 + (y - 1.3) * (0.9 + 0.13 * k), mkrTab3(T, y, 1) + Math.cos(a) * (mkrTab3(T, y, 3) * k + p)]; }, (c, v) => c.copy(cl).multiplyScalar(h * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, v))), 0.8)), (v) => gew(2.14 - 1.72 * v), () => 0, 0), null, { haut: 0, ao: 0, mat: 'aura', noShadow: true }); });
  }
};

// Körper zusammensetzen
function geiBau3(b, id, C) {
  const P = geiArmLage3(C.armK || 1), rig = geiSkelett3(P, C), K0 = [0, 1.672, 0.022], KS = C.kopfK || 0.15;
  const Q = { b, A: adder(b, null), id, C, P, K0, KS, J: GEI_J3, fern: GEO3_LOD < 1 };
  bkoHaut3(b, { C, hautStd: 0.35, hautKraft: 0.3 });
  if (C.koerper) GEI_KOERPER3[C.koerper](Q);
  else {
    geiGewand3(Q);
    for (const sx of [-1, 1]) {
      if (C.aermel !== 0) geiAermel3(Q, sx);
      geiHand3(Q, sx);
    }
    GEI_KOPF3[C.kopf](Q);
  }
  geiLicht3(Q);
  if (C.zusatz) C.zusatz(Q);
  return { rig, J: GEI_J3, height: C.hoehe || 1.92, noFlair: true };
}

// --- Zubehör einzelner Arten ------------------------------------------------------------------------------------
// drei freie Knochen kreisen um den Leib (Splitter, Funken, Seelen); r Halbmesser, y Höhe, w Tempo
const geiKreis3 = (r, y, w, auf = 0.07, dreh = 1) => (a, c, S, P, voll) => {
  for (let i = 0; i < 3; i++) {
    const b = a.bones[GEI.frei + i], q = c.t * w + S.saat + i * 2.0944;
    b.position.set(Math.sin(q) * r, y - GEI_J3.chestY + auf * Math.sin(c.t * 1.7 + i * 2.1) - (1 - voll) * 0.5, Math.cos(q) * r * 0.9);
    b.rotation.set(0.3 * Math.sin(c.t * 1.3 + i), q + (dreh ? c.t * 0.8 * dreh : 0), 0.3 * Math.sin(c.t * 1.1 + i * 2));
    b.scale.setScalar(Math.max(0.001, voll));
  }
};
// kleine Leuchtpunkte auf Stoff: L = [[Punkt, Größe, Gewichte]…] als eine Form
function geiPunkte3(A, L, col, mat = 'glow') {
  const pos = [], cl = [], si = [], sw = [], idx = [], c0 = new THREE.Color(col), E = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]], F = [[0, 1, 2], [1, 3, 2], [3, 4, 2], [4, 0, 2], [1, 0, 5], [3, 1, 5], [4, 3, 5], [0, 4, 5]];
  L.forEach(([p, r, G]) => { const b = pos.length / 3; E.forEach((e) => { pos.push(p[0] + e[0] * r, p[1] + e[1] * r, p[2] + e[2] * r); cl.push(c0.r, c0.g, c0.b); aelPushW3(si, sw, G); }); F.forEach((f) => idx.push(b + f[0], b + f[1], b + f[2])); });
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  G.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
  G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  G.setIndex(idx);
  G.computeVertexNormals();
  A(G, null, { ao: 0, noShadow: true, mat, haut: 0 });
}
// Nordlicht als Haar: Lichtvorhänge vom Hinterkopf nach hinten oben; o { farben, n, hoch, lang, k }
function geiNordlicht3(Q, o = {}) {
  const { A, K0, KS, id, fern } = Q, V = geiVerlauf3(...o.farben), n = fern ? 3 : o.n || 5, h = o.hoch || 0.2, l = o.lang || 0.6;
  for (let k = 0; k < n; k++) {
    const e = n > 1 ? (k / (n - 1)) * 2 - 1 : 0, x = e * 0.86 * KS, z = (q) => bkoZufall3(k * 5 + q), s = 0.8 + 0.5 * z(1), y = K0[1] + (0.62 - 0.34 * e * e) * KS;
    const pts = [0, 1, 2, 3, 4].map((i) => { const t = i / 4; return [K0[0] + x * (1 + 1.1 * t) + 0.055 * Math.sin(t * 6 + k * 2.1) * (0.3 + t), y + (0.32 * t - 0.42 * t * t) * l * s, K0[2] + (0.25 - 0.25 * e * e) * KS - l * s * t]; });
    geiBand3(A, id + ':nord' + k, pts, { nv: 18, nq: 5, n: [-1, 0, 0.12 * e], w: (v) => h * s * (0.36 + 0.64 * Math.sin(Math.PI * Math.min(1, 0.22 + v * 0.85))), farbe: geiVorhang3((v, q) => V((v * 0.7 + 0.3 * z(3) + 0.15 * k) % 1, q), o.k || 0.8, k * 1.7), gew: (v) => { const t = hautStufe3(0.02, 0.4, v), u = hautStufe3(0.4, 1, v); return [[BB3.head, 1 - t], [GEI.haar, t * (1 - u)], [GEI.haar + 1, t * u]]; } });
  }
}
// Farben des Nordlichts entlang v (0 oben … 1 unten); k dämpft
const GEI_NORDF3 = ['#46f0a0', '#3ad8d0', '#5a94ff', '#a86af4'].map((f) => new THREE.Color(f)), _geiC = new THREE.Color();
const geiNordFarbe3 = (v) => { const f = bwKlemm(v, 0, 0.9999) * 3, i = Math.floor(f); return _geiC.copy(GEI_NORDF3[i]).lerp(GEI_NORDF3[i + 1], f - i); };
// Nachtblaues Tuch mit aufrechten Lichtbahnen
const GEI_NORDTUCH3 = {
  col: '#123650', kamm: '#2c6c86', tal: '#071a2c', innen: '#0b2236', saum: '#b48aff', y0: 0.02, breit: 1.4, fetzen: 0.36,
  stoff: { ton: (u, v, f, c) => { const s = Math.max(0, 0.6 * Math.sin(u * 17 + 1.5 * Math.sin(v * 4.4 + 1)) + 0.5 * Math.sin(u * 41 + v * 3)), k = Math.pow(Math.min(1, s), 1.3) * hautStufe3(0.02, 0.3, v) * hautStufe3(1.05, 0.55, v); c.lerp(geiNordFarbe3(v), 0.92 * k); } }
};
// Wolke als eine geschlossene Form: Vereinigung der Ballen L = [[Punkt, Halbmesser]…], von einer Mitte aus abgetastet.
// ab(v, k) → [Mitte, Richtung (Einheitslänge), kleinster Halbmesser]; Fugen zwischen den Ballen werden dunkler
function geiWolke3(A, key, L, n, m, ab, gew, col, top, tief) {
  const c0 = new THREE.Color(col), c1 = new THREE.Color(top), c2 = new THREE.Color(tief), W = [];
  const strahl = (v, k) => {
    const [o, d, r0] = ab(v, k);
    let best = r0, fuge = 0, ny = d[1];
    for (const [p, r] of L) { const x = p[0] - o[0], y = p[1] - o[1], z = p[2] - o[2], b = x * d[0] + y * d[1] + z * d[2], q = b * b - (x * x + y * y + z * z) + r * r; if (q <= 0) continue; const t = b + Math.sqrt(q); if (t > best) { fuge = Math.sqrt(q) / r; best = t; ny = (o[1] + d[1] * t - p[1]) / r; } }
    return { p: [o[0] + d[0] * best, o[1] + d[1] * best, o[2] + d[2] * best], fuge, ny };
  };
  A(mkrRinge3(key, n, m, (v, k) => { const q = strahl(v, k); W[0] = q; return q.p; }, (c, v, k) => { const q = strahl(v, k); c.copy(c2).lerp(c0, hautStufe3(-0.75, -0.1, q.ny) * hautStufe3(0, 0.5, q.fuge)).lerp(c1, hautStufe3(-0.25, 0.7, q.ny) * hautStufe3(0.05, 0.6, q.fuge)); }, gew, () => 0, 0.1), null, { haut: 0, ao: 0 });
}
// Blitz: gezackter Strahl mit Ästen
function geiBlitz3(Q, key, p, q, bone, i, col = '#ffffff') {
  const { A, C, fern } = Q, n = 5, P = [];
  for (let k = 0; k <= n; k++) { const t = k / n, z = (r) => (bkoZufall3(i * 11 + k * 3 + r) - 0.5) * 0.34 * Math.sin(t * Math.PI) * Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); P.push([p[0] + (q[0] - p[0]) * t + z(1), p[1] + (q[1] - p[1]) * t + z(2), p[2] + (q[2] - p[2]) * t + z(3)]); }
  for (let k = 0; k < n; k++) { const a = P[k], b = P[k + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); pointAt3(A, cyl3(0.55, 1, 1, 4), col, bsLerp3(a, b, 0.5), d, { bone, s: [0.011 * (1.2 - 0.14 * k), l * 1.06, 0.011 * (1.2 - 0.14 * k)], mat: 'glow', noShadow: true }); if (!fern) pointAt3(A, cyl3(0.7, 1, 1, 5), C.licht, bsLerp3(a, b, 0.5), d, { bone, s: [0.034, l * 1.1, 0.034], mat: 'aura', noShadow: true }); }
}
// Laterne am freien Knochen 0; hängt an der rechten Hand (S.gh)
const GEI_LATERNE3 = [0, 1.2, 0];
function geiLaterne3(Q) {
  const { A, C, fern, id } = Q, bone = GEI.frei, m = GEI_LATERNE3, pt = (x, y, z) => [m[0] + x, m[1] + y, m[2] + z], S = fern ? 6 : 8;
  A(torus3(1, 0.2, BGW_TAU, 4, fern ? 8 : 14), C.iron, { bone, p: pt(0, 0.0, 0), s: 0.036, shine: 0.6, noShadow: true, haut: 0 });
  bkoZug3(A, id + ':buegel', [pt(0, -0.034, 0), pt(-0.062, -0.075, 0), pt(-0.07, -0.13, 0)], () => 0.007, 6, 5, { col: () => C.iron, gew: () => [[bone, 1]], haut: 0, noShadow: true });
  bkoZug3(A, id + ':buegelr', [pt(0, -0.034, 0), pt(0.062, -0.075, 0), pt(0.07, -0.13, 0)], () => 0.007, 6, 5, { col: () => C.iron, gew: () => [[bone, 1]], haut: 0, noShadow: true });
  A(lathe3('gei:lampendach', [[0.02, 0.09], [0.05, 0.06], [0.1, 0.02], [0.115, 0], [0.1, -0.012]], S), C.iron, { bone, p: pt(0, -0.14, 0), top: lighter(C.iron, 0.4), shine: 0.6, haut: 0, noShadow: true });
  A(lathe3('gei:lampenfuss', [[0.05, 0.02], [0.098, 0.012], [0.105, -0.01], [0.07, -0.03], [0.02, -0.04]], S), C.iron, { bone, p: pt(0, -0.35, 0), top: lighter(C.iron, 0.4), shine: 0.6, haut: 0, noShadow: true });
  for (let k = 0; k < 4; k++) { const a = (k / 4) * BGW_TAU + 0.785; A(cyl3(1, 1, 1, 4), C.iron, { bone, p: pt(Math.sin(a) * 0.082, -0.245, Math.cos(a) * 0.082), s: [0.0085, 0.2, 0.0085], noShadow: true, haut: 0 }); }
  A(ball(10), '#fff6da', { bone, p: pt(0, -0.25, 0), s: [0.034, 0.055, 0.034], mat: 'glow', noShadow: true });
  geiHuellen3(A, '#ff9a30', pt(0, -0.25, 0), 0.3, 0.62, bone, 8);
}
// Breitkrempiger Hut mit welliger Krempe und geknickter Spitze
function geiHut3(Q, col, top, band) {
  const { A, K0, KS, id, fern } = Q, n = fern ? 7 : 13, m = fern ? 12 : 26, H = [[1.5, 0.02, 0.0], [1.0, 0.18, 0.02], [0.93, 0.36, 0.0], [0.86, 0.6, -0.04], [0.66, 0.95, -0.16], [0.4, 1.3, -0.4], [0.2, 1.52, -0.72], [0.02, 1.56, -1.0]];
  const c0 = new THREE.Color(col), c1 = new THREE.Color(top), cb = new THREE.Color(band), cd = new THREE.Color(darker(col, 0.5));
  const pt = (v, k) => {
    const a = k * BGW_TAU, s = Math.sin(a), c = Math.cos(a);
    if (v < 0.26) { const t = v / 0.26, r = 0.9 + (2.35 - 0.9) * t; return [s * r * KS, (0.34 - 0.2 * t - 0.12 * t * t + 0.09 * t * Math.sin(3 * a + 1) - 0.05) * KS, (c * r - 0.05) * KS]; }
    const t = (v - 0.26) / 0.74, q = t < 0.12 ? t / 0.12 : 0, w = t < 0.12 ? 0 : (t - 0.12) / 0.88;
    if (t < 0.12) { const r = 2.37 - 1.37 * q; return [s * r * KS, (0.02 + 0.09 * (1 - q) * Math.sin(3 * a + 1) + 0.36 * q + 0.03) * KS, (c * r - 0.05) * KS]; }
    const f = w * (H.length - 2) + 1, i = Math.min(H.length - 2, Math.floor(f)), u = f - i, P = [0, 1, 2].map((j) => H[i][j] + (H[i + 1][j] - H[i][j]) * u);
    return [s * P[0] * KS * (1 + 0.04 * Math.sin(5 * a + w * 6)), (P[1] + 0.2) * KS, (c * P[0] + P[2] - 0.05) * KS];
  };
  A(mkrRinge3(id + ':hut' + GEO3_LOD, n * 2, m, (v, k) => { const p = pt(1 - v, k); return [K0[0] + p[0], K0[1] + 0.52 * KS + p[1], K0[2] + p[2]]; }, (c, v, k) => { const w = 1 - v; if (w < 0.26) c.copy(cd); else { const t = (w - 0.26) / 0.74; c.copy(c0).lerp(c1, 0.6 * hautStufe3(0.1, 0.9, t) + 0.12 * Math.sin(k * 40)); if (t > 0.12 && t < 0.3) c.copy(cb); } }, (v) => { const t = hautStufe3(0.3, 0.02, v); return [[BB3.head, 1 - t], [GEI.haar, t]]; }, () => 0.5, 0.1), null, { haut: 0.5, ao: 0 });
}

// --- Bewegung ---------------------------------------------------------------------------------------------------
// Hände als Zielpunkte ab der Schulter (x nach außen, y hoch, z vorn): lx ly lz links, rx ry rz rechts; lw/rw Handgelenk
// (+ Finger nach unten), lg/rg Hand nach außen gedreht, le/re Ellbogen nach außen, lf/rf Finger krümmen; licht Größe des
// Seelenlichts, lv sein Weg nach vorn, lm am Mund statt zwischen den Händen; weh Saum bauscht sich, leer Gewand fällt zusammen
const GEI_DEF3 = {
  hoch: 0, lean: 0.05, side: 0, twist: 0, headUp: 0.16, kopfG: 0, kopfZ: 0, jaw: 0.04, look: 1, glow: 0, vor: 0, weh: 0.2, leer: 0,
  lx: 0.09, ly: -0.25, lz: 0.27, rx: 0.09, ry: -0.25, rz: 0.27, lw: 0.2, rw: 0.2, lg: 0, rg: 0, le: 0, re: 0, lf: 0.25, rf: 0.25, licht: 0, lv: 0, lm: 0, lr: 0
};
const GEI_F3 = bsTafel3({
  hoch: 3, lean: 4, side: 4, twist: 5, headUp: 5, kopfG: 4, kopfZ: 3.2, jaw: 8, look: 4, glow: 4, vor: 6, weh: 3, leer: 5,
  lx: 5.4, ly: 5.4, lz: 5.4, rx: 5.4, ry: 5.4, rz: 5.4, lw: 6, rw: 6, lg: 5, rg: 5, le: 5, re: 5, lf: 7, rf: 7, licht: 6, lv: 10, lm: 6, lr: 7
});
// beide Hände gleich: Kurzform für die Tafeln
const geiPaar3 = (x, y, z, w = 0, g = 0, e = 0, f = 0) => ({ lx: x, ly: y, lz: z, rx: x, ry: y, rz: z, lw: w, rw: w, lg: g, rg: g, le: e, re: e, lf: f, rf: f });
const geiHaende3 = (l, r) => ({ lx: l[0], ly: l[1], lz: l[2], lw: l[3] || 0, lg: l[4] || 0, le: l[5] || 0, lf: l[6] || 0, rx: r[0], ry: r[1], rz: r[2], rw: r[3] || 0, rg: r[4] || 0, re: r[5] || 0, rf: r[6] || 0 });
const GEI_HIEB3 = {
  // stoss: Licht vor der Brust sammeln, dann beide Hände nach vorn
  stoss: {
    A: Object.assign(geiPaar3(-0.1, -0.2, 0.17, -0.5, 0.2, 0.9, 0.55), { lean: -0.2, hoch: 0.1, headUp: 0.22, licht: 1, weh: 0.5, vor: -0.25, glow: 0.8, jaw: 0.2 }),
    B: Object.assign(geiPaar3(-0.04, 0, 0.55, -1.25, 0.1, 0.35, -0.35), { lean: 0.36, hoch: 0.02, headUp: 0.1, licht: 0.5, lv: 0.75, weh: 0.9, vor: 0.55, glow: 1.4, jaw: 0.75 }),
    C: Object.assign(geiPaar3(0.06, -0.08, 0.48, -0.8, 0.25, 0.3, -0.1), { licht: 0, lv: 1.2, lean: 0.24, vor: 0.4 })
  },
  // wurf: rechts weit ausholen und das Licht von der Seite schleudern
  wurf: {
    A: Object.assign(geiHaende3([0.02, -0.06, 0.46, -0.4, 0, 0.2, 0.1], [0.3, 0.2, -0.22, 0.5, 0.6, 0.8, 0.5]), { twist: -0.62, lean: -0.14, hoch: 0.08, side: 0.1, headUp: 0.16, licht: 1, lr: 1, weh: 0.5, vor: -0.2, glow: 0.7 }),
    B: Object.assign(geiHaende3([0.26, -0.28, -0.08, 0.3, 0.3, 0.6, 0.2], [-0.1, 0, 0.54, -0.3, -0.2, 0.4, -0.3]), { twist: 0.45, lean: 0.3, side: -0.08, headUp: 0.12, licht: 0.6, lr: 1, lv: 0.4, weh: 0.95, vor: 0.5, glow: 1.3, jaw: 0.5 }),
    C: Object.assign(geiHaende3([0.3, -0.3, -0.14, 0.4, 0.3, 0.6, 0.2], [-0.3, -0.2, 0.4, 0.2, -0.5, 0.5, 0.1]), { twist: 0.72, lean: 0.3, licht: 0, lr: 1, lv: 1 })
  },
  // heben: beide Hände von unten heraufziehen und nach vorn schnippen
  heben: {
    A: Object.assign(geiPaar3(0.14, -0.44, 0.16, 0.5, -0.2, 0.3, 0.6), { lean: 0.2, hoch: -0.06, headUp: 0.02, licht: 0.7, weh: 0.2, glow: 0.6 }),
    B: Object.assign(geiPaar3(0.05, 0.16, 0.48, -1.3, 0.25, 0.6, -0.4), { lean: -0.05, hoch: 0.2, headUp: 0.3, licht: 0.5, lv: 0.6, weh: 1, vor: 0.25, glow: 1.4, jaw: 0.7 }),
    C: Object.assign(geiPaar3(0.24, 0.3, 0.32, -1.1, 0.5, 0.7, -0.3), { licht: 0, lv: 1.1, hoch: 0.24, lean: -0.1 })
  },
  // schrei: weit zurücklehnen, dann schreit er das Licht aus dem Schlund
  schrei: {
    A: Object.assign(geiPaar3(0.34, -0.16, -0.14, 0.2, 0.5, 0.7, 0.5), { lean: -0.34, hoch: 0.12, headUp: 0.6, licht: 0.8, lm: 1, weh: 0.6, vor: -0.3, jaw: 0.35, glow: 0.8 }),
    B: Object.assign(geiPaar3(0.24, -0.02, 0.36, -0.5, 0.4, 0.7, 0.1), { lean: 0.42, hoch: 0, headUp: 0.12, licht: 0.6, lm: 1, lv: 0.5, weh: 1.1, vor: 0.55, jaw: 1.15, glow: 1.6 }),
    C: Object.assign(geiPaar3(0.28, -0.1, 0.3, -0.3, 0.4, 0.7, 0.2), { licht: 0, lm: 1, lv: 1.1, jaw: 1.05, lean: 0.36 })
  }
};
// Kleine Gesten im Stand: [Dauer, (T, k 0…1, u Zeit, s Seite)]
const GEI_GESTEN3 = [
  [3.4, (T, k, u, s) => { T.kopfZ += 0.55 * s * k; T.headUp += 0.08 * k; T.side += 0.06 * s * k; }],
  [4.2, (T, k, u) => { const h = geiPaar3(-0.06, 0.02, 0.32, -0.9, 0, 0.5, 0.15 + 0.4 * Math.sin(u * 9)); for (const n in h) T[n] += (h[n] - T[n]) * k; T.headUp -= 0.3 * k; T.look *= 1 - k; }],
  [3.6, (T, k, u, s) => { const n = s > 0 ? 'l' : 'r', g = Math.sin(u * Math.PI); T[n + 'x'] += (0 - T[n + 'x']) * k; T[n + 'y'] += (-0.02 - T[n + 'y']) * k; T[n + 'z'] += (0.5 - T[n + 'z']) * k; T[n + 'w'] -= 0.7 * k; T[n + 'f'] += (g > 0.8 ? 0.9 : -0.3) * k; T.lean += 0.12 * k; T.twist -= 0.22 * s * k; }],
  [4.6, (T, k, u, s) => { T.hoch += 0.16 * k; T.weh += 0.7 * k; const h = geiPaar3(0.42, -0.06, 0.04, 0.1, 0.4, 0.4, 0); for (const n in h) T[n] += (h[n] - T[n]) * k; T.lean -= 0.12 * k; T.headUp += 0.2 * k; T.twist += 0.3 * s * Math.sin(u * 6.3) * k; }]
];
function geiRuhe3(T, c, S) {
  if (!S.gestAb) S.gestAb = c.now + 1 + Math.random() * 5;
  if (!S.geste && c.now > S.gestAb) S.geste = { g: GEI_GESTEN3[Math.floor(Math.random() * GEI_GESTEN3.length)], t0: c.now, s: Math.random() < 0.5 ? -1 : 1 };
  if (!S.geste) return;
  const u = (c.now - S.geste.t0) / S.geste.g[0];
  if (u >= 1 || u < 0) { S.geste = null; S.gestAb = c.now + 1.8 + Math.random() * 5; } else S.geste.g[1](T, bwStufe(0, 0.32, u) * (1 - bwStufe(0.66, 1, u)), u, S.geste.s);
}
// Arm zum Zielpunkt beugen (alles im Raum der Brust): Oberarm, Unterarm, Hand, Finger; der Ärmel hängt nach unten
const _geiV = Array.from({ length: 9 }, () => new THREE.Vector3()), _geiM = new THREE.Matrix4(), _geiQ = Array.from({ length: 7 }, () => new THREE.Quaternion()), _geiE = new THREE.Euler();
const geiBasis3 = (q, x, z, y) => q.setFromRotationMatrix(_geiM.makeBasis(x, y.crossVectors(z, x), z));
function geiArmMass3(a) {
  const R = a.model.rig, D = {};
  for (const sx of [1, -1]) {
    const [u, f, h] = bsArmB3(sx), S = R[u].pos, E = R[f].pos, W = R[h].pos, U = new THREE.Vector3(E[0] - S[0], E[1] - S[1], E[2] - S[2]), F = new THREE.Vector3(W[0] - E[0], W[1] - E[1], W[2] - E[2]), lu = U.length(), lf = F.length(), n = new THREE.Vector3(), y = new THREE.Vector3();
    U.normalize(); F.normalize(); n.crossVectors(U, F).normalize();
    D[sx] = { lu, lf, qu: geiBasis3(new THREE.Quaternion(), U, n, y).invert(), qf: geiBasis3(new THREE.Quaternion(), F, n, y).invert(), S };
  }
  return D;
}
function geiArm3(a, M, sx, g, w, gier, ell, fing, hang, hx, hz) {
  const B = a.bones, [u, f, h] = bsArmB3(sx), q = sx > 0 ? 0 : 1, D = M[sx], n = _geiV[0].copy(g), p = _geiV[1], e = _geiV[2], v = _geiV[3], z = _geiV[4], y = _geiV[5];
  const d = Math.min(D.lu + D.lf - 0.004, Math.max(Math.abs(D.lu - D.lf) + 0.03, n.length()));
  n.normalize();
  // Ellbogen: hängt nach unten und hinten, mit ell nach außen
  p.set(sx * (0.3 + 0.9 * ell), -0.8 + 0.62 * ell, -0.5 + 0.3 * ell);
  p.addScaledVector(n, -p.dot(n)).normalize();
  // Der Ellbogen schwenkt nur zügig herum. Zeigt die Hand genau dorthin, wo er hin soll, schlüge er sonst von einem Bild zum
  // nächsten auf die andere Seite
  if (D.eb) { p.lerp(D.eb, Math.exp(-M.dt * 15)); p.addScaledVector(n, -p.dot(n)); if (p.lengthSq() < 1e-4) p.set(0, 0, -1).addScaledVector(n, n.z); p.normalize(); } else D.eb = new THREE.Vector3();
  D.eb.copy(p);
  const x = (D.lu * D.lu - D.lf * D.lf + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, D.lu * D.lu - x * x));
  e.copy(n).multiplyScalar(x).addScaledVector(p, hh);
  v.copy(n).multiplyScalar(d).sub(e).normalize();
  e.normalize();
  z.crossVectors(p, n).normalize();
  const qU = geiBasis3(_geiQ[0], e, z, y).multiply(D.qu), qF = geiBasis3(_geiQ[1], v, z, y).multiply(D.qf), qi = _geiQ[2].copy(qF).invert();
  B[u].quaternion.copy(qU);
  B[f].quaternion.copy(_geiQ[3].copy(qU).invert().multiply(qF));
  // Hand: folgt dem Unterarm nur zum Teil
  _geiQ[4].copy(qi).multiply(_geiQ[5].setFromEuler(_geiE.set(w, sx * gier, 0)));
  B[h].quaternion.identity().slerp(_geiQ[4], 0.82);
  B[GEI.finger + q].rotation.set(fing, 0, 0);
  // Ärmel: der hängende Teil zeigt nach unten, gleich wie der Arm steht
  _geiQ[4].copy(qi).multiply(_geiQ[5].setFromEuler(_geiE.set(hx, 0, hz)));
  B[GEI.aermel + q].quaternion.identity().slerp(_geiQ[4], hang);
}
function geiAnim3(a, e, dt, corpse) {
  const def = a.model.def3, DEF = def.dfl || (def.dfl = Object.assign({}, GEI_DEF3, def.base)), c = bsPrelude3(a, e, dt, corpse, def, DEF);
  const { S, now, zt, atem } = c, B = a.bones, P = S.P, T = S.T, C = def.C, sc = a.model.scale, J = GEI_J3;
  // Fahrt aus dem weich nachgeführten Ort
  const ort = bsOrt3(a, e, c), h = a.heading, sh = Math.sin(h), ch = Math.cos(h), k5 = 1 - Math.exp(-c.dt * 6);
  S.gv = (S.gv || 0) + (bwKlemm(ort.x.v * sh + ort.z.v * ch, -6, 6) - (S.gv || 0)) * k5;
  S.gq = (S.gq || 0) + (bwKlemm(ort.x.v * ch - ort.z.v * sh, -6, 6) - (S.gq || 0)) * k5;
  S.spd = S.gv;
  bsTraeg3(S, c);
  const fahrt = bwKlemm(S.gv / Math.max(1, sc) * 0.3, -0.5, 1), w1 = bwWehen(zt * 0.8, 3), w2 = bwWehen(zt * 0.62, 8), w3 = bwWehen(zt * 0.7, 14);
  if (corpse) {
    const u = now - e.start, s = e.flip ? 1 : -1;
    if (u < 0.3) Object.assign(T, geiPaar3(0.34, 0.34, -0.02, -0.6, 0.4, 0.6, -0.4), { lean: -0.35, headUp: 0.9, kopfZ: 0.4 * s, jaw: 1.1, hoch: 0.16, weh: 1.2, glow: 1.2, look: 0 });
    else Object.assign(T, geiPaar3(0.3, 0.05, 0.4, 0.3, 0.2, 0.3, 0.4), { leer: 1, lean: 1.3, headUp: -0.5, kopfG: 0.7 * s, side: 0.12 * s, hoch: 0, weh: 0.8, jaw: 0.3, glow: -1, look: 0 });
    if (C.verglimmt) Object.assign(T, { lean: 0.05, headUp: 0.2 });
  } else if (e.stun > 0 || c.stagger) Object.assign(T, geiPaar3(0.13, -0.5, 0.06, 0.5, 0, 0.1, 0.5), { hoch: -0.08, lean: 0.2, side: 0.16 * Math.sin(now * 2.3), kopfZ: 0.5 * Math.sin(now * 2.3 + 0.6), headUp: -0.25, look: 0.1, weh: 0, jaw: 0.3 });
  else if (c.roar < 1.95) {
    // Klage: aufsteigen, Arme weit, Kopf in den Nacken
    const k = 1 - bwStufe(1.4, 1.95, c.roar);
    Object.assign(T, geiPaar3(0.36, 0.14, 0.12, -0.5, 0.4, 0.7, -0.3), { hoch: 0.2 * k, lean: -0.2 * k, headUp: 0.6 * k, jaw: 1 * k, weh: 1.1, glow: 0.9 * k, kopfZ: 0.14 * Math.sin(c.roar * 7) * k, look: 0.2 });
    c.beben = 0.8 * k * bwStufe(0.15, 0.4, c.roar);
  } else if (c.moving && !c.foe) Object.assign(T, geiHaende3([0.1, -0.33, 0.2, 0.5, 0.1, 0.1, 0.35], [0.12, -0.38, 0.12, 0.5, 0.1, 0.1, 0.35]), { weh: 0.3, headUp: 0.12 });
  else if (c.moving) Object.assign(T, geiHaende3([0.05, -0.1, 0.44, 0, 0, 0.2, 0.1], [0.08, -0.16, 0.38, 0.1, 0, 0.2, 0.2]), { weh: 0.45, headUp: 0.14, jaw: 0.15 });
  else if (c.foe) Object.assign(T, geiHaende3([0.1, -0.13 + 0.04 * w1, 0.36, -0.25, 0.1, 0.35, 0.1 + 0.25 * w2], [0.11, -0.18 + 0.04 * w2, 0.31, -0.15, 0.1, 0.35, 0.2 + 0.25 * w3]), { hoch: 0.05, weh: 0.4, side: 0.1 * w3, twist: 0.16 * w2, lean: 0.1, jaw: 0.08 + 0.08 * w1, glow: 0.25 });
  else geiRuhe3(T, c, S);
  if (!corpse && def.haltung) def.haltung(T, c, S);
  if (c.wind > 0 || c.hit > 0) {
    bsHieb3(T, (def.hieb && def.hieb[S.kind]) || GEI_HIEB3[S.kind], c, S);
    T.side += 0.1 * S.va * Math.max(c.wind, c.hit);
    c.beben = Math.max(c.beben, 0.35 * c.wind * (1 - c.hit));
  }
  bsFolge3(S, T, GEI_F3, c);
  bsLook3(a, e, c, P.look);
  // --- Rumpf ---
  const leer = Math.max(0, Math.min(1.08, P.leer)), voll = Math.max(0, 1 - leer), zit = c.beben * 0.012;
  const lean = P.lean + bwKlemm(0.32 * fahrt, -0.16, 0.32) + S.lehn.x, roll = P.side + 0.045 * w3 * voll - 0.085 * S.hvW.x - 0.05 * bwKlemm(S.gq / Math.max(1, sc), -2, 2);
  const pb = B[BB3.pelvis];
  pb.position.y = J.hipY * voll + 0.075 * leer + zit * Math.sin(c.t * 61);
  pb.position.x += zit * Math.sin(c.t * 53);
  pb.rotation.set(lean * 0.45 * voll, P.twist * 0.25, roll * 0.7);
  pb.scale.set(1 + 0.34 * leer, 1 - 0.8 * leer, 1 + 0.22 * leer);
  B[BB3.spine].rotation.set(lean * (0.28 + 0.12 * leer), P.twist * 0.35, roll * 0.3);
  const cb = B[BB3.chest];
  cb.rotation.set(lean * 0.27 - 0.018 * atem, P.twist * 0.4, 0);
  cb.scale.set(1 + 0.012 * atem, 1, 1 + 0.022 * atem);
  const auf = lean * 0.8 * voll + P.headUp;
  B[BB3.neck].rotation.set(-0.4 * auf + 0.2 * S.lookX, 0.4 * S.lookY - 0.3 * P.twist, 0.25 * P.kopfZ - 0.4 * roll);
  B[BB3.head].rotation.set(-0.6 * auf + 0.35 * S.lookX + 0.04 * w1, 0.5 * S.lookY + P.kopfG + 0.05 * w2 - 0.3 * P.twist, 0.75 * P.kopfZ + 0.07 * w2 * voll + zit * 3 * Math.sin(c.t * 47));
  B[BB3.jaw].rotation.x = Math.max(0, P.jaw);
  // --- Schweif und Saum: eine Welle läuft nach unten, die Fahrt zieht alles nach hinten ---
  const weh = Math.max(0, P.weh), zug = fahrt * voll, wt = c.t + S.saat;
  for (let i = 0; i < 5; i++) {
    const b = B[GEI.schweif + i], k = i + 1, sw = S.sw[Math.min(2, i >> 1)].x;
    b.rotation.x = zug * (0.1 + 0.035 * k) + voll * (0.035 + 0.017 * k) * (1 + 0.5 * weh) * Math.sin(wt * 1.9 - i * 0.85) - S.lehn.x * 0.35 + leer * (i ? 0.1 : 1.15);
    b.rotation.z = voll * ((0.03 + 0.018 * k) * Math.sin(wt * 1.35 - i * 0.8 + 1) + 0.045 * bwWehen(wt * 0.7 - i * 0.35, 23)) + sw * (0.05 + 0.022 * k) - (i ? 0 : roll * 0.45);
    b.rotation.y = -sw * 0.03 * k;
  }
  for (let i = 0; i < 6; i++) {
    const b = B[GEI.ring + i], w = (i / 6) * BGW_TAU, cw = Math.cos(w), sw = Math.sin(w), A = 0.055 + 0.1 * weh + 0.07 * Math.abs(zug);
    const th = 0.03 + 0.2 * weh * voll + A * voll * (0.62 * Math.sin(wt * (2.3 + 0.9 * weh) - w) + 0.38 * Math.sin(wt * 1.7 + 2 * w)) - 0.16 * zug * cw + 0.2 * leer;
    b.rotation.set(-cw * th + 0.1 * zug, 0, sw * th + 0.07 * S.sw[1].x);
  }
  B[GEI.c1].rotation.set(0.03 - 0.62 * lean * voll + 0.22 * zug + 0.04 * w1 + 0.12 * weh * voll - 0.4 * S.lehn.x + 0.3 * leer, 0, 0.12 * S.sw[0].x + 0.04 * w2);
  B[GEI.c2].rotation.set(0.02 + 0.32 * zug + 0.08 * Math.sin(wt * 2.1) * (0.5 + weh) - 0.05 * leer, 0.05 * S.sw[1].x, 0.14 * S.sw[1].x + 0.05 * w3);
  // Haar, Zipfel und Schopf: hängende schwingen in der Fahrt nach hinten hoch, aufrechte (Flammen, Federn) legen sich nach hinten
  const hr = C.schopf ? -0.7 : 1, hl = C.haar ? 1.25 : 1;
  B[GEI.haar].rotation.set(hr * (0.42 * hl * zug + 0.12 * weh * voll - 0.5 * S.lehn.x) + 0.06 * Math.sin(wt * 1.8) - 0.3 * P.headUp - (C.haar ? 0.25 * lean * voll : 0), 0.12 * S.sw[0].x, 0.05 * w2 + (C.haar ? 0.1 * S.sw[1].x : 0));
  B[GEI.haar + 1].rotation.set(hr * (0.35 * hl * zug + 0.12 * weh * voll) + 0.11 * Math.sin(wt * 1.8 - 1), 0.2 * S.sw[1].x, 0.08 * w3 + (C.haar ? 0.12 * S.sw[1].x : 0));
  // --- Arme ---
  const M = a.geiM || (a.geiM = geiArmMass3(a)), g = _geiV[6], V = S.V, hs = 0.9 - 0.45 * leer, zi = zit * 1.4;
  M.dt = c.dt;
  g.set(P.lx + 0.02 * bwWehen(zt * 0.9, 31) * voll + zi * Math.sin(c.t * 57), P.ly + 0.026 * bwWehen(zt * 0.8, 37) * voll, P.lz + 0.02 * bwWehen(zt * 0.7, 41) * voll - 0.05 * zug);
  const lx = M[1].S[0] + g.x, ly = g.y, lz = g.z;
  geiArm3(a, M, 1, g, P.lw + 0.08 * w1 * voll, P.lg, P.le, P.lf + 0.12 * bwWehen(zt * 1.7, 43) * voll, hs, bwKlemm(0.1 * (V.lz || 0) + 0.3 * zug, -0.7, 0.7) - 0.3 * S.lehn.x, bwKlemm(-0.1 * (V.lx || 0) + 0.08 * S.sw[0].x, -0.6, 0.6));
  g.set(-(P.rx + 0.02 * bwWehen(zt * 0.9, 47) * voll) + zi * Math.sin(c.t * 59), P.ry + 0.026 * bwWehen(zt * 0.8, 53) * voll, P.rz + 0.02 * bwWehen(zt * 0.7, 59) * voll - 0.05 * zug);
  const rx = M[-1].S[0] + g.x, ry = g.y, rz = g.z;
  geiArm3(a, M, -1, g, P.rw + 0.08 * w2 * voll, P.rg, P.re, P.rf + 0.12 * bwWehen(zt * 1.7, 61) * voll, hs, bwKlemm(0.1 * (V.rz || 0) + 0.3 * zug, -0.7, 0.7) - 0.3 * S.lehn.x, bwKlemm(0.1 * (V.rx || 0) + 0.08 * S.sw[0].x, -0.6, 0.6));
  // --- Seelenlicht ---
  const lb = B[GEI.licht], li = Math.max(0, P.licht), lm = bwKlemm(P.lm, 0, 1), sy = J.shY - J.chestY;
  lb.scale.setScalar(li > 0.02 ? li * (1 + 0.12 * Math.sin(c.t * 21) + 0.08 * Math.sin(c.t * 34)) : 0.001);
  const la = 0.5 - 0.5 * bwKlemm(P.lr, -1, 1), ra = 1 - la;
  lb.position.set((lx * la + rx * ra) * (1 - lm), (sy + ly * la + ry * ra + 0.03 + 0.05 * Math.abs(P.lr)) * (1 - lm) + (J.headY + 0.02 - J.chestY) * lm, (lz * la + rz * ra + 0.13) * (1 - lm) + 0.32 * lm + Math.max(0, P.lv) * 0.7);
  const gh = S.gh || (S.gh = [0, 0, 0, 0, 0, 0]);
  gh[0] = lx; gh[1] = ly + sy; gh[2] = lz; gh[3] = rx; gh[4] = ry + sy; gh[5] = rz;
  lb.rotation.set(0, 0, c.t * 5);
  lb.matrixAutoUpdate = true;
  if (C.frei) C.frei(a, c, S, P, voll);
  if (corpse) geiEnde3(a, now - e.start, C, e.flip ? 1 : -1);
  // --- Lage: schwebt in zwei überlagerten Wellen ---
  const hover = Math.max(0, (def.float || 0.2) + P.hoch + 0.045 * Math.sin(zt * 1.55) + 0.035 * w2) * sc * voll, vor = P.vor * 0.4 * sc;
  bsPlace3(a, e, c, def, hover, P.glow, ort.x.x + sh * vor, ort.z.x + ch * vor);
  return S;
}
const GEI_TOD3 = { a: 0.28, at: 0.34, dur: 0.55 };
// Ende: das Seelenlicht löst sich aus dem Gewand und steigt auf (C.lischt: Flammen fallen zusammen; C.verglimmt: die
// ganze Gestalt flackert auf und schrumpft zu einem Funken)
const _geiN = new THREE.Matrix4();
function geiEnde3(a, u, C, s) {
  const B = a.bones, lb = B[GEI.licht], pb = B[BB3.pelvis], q = bwKlemm((u - 0.3) / 1.6, 0, 1);
  if (C.verglimmt) {
    const k = bwStufe(0.14, 0.8, u), g = (1 + 0.28 * bwStufe(0, 0.12, u) * (1 - k)) * (1 - 0.88 * k) * (1 + 0.16 * (1 - k) * Math.sin(u * 46));
    pb.scale.setScalar(Math.max(0.02, g));
    pb.position.y = GEI_J3.hipY * (1 - k) + (0.05 + 0.02 * Math.sin(u * 9)) * k;
    pb.rotation.x *= 1 - k;
  }
  if (C.lischt) { const k = 1 - 0.8 * bwStufe(0.2, 1, u); B[GEI.haar].scale.set(k, k, k); }
  if (q <= 0 || q >= 1) { lb.scale.setScalar(0.001); return; }
  _geiM.identity();
  for (const i of [BB3.root, BB3.pelvis, BB3.spine, BB3.chest]) { B[i].updateMatrix(); _geiM.multiply(B[i].matrix); }
  const E = _geiM.elements, r = (C.verglimmt ? 0.8 : 1.35) * bwStufe(0, 0.14, q) * (1 - bwStufe(0.55, 1, q)) + 0.001, w = q * q * 0.5 + q * 0.5;
  lb.matrixAutoUpdate = false;
  lb.matrix.copy(_geiM).invert().multiply(_geiN.makeScale(r, r * (1 + 0.5 * q), r).setPosition(E[12] + s * 0.16 * Math.sin(q * 5.2) * q, E[13] + 0.12 + 1.9 * w, E[14] + 0.1 * Math.sin(q * 4 + 1) * q));
}
// Art eintragen: C = Plan, D = Abweichungen der Bewegung (melee, base, float, haltung, hieb)
function geiReg3(id, C, D) {
  C.id = id;
  C.bau = geiBau3;
  C.def = Object.assign({ kind: 'geist', lauf: geiAnim3, mob: 1, tod: GEI_TOD3, bruell: 0.5, blob: 0.8, float: 0.2, melee: ['stoss', 'wurf', 'heben'], emi: [0.05, 0.06, 0.09], C }, D);
  GMO3[id] = C;
}

// --- Arten ------------------------------------------------------------------------------------------------------
// Eiskristalle an Schultern
const geiSchulterEis3 = (Q, k = 1, n = 4) => { for (const sx of [-1, 1]) for (let i = 0; i < (Q.fern ? 2 : n); i++) { const e = i / Math.max(1, n - 1); bqoKristall3(Q.A, [sx * (0.2 + 0.06 * e), 1.452 - 0.035 * e, -0.05 + 0.075 * ((i * 2) % 3) - 0.02], geiNorm3([sx * (0.5 + 0.7 * e), 1.1 - 0.4 * e, -0.25 + 0.3 * ((i * 2) % 3)]), k * (0.2 - 0.05 * e) * (i % 2 ? 0.72 : 1), 0.024 * k, Q.C, GEI.halb + (sx > 0 ? 0 : 1), i); } };

geiReg3('frostgeist', {
  kopf: 'leere', h: 1.86, stoff: '#4b80ac', stoffTop: '#b3dcf2', stoffD: '#1c4166', saum: '#e4f8ff', schein: '#7ac8ff', licht: '#7ac8ff', eye: '#6ad0ff', rand: '#d4ecf8', gem: '#7fc4ee', gemTop: '#f4fdff', glow: '#7ac8ff',
  hand: { col: '#8fb4cc', top: '#dff2fc', kralle: '#eafaff', lang: 1.15, shine: 0.6 }, zusatz(Q) { geiSaumEis3(Q); geiSchulterEis3(Q); }
});
// Klagende Frau mit schwebendem Haar und Eisdiadem
geiReg3('frostgespenst', {
  kopf: 'gesicht', h: 1.84, schnitt: GEI_GEWAND3.kleid, stoff: '#333f94', stoffTop: '#8f9ff0', stoffD: '#11174a', saum: '#ccd6ff', schein: '#8a9cff', licht: '#9ab0ff', eye: '#ffffff', innen: '#10153a', falten: 11, fetzen: 0.3, zungen: 8, tief: 0.032,
  gesicht: { col: '#a3b2e2', top: '#eef2ff', tief: '#3c4a86', furche: '#5a68a8', lippe: '#4a52a0', wut: -0.34, auge: 0.125, dunkel: '#171c4c', offen: 0.1 }, hair: '#aebaf0', hairTop: '#ffffff', haar: { lang: 0.78, treib: 0.55, heb: 0.32, locken: 0.36 },
  gem: '#8fa4f0', gemTop: '#f4f8ff', glow: '#a8b8ff', hand: { col: '#8f9fd8', top: '#e4eaff', kralle: '#f2f6ff', lang: 1.1, shine: 0.6 }, gugel: { lang: 0.1, fetzen: 0.6, zungen: 8, vorn: 0.2 }, aermel: { lang: 0.42 },
  zusatz(Q) { geiKrone3(Q, { n: 9, l: 0.17, r: 0.017, R: 0.98, bogen: 2.5, y: 0.6, weit: 0.35 }); geiSaumEis3(Q, { kragen: 0, l: 0.1 }); geiUmhang3(Q, { col: '#4a58b4', kamm: '#d4dcff', tal: '#1c2568', saum: '#eef2ff', innen: '#3a479c', y0: 0.02, breit: 1.25, fetzen: 0.42 }); }
}, { melee: ['heben', 'schrei', 'stoss'], base: Object.assign(geiPaar3(-0.125, -0.07, 0.235, -0.75, 0.05, 0.7, 0.5), { headUp: 0.02, lean: 0.1 }) });
// Gruftgeist: Schädel in zerrissener Kapuze, alte Ketten
geiReg3('i_eisgeist', {
  kopf: 'schaedel', h: 1.86, stoff: '#3d6178', stoffTop: '#9ccfe6', stoffD: '#142c3a', saum: '#d8f6ff', schein: '#6ad4ff', licht: '#8fe4ff', eye: '#3ab0ff', rand: '#7fa8bc', bone: '#a8c4d2', boneTop: '#eefaff', iron: '#4c5c68', fetzen: 0.58, zungen: 7, tief: 0.046, gem: '#8ed2ea', gemTop: '#f4fdff', glow: '#6ad4ff',
  hand: { col: '#9cb8c6', top: '#eefaff', kralle: '#d6f4ff', lang: 1.15, r: 0.0125, knoten: 0.8, shine: 0.4 }, kapuze: { zipfel: 0.45, vor: 0.1 }, gugel: { fetzen: 0.62, zungen: 7, lang: 0.17 },
  zusatz(Q) {
    const { A, C, P } = Q, F = geiForm3(C, 1, 0.024);
    for (const s of [1, -1]) { let v = null; const n = Q.fern ? 7 : 13; for (let i = 0; i <= n; i++) { const t = i / n, a = s * (-1.0 + 2.0 * t), p = F(a, 1.36 - 0.34 * t); if (v) bsChainLinks3(A, v, p, 1, Q.fern ? 0.024 : 0.0165, C.iron, p[1] > 1.18 ? BB3.chest : BB3.spine); v = p; } }
    for (const sx of [-1, 1]) {
      const [, fb, h] = bsArmB3(sx), W = P[sx].W, sb = GEI.aermel + (sx > 0 ? 0 : 1);
      A(torus3(1, 0.3, BGW_TAU, 5, 12), C.iron, { bone: h, p: [W[0], W[1], W[2] + 0.004], r: [0.34, 0, 0], s: [0.034, 0.034, 0.05], shine: 0.7, top: lighter(C.iron, 0.4), noShadow: true, haut: 0 });
      geiKette3(Q, [W[0], W[1] - 0.04, W[2] + 0.02], [W[0] + sx * 0.02, W[1] - 0.36, W[2] + 0.0], Q.fern ? 4 : 8, [fb, sb], { r: 0.0165 });
    }
    geiSaumEis3(Q, { l: 0.1 });
  }
}, { melee: ['wurf', 'heben', 'stoss'], base: Object.assign(geiHaende3([0.12, -0.36, 0.17, 0.35, 0.1, 0.1, 0.35], [0.06, -0.2, 0.3, 0, 0, 0.3, 0.3]), { lean: 0.13, headUp: 0.1 }) });
// Nordlichtgeist: Lichtvorhänge statt Haar
const GEI_NORD3 = ['#12f884', '#14d8d0', '#3a6cff', '#a034ff', '#f040c0'];
geiReg3('nordlichtgeist', {
  kopf: 'gesicht', h: 1.84, schnitt: GEI_GEWAND3.kleid, stoff: '#1f7f72', stoffTop: '#8af0cc', stoffD: '#0c2f3e', saum: '#c89aff', schein: '#9a6aff', scheinK: 0.95, licht: '#7affc8', eye: '#ffffff', innen: '#0d2433', falten: 9, fetzen: 0.3, zungen: 6, dreh: 0.12,
  gesicht: { col: '#7fd8c0', top: '#e8fff6', tief: '#2a6a74', lippe: '#4a6ab0', wut: 0.08, auge: 0.12, dunkel: '#0c3040' }, hair: '#2fb890', hairTop: '#c8ffe8', haar: { lang: 0.86, treib: 0.6, heb: 0.36, locken: 0.34, farbe: (v, c, f) => c.copy(geiNordFarbe3(v * 1.05 - 0.05)).multiplyScalar(0.62 + 0.5 * Math.max(0, f)) }, gugel: { lang: 0.11, fetzen: 0.5, zungen: 6, vorn: 0.2, borte: 1 }, rand: '#e0c8ff', aermel: { lang: 0.4 },
  hand: { col: '#7fd0bc', top: '#e4fff4', kralle: '#d4b8ff', lang: 1, shine: 0.4 },
  gewand: { ton: (u, v, f, c) => c.lerp(new THREE.Color('#8a5ae0'), 0.75 * hautStufe3(0.45, 0.85, v)) },
  zusatz(Q) { geiNordlicht3(Q, { farben: GEI_NORD3, n: 5, hoch: 0.24, lang: 0.8, k: 0.55 }); geiUmhang3(Q, GEI_NORDTUCH3); }
}, { melee: ['heben', 'stoss', 'wurf'], float: 0.26, base: geiPaar3(0.22, -0.2, 0.2, -0.45, 0.5, 0.5, 0) });
geiReg3('i_polarlicht', {
  kopf: 'leere', h: 1.88, stoff: '#22486e', stoffTop: '#7fd8e0', stoffD: '#0b1a36', saum: '#c8fff0', schein: '#6affd0', licht: '#8affe0', eye: '#7affc8', rand: '#c8a8ff', falten: 9, fetzen: 0.4, zungen: 6, gem: '#7fe0d8', gemTop: '#f4fffc', glow: '#8affe0',
  hand: { col: '#8fc8d0', top: '#eafffb', kralle: '#f0fffc', lang: 1.2, shine: 0.6 }, kapuze: { zipfel: 0.9 }, gugel: { lang: 0.16, borte: 1 },
  gewand: { ton: (u, v, f, c) => c.lerp(new THREE.Color('#6a4ac0'), 0.45 * hautStufe3(0.3, 0.6, v) * hautStufe3(1, 0.7, v)) },
  zusatz(Q) {
    // zwei hohe Vorhänge steigen von den Schultern auf und wehen hinter ihm her
    const { A, id } = Q, V = geiVerlauf3(...GEI_NORD3.slice(0, 4));
    for (const sx of [-1, 1]) for (let k = 0; k < (Q.fern ? 1 : 2); k++) {
      const pts = [[sx * 0.2, 1.5, 0.02], [sx * (0.3 + 0.05 * k), 1.6, -0.16 - 0.05 * k], [sx * (0.22 + 0.16 * k), 1.56, -0.4], [sx * (0.3 + 0.1 * k), 1.44, -0.66], [sx * (0.2 + 0.2 * k), 1.3, -0.92]];
      geiBand3(A, id + ':flor' + sx + k, pts, { nv: 20, nq: 5, n: [-1, 0, 0], w: (v) => 0.16 + 0.24 * Math.sin(Math.PI * Math.min(1, 0.15 + v * 0.9)), farbe: geiVorhang3((v, q) => V((v * 0.8 + 0.2 * k) % 1, q), 0.75, k * 3 + sx), gew: (v) => { const t = hautStufe3(0.02, 0.4, v), u = hautStufe3(0.4, 1, v); return [[BB3.chest, 1 - t], [GEI.c1, t * (1 - u)], [GEI.c2, t * u]]; } });
    }
    geiUmhang3(Q, GEI_NORDTUCH3);
    geiSaumEis3(Q);
  }
}, { melee: ['stoss', 'heben', 'wurf'], base: geiHaende3([0.2, -0.3, 0.18, 0.1, 0.4, 0.4, 0.2], [0.16, -0.12, 0.3, -0.5, 0.2, 0.5, 0.1]) });
// Aschegeist: verkohltes Gewand mit Glutsaum, rissiger Schädel, Flocken treiben um ihn
geiReg3('aschegeist', {
  kopf: 'schaedel', h: 1.84, stoff: '#4a3f3a', stoffTop: '#a89a90', stoffD: '#15100e', saum: '#ff8a34', schein: '#ff5a14', licht: '#ff8a3a', eye: '#ff7a2a', rand: '#6a5a50', bone: '#8f8278', boneTop: '#dccfc4', innen: '#1c0d08', fetzen: 0.55, zungen: 8, tief: 0.044,
  hand: { col: '#3c322e', top: '#8a7a70', kralle: '#ff9a4a', ab: 0.8, lang: 1.1, knoten: 0.7 }, kapuze: { zipfel: 0.5 }, gugel: { fetzen: 0.6, zungen: 7, lang: 0.16, stoff: { ende: '#ff8a34', endeV: 0.72, endeK: 0.85 } }, frei: geiKreis3(0.46, 1.1, 0.7, 0.12, 2),
  zusatz(Q) {
    const L = [], G = [];
    for (let k = 0; k < (Q.fern ? 9 : 27); k++) { const z = (q) => bkoZufall3(k * 5 + q), i = k % 3, p = [(z(1) - 0.5) * 0.42, 1.2 + (z(2) - 0.5) * 1.1, (z(3) - 0.5) * 0.42]; if (k % 4 === 0) G.push([p, 0.0105 + 0.006 * z(4), [[GEI.frei + i, 1]]]); else L.push([p, [z(4) - 0.5, z(5) - 0.3, z(6) - 0.5], [z(5) - 0.5, 1, z(4) - 0.5], 0.035 + 0.03 * z(6), 0.014, GEI.frei + i, z(3)]); }
    geiBlaetter3(Q.A, L, '#2a2422', '#8a7c74');
    geiPunkte3(Q.A, G, '#ff8a34');
    // Risse mit Glut über Stirn und Wange
    if (!Q.fern) for (const [i, w] of [[0, [[-0.1, 0.98, 0.42], [-0.22, 0.72, 0.68], [-0.08, 0.52, 0.86]]], [1, [[0.42, 0.7, 0.5], [0.3, 0.5, 0.76], [0.48, 0.36, 0.74]]], [2, [[-0.6, -0.12, 0.5], [-0.46, -0.28, 0.66], [-0.52, -0.46, 0.56]]]]) bkoZug3(Q.AH, 'gei:riss' + i, w.map((p) => { const q = Q.ort(...p); return [q[0], q[1], q[2] + 0.012]; }), (v) => 0.03 * Math.sin(Math.PI * Math.min(1, 0.12 + v)) + 0.004, 7, 4, { col: () => '#ff9a3a', gew: () => [[BB3.head, 1]], haut: 0, mat: 'glow', noShadow: true });
  }
}, { melee: ['wurf', 'stoss', 'heben'], base: Object.assign(geiHaende3([0.1, -0.42, 0.1, 0.5, 0, 0.1, 0.4], [0.05, -0.18, 0.33, -0.1, 0, 0.25, 0.3]), { lean: 0.1, side: 0.05 }) });
// Glutgeist: Flammenkopf, brennende Unterarme, das Gewand geht unten in Feuer über
geiReg3('glutgeist', {
  kopf: 'flamme', schopf: 1, lischt: 1, h: 1.9, hoehe: 2.0, stoff: '#8a1e0c', stoffTop: '#ff8a2a', stoffD: '#380704', saum: '#ffd84a', schein: '#ff7a14', scheinK: 1.1, licht: '#ffa63a', eye: '#fff2c0', innen: '#5a1404', fetzen: 0.5, zungen: 7, tief: 0.044, falten: 7,
  lava: '#ffb02a', lavaHi: '#fff2a8', flamme: '#ff8418', flammeD: '#d0300a', gesicht: { col: '#3c1c12', top: '#8a4a30', tief: '#170603', furche: '#1c0a06' }, hand: { col: '#4a1c10', top: '#b04a1c', kralle: '#ffc04a', ab: 0.66, lang: 1.1 }, gugel: { lang: 0.13, fetzen: 0.7, zungen: 8, vorn: 0.25, stoff: { ende: '#ffc83a', endeV: 0.55, endeK: 0.9 } },
  gewand: { ton: (u, v, f, c) => c.lerp(new THREE.Color('#ff9a24'), 0.65 * hautStufe3(0.4, 0.85, v)) },
  zusatz(Q) {
    const F = [];
    for (const sx of [-1, 1]) { const { W } = Q.P[sx], [, fb] = bsArmB3(sx); for (let k = 0; k < 5; k++) { const p = Q.aermelP[sx](0.12 * k - 0.24 + (k < 2 ? 1 : 0), 0.9); F.push([p, geiNorm3([sx * 0.3 + (p[0] - W[0]) * 5, 0.8, 0.25]), 0.13 + 0.05 * bkoZufall3(k), 0.028, fb]); } }
    for (let k = 0; k < 9; k++) { const a = (k / 9) * BGW_TAU + 0.4, u = a / BGW_TAU, p = Q.gewandP(u, 0.8); F.push([p, geiNorm3([Math.sin(a) * 0.5, 0.9, Math.cos(a) * 0.45 - 0.35]), 0.24 + 0.12 * bkoZufall3(k + 9), 0.05, GEI.ring + (Math.round(u * 6) % 6)]); }
    gmoFlammen3(Q, 'leib', F);
  }
}, { melee: ['stoss', 'wurf', 'heben'], glutRest: 0.42, emi: [0.12, 0.05, 0.02], base: geiPaar3(0.24, -0.13, 0.2, -1.05, 0.35, 0.65, -0.15) });
// Moorgeist: Algen, Schilf und Leuchtpilze, bemooster Schädel
geiReg3('moorgeist', {
  kopf: 'schaedel', h: 1.84, stoff: '#3c6440', stoffTop: '#93bf72', stoffD: '#12281a', saum: '#5a6f2a', schein: '#a4e85a', scheinK: 0.6, licht: '#d0ff6a', eye: '#e8ff6a', rand: '#5a7a3a', bone: '#8c9668', boneTop: '#d6dcae', innen: '#101c10', fetzen: 0.55, zungen: 8, glow: '#c8ff6a', tief: 0.046,
  hand: { col: '#5f6f48', top: '#b4c08a', kralle: '#3a4426', lang: 1.12, knoten: 0.8 }, kapuze: { zipfel: 0.35, vor: 0.12 }, gugel: { fetzen: 0.65, zungen: 8, lang: 0.17 }, aermel: { lang: 0.4, fetzen: 0.4 },
  zusatz(Q) {
    const { A, K0, KS, fern } = Q, L = [];
    // Algen hängen von Kapuze, Kragen und Ärmeln
    for (let k = 0; k < (fern ? 14 : 34); k++) { const z = (q) => bkoZufall3(k * 7 + q), n = fern ? 14 : 34; if (k < n * 0.4) { const a = (k / (n * 0.4) - 0.5) * 2.7, p = [K0[0] + Math.sin(a) * 1.16 * KS, K0[1] + Math.cos(a) * 1.26 * KS, K0[2] + (0.72 + 0.1 * Math.cos(a)) * KS]; L.push({ p, d: [Math.sin(a) * 0.8, -0.2, 0.45], n: [Math.sin(a), Math.cos(a), 0.6], l: 0.13 + 0.14 * z(1), b: 0.014 + 0.008 * z(2), bone: BB3.head, ton: z(3), w: 0.3 }); } else if (k < n * 0.75) { const u = (k - n * 0.4) / (n * 0.35), p = Q.gugelP(u, 0.9), a = Math.PI + u * BGW_TAU; L.push({ p, d: [Math.sin(a) * 0.3, -1, Math.cos(a) * 0.3], n: [Math.sin(a), 0.2, Math.cos(a)], l: 0.2 + 0.18 * z(1), b: 0.017 + 0.01 * z(2), bone: BB3.chest, spitze: [BB3.spine, 0.4], ton: z(3), w: 0.25 }); } else { const sx = k % 2 ? 1 : -1, u = 0.3 + 0.4 * z(4), p = Q.aermelP[sx](u, 0.94); L.push({ p, d: [0, -1, 0.1], n: [sx, 0, 0.3], l: 0.14 + 0.12 * z(1), b: 0.014, bone: GEI.aermel + (sx > 0 ? 0 : 1), ton: z(3), w: 0.25 }); } }
    bkoStraehnen3(A, L, { col: '#2c4a22', hell: '#8fae4a', schwer: 0.9, haut: 0.2, glanz: 0.5, spitz: 1, wurzel: 0.8, mitte: K0 });
    // Schilf hinter den Schultern: Blätter und gebogene Halme, wenige tragen Kolben
    const B = [];
    for (let k = 0; k < (fern ? 7 : 16); k++) {
      const z = (q) => bkoZufall3(k * 9 + q + 50), sd = k % 2 ? 1 : -1, p = [sd * (0.02 + 0.13 * z(1)), 1.38 - 0.05 * z(2), -0.15 - 0.04 * z(6)], h = 0.3 + 0.32 * z(3), aus = sd * (0.04 + 0.2 * z(4)), hi = 0.08 + 0.16 * z(5);
      if (k % 5) { B.push([p, [aus * 2.2, 1, -hi * 2], [aus, 0.2, -1], h * 1.05, 0.014 + 0.007 * z(7), GEI.c1, z(8)]); continue; }
      const q = [p[0] + aus, p[1] + h, p[2] - hi], m = [p[0] + aus * 0.3, p[1] + h * 0.56, p[2] - hi * 0.3], d = geiNorm3([q[0] - m[0], q[1] - m[1], q[2] - m[2]]);
      bkoZug3(A, Q.id + ':halm' + k, [p, m, q, [q[0] + d[0] * 0.07 + aus * 0.1, q[1] + d[1] * 0.07, q[2] + d[2] * 0.07]], (v) => 0.0062 * (1 - 0.65 * v), 8, 5, { col: (v) => mixColor('#4a5a2a', '#a4a85a', v), gew: () => [[GEI.c1, 1]], haut: 0, noShadow: true });
      pointAt3(A, ball(8), '#5c3a1e', q, d, { bone: GEI.c1, s: [0.0135, 0.046, 0.0135], top: '#9a6a3c', noShadow: true, haut: 0.5 });
    }
    geiBlaetter3(A, B, '#4a6428', '#b4c46a', { haengt: 0.42 });
    // Leuchtpilze auf den Schultern
    for (const [x, y, z, r, b] of [[0.2, 1.462, 0.02, 0.036, 0], [0.27, 1.43, 0.05, 0.026, 0], [0.24, 1.45, -0.05, 0.022, 0], [-0.23, 1.452, 0.03, 0.03, 1], [-0.18, 1.468, -0.03, 0.022, 1]]) bnaPilz3(A, [x, y, z], geiNorm3([x * 1.6, 1, z * 2]), r, { glow: Q.C.glow, bone: '#c8cfa0' }, GEI.halb + b);
    if (fern) A(ball(5), '#c8cfa0', { bone: GEI.halb, p: [0.2, 1.46, 0.02], s: 0.014, noShadow: true, haut: 0, mat: 'face' });
  }
}, { melee: ['heben', 'wurf', 'stoss'], float: 0.14, haltung(T, c) { if (!c.foe) { T.lean += 0.14; T.headUp -= 0.02; T.ly -= 0.05; T.ry -= 0.09; T.lf += 0.2; } } });
// Dschungelgeist: geschnitzte Maske, Blätterkragen, Federkamm und Ranken
geiReg3('dschungelgeist', {
  kopf: 'maske', schopf: 1, h: 1.86, hoehe: 1.98, stoff: '#24704e', stoffTop: '#82dca8', stoffD: '#0b3024', saum: '#d8f08a', schein: '#7affb8', scheinK: 0.6, licht: '#a8ffb0', eye: '#ffe86a', innen: '#0c241c', falten: 9, fetzen: 0.5, zungen: 9, maske: '#8a5426', maskeTop: '#e8b468', nacken: '#123a26',
  hand: { col: '#4a9a78', top: '#c0f4d0', kralle: '#e8d8a0', lang: 1.1 }, gugel: { lang: 0.1, vorn: 0.3 },
  maskeO: { h: 1.25, b: 0.92, kinn: 0.62, nase: 0.42, wut: 0.4, mund: [-0.62, 0.34, 0.09], haut: 0.6, glanz: 0.25, farbe(x, y, z, c) { const a = Math.abs(x); if (Math.abs(y - 0.62 - 0.35 * a) < 0.06) c.setStyle('#f4ecd0'); else if (a > 0.5 && y < 0.02 && Math.abs(((y + 1) * 5.2) % 1 - 0.5) < 0.2) c.setStyle('#2ab8a0'); else if (a < 0.07 && y > 0.3) c.setStyle('#d8482a'); } },
  zusatz(Q) {
    const { A, K0, KS, fern } = Q, L = [], F = [], bunt = ['#e0482a', '#ffb02a', '#2ab8a0'];
    // Blätterkragen in drei Lagen, dazu Blätter am Saum der Ärmel und am Hinterkopf
    for (const [n, y, r, l, ab] of fern ? [[9, 1.46, 0.2, 0.26, 0.55]] : [[15, 1.4, 0.235, 0.25, 0.75], [13, 1.45, 0.19, 0.23, 0.5], [11, 1.5, 0.125, 0.18, 0.3]]) for (let k = 0; k < n; k++) { const a = (k / n) * BGW_TAU + y * 9, s = Math.sin(a), c = Math.cos(a), z = bkoZufall3(k + y * 100); L.push([[s * r * 1.15, y, -0.01 + c * r * 0.86], [s, -ab - 0.3 * z, c], [s * 0.6, 0.8, c * 0.6], l * (0.8 + 0.4 * z) * (fern ? 1.2 : 1), 0.052 * (fern ? 1.5 : 1), Math.abs(s) > 0.75 ? [[BB3.chest, 0.4], [GEI.halb + (s > 0 ? 0 : 1), 0.6]] : BB3.chest, z]); }
    for (let k = 0; k < (fern ? 5 : 13); k++) { const a = Math.PI + (k / (fern ? 4 : 12) - 0.5) * 4.4, s = Math.sin(a), c = Math.cos(a), z = bkoZufall3(k + 31); L.push([[K0[0] + s * KS * 0.86, K0[1] + (0.25 + 0.4 * z) * KS, K0[2] + c * KS * 0.7], [s * 0.7, 0.15 - 0.8 * z, c * 0.8 - 0.2], [s, 0.5, c], 0.2 + 0.07 * z, 0.05, k % 2 ? GEI.haar : BB3.head, z]); }
    geiBlaetter3(A, L, '#1c5a30', '#9ae06a');
    // Federkamm: fächert über der Maske auf
    const n = fern ? 7 : 11;
    for (let k = 0; k < n; k++) { const e = (k / (n - 1)) * 2 - 1, a = e * 1.15, l = 0.42 - 0.13 * e * e; F.push([k % 3, [[K0[0] + Math.sin(a) * KS * 0.75, K0[1] + (0.45 + 0.5 * Math.cos(a)) * KS, K0[2] + 0.1 * KS], [Math.sin(a) * 1.05, Math.cos(a) + 0.25, -0.45], [0, 0.25, 1], l, 0.036, [[BB3.head, 0.5], [GEI.haar, 0.5]], 0.4 + 0.3 * (k % 2)]]); }
    bunt.forEach((col, i) => { const R = F.filter((f) => f[0] === i).map((f) => f[1]); if (R.length) geiBlaetter3(A, R, darker(col, 0.35), col, { haengt: 0.45, glanz: 0.4 }); });
    // Ranken winden sich um Ärmel und Gewand
    if (!fern) for (let r = 0; r < 2; r++) { const P = []; for (let k = 0; k <= 9; k++) { const v = 0.36 + 0.055 * k; P.push(Q.gewandP(((0.12 + r * 0.5 + 0.09 * k) % 1), v).map((q, i) => (i === 1 ? q : q * 1.07))); } bkoZug3(A, Q.id + ':ranke' + r, P, (v) => 0.012 * (1 - 0.6 * v), 30, 5, { col: () => '#5a8a3a', gew: (v, p) => geiGewicht3(Math.atan2(p.x, p.z + 0.05), p.y), haut: 0.2, noShadow: true }); }
  }
}, { melee: ['wurf', 'heben', 'stoss'], base: geiHaende3([0.16, -0.04, 0.3, -0.7, 0.2, 0.5, 0], [0.2, -0.34, 0.16, 0.2, 0.3, 0.3, 0.3]) });
// Sturmgeist: Haupt und Kragen aus Gewitterwolken, Blitze zucken
geiReg3('sturmgeist', {
  kopf: 'leere', schopf: 1, kapuze: 0, gugel: 0, h: 1.9, stoff: '#40528c', stoffTop: '#a4bcff', stoffD: '#161d40', saum: '#e4ecff', schein: '#8ab0ff', licht: '#dfeaff', eye: '#ffffff', innen: '#10152e', dreh: 0.42, falten: 7, fetzen: 0.4, zungen: 5, tief: 0.046, weit: 1.1,
  augen: { schein: '#9ac4ff', s: 0.27, wut: 0.5, p: [0.36, 0.06, 0.86] }, hand: { col: '#7f94d0', top: '#eaf0ff', kralle: '#ffffff', lang: 1.1 }, aermel: { lang: 0.36, offen: 0.128 },
  zusatz(Q) {
    const { A, id, K0, KS, fern } = Q, H = [], R = [];
    // Haupt aus Wolkenballen um das Dunkel, vorn offen: groß, klein, unregelmäßig
    for (const [x, y, z, r] of [[0.05, 0.86, -0.2, 0.74], [-0.66, 0.6, -0.15, 0.62], [0.68, 0.66, -0.1, 0.58], [-0.95, -0.02, -0.1, 0.52], [0.98, -0.08, -0.14, 0.56], [0, 0.34, -0.8, 0.84], [-0.6, -0.2, -0.75, 0.62], [0.62, -0.26, -0.7, 0.66], [-0.2, 0.98, 0.4, 0.46], [0.42, 0.92, 0.4, 0.4], [-0.74, 0.62, 0.42, 0.36], [0.84, 0.4, 0.4, 0.38], [-0.9, -0.5, 0.26, 0.4], [0.9, -0.58, 0.26, 0.42], [0.42, 1.3, -0.4, 0.44], [-0.42, 1.24, -0.5, 0.4], [-0.1, 0.8, -1.15, 0.46]]) H.push([[K0[0] + x * KS, K0[1] + y * KS, K0[2] + z * KS], r * KS]);
    const n = fern ? 10 : 26, m = fern ? 14 : 40;
    // Pole vorn (Gesicht) und hinten; der Rand vorn bleibt hinter dem Gesicht
    geiWolke3(A, id + ':haupt', H, n, m, (v, k) => { const ph = 0.86 + (Math.PI - 0.87) * v, a = k * BGW_TAU; return [[K0[0], K0[1] + 0.05 * KS, K0[2] - 0.1 * KS], [Math.sin(ph) * Math.cos(a), Math.sin(ph) * Math.sin(a), Math.cos(ph)], (v < 0.02 ? 0.86 : 0.94) * KS]; }, (v, k) => { const t = 0.7 * hautStufe3(0.35, 0.95, v) * hautStufe3(-0.4, 0.6, Math.sin(k * BGW_TAU)); return [[BB3.head, 1 - t], [GEI.haar, t]]; }, '#7a88bc', '#f2f6ff', '#2c3460');
    // Kragen: Ring aus Ballen um den Hals
    for (let k = 0; k < 12; k++) { const a = (k / 12) * BGW_TAU + 0.2, z = bkoZufall3(k + 77), s = Math.sin(a), c = Math.cos(a); R.push([[s * 0.21, 1.46 - 0.035 * Math.abs(s) + 0.025 * z, -0.015 + c * 0.13], 0.066 + 0.036 * z]); }
    geiWolke3(A, id + ':kragen', R, fern ? 7 : 12, fern ? 14 : 40, (v, k) => { const a = k * BGW_TAU, w = 0.25 + (Math.PI * 1.45 - 0.25) * v, s = Math.sin(a), c = Math.cos(a), q = Math.sin(w); return [[s * 0.2, 1.462 - 0.035 * Math.abs(s), -0.015 + c * 0.122], [s * q, Math.cos(w), c * q], 0.03]; }, (v, k) => { const h = 0.6 * hautStufe3(0.55, 0.95, Math.abs(Math.sin(k * BGW_TAU))); return [[BB3.chest, 1 - h], [GEI.halb + (k < 0.5 ? 0 : 1), h]]; }, '#7a88bc', '#f2f6ff', '#2c3460');
    // drei Blitze auf freien Knochen
    geiBlitz3(Q, 0, [0.02, 1.2, 0.05], [0.16, 0.86, 0.2], GEI.frei, 1); geiBlitz3(Q, 1, [0, 1.2, 0], [-0.24, 0.94, 0.12], GEI.frei + 1, 4); geiBlitz3(Q, 2, [0, 1.2, 0], [0.1, 1.52, 0.12], GEI.frei + 2, 7);
  },
  // Blitze springen kurz von Kragen, Hand und Haupt über
  frei(a, c, S, P, voll) {
    const B = a.bones, O = [[0.17, 0.12, 0.08], [-0.2, 0.1, 0.06], [0.02, 0.6, 0.02]];
    for (let i = 0; i < 3; i++) {
      const q = c.t * (0.9 + 0.17 * i) + S.saat + i * 1.7, n = Math.floor(q), u = q - n, z = (bkoZufall3((n % 97) + i * 31) * 6.283), an = u < 0.16 && (u * 40) % 2 < 1.4 ? 1 : 0, b = B[GEI.frei + i];
      b.position.set(O[i][0], O[i][1] - 0.06 + 0.2 * (1 - voll), O[i][2]);
      b.rotation.set(0.5 * Math.sin(z), z, 0.6 * Math.cos(z));
      b.scale.setScalar(an ? voll * (0.9 + 0.3 * Math.sin(z)) + 0.001 : 0.001);
    }
  }
}, { melee: ['wurf', 'stoss', 'heben'], float: 0.24, base: geiPaar3(0.28, -0.26, 0.1, 0.05, 0.4, 0.7, 0.35) });
// Windgeist: weiße Maske, langes Haar, Windbänder kreisen um den Rock
geiReg3('i_windgeist', {
  kopf: 'maske', h: 1.88, schnitt: GEI_GEWAND3.kleid, stoff: '#5f94be', stoffTop: '#dcefff', stoffD: '#234a6c', saum: '#f4fbff', schein: '#a8dcff', licht: '#c8eaff', eye: '#3a92ff', innen: '#2c4a64', dreh: 0.6, falten: 7, fetzen: 0.42, zungen: 5, tief: 0.042, maske: '#c8d6e4', maskeTop: '#ffffff', hair: '#b4cde0', hairTop: '#ffffff',
  maskeO: { h: 1.08, b: 0.82, kinn: 0.46, nase: 0.2, wut: 0.05, auge: [0.38, 0.1, 0.25, 0.115], augen: { kern: 0 }, mund: [-0.5, 0.17, 0.045], haut: 0, glanz: 0.7, farbe(x, y, z, c) { if (Math.abs(x) > 0.24 && Math.abs(x) < 0.5 && y < -0.02 && y > -0.62 && Math.abs(Math.abs(x) - 0.4 - 0.06 * Math.sin(y * 9)) < 0.032) c.setStyle('#5a90c0'); } },
  haar: { lang: 0.86, treib: 0.85, heb: 0.5, welle: 1.5, vor: 2.35, locken: 0, n: 14 }, hand: { col: '#a8c4da', top: '#ffffff', kralle: '#dff0ff', lang: 1.05 }, gugel: { lang: 0.12, fetzen: 0.6, zungen: 6, vorn: 0.25 }, aermel: { lang: 0.44, fetzen: 0.3 },
  zusatz(Q) {
    const { A, id } = Q, V = geiVerlauf3('#ffffff', '#a8dcff', '#6ab4f0');
    for (let k = 0; k < 3; k++) {
      const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = t * 4.3, r = 0.3 + 0.12 * k + 0.1 * Math.sin(t * Math.PI); return [Math.sin(a) * r, 1.2 + (0.5 - 0.3 * k) + 0.2 * (t - 0.5), Math.cos(a) * r]; });
      geiBand3(A, id + ':wind' + k, pts, { nv: 26, nq: 4, n: (v) => { const a = v * 4.3; return [Math.sin(a), 0.25, Math.cos(a)]; }, w: (v) => 0.052 * Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.94)) + 0.002, farbe: geiBahn3(V, 0.95, k), gew: () => [[GEI.frei + k, 1]] });
    }
  },
  frei(a, c, S, P, voll) {
    const Y = [-0.42, -0.62, -0.86], K = S.sw[1].x;
    for (let i = 0; i < 3; i++) { const b = a.bones[GEI.frei + i]; b.position.set(0.03 * Math.sin(c.t * 1.3 + i), Y[i] + 0.04 * Math.sin(c.t * 1.9 + i * 2) - 0.2 * (1 - voll), -0.04 - 0.07 * i - 0.12 * i * bwKlemm(S.gv * 0.25, -0.5, 1)); b.rotation.set(0.1 * Math.sin(c.t * 1.1 + i), c.t * (2.6 - 0.5 * i) * (i % 2 ? 1 : -1), 0.12 * K + 0.08 * Math.sin(c.t * 0.9 + i)); b.scale.setScalar(Math.max(0.001, voll * (0.95 + 0.12 * P.weh))); }
  }
}, { melee: ['heben', 'stoss', 'wurf'], float: 0.28, base: geiHaende3([0.24, -0.32, 0.06, 0.2, 0.5, 0.3, 0], [0.2, -0.24, 0.2, -0.3, 0.4, 0.4, 0]) });
// Nebelgeist: breiter Hut, tiefes Dunkel, Laterne in der rechten Hand
const GEI_LATERNENHIEB3 = {
  A: Object.assign(geiHaende3([0.02, -0.18, 0.36, -0.3, 0, 0.2, 0.2], [0.32, 0.1, -0.12, 0.1, 0.3, 0.6, 1.1]), { twist: -0.55, lean: -0.12, hoch: 0.08, headUp: 0.14, licht: 0.8, lr: 1, weh: 0.4, vor: -0.2, glow: 0.7 }),
  B: Object.assign(geiHaende3([0.24, -0.26, 0.02, 0.2, 0.2, 0.5, 0.2], [-0.04, 0.02, 0.54, -0.2, 0, 0.3, 1.1]), { twist: 0.4, lean: 0.28, headUp: 0.1, licht: 0.7, lr: 1, lv: 0.4, weh: 0.9, vor: 0.5, glow: 1.4, jaw: 0.4 }),
  C: Object.assign(geiHaende3([0.28, -0.28, -0.06, 0.3, 0.2, 0.5, 0.2], [-0.16, -0.08, 0.46, 0, -0.2, 0.4, 1.1]), { twist: 0.6, lean: 0.24, licht: 0, lr: 1, lv: 1.1 })
};
geiReg3('i_nebelgeist', {
  kopf: 'leere', kapuze: 0, h: 1.9, hoehe: 1.98, stoff: '#55645e', stoffTop: '#b4c6bc', stoffD: '#1e2825', saum: '#e4f2ea', schein: '#cfe8da', scheinK: 0.95, licht: '#ffcf7a', eye: '#ffe8a0', innen: '#161d1b', iron: '#4a4438', falten: 7, fetzen: 0.46, zungen: 6, tief: 0.046, weit: 1.08,
  hand: { col: '#8a988c', top: '#dfe8dc', kralle: '#4a5450', lang: 1.1, knoten: 0.75 }, gugel: { lang: 0.2, fetzen: 0.45, zungen: 6, weit: 0.012, vorn: 0.15 }, augen: { p: [0.35, 0.02, 0.82], wut: 0.2 },
  zusatz(Q) {
    // dicker Schal bis über das Kinn, ein Ende hängt über die Schulter
    const { A, id, K0, KS, fern } = Q, ton = (v, a) => mixColor('#5a2f22', '#c0774a', 0.35 + 0.4 * Math.cos(a) + 0.25 * Math.sin(v * 90));
    [[-0.92, 1.16, 0.052, 0.1], [-0.52, 1.02, 0.044, -0.12]].forEach(([y, r, d, w], i) => bkoZug3(A, id + ':schal' + i, Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * BGW_TAU + i; return [K0[0] + Math.sin(a) * r * KS, K0[1] + (y + w * Math.cos(a)) * KS, K0[2] - 0.04 * KS + Math.cos(a) * r * 1.06 * KS]; }), (v) => d * (1 + 0.12 * Math.sin(v * 31)), fern ? 14 : 30, 8, { col: ton, gew: () => [[BB3.neck, 0.6], [BB3.chest, 0.4]], haut: 0.5, noShadow: true }));
    bkoZug3(A, id + ':schalende', [[0.09, 1.56, 0.14], [0.13, 1.44, 0.17], [0.14, 1.28, 0.165], [0.155, 1.1, 0.175]], (v) => 0.034 + 0.008 * v, fern ? 6 : 12, 8, { col: ton, gew: (v) => [[BB3.chest, 1 - 0.6 * v], [BB3.spine, 0.6 * v]], platt: 0.4, haut: 0.5, noShadow: true, zu: 1 });
    geiHut3(Q, '#3a3f38', '#8a9686', '#a8783a'); geiLaterne3(Q); geiUmhang3(Q, { col: '#4a5852', kamm: '#a0b4a8', tal: '#1a2320', saum: '#dcebe2', y0: 0.12, breit: 1.35, fetzen: 0.45 });
  },
  frei(a, c, S, P, voll) { const b = a.bones[GEI.frei], g = S.gh; b.position.set(g[3], g[4] - 0.035 - 0.3 * (1 - voll), g[5] + 0.12); b.rotation.set(-0.12 * (S.V.rz || 0) + 0.06 * Math.sin(c.t * 1.9), 0.2 * Math.sin(c.t * 0.7), 0.1 * S.sw[1].x + 0.05 * Math.sin(c.t * 1.5)); b.scale.setScalar(Math.max(0.001, voll)); a.bones[GEI.frei + 1].scale.setScalar(0.001); a.bones[GEI.frei + 2].scale.setScalar(0.001); }
}, { melee: ['laterne', 'heben', 'laterne'], hieb: { laterne: GEI_LATERNENHIEB3 }, float: 0.16, haltung(T, c) { T.rf = 1.1; T.lean += 0.06; if (!c.foe && !c.stagger && c.roar > 2) { T.rx = 0.12; T.ry = -0.04 - (c.moving ? 0.06 : 0); T.rz = 0.36; T.rw = 0; T.re = 0.3; } } });
// Abgrundgeist: Splitterkrone und Kristallschultern über tiefem Dunkel
geiReg3('abgrundgeist', {
  kopf: 'leere', h: 1.88, hoehe: 2.0, stoff: '#2f378a', stoffTop: '#8b98f0', stoffD: '#0c103a', saum: '#d4e2ff', schein: '#6a7aff', licht: '#9ab4ff', eye: '#ffffff', rand: '#8a9ae8', innen: '#090c26', falten: 8, fetzen: 0.5, zungen: 7, tief: 0.044, gem: '#5a68d8', gemTop: '#eaf0ff', glow: '#8a9aff',
  augen: { schein: '#8aa4ff' }, hand: { col: '#6a74c0', top: '#d4ddff', kralle: '#eef2ff', lang: 1.3, shine: 0.5 }, armK: 1.06, kapuze: { zipfel: 0.4 }, gugel: { lang: 0.12, fetzen: 0.6, zungen: 7 }, frei: geiKreis3(0.56, 1.24, 0.75, 0.09, 1),
  zusatz(Q) { geiKrone3(Q, { n: 11, l: 0.27, r: 0.03, R: 1.32, bogen: 4.6, y: 0.62, weit: 0.55 }); geiSchulterEis3(Q, 1.35, 4); for (let i = 0; i < 3; i++) bqoKristall3(Q.A, [0, 1.12, 0], [0.12, 1, 0.1], 0.2 - 0.03 * i, 0.032, Q.C, GEI.frei + i, i); }
}, { melee: ['stoss', 'wurf', 'heben'], base: geiHaende3([0.14, 0, 0.32, -0.95, 0.2, 0.5, -0.1], [0.14, -0.36, 0.14, 0.3, 0.1, 0.2, 0.35]) });
// Spiegelseele: eine Scherbe, wo das Gesicht sein müsste, weitere schweben um sie
geiReg3('i_frostseele', {
  kopf: 'spiegel', h: 1.86, schnitt: GEI_GEWAND3.kleid, stoff: '#6f90c8', stoffTop: '#eef4ff', stoffD: '#27427c', saum: '#ffffff', schein: '#b4d0ff', licht: '#dcebff', eye: '#ffffff', rand: '#dfe8f6', innen: '#1c2c54', falten: 11, fetzen: 0.32, zungen: 7, tief: 0.034, mirror: '#eaf6ff', gem: '#5a86d0', gemTop: '#f6fbff', glow: '#b4d0ff', trim: '#c4d0e4',
  augen: { schein: '#9ac0ff' }, hand: { col: '#9ab4dc', top: '#f4f8ff', kralle: '#ffffff', lang: 1.15, shine: 0.9 }, kapuze: { zipfel: 0.8 }, gugel: { lang: 0.12, borte: 1, fetzen: 0.3 }, aermel: { lang: 0.42 }, frei: geiKreis3(0.54, 1.18, 0.62, 0.1, 0.7),
  zusatz(Q) { const { A, C } = Q; for (let i = 0; i < 3; i++) bgwSpiegel3(A, [0, 1.2, 0], [0.1, 0, 0.35 - 0.3 * i], 0.06 - 0.008 * i, 0.125 - 0.018 * i, C, GEI.frei + i); if (!Q.fern) for (const sx of [-1, 1]) bgwSpiegel3(A, [sx * 0.245, 1.43, 0.03], [-0.5, sx * 0.7, sx * -0.5], 0.05, 0.085, C, GEI.halb + (sx > 0 ? 0 : 1)); }
}, { melee: ['stoss', 'heben', 'wurf'], base: geiPaar3(-0.03, -0.12, 0.31, -0.55, 0.25, 0.6, 0.1) });
// Sternenschemen: Nachthimmel als Stoff, eine blasse Mondscheibe als Gesicht
geiReg3('sternenschemen', {
  kopf: 'maske', h: 1.88, stoff: '#262060', stoffTop: '#7a6cd8', stoffD: '#0a0824', saum: '#b8a8ff', schein: '#8a7aff', licht: '#dcd4ff', eye: '#6ab8ff', rand: '#e8e0ff', innen: '#07061a', falten: 8, fetzen: 0.4, zungen: 6, tief: 0.042, maske: '#b9b4d8', maskeTop: '#ffffff',
  maskeO: { h: 0.98, b: 0.94, kinn: 0.04, nase: 0.1, tief: 0.34, at: [0, 0.0, 0.66], wut: 0.04, auge: [0.38, 0.08, 0.25, 0.14], augen: { kern: 0 }, haut: 0.15, glanz: 0.5, farbe(x, y, z, c) { for (const [u, v, r] of [[0.5, 0.56, 0.17], [-0.62, 0.42, 0.12], [-0.3, -0.56, 0.2], [0.42, -0.5, 0.11], [0.06, 0.72, 0.09], [0.72, -0.14, 0.1]]) { const d = Math.hypot(x - u, y - v) / r; if (d < 1) c.multiplyScalar(0.74 + 0.1 * d); else if (d < 1.25) c.multiplyScalar(1.08); } } },
  kapuze: { zipfel: 1.0, vor: 0.1 }, gugel: { lang: 0.15, borte: 1, fetzen: 0.3, zungen: 6 }, hand: { col: '#a49cd0', top: '#f4f0ff', kralle: '#e8f0ff', lang: 1.12, shine: 0.5 }, frei: geiKreis3(0.5, 1.3, 0.5, 0.12, 0),
  zusatz(Q) {
    // Lichtpunkte auf dem Stoff, dichter zum Saum hin
    const L = [], n = Q.fern ? 26 : 74, p = (q, r) => { const l = Math.hypot(q[0], q[2] + 0.05) || 1; return [q[0] * (1 + r / l), q[1], q[2] + ((q[2] + 0.05) * r) / l]; };
    for (let k = 0; k < n; k++) { const u = (k * 0.61803) % 1, v = 0.24 + 0.66 * Math.sqrt((k + 0.5) / n), z = bkoZufall3(k), q = p(Q.gewandP(u, v), 0.012); L.push([q, (0.0065 + 0.0085 * z * z) * (Q.fern ? 1.5 : 1), geiGewicht3(u * BGW_TAU, q[1]).map((g) => g.slice())]); }
    for (let k = 0; k < (Q.fern ? 6 : 14); k++) { const q = Q.gugelP((k * 0.61803) % 1, 0.35 + 0.45 * bkoZufall3(k + 5)); L.push([p(q, 0.012), 0.007 + 0.006 * bkoZufall3(k), [[BB3.chest, 1]]]); }
    geiPunkte3(Q.A, L, '#f4f0ff');
    // drei kleine Monde kreisen
    for (let i = 0; i < 3; i++) { const r = 0.036 - 0.008 * i; Q.A(ball(10), ['#e8e4ff', '#a8d8ff', '#ffd8f0'][i], { bone: GEI.frei + i, p: [0, 1.2, 0], s: [r, r, r], mat: 'glow', noShadow: true }); geiHuellen3(Q.A, Q.C.licht, [0, 1.2, 0], r * 2.8, 0.7, GEI.frei + i, 4); }
  }
}, { melee: ['heben', 'wurf', 'stoss'], float: 0.26, base: Object.assign(geiPaar3(-0.045, -0.2, 0.28, -0.85, 0.15, 0.6, 0.15), { licht: 0.5 }) });
// Seelenfresser: riesiger Schlund, lange Arme, gefangene Seelen im Brustkorb
geiReg3('seelenfresser', {
  kopf: 'schlund', h: 1.96, hoehe: 1.98, schnitt: GEI_GEWAND3.schmal, stoff: '#4a3488', stoffTop: '#a98ae8', stoffD: '#170c30', saum: '#ff7aff', schein: '#c03aff', licht: '#ff7aff', eye: '#ff3aff', innen: '#120a24', falten: 7, fetzen: 0.6, zungen: 6, tief: 0.044, armK: 1.24, bone: '#b8a4d0', boneTop: '#f4eaff', glow: '#ff8aff',
  gesicht: { col: '#6a4ea6', top: '#c8aef4', tief: '#24123f', furche: '#33205c', lippe: '#3a1450', k: 1.18, offen: 0.95, zahn: '#f2e8f4' }, hair: '#1c1030', hairTop: '#6a4aa0', haar: { lang: 0.66, treib: 0.4, heb: 0.2, locken: 0.32, welle: 1.4 },
  hand: { col: '#6a4ea6', top: '#d4bcf8', kralle: '#1c1030', lang: 1.5, r: 0.0155, knoten: 0.7, ab: 0.62 }, gugel: { lang: 0.13, fetzen: 0.7, zungen: 8, vorn: 0.5 }, aermel: { lang: 0.4, fetzen: 0.45, bis: 0.8 },
  zusatz(Q) { bgwBrustkorb3(Q.A, Q.id, [0, 1.17, 0.045], 0.74, Q.C, BB3.chest); }
}, { melee: ['schrei', 'wurf', 'schrei'], base: { headUp: 0.1, lean: 0.12 }, haltung(T, c) { if (!c.foe && !c.moving) { T.lx += 0.08; T.rx += 0.08; T.ly -= 0.06; T.ry -= 0.06; T.jaw += 0.1; } } });
// Seelentrinker: rundes Schlundmaul in der Kapuze, grüne Seelen kreisen um ihn
geiReg3('i_seelenfresser', {
  kopf: 'rundmaul', h: 1.94, stoff: '#332558', stoffTop: '#8f70cc', stoffD: '#0f081f', saum: '#d4ff7a', schein: '#a4f03a', scheinK: 0.65, licht: '#c8ff6a', eye: '#c8ff6a', rand: '#5a4488', innen: '#0d0718', falten: 8, fetzen: 0.62, zungen: 7, tief: 0.046, armK: 1.14, gesicht: { col: '#5a4080', top: '#b490dc', zahn: '#eee6d0' },
  hand: { col: '#5a4684', top: '#c4aae8', kralle: '#e4ff9a', lang: 1.4, knoten: 0.75, ab: 0.64 }, kapuze: { zipfel: 0.6, offen: 0.1, vor: 0.06 }, gugel: { lang: 0.17, fetzen: 0.62, zungen: 8, vorn: 0.7 }, frei: geiKreis3(0.55, 1.22, 1.25, 0.12, 0),
  zusatz(Q) {
    const { A, C, id } = Q, V = geiVerlauf3(C.licht, '#4a8a1a');
    for (let i = 0; i < 3; i++) {
      const bone = GEI.frei + i, um = () => [[bone, 1]];
      A(ball(8), '#f4ffd8', { bone, p: [0, 1.2, 0], s: [0.034, 0.04, 0.034], mat: 'glow', noShadow: true });
      geiHuellen3(A, C.licht, [0, 1.2, 0], 0.1, 0.9, bone, 4);
      for (const n of [[0, 1, 0], [1, 0, 0]]) geiBand3(A, id + ':seele' + i + n[0], [[0, 1.2, 0], [-0.11, 1.215, 0.012], [-0.23, 1.19, 0.05], [-0.36, 1.21, 0.12]], { nv: 10, nq: 2, n, w: (v) => 0.052 * (1 - 0.8 * v), farbe: geiBahn3(V, 1, i), gew: um });
    }
  }
}, { melee: ['schrei', 'heben', 'wurf'], base: Object.assign(geiPaar3(0.2, -0.06, 0.26, -0.3, 0.3, 0.65, 0.45), { lean: 0.12 }) });
// Irrlicht: tanzende Flamme mit dunklem Gesichtchen, Funken kreisen
geiReg3('irrlicht', {
  koerper: 'flamme', schopf: 1, verglimmt: 1, h: 1.12, hoehe: 2.1, stoff: '#6fe6c0', stoffTop: '#f0fff8', stoffD: '#1f9a80', licht: '#8affd8', eye: '#ffffff', gesicht: { col: '#0f3c38' }, lava: '#8affd8', lavaHi: '#ffffff', flamme: '#7af4cc', flammeD: '#2ab894', frei: geiKreis3(0.5, 1.3, 1.9, 0.2, 0),
  zusatz(Q) { for (let i = 0; i < 3; i++) { Q.A(ball(8), '#f4fffa', { bone: GEI.frei + i, p: [0, 1.2, 0], s: [0.03, 0.036, 0.03], mat: 'glow', noShadow: true }); geiHuellen3(Q.A, Q.C.licht, [0, 1.2, 0], 0.11, 0.8, GEI.frei + i, 4); } }
}, { melee: ['stoss', 'heben', 'wurf'], glutRest: 0.85, float: 0.34, blob: 0.6, emi: [0.16, 0.26, 0.22], haltung(T, c) { if (!c.foe && !c.moving) { T.hoch += 0.1 * Math.sin(c.zt * 2.3); T.twist += 0.3 * Math.sin(c.zt * 0.9); T.side += 0.1 * Math.sin(c.zt * 1.4); } } });

// --- Weltboss: Seelenschemen Aurun ------------------------------------------------------------------------------
// Hüter des Seelenhains: Hirschmaske aus hellem Holz, Geweih mit Blüten und Lichtern, ein Gewand aus Blattschuppen,
// Wurzeln statt eines Saums – und in der offenen Brust die gesammelte Seele des Hains.
const GEI_HOLZ3 = { tief: '#4a3f58', mitte: '#8f8398', hell: '#e6dfe4' };
const geiRinde3 = (v, a) => mixColor(GEI_HOLZ3.tief, GEI_HOLZ3.hell, bwKlemm(0.3 + 0.55 * v + 0.2 * Math.sin(a * 3 + v * 19), 0, 1));
// Blüte mit fünf Blättern und Lichtkern
function geiBluete3(Q, L) {
  const B = [], P = [];
  L.forEach(([p, n, r, bone], k) => {
    const N = geiNorm3(n), a = Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], U = geiNorm3([a[1] * N[2] - a[2] * N[1], a[2] * N[0] - a[0] * N[2], a[0] * N[1] - a[1] * N[0]]), V = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]], m = Q.fern ? 3 : 5;
    for (let i = 0; i < m; i++) { const w = (i / m) * BGW_TAU + k, s = Math.sin(w), c = Math.cos(w); B.push([p, [U[0] * c + V[0] * s + N[0] * 0.35, U[1] * c + V[1] * s + N[1] * 0.35, U[2] * c + V[2] * s + N[2] * 0.35], N, r, r * 0.42, bone, 0.4 + 0.12 * i]); }
    P.push([[p[0] + N[0] * r * 0.22, p[1] + N[1] * r * 0.22, p[2] + N[2] * r * 0.22], r * 0.2, [[bone, 1]]]);
  });
  geiBlaetter3(Q.A, B, Q.C.bluete || '#d890e8', Q.C.blueteTop || '#fffaff', { haengt: -0.25, glanz: 0.2 });
  geiPunkte3(Q.A, P, Q.C.pollen || '#fff2b0');
}
// Geweih: zwei Stangen mit je fünf Enden; merkt sich die Spitzen (Q.enden) für Blüten und Lichter
function geiGeweih3(Q, at, k, bone = BB3.head) {
  const { A, id, fern } = Q, X = (sx, p) => [at[0] + sx * p[0] * k, at[1] + p[1] * k, at[2] + p[2] * k];
  Q.enden = [];
  for (const sx of [-1, 1]) {
    // [Verlauf, Halbmesser am Ansatz]
    const Z = [
      [[[0.05, 0, 0], [0.16, 0.13, -0.07], [0.33, 0.3, -0.16], [0.44, 0.55, -0.13], [0.42, 0.82, 0.02]], 0.034],
      [[[0.1, 0.07, -0.03], [0.13, 0.17, 0.1], [0.1, 0.28, 0.2]], 0.02],
      [[[0.24, 0.21, -0.12], [0.37, 0.27, 0.0], [0.42, 0.4, 0.12]], 0.02],
      [[[0.36, 0.34, -0.17], [0.54, 0.42, -0.24], [0.66, 0.57, -0.2]], 0.021],
      [[[0.44, 0.52, -0.14], [0.56, 0.66, -0.06], [0.62, 0.82, 0.05]], 0.018],
      [[[0.43, 0.62, -0.11], [0.32, 0.76, -0.22], [0.26, 0.93, -0.24]], 0.017]
    ];
    Z.forEach(([p, r], i) => {
      if (fern && i === 5) return;
      bkoZug3(A, id + ':stange' + sx + i, p.map((q) => X(sx, q)), (v) => k * r * (i ? 1 : 1.05 - 0.1 * Math.sin(v * 20)) * (1 - 0.8 * v), i ? 8 : 15, i ? 6 : 8, { col: (v, a) => geiRinde3(i ? 0.35 + 0.65 * v : v * 0.9, a), gew: () => [[bone, 1]], haut: 0.7, shine: 0.15, zu: 1, shadowExact: false });
      Q.enden.push([X(sx, p[p.length - 1]), sx, i]);
    });
    // Moos hängt von der Stange
    const M = [];
    for (let i = 0; i < (fern ? 3 : 8); i++) { const z = (q) => bkoZufall3(i * 5 + q + (sx > 0 ? 40 : 0)), t = 0.18 + 0.6 * z(1), q = X(sx, bsLerp3([0.16, 0.13, -0.07], [0.44, 0.55, -0.13], t)); M.push({ p: q, d: [0.1 * sx, -1, -0.15], n: [sx, 0, -0.4], l: k * (0.12 + 0.14 * z(2)), b: k * (0.012 + 0.006 * z(3)), bone, ton: z(4), w: 0.2 }); }
    bkoStraehnen3(A, M, { col: '#3c6a62', hell: '#a8e4c8', schwer: 0.7, haut: 0.2, glanz: 0.2, wurzel: 0.8, mitte: at, mat: 'face', spitz: 1 });
  }
}
GEI_KOPF3.hirsch = function (Q) {
  const { A, C, K0, KS, fern, id } = Q;
  geiLeere3(Q, { z: -0.12, col: darker(C.hair, 0.5) });
  // lange, schmale Maske mit Nasenrücken; Adern wie in einem Blatt laufen zur Stirn
  geiMaske3(Q, { h: 1.5, b: 0.86, tief: 0.82, kinn: 0.66, nase: 0.42, at: [0, -0.16, 0.5], neig: -0.12, auge: [0.52, 0.24, 0.25, 0.115], wut: 0.5, mund: [-0.86, 0.12, 0.03], fein: 1.6, col: GEI_HOLZ3.mitte, top: '#fffaf6', haut: 0.55, glanz: 0.3,
    augen: { schein: C.licht, hoch: 0.42 },
    farbe(x, y, z, c) { const a = Math.abs(x), m = Math.min(1, Math.exp(-((a / 0.05) ** 2)) * hautStufe3(-0.2, 0.3, y) + Math.exp(-(((y - 0.44 - 1.0 * a) / 0.055) ** 2)) * hautStufe3(0.7, 0.3, a) + Math.exp(-(((y - 0.7 - 0.9 * a) / 0.05) ** 2)) * hautStufe3(0.5, 0.2, a)); c.lerp(_geiC.set(C.ader || '#5a78e0'), 0.8 * m); c.lerp(_geiC.set(GEI_HOLZ3.tief), 0.55 * hautStufe3(-0.45, -0.95, y)); } });
  // Ohren wie Blätter
  for (const sx of [-1, 1]) bkoZug3(A, id + ':ohr' + sx, [[sx * 0.7 * KS, K0[1] + 0.5 * KS, K0[2] - 0.05 * KS], [sx * 1.3 * KS, K0[1] + 0.62 * KS, K0[2] - 0.16 * KS], [sx * 1.95 * KS, K0[1] + 0.5 * KS, K0[2] - 0.38 * KS]], (v) => KS * (0.02 + 0.26 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.8)), 10, 8, { platt: 0.42, col: (v, a) => mixColor(GEI_HOLZ3.mitte, C.hairTop, 0.5 + 0.5 * Math.sin(a)), gew: (v) => [[BB3.head, 1 - 0.6 * v], [GEI.haar, 0.6 * v]], haut: 0.3, zu: 1, noShadow: true });
  geiHaar3(Q, C.haar);
  geiGeweih3(Q, [K0[0], K0[1] + 0.74 * KS, K0[2] - 0.12 * KS], 0.98);
  geiGugel3(Q, C.gugel);
};
geiReg3('wb_hain', {
  kopf: 'hirsch', h: 2.1, hoehe: 2.62, kopfK: 0.165, fein: 1.25, stoff: '#3a4494', stoffTop: '#9fb0ff', stoffD: '#141a44', saum: '#e2ecff', schein: '#8fb4ff', scheinK: 0.9, licht: '#cfe4ff', eye: '#ffffff', innen: '#10153a', falten: 10, fetzen: 0.4, zungen: 8, tief: 0.044, weit: 1.12, armK: 1.1,
  hair: '#4a58ac', hairTop: '#dfe8ff', haar: { lang: 1.0, breit: 0.24, treib: 0.5, heb: 0.34, vor: 2.15, locken: 0.24, n: 18 }, hand: { col: '#7c7086', top: '#e2dae0', kralle: '#f4ecf0', lang: 1.55, r: 0.0165, knoten: 1.1, haut: 0.8, shine: 0.1, ab: 0.78 }, gugel: { lang: 0.12, vorn: 0.35, fetzen: 0.4, zungen: 7 }, aermel: { lang: 0.46, fetzen: 0.34, offen: 0.128 },
  zusatz(Q) {
    const { A, C, id, P, fern, K0 } = Q, um = (u, v, plus) => { const p = Q.gewandP(u, v), l = Math.hypot(p[0], p[2] + 0.05) || 1; return [p[0] * (1 + plus / l), p[1], p[2] + ((p[2] + 0.05) * plus) / l]; };
    // Blattschuppen in Reihen über dem Gewand, nach unten größer und heller; vorn an der Brust bleibt es offen
    const L = [[], []], R = fern ? [[0.5, 10], [0.68, 12]] : [[0.36, 13], [0.47, 15], [0.58, 17], [0.69, 19], [0.8, 21]];
    R.forEach(([v, n], j) => { for (let k = 0; k < n; k++) { const z = bkoZufall3(k + j * 31), u = ((k + 0.5 * (j % 2) + 0.24 * (z - 0.5)) / n) % 1, a = u * BGW_TAU, p = um(u, v + 0.03 * (z - 0.5), 0.012), q = um(u, v + 0.12, 0.03); L[(k + j) % 3 ? 0 : 1].push([p, [q[0] - p[0], q[1] - p[1], q[2] - p[2]], [Math.sin(a), 0.35, Math.cos(a)], (0.17 + 0.17 * v) * (0.85 + 0.35 * z) * (fern ? 1.35 : 1), (0.032 + 0.03 * v) * (fern ? 1.6 : 1), geiGewicht3(a, p[1] - 0.04).map((g) => g.slice()), 0.2 + 0.7 * v * z + 0.1]); } });
    geiBlaetter3(A, L[0], '#2a3890', '#b4c6ff', { haengt: 0.16 });
    geiBlaetter3(A, L[1], '#1a5f78', '#9cecd8', { haengt: 0.2 });
    // Blätterkragen und Ärmelsäume
    const K = [];
    for (const [n, y, r, l, ab] of fern ? [[9, 1.46, 0.2, 0.28, 0.6]] : [[17, 1.4, 0.24, 0.25, 0.8], [14, 1.46, 0.185, 0.22, 0.5]]) for (let k = 0; k < n; k++) { const a = (k / n) * BGW_TAU + y * 7, s = Math.sin(a), c = Math.cos(a), z = bkoZufall3(k + y * 50); K.push([[s * r * 1.16, y, -0.012 + c * r * 0.88], [s, -ab - 0.3 * z, c], [s * 0.6, 0.8, c * 0.6], l * (0.8 + 0.4 * z), 0.05 * (fern ? 1.5 : 1), Math.abs(s) > 0.75 ? [[BB3.chest, 0.4], [GEI.halb + (s > 0 ? 0 : 1), 0.6]] : BB3.chest, 0.3 + 0.6 * z]); }
    if (!fern) for (const sx of [-1, 1]) for (let k = 0; k < 9; k++) { const u = k / 9, p = Q.aermelP[sx](u, 0.9), z = bkoZufall3(k + 90); K.push([p, [0.15 * sx, -0.9, 0.3], [Math.sin(u * BGW_TAU), 0.4, 0.4], 0.12 + 0.05 * z, 0.026, GEI.aermel + (sx > 0 ? 0 : 1), 0.4 + 0.5 * z]); }
    geiBlaetter3(A, K, '#2e3e9c', '#cfdcff', { haengt: 0.26 });
    // Brust: dunkle Höhlung, darin die Seele, Wurzeln greifen darum
    const M = [0, 1.215, 0.118];
    A(ball(14), '#0a0d28', { bone: BB3.chest, p: M, s: [0.122, 0.156, 0.056], noShadow: true, haut: 0, ao: 0, mat: 'face' });
    A(ball(12), '#ffffff', { bone: BB3.chest, p: [M[0], M[1] - 0.005, M[2] + 0.03], s: [0.052, 0.07, 0.036], mat: 'glow', noShadow: true });
    geiHof3(A, C.licht, 1, { bone: BB3.chest, p: [M[0], M[1], M[2] + 0.056], s: [0.15, 0.19, 0.06] });
    geiHof3(A, '#4a7cff', 0.6, { bone: BB3.chest, p: [M[0], M[1], M[2] + 0.08], s: [0.32, 0.36, 0.06] });
    for (let k = 0; k < (fern ? 4 : 8); k++) { const sx = k % 2 ? 1 : -1, j = fern ? (k >> 1) * 1.6 : k >> 1, y = M[1] + 0.15 - 0.086 * j, w = 0.128 + 0.012 * Math.sin(j * 2); bkoZug3(A, id + ':wurzelrippe' + k, [[sx * w * 1.25, y + 0.03, M[2] - 0.035], [sx * w, y + 0.012, M[2] + 0.03], [sx * w * 0.5, y - 0.02, M[2] + 0.062], [sx * 0.004, y - 0.05, M[2] + 0.058 - 0.004 * j]], (v) => 0.0125 * (1 - 0.72 * v), 9, 6, { col: (v, a) => geiRinde3(0.25 + 0.6 * v, a), gew: () => [[BB3.chest, 1]], haut: 0.7, zu: 1, noShadow: true }); }
    // Wurzeln hängen unter dem Saum und rollen sich ein
    for (let k = 0; k < (fern ? 5 : 11); k++) {
      const z = (q) => bkoZufall3(k * 11 + q), n = fern ? 5 : 11, u = (k + 0.4 * z(1)) / n, a = u * BGW_TAU, s = Math.sin(a), c = Math.cos(a), p0 = um(u, 0.66, 0.004), p1 = um(u, 0.86, 0.02), l = 0.26 + 0.24 * z(2), dr = z(3) < 0.5 ? 1 : -1;
      const p2 = [p1[0] + s * 0.07, p1[1] - l * 0.6, p1[2] + c * 0.06 - 0.09], p3 = [p2[0] + s * 0.05 + dr * c * 0.06, p2[1] - l * 0.34, p2[2] - 0.12 - dr * s * 0.05], p4 = [p3[0] + dr * c * 0.09, p3[1] + 0.03, p3[2] - 0.07 - dr * s * 0.07], g = geiGewicht3(a, 0.36).map((w) => w.slice());
      bkoZug3(A, id + ':wurzel' + k, [p0, p1, p2, p3, p4], (v) => 0.019 * (1 - 0.86 * v) + 0.001, 15, 6, { col: (v, w) => geiRinde3(0.12 + 0.7 * v, w), gew: (v, p) => (v < 0.35 ? geiGewicht3(a, p.y) : g), haut: 0.7, zu: 1, noShadow: true });
    }
    // Ranken winden sich um die Unterarme
    if (!fern) for (const sx of [-1, 1]) { const { E, W } = P[sx], [, fb] = bsArmB3(sx), V = []; for (let k = 0; k <= 8; k++) { const t = 0.45 + 0.6 * (k / 8), a = k * 1.25, m = bsLerp3(E, W, t); V.push([m[0] + Math.sin(a) * 0.034, m[1] + Math.cos(a) * 0.034, m[2]]); } bkoZug3(A, id + ':armranke' + sx, V, (v) => 0.0085 * (1 - 0.5 * v), 22, 5, { col: (v, a) => geiRinde3(0.5, a), gew: () => [[fb, 1]], haut: 0.5, noShadow: true, zu: 1 }); }
    // Blüten am Geweih und auf den Schultern, Lichter hängen an den Enden
    const F = [], G = [];
    Q.enden.forEach(([p, sx, i], k) => { if (i === 0 || i === 3) F.push([p, [sx * 0.3, 0.7, 0.6], 0.1, BB3.head]); else if (!fern || i === 1) { G.push([[p[0], p[1] - 0.075, p[2]], 0.0135, [[BB3.head, 1]]]); if (!fern) A(tube3([p, [p[0], p[1] - 0.07, p[2]]], 0.002, 0.002, 2, 4), GEI_HOLZ3.mitte, { bone: BB3.head, noShadow: true, haut: 0, mat: 'face' }); geiHof3(A, C.licht, 0.8, { bone: BB3.head, p: [p[0], p[1] - 0.075, p[2] + 0.012], r: [-0.6, 0, 0], s: [0.055, 0.055, 0.03] }); } });
    if (!fern) for (const [x, y, z, r, e] of [[0.13, 1.93, 0.02, 0.066, 1], [-0.15, 1.98, -0.03, 0.06, 1], [0.3, 2.13, -0.12, 0.074, 1], [-0.33, 2.2, -0.12, 0.066, 1]]) F.push([[x, y - 0.03, z], [x, 0.5, 0.8], r, BB3.head]);
    for (const [x, y, z, r] of [[0.2, 1.475, 0.06, 0.08], [-0.23, 1.462, 0.045, 0.072], [0.27, 1.44, -0.01, 0.055]]) F.push([[x, y, z], [x * 1.4, 1, 0.5], r, GEI.halb + (x > 0 ? 0 : 1)]);
    geiBluete3(Q, F);
    geiPunkte3(A, G, '#ffffff');
    geiUmhang3(Q, { col: '#2a3478', kamm: '#8f9ff0', tal: '#0f143a', saum: '#dfeaff', innen: '#1a2258', y0: -0.02, breit: 1.45, fetzen: 0.44, weit: 0.12 });
    // drei Seelen begleiten ihn
    const V = geiVerlauf3('#cfe4ff', '#2a5ae0');
    for (let i = 0; i < 3; i++) {
      const bone = GEI.frei + i, w = () => [[bone, 1]];
      A(ball(10), '#ffffff', { bone, p: [0, 1.2, 0], s: [0.03, 0.036, 0.03], mat: 'glow', noShadow: true });
      geiHuellen3(A, '#7aa8ff', [0, 1.2, 0], 0.1, 0.8, bone, 5);
      for (const n of [[0, 1, 0], [1, 0, 0]]) geiBand3(A, id + ':seele' + i + n[0], [[0, 1.2, 0], [-0.13, 1.22, 0.014], [-0.28, 1.19, 0.06], [-0.44, 1.21, 0.15]], { nv: 12, nq: 3, n, w: (v) => 0.05 * (1 - 0.8 * v), farbe: geiBahn3(V, 0.9, i), gew: w });
    }
  },
  frei: geiKreis3(0.72, 1.35, 0.7, 0.16, 0)
}, { melee: ['heben', 'stoss', 'schrei', 'wurf'], float: 0.17, bruell: 1, base: Object.assign(geiHaende3([0.22, -0.2, 0.22, -0.5, 0.35, 0.6, 0.1], [0.2, -0.3, 0.2, -0.25, 0.3, 0.5, 0.2]), { lean: 0.02 }) });
