'use strict';
// ============================================================================================================
// Spinnen in 3D (seit 16.83): Waldspinne, Höhlenspinne, Giftspeierin, Splitterspinne, Aschespinne, Glasspinne, Mondspinne und
// die Bosse Spinnenkönigin, Glimra und Kragg. Die Kraken (Rankenkrake, Ulgor) laufen auf demselben Skelett (mobs3d-kraken.js).
//
// Körper nach echten Spinnen: der Vorderleib ist ein Panzer mit Mittelgrube und Furchen, die zu den Beinen laufen, vorn etwas
// höher (dort sitzen acht Augen, zwei davon groß); ein dünner Stiel trägt den Hinterleib mit Zeichnung, Härchen und
// Spinnwarzen. Jedes Bein ist ein Stück von der Hüfte bis zur Kralle: dicker Schenkel, schmales Knie, Schiene, dünner Fuß.
// Kieferklauen und Giftzähne haben eigene Gelenke. Bis 16.82: Kugeln, Röhren und Gelenkkugeln, ein Farbbügel als Zeichnung.
//
// Plan C (spnReg3, spnBoss3): bein, knie, hoch (Maße), ab { l, b, o, u, hoch, q, e } (Hinterleib), Farben panz/panzTop/panzD/
// panzRand/mitte, abd/abdTop/abdD/abdF/abdB, bein1/beinTop/beinD/ring, haar/haarTop, kiefer, fang, eye, mark (leuchtend),
// muster (Zeichnung), dick (Beine), haare (Menge), zusatz(Q)
// ============================================================================================================
const SPN_TAU = Math.PI * 2;
// Beinpaare 1 … 4: Richtung (0 = nach vorn, π = nach hinten), Weite Hüfte → Fuß, Höhe des Knies über der Hüfte, Hüfte x und z
const SPN_PAAR3 = [[0.5, 1.66, 0.6, 0.165, 0.42], [1.12, 1.38, 0.55, 0.235, 0.27], [1.88, 1.27, 0.5, 0.235, 0.08], [2.52, 1.7, 0.58, 0.16, -0.08]];
// Kieferklauen (links, rechts) und Giftzähne darin, hinter den 34 Knochen des Skeletts (bsSpiderRig3)
const SPN_KN3 = { kieferL: 35, kieferR: 36, zahnL: 37, zahnR: 38 };
function spnMass3(C) {
  const y = C.hoch || 0.66, L = C.bein || 1, K = C.knie || 1, an = C.knoechel || 0.43, l = C.ab.l, u = C.ab.hoch;
  const beine = SPN_PAAR3.map(([w, r, k, hx, hz]) => {
    const s = Math.sin(w) * r * L, c = Math.cos(w) * r * L, at = (q, h) => [hx + s * q, h, hz + c * q];
    return [[hx, y - 0.03, hz], at(0.35, y + k * K), at(0.73, an), at(1, 0.03)];
  });
  return {
    body: [0, y, 0.1], chest: [0, y, 0.3], neck: [0, y + 0.02, 0.46], head: [0, y + 0.03, 0.54], jaw: [0, y, 0.6],
    tail: [[0, y + 0.03, -0.15], [0, y + 0.03 + u * 0.8, -0.15 - l * 0.45], [0, y + 0.03 + u * 0.7, -0.15 - l * 0.8]],
    fl: beine[0], l2: beine[1], l3: beine[2], bl: beine[3], ear: [0.12, y - 0.04, 0.58], beine, y
  };
}
function spnGestell3(J) {
  const rig = bsSpiderRig3(J), y = J.y;
  for (const sx of [1, -1]) rig.push({ pos: [sx * 0.075, y + 0.03, 0.6], parent: BQ3.head });
  for (const sx of [1, -1]) rig.push({ pos: [sx * 0.082, y - 0.2, 0.74], parent: sx > 0 ? SPN_KN3.kieferL : SPN_KN3.kieferR });
  return rig;
}

// --- Vorderleib ----------------------------------------------------------------------------------------------
// [z, halbe Breite, Rücken, Bauch] über der Mitte y; die Mittelgrube liegt bei SPN_GRUBE3
const SPN_PANZER3 = [[-0.18, 0.02, 0.01, 0.01], [-0.14, 0.125, 0.07, 0.05], [-0.06, 0.24, 0.13, 0.085], [0.05, 0.32, 0.17, 0.105], [0.17, 0.34, 0.183, 0.115], [0.29, 0.302, 0.194, 0.115], [0.39, 0.25, 0.212, 0.11], [0.47, 0.222, 0.23, 0.1], [0.55, 0.21, 0.226, 0.085], [0.615, 0.182, 0.188, 0.07], [0.655, 0.128, 0.13, 0.05], [0.685, 0.03, 0.05, 0.02]];
const SPN_GRUBE3 = 0.15;
const _spnRand = {}; // Umriss des Vorderleibs von oben, je Zahl der Strahlen
function spnRand3(m) {
  if (_spnRand[m]) return _spnRand[m];
  return _spnRand[m] = Array.from({ length: m }, (_, i) => {
    const f = (i / m) * SPN_TAU, s = Math.sin(f), c = Math.cos(f);
    let a = 0, b = 0.9;
    for (let k = 0; k < 24; k++) { const q = (a + b) / 2, z = SPN_GRUBE3 + q * c; if (z > -0.18 && z < 0.685 && Math.abs(q * s) < mkrTab3(SPN_PANZER3, z, 1)) a = q; else b = q; }
    return a;
  });
}
// Höhe des Rückens über der Stelle x, z
function spnRuecken3(x, z) {
  const b = mkrTab3(SPN_PANZER3, z, 1), h = mkrTab3(SPN_PANZER3, z, 2), q = Math.min(1, Math.abs(x) / Math.max(0.01, b));
  return h * Math.sqrt(1 - Math.pow(q, 2.3)) - 0.036 * Math.exp(-(x * x) / 0.0011 - ((z - SPN_GRUBE3) * (z - SPN_GRUBE3)) / 0.004);
}
// Punkt und Normale auf dem Rücken
function spnAuf3(J, x, z, ab = 0) {
  const e = 0.012, h = spnRuecken3(x, z), n = new THREE.Vector3(spnRuecken3(x - e, z) - spnRuecken3(x + e, z), 2 * e, spnRuecken3(x, z - e) - spnRuecken3(x, z + e)).normalize();
  return { p: [x + n.x * ab, J.y + h + n.y * ab, z + n.z * ab], n: [n.x, n.y, n.z] };
}
// Ringe von der Grube über den Rand zum Bauch: [Seite, Anteil des Wegs zum Rand]
const SPN_RINGE3 = [[1, 0.07], [1, 0.2], [1, 0.36], [1, 0.52], [1, 0.67], [1, 0.8], [1, 0.9], [1, 0.965], [1, 1], [-1, 0.93], [-1, 0.74], [-1, 0.4], [-1, 0.1]];
const SPN_RINGE_F3 = [[1, 0.12], [1, 0.42], [1, 0.72], [1, 0.93], [-1, 0.95], [-1, 0.55], [-1, 0.12]];
// Furchen zu den Beinen: Winkel von vorn (auf den Strahlen des Netzes mit 40 Ecken); die vorderste trennt den Kopf ab
const SPN_FURCHEN3 = [3, 7, 10, 13, 17].map((i) => (i / 40) * SPN_TAU);
function spnPanzer3(A, id, J, C, gew) {
  const fern = GEO3_LOD < 1, R = fern ? SPN_RINGE_F3 : SPN_RINGE3, n = R.length - 1, m = fern ? 20 : 40, O = spnRand3(m);
  const grund = new THREE.Color(C.panz), hell = new THREE.Color(C.panzTop), dunkel = new THREE.Color(C.panzD), rand = new THREE.Color(C.panzRand || C.panz), mitte = C.mitte ? new THREE.Color(C.mitte) : null, bauch = new THREE.Color(C.panzB || C.panzD);
  const furche = (k) => { const f = k <= 0.5 ? k * SPN_TAU : (1 - k) * SPN_TAU; let s = 0; for (const g of SPN_FURCHEN3) s = Math.max(s, mkrGlocke3((f - g) / 0.085)); return s; };
  const pt = (v, k) => {
    const [seite, q] = R[Math.round(v * n)], i = Math.round(k * m) % m, r = O[i] * q, f = (i / m) * SPN_TAU, x = Math.sin(f) * r, z = SPN_GRUBE3 + Math.cos(f) * r;
    if (seite < 0) { const b = Math.max(0.01, mkrTab3(SPN_PANZER3, z, 1)); return [x, J.y - mkrTab3(SPN_PANZER3, z, 3) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / b), 3.2))), z]; }
    return [x, J.y + (q >= 1 ? 0 : spnRuecken3(x, z)) - (fern ? 0 : 0.024 * furche(k) * Math.sin(Math.PI * Math.min(1, q * 1.04))), z];
  };
  A(mkrRinge3('spn:panzer:' + id, n, m, pt, (c, v, k) => {
    const [seite, q] = R[Math.round(v * n)], f = (k <= 0.5 ? k : 1 - k) * SPN_TAU;
    if (seite < 0) { c.copy(bauch); return; }
    const p = pt(v, k), fl = 0.5 + 0.5 * gdrRausch3(p[0] * 13 + 3, 1.7, p[2] * 13);
    c.copy(grund).lerp(hell, 0.55 * hautStufe3(1, 0.25, q) * fl).lerp(rand, hautStufe3(0.8, 0.95, q) * (C.randK == null ? 0.7 : C.randK));
    if (mitte) c.lerp(mitte, 0.85 * hautStufe3(0.085, 0.045, Math.abs(p[0]) - (p[2] > 0.3 ? 0.05 * hautStufe3(0.3, 0.5, p[2]) : 0)));
    c.lerp(dunkel, 0.75 * furche(k) * hautStufe3(0.05, 0.3, q) * hautStufe3(1.0, 0.82, q)).lerp(dunkel, 0.85 * Math.exp(-(p[0] * p[0]) / 0.0009 - Math.pow(p[2] - SPN_GRUBE3, 2) / 0.005));
    c.multiplyScalar(0.8 + 0.26 * hautStufe3(1.02, 0.5, q) - 0.06 * hautStufe3(2.6, 3.1, f));
  }, gew, (v, k) => { const [seite, q] = R[Math.round(v * n)], h = seite > 0 ? (C.panzHaut == null ? 0.7 : C.panzHaut) : 0.3; return C.risse ? [h, seite > 0 ? 0.9 * hautStufe3(1.0, 0.7, q) : 0] : h; }, C.panzGlanz || 0.18), null, { ao: 0 });
}

// --- Hinterleib ----------------------------------------------------------------------------------------------
// v 0 am Stiel … 1 an den Spinnwarzen, w Winkel vom Rücken aus (0 oben, + nach links, ±π Bauch)
function spnLeib3(J, C) {
  const H = C.ab, y0 = J.tail[0][1], z0 = J.tail[0][2] + 0.01;
  const F = (v) => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, H.q || 1))), H.e || 0.78);
  const mitte = (v) => y0 + H.hoch * Math.pow(Math.sin(Math.PI * 0.5 * Math.min(1, v * 1.7)), 1.2) * (1 - 0.45 * hautStufe3(0.55, 1, v));
  const L = {
    z: (v) => z0 - (H.l * (1 - Math.cos(Math.PI * v))) / 2, F, mitte,
    ort: (v, w) => { const f = F(v), c = Math.cos(w); return [Math.sin(w) * H.b * f, mitte(v) + c * (c > 0 ? H.o : H.u) * f, L.z(v)]; },
    // Punkt und Normale, ab = Abstand von der Haut
    auf: (v, w, ab = 0) => {
      const e = 0.01, a = L.ort(v, w), p = L.ort(Math.min(0.999, v + e), w), q = L.ort(Math.max(0.001, v - e), w), r = L.ort(v, w + e), s = L.ort(v, w - e);
      const n = new THREE.Vector3(r[0] - s[0], r[1] - s[1], r[2] - s[2]).cross(new THREE.Vector3(p[0] - q[0], p[1] - q[1], p[2] - q[2])).normalize();
      if (n.x * Math.sin(w) + n.y * Math.cos(w) + n.z * (0.5 - v) < 0) n.negate();
      return { p: [a[0] + n.x * ab, a[1] + n.y * ab, a[2] + n.z * ab], n: [n.x, n.y, n.z] };
    }
  };
  L.gew = bsChain3([[BQ3.body, [0, y0, 0.02]], [BQ3.t1, J.tail[0]], [BQ3.t2, J.tail[1]], [BQ3.t3, J.tail[2]], [BQ3.t3, [0, J.tail[2][1], z0 - H.l - 0.05]]]);
  return L;
}
// Zeichnungen: (c, v, s, w, F) färbt die Grundfarbe um; s = Abstand von der Mittellinie (0 oben, 1 an der Flanke)
const SPN_MUSTER3 = {
  // Blattzeichnung: gewelltes Blatt mit dunklem Rand, vorn ein heller Keil, dahinter helle Winkel
  blatt: (c, v, s, w, F) => {
    const b = 0.56 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.96 + 0.03)), 0.7) * (1 + 0.13 * Math.sin(v * 27)) * (1 - 0.35 * v), in3 = hautStufe3(b + 0.05, b - 0.05, s);
    c.lerp(F.mark, 0.85 * in3).lerp(F.dunkel, 0.9 * mkrGlocke3((s - b) / 0.075));
    const keil = 0.13 * Math.sin(Math.PI * Math.min(1, v / 0.46));
    if (v < 0.46) c.lerp(F.dunkel, 0.7 * mkrGlocke3((s - keil - 0.05) / 0.045)).lerp(F.hell, 0.9 * hautStufe3(keil + 0.03, keil - 0.03, s));
    for (const q of [0.52, 0.63, 0.735, 0.83]) { const d = v - q - 0.17 * s; c.lerp(F.dunkel, 0.6 * in3 * mkrGlocke3((d + 0.03) / 0.018)).lerp(F.hell, 0.85 * in3 * hautStufe3(b, b * 0.7, s) * mkrGlocke3(d / 0.016)); }
  },
  // nur Winkel, nach hinten kleiner
  winkel: (c, v, s, w, F) => {
    for (const q of [0.26, 0.38, 0.5, 0.61, 0.71, 0.8]) { const d = v - q + 0.2 * s; c.lerp(F.mark, 0.8 * hautStufe3(0.62 - 0.35 * q, 0.42 - 0.35 * q, s) * mkrGlocke3(d / 0.02)); }
    c.lerp(F.dunkel, 0.45 * mkrGlocke3(s / 0.08) * hautStufe3(0.02, 0.2, v));
  },
  // unregelmäßige helle Tupfen, zur Mitte dichter
  tupfen: (c, v, s, w, F) => {
    const r = gdrRausch3(v * 17 + 4, w * 7.5, 2.3), q = gdrRausch3(v * 8, w * 3.4 + 9, 5.1);
    c.lerp(F.mark, 0.9 * hautStufe3(0.6, 0.72, r) * hautStufe3(1.25, 0.5, s)).lerp(F.dunkel, 0.55 * hautStufe3(0.55, 0.8, q));
  },
  // dunkle Mitte mit hellem Saum, Flanken gestreift
  sattel: (c, v, s, w, F) => {
    const b = 0.4 + 0.1 * Math.sin(v * 11) - 0.14 * v;
    c.lerp(F.dunkel, 0.8 * hautStufe3(b + 0.06, b - 0.08, s)).lerp(F.hell, 0.55 * mkrGlocke3((s - b - 0.05) / 0.05)).lerp(F.dunkel, 0.35 * hautStufe3(b + 0.1, b + 0.3, s) * (0.5 + 0.5 * Math.sin(v * 40 + s * 5)));
  }
};
function spnHinterleib3(A, id, J, C, L) {
  const fern = GEO3_LOD < 1, n = fern ? 12 : 30, m = fern ? 14 : 36, H = C.ab;
  const grund = new THREE.Color(C.abd), hell = new THREE.Color(C.abdTop), bauch = new THREE.Color(C.abdB || C.abdD), F = { mark: new THREE.Color(C.abdF || C.abdTop), dunkel: new THREE.Color(C.abdD), hell: new THREE.Color(C.abdH || C.abdTop) }, M = C.muster ? SPN_MUSTER3[C.muster] : null;
  // Ansatzstellen der Muskeln: vier Paare kleiner dunkler Dellen auf dem Rücken
  const delle = (v, s) => { let d = 0; for (const [a, b] of [[0.27, 0.17], [0.4, 0.2], [0.54, 0.19], [0.66, 0.15]]) d = Math.max(d, mkrGlocke3((v - a) / 0.017) * mkrGlocke3((s - b) / 0.032)); return d; };
  const winkel = (k) => { const w = Math.PI / 2 - k * SPN_TAU; return w < -Math.PI ? w + SPN_TAU : w; }, ende = 0.012;
  const form = (v, k) => {
    v = ende + (1 - 2 * ende) * v;
    const w = winkel(k), p = L.ort(v, w), s = Math.abs(w) / (Math.PI / 2);
    // feine Unruhe, damit der Leib nicht wie eine glatte Kugel aussieht; hinten leichte Falten quer
    const u = 1 + (C.beulen == null ? 0.014 : C.beulen) * (gdrRausch3(p[0] * 5, p[1] * 5, p[2] * 5) - 0.5) * 2 - 0.05 * (fern ? 0 : delle(v, s)) + 0.008 * Math.sin(v * 46) * hautStufe3(0.55, 0.9, v), y = L.mitte(v);
    return [p[0] * u, y + (p[1] - y) * u, p[2]];
  };
  const farbe = (c, v, k) => {
    v = ende + (1 - 2 * ende) * v;
    const w = winkel(k), s = Math.abs(w) / (Math.PI / 2), r = gdrRausch3(v * 9 + 1.3, w * 3.1 + 7, 0.4);
    c.copy(grund).lerp(hell, (0.2 + 0.5 * r) * hautStufe3(1.25, 0.1, s));
    if (M && s < 1.5) M(c, v, s, w, F);
    c.lerp(bauch, hautStufe3(1.25, 1.7, s));
    c.lerp(F.dunkel, 0.7 * delle(v, s) + 0.5 * hautStufe3(0.93, 1, v) + 0.4 * hautStufe3(0.07, 0.0, v));
    c.multiplyScalar(0.84 + 0.2 * hautStufe3(1.5, 0.2, s));
  };
  const gew = (v, k) => { const p = form(v, k); return L.gew(0, p[1] * 0.3 + L.mitte(ende + (1 - 2 * ende) * v) * 0.7, p[2]); };
  A(mkrRinge3('spn:leib:' + id, n, m, form, farbe, gew, C.abdHaut || (() => 0.8), C.abdGlanz || 0.16), null, { ao: 0, noShadow: true });
  if (!fern) A(mkrRinge3('spn:leibschatten:' + id, 6, 9, form, (c) => c.set('#000000'), gew, () => 0, 0), '#000000', { mat: 'shadow', ao: 0 });
  // Stiel zwischen Vorder- und Hinterleib
  bkoZug3(A, id + ':stiel', [[0, J.y + 0.02, -0.08], [0, J.y + 0.035, -0.15], [0, J.y + 0.05, -0.26]], [0.085, 0.062, 0.1], 4, 8, { col: () => C.panzD, gew: (v) => [[BQ3.body, 1 - v], [BQ3.t1, v]], haut: 0.3, noShadow: true });
  // Spinnwarzen: ein vorderes und ein hinteres Paar
  const S = L.auf(0.965, Math.PI, 0);
  for (const sx of [1, -1]) for (const [dz, dx, l, r] of [[0.02, 0.05, 0.1, 0.03], [-0.03, 0.035, 0.13, 0.026]]) {
    if (fern && dz > 0) continue;
    const p = [sx * dx, L.mitte(0.97) - 0.02 + (dz > 0 ? -0.045 : 0.02), L.z(0.985) + dz];
    bkoZug3(A, id + ':warze' + sx + dz, [p, [p[0] + sx * 0.008, p[1] - l * 0.3, p[2] - l * 0.6], [p[0] + sx * 0.012, p[1] - l * 0.34, p[2] - l]].map((q) => [q[0], q[1], q[2]]), [r, r * 0.86, r * 0.42], 3, 6, { col: (v) => (v < 0.7 ? C.abdD : C.haarTop), gew: () => [[BQ3.t3, 1]], haut: 0.2, noShadow: true, zu: 1 });
  }
}

// --- Härchen -------------------------------------------------------------------------------------------------
// mach(neu): neu(p, n, d, l, b, G, ton) – ein Haar ab Punkt p der Haut (Normale n) in Richtung d, Länge l, Fußbreite b,
// Gewichte G. Ein schmales Blatt (von beiden Seiten) in der Ebene aus Haar und Normale, mit dem Licht der Haut darunter: am
// Umriss gut zu sehen, ohne dunkle Linie
function spnHaare3(A, key, mach, col, hell) {
  A(geo3('spn:haare:' + key + col + hell + GEO3_LOD, () => {
    const pos = [], cl = [], si = [], sw = [], nr = [], idx = [], c0 = new THREE.Color(col), c1 = new THREE.Color(hell), c = new THREE.Color(), D = new THREE.Vector3(), N = new THREE.Vector3();
    mach((p, n, d, l, b, G, ton = 0) => {
      D.set(d[0], d[1], d[2]).normalize();
      N.set(n[0], n[1], n[2]).addScaledVector(D, -(n[0] * D.x + n[1] * D.y + n[2] * D.z));
      if (N.lengthSq() < 1e-6) N.set(0, 0, 1).addScaledVector(D, -D.z);
      N.normalize();
      const o = pos.length / 3;
      pos.push(p[0] - N.x * b, p[1] - N.y * b, p[2] - N.z * b, p[0] + N.x * b, p[1] + N.y * b, p[2] + N.z * b);
      pos.push(p[0] + D.x * l - n[0] * l * 0.1, p[1] + D.y * l - l * 0.12, p[2] + D.z * l - n[2] * l * 0.1);
      for (let i = 0; i < 3; i++) {
        nr.push(n[0], n[1], n[2]);
        aelPushW3(si, sw, G);
        c.copy(c0).lerp(c1, i === 2 ? 0.55 + 0.45 * ton : 0.5 * ton);
        cl.push(c.r, c.g, c.b);
      }
      idx.push(o, o + 1, o + 2, o + 1, o, o + 2);
    });
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    G.setIndex(idx);
    return G;
  }), null, { mat: 'face', ao: 0, haut: 0, noShadow: true });
}

// --- Beine ---------------------------------------------------------------------------------------------------
// Halbmesser an den Stützpunkten des Beins: Hüfte, Schenkelring, Schenkel, vor dem Knie, Knie, Schiene, Fußgelenk, Fuß, Kralle
const SPN_BEIN3 = [0.07, 0.086, 0.066, 0.088, 0.062, 0.066, 0.05, 0.057, 0.034, 0.03, 0.022, 0.008];
// Verlauf eines Beins: feine Punkte mit Halbmesser und Stelle g (0 Hüfte, 5 Knie, 8 Fußgelenk, 11 Kralle)
// Stellen der Ringe zwischen den Stützpunkten: am Knie (5) und am Fußgelenk (8) dichter, damit nichts abgeschnitten wirkt
const SPN_STUFEN3 = {
  25: [0, 0.5, 1, 1.6, 2.3, 3, 3.6, 4.1, 4.5, 4.75, 5, 5.25, 5.5, 5.9, 6.4, 6.9, 7.3, 7.65, 8, 8.35, 8.8, 9.3, 9.8, 10.25, 10.65, 11],
  11: [0, 1, 2.4, 3.8, 4.7, 5.1, 5.6, 6.6, 7.6, 8.4, 9.7, 11], 9: [0, 1.4, 3.4, 4.7, 5.3, 6.6, 7.8, 8.6, 9.8, 11]
};
function spnBeinweg3(L, sx, n, dick, R) {
  const [H, K, An, T] = L.map((q) => [sx * q[0], q[1], q[2]]), dx = T[0] - H[0], dz = T[2] - H[2], r = Math.hypot(dx, dz), d = [dx / r, 0, dz / r], S = [-d[2], 0, d[0]];
  const w = (p, q, u, hoch, aus = 0) => { const a = bsLerp3(p, q, u); return [a[0] + d[0] * aus, a[1] + hoch, a[2] + d[2] * aus]; };
  const P = [w(H, H, 0, 0.0, -0.07), w(H, H, 0, 0.012, 0.05), w(H, K, 0.2, 0.012, 0.015), w(H, K, 0.56, 0.05, -0.012), w(H, K, 0.9, 0.03, -0.012), K, w(K, An, 0.17, 0.0, 0.028), w(K, An, 0.52, 0.0, 0.05), An, w(An, T, 0.42, 0.0, 0.018), w(An, T, 0.82, -0.004, 0.012), T];
  const k = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), Q = [];
  for (let j = 0; j <= n; j++) {
    const g = SPN_STUFEN3[n][j], t = g / (P.length - 1), i = Math.min(P.length - 2, Math.floor(g)), p = k.getPoint(t), v = k.getTangent(t), f = g - i;
    const e = f * f * (3 - 2 * f), y = new THREE.Vector3(S[0], 0, S[2]).cross(v).normalize();
    if (y.y < 0 && j < n * 0.5) y.negate();
    Q.push({ p: [p.x, p.y, p.z], t: [v.x, v.y, v.z], hoch: [y.x, y.y, y.z], r: (R[i] + (R[i + 1] - R[i]) * e) * (g > 0.5 ? dick : 1), g });
  }
  // die Seite „hoch“ durchgehend auf der Außenseite des Bogens
  for (let j = 1; j <= n; j++) { const a = Q[j - 1].hoch, b = Q[j].hoch; if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < 0) Q[j].hoch = b.map((q) => -q); }
  return { Q, S, d };
}
function spnBein3(A, id, i, sx, J, C, kn, o = {}) {
  const fern = GEO3_LOD < 1, n = fern ? 11 : 25, m = fern ? 5 : 10, dick = (C.dick || 1) * (o.dick || 1), key = id + ':bein' + i + (sx > 0 ? 'l' : 'r'), R = C.beinR || SPN_BEIN3, W = spnBeinweg3(J.beine[i], sx, n, dick, R);
  const gew = (g) => { const a = hautStufe3(4.25, 5.7, g), b = hautStufe3(7.45, 8.6, g); return [[kn[0], 1 - a], [kn[1], a * (1 - b)], [kn[2], b]]; };
  const grund = new THREE.Color(C.bein1), oben = new THREE.Color(C.beinTop), dunkel = new THREE.Color(C.beinD), ring = C.ring ? new THREE.Color(C.ring) : null;
  const platt = C.beinPlatt || 1; // Krabben: Beine wie Klingen, quer schmaler
  const punkt = (Q, S, a, k) => { const c = Math.cos(a) * Q.r * k * platt, s = Math.sin(a) * Q.r * k; return [Q.p[0] + S[0] * c + Q.hoch[0] * s, Q.p[1] + Q.hoch[1] * s, Q.p[2] + S[2] * c + Q.hoch[2] * s]; };
  const farbe = (c, g, s) => {
    c.copy(grund).lerp(oben, 0.7 * hautStufe3(-0.1, 1, s)).lerp(dunkel, 0.42 * hautStufe3(0.1, -1, s));
    // Bänder: dunkel an den Gelenken, davor heller
    if (ring) c.lerp(ring, (C.ringK || 0.75) * Math.max(mkrGlocke3((g - 4.1) / 0.42), mkrGlocke3((g - 7.35) / 0.4), 0.8 * mkrGlocke3((g - 9.4) / 0.4)));
    c.lerp(dunkel, 0.7 * Math.max(mkrGlocke3((g - 5.35) / 0.4), mkrGlocke3((g - 8.05) / 0.35), hautStufe3(9.9, 10.9, g), 0.8 * hautStufe3(1.6, 0.4, g)));
  };
  const zug = (nn, mm, art) => {
    const X = nn === n ? W : spnBeinweg3(J.beine[i], sx, nn, dick, R);
    return mkrRinge3('spn:' + key + art, nn, mm, (v, k) => punkt(X.Q[Math.round(v * nn)], X.S, k * SPN_TAU, 1), art ? (c) => c.set('#000000') : (c, v, k) => farbe(c, X.Q[Math.round(v * nn)].g, Math.sin(k * SPN_TAU)), (v) => gew(X.Q[Math.round(v * nn)].g), () => (art ? 0 : C.beinHaut == null ? 0.7 : C.beinHaut), art ? 0 : C.beinGlanz || 0.2);
  };
  A(zug(n, m, ''), null, { ao: 0, noShadow: true });
  if (!fern) A(zug(9, 4, ':schatten'), '#000000', { mat: 'shadow', ao: 0 });
  return { W, gew, punkt };
}
// Haare aller Beine in einem Netz: schräg zum Fuß hin, an Schiene und Fuß am dichtesten
function spnBeinhaare3(A, id, list, C) {
  const nr = C.haare == null ? 1 : C.haare;
  if (!nr || GEO3_LOD < 1) return;
  spnHaare3(A, id + ':beine', (neu) => list.forEach(({ W, gew, punkt }, b) => {
    const zahl = Math.round(96 * nr);
    for (let e = 0; e < zahl; e++) {
      const z = (q) => bkoZufall3(b * 97 + e * 7 + q), Q = W.Q[Math.max(2, Math.min(W.Q.length - 2, Math.round((0.12 + 0.86 * ((e + z(1)) / zahl)) * (W.Q.length - 1))))];
      const a = e * 2.399 + z(2) * 0.8, p = punkt(Q, W.S, a, 0.94), n = [0, 1, 2].map((i) => p[i] - Q.p[i]), l = Math.hypot(...n) || 1, u = n.map((q) => q / l), lang = (0.055 + 0.07 * z(3) * z(3)) * (C.haarLang || 1) * (Q.g > 9.5 ? 0.6 : 1);
      neu(p, u, [0, 1, 2].map((i) => u[i] * 0.7 + Q.t[i] * (0.7 + 0.6 * z(4))), lang, 0.0068, gew(Q.g), z(5));
    }
  }), C.haar, C.haarTop);
}
function spnLeibhaare3(A, id, L, C) {
  const nr = C.leibhaare == null ? 1 : C.leibhaare, fern = GEO3_LOD < 1;
  if (!nr) return;
  spnHaare3(A, id + ':leib', (neu) => {
    const zahl = Math.round((fern ? 40 : 300) * nr);
    for (let e = 0; e < zahl; e++) {
      const z = (q) => bkoZufall3(e * 13 + q), v = 0.07 + 0.89 * ((e + 0.5) / zahl), w = (((e * 2.399) % SPN_TAU) - Math.PI) * 0.82, P = L.auf(v, w, -0.006), lang = (0.06 + 0.09 * z(1) * z(1)) * (C.haarLang || 1) * (fern ? 1.5 : 1);
      neu(P.p, P.n, [P.n[0] * 0.8 + 0.25 * (z(2) - 0.5), P.n[1] * 0.8 + 0.1, P.n[2] * 0.8 - 0.7], lang, fern ? 0.018 : 0.0075, L.gew(P.p[0], P.p[1], P.p[2]), z(3));
    }
  }, C.haar, C.haarTop);
}

// Rohr entlang der Stützpunkte P mit Halbmessern R; s = 1 auf der Seite, die nach vorn/oben (auf) zeigt, −1 gegenüber
function spnRohr3(A, key, P, R, n, m, farbe, G, o = {}) {
  n = Math.max(3, lodSeg3(n, 3));
  m = lodSeg3(m, 5);
  A(geo3('spn:rohr:' + key + ':' + n + ',' + m, () => {
    const k = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), auf = new THREE.Vector3(...(o.auf || [0, 0.3, 1])), Q = [];
    for (let j = 0; j <= n; j++) {
      const t = k.getUtoTmapping(j / n), g = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(g)), f = g - i, e = f * f * (3 - 2 * f), v = k.getTangent(t).normalize(), S = new THREE.Vector3().crossVectors(v, auf).normalize();
      Q.push({ p: k.getPoint(t), S, H: new THREE.Vector3().crossVectors(S, v).normalize(), r: R[i] + (R[i + 1] - R[i]) * e, g });
    }
    return mkrRinge3('spnrohr:' + key, n, m, (v, q) => { const e = Q[Math.round(v * n)], a = q * SPN_TAU, x = Math.cos(a) * e.r * (o.breit || 1), y = Math.sin(a) * e.r; return [e.p.x + e.S.x * x + e.H.x * y, e.p.y + e.S.y * x + e.H.y * y, e.p.z + e.S.z * x + e.H.z * y]; }, (c, v, q) => farbe(c, v, Math.sin(q * SPN_TAU), Q[Math.round(v * n)].g), (v) => (typeof G === 'function' ? G(v) : G), () => (o.haut == null ? 0.4 : o.haut), o.glanz || 0.2);
  }), null, { ao: 0, noShadow: true, mat: o.mat });
}

// --- Kopf: Augen, Kieferklauen, Taster -----------------------------------------------------------------------
// Augen: [x, z, Halbmesser, wie weit die Blickrichtung nach vorn kippt]; vorn unten vier kleine, darüber zwei große, weiter
// hinten auf dem Kopf zwei mittlere
const SPN_AUGEN3 = [[0.078, 0.575, 0.05, 1.1], [0.036, 0.648, 0.02, 1.4], [0.092, 0.642, 0.018, 1.2], [0.135, 0.49, 0.031, 0.35]];
function spnAuge3(A, col, P, vor, r, bone, o = {}) {
  const fern = GEO3_LOD < 1, Z = new THREE.Vector3(P.n[0], P.n[1], P.n[2] + vor).normalize(), Y = new THREE.Vector3(0, 1, 0).addScaledVector(Z, -Z.y).normalize(), X = new THREE.Vector3().crossVectors(Y, Z), gross = r > 0.027;
  const hell = lighter(col, 0.45), rand = darker(col, 0.55), p = P.p, at = (x, y, z) => [0, 1, 2].map((i) => p[i] + r * (X.getComponent(i) * x + Y.getComponent(i) * y + Z.getComponent(i) * z));
  A(mkrKuppel3('spnauge' + col + (o.dunkel || '') + (gross ? 1 : 0), 1.7, fern ? 3 : gross ? 7 : 4, fern ? 7 : gross ? 16 : 9, (x, y, z) => [x, y, z], (f, a) => (o.dunkel ? (f > 1.25 ? rand : f > 0.95 ? col : o.dunkel) : f > 1.35 ? '#0c0806' : f > 1.0 ? rand : f > 0.55 || Math.sin(a) > 0.3 ? col : hell)), null, { mat: 'glow', bone, haut: 0, noShadow: true, m: new THREE.Matrix4().makeBasis(X, Y, Z).scale(new THREE.Vector3(r, r, r)).setPosition(p[0], p[1], p[2]) });
  if (!fern) A(ball(5), '#ffffff', { bone, haut: 0, noShadow: true, mat: 'glow', p: at(-0.32, 0.45, 0.82), s: r * (gross ? 0.2 : 0.24) });
  // Wulst um die großen Augen: sie sitzen in der Haut, nicht darauf
  if (gross && !fern) A(torus3(1, 0.2, SPN_TAU, 5, 14), o.wulst || '#1a1210', { bone, haut: 0, noShadow: true, mat: 'face', m: new THREE.Matrix4().makeBasis(X, Y, Z).scale(new THREE.Vector3(r * 0.98, r * 0.98, r * 0.8)).setPosition(p[0], p[1], p[2]) });
}
function spnKopf3(A, id, J, C) {
  const fern = GEO3_LOD < 1, y = J.y, tb = new THREE.Color(C.bein1), tt = new THREE.Color(C.beinTop), td = new THREE.Color(C.beinD), col = { k: new THREE.Color(C.kiefer), t: new THREE.Color(C.kieferTop || lighter(C.kiefer, 0.2)) };
  for (const [x, z, r, vor] of C.augen || SPN_AUGEN3) for (const sx of [1, -1]) spnAuge3(A, C.eye, spnAuf3(J, sx * x, z, r * 0.28), vor, r * (C.augK || 1), BQ3.head, { dunkel: C.eyeD, wulst: C.panzD });
  for (const sx of [1, -1]) {
    const kn = sx > 0 ? SPN_KN3.kieferL : SPN_KN3.kieferR, za = sx > 0 ? SPN_KN3.zahnL : SPN_KN3.zahnR, G = [[kn, 1]], kk = C.kieferK || 1;
    // Grundglied: kräftig, nach vorn unten, außen gewölbt
    const pts = [[0.072, y + 0.075, 0.57], [0.08, y + 0.03, 0.645], [0.09, y - 0.07, 0.715], [0.086, y - 0.165, 0.745], [0.074, y - 0.225, 0.735]].map((p) => [sx * p[0], p[1], p[2]]);
    spnRohr3(A, id + ':kiefer' + sx, pts, [0.055, 0.084 * kk, 0.094 * kk, 0.078 * kk, 0.03], 9, 12, (c, v, s) => c.copy(col.k).lerp(col.t, hautStufe3(-0.2, 1, s) * hautStufe3(0.95, 0.4, v)).multiplyScalar(0.72 + 0.36 * hautStufe3(-0.8, 0.8, s)), G, { haut: C.kieferHaut == null ? 0.6 : C.kieferHaut, glanz: 0.38 });
    // Giftzahn: gebogen, dunkel an der Wurzel, helle Spitze nach innen
    const f = C.zahnL || 1, z0 = [sx * 0.078, y - 0.19, 0.765];
    bkoZug3(A, id + ':giftzahn' + sx, [z0, [sx * 0.082, y - 0.19 - 0.07 * f, 0.79], [sx * 0.066, y - 0.19 - 0.14 * f, 0.775], [sx * 0.044, y - 0.19 - 0.19 * f, 0.735]], [0.028, 0.025, 0.016, 0.003], 7, 7, { col: (v) => (v < 0.22 ? C.kiefer : v < 0.36 ? darker(C.fang, 0.35) : C.fang), gew: () => [[za, 1]], haut: 0, shine: 0.75, noShadow: true, zu: 1 });
    if (C.gift && !fern) A(sphere3(0.017, 7, 5), C.gift, { bone: za, p: [sx * 0.045, y - 0.2 - 0.19 * f, 0.735], s: [0.85, 1.35, 0.85], mat: 'glow', noShadow: true });
    // Taster: wie ein kurzes Bein mit Knie, vorn ein weiches Ende
    const eb = sx > 0 ? BQ3.earL : BQ3.earR, tp = [[0.115, y - 0.05, 0.52], [0.16, y - 0.01, 0.62], [0.185, y + 0.075, 0.74], [0.18, y + 0.02, 0.865], [0.155, y - 0.12, 0.935], [0.14, y - 0.21, 0.96]].map((p) => [sx * p[0], p[1], p[2]]);
    spnRohr3(A, id + ':taster' + sx, tp, [0.04, 0.047, 0.036, 0.037, 0.038, 0.012], 13, 7, (c, v, s, g) => c.copy(tb).lerp(tt, 0.65 * hautStufe3(-0.1, 1, s)).lerp(td, 0.7 * Math.max(mkrGlocke3((g - 2.1) / 0.25), mkrGlocke3((g - 3.2) / 0.22), hautStufe3(4.3, 4.9, g))), [[eb, 1]], { haut: 0.6, auf: [0, 1, 0.4] });
  }
  if (!fern) A(ball(8), '#000000', { mat: 'shadow', bone: BQ3.head, p: [0, y - 0.1, 0.72], s: [0.17, 0.14, 0.1], ao: 0 });
  // Härchen: Kieferklauen, Stirn, Taster
  if (C.haare !== 0) spnHaare3(A, id + ':kopf', (neu) => {
    for (let e = 0; e < (fern ? 14 : 130); e++) {
      const z = (q) => bkoZufall3(e * 11 + q), sx = e % 2 ? 1 : -1;
      if (e % 4 < 2) { const u = z(1), p = bsLerp3([sx * 0.09, y + 0.04, 0.7], [sx * 0.085, y - 0.19, 0.79], u), n = [sx * 0.5 * z(2), 0.15, 0.85]; neu([p[0] + sx * 0.04 * z(3), p[1], p[2] - 0.02], n, [n[0], -0.55, 0.8], 0.045 + 0.05 * z(4), 0.0065, [[sx > 0 ? SPN_KN3.kieferL : SPN_KN3.kieferR, 1]], z(5)); }
      else { const Q = spnAuf3(J, sx * (0.02 + 0.19 * z(1)), 0.24 + 0.36 * z(2), -0.004); neu(Q.p, Q.n, [Q.n[0] * 0.8, Q.n[1] * 0.8, Q.n[2] * 0.8 + 0.55], 0.04 + 0.045 * z(3), 0.0065, [[BQ3.chest, 1 - 0.6 * hautStufe3(0.35, 0.55, Q.p[2])], [BQ3.head, 0.6 * hautStufe3(0.35, 0.55, Q.p[2])]], z(4)); }
    }
  }, C.haar, C.haarTop);
}

// --- Leuchtende und erhabene Zeichen auf der Haut --------------------------------------------------------------
// weg(t) → [v, w] auf dem Hinterleib, breit(t) halbe Breite: ein Band, das der Haut folgt
function spnBand3(A, key, L, weg, breit, n, col, o = {}) {
  const fern = GEO3_LOD < 1, N = fern ? Math.max(3, Math.ceil(n / 2)) : n, m = 2, ab = (o.ab || 0.008) + (fern ? 0.014 : 0), c0 = new THREE.Color(col), c1 = new THREE.Color(o.rand || col);
  A(geo3('spn:band:' + key + col + (o.rand || '') + N, () => {
    const pos = [], cl = [], si = [], sw = [], idx = [], c = new THREE.Color();
    for (let j = 0; j <= N; j++) {
      const t = j / N, e = 0.02, [v, w] = weg(t), P = L.auf(v, w, ab), a = L.ort(...weg(Math.min(1, t + e))), b = L.ort(...weg(Math.max(0, t - e)));
      const d = new THREE.Vector3(a[0] - b[0], a[1] - b[1], a[2] - b[2]).normalize(), nn = new THREE.Vector3(...P.n), s = new THREE.Vector3().crossVectors(d, nn).normalize(), h = breit(t);
      for (let i = 0; i <= m; i++) {
        const q = (i / m) * 2 - 1, k = q * h, r = (k * k) / 0.9;
        pos.push(P.p[0] + s.x * k - nn.x * r, P.p[1] + s.y * k - nn.y * r, P.p[2] + s.z * k - nn.z * r);
        c.copy(c0).lerp(c1, Math.abs(q));
        cl.push(c.r, c.g, c.b);
        aelPushW3(si, sw, L.gew(P.p[0] * 0, P.p[1], P.p[2]));
      }
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i, b = a + m + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    G.setIndex(idx);
    G.computeVertexNormals();
    return G;
  }), null, { mat: o.mat || 'glow', ao: 0, haut: 0, noShadow: true });
}

// --- Die ganze Spinne ------------------------------------------------------------------------------------------
function spnSpinne3(b, id, C) {
  const A = adder(b, null), J = spnMass3(C), rig = spnGestell3(J), L = spnLeib3(J, C), fern = GEO3_LOD < 1;
  bkoHaut3(b, { C: Object.assign({ hautArt: 'fell', hautMass: 2.6, hautKraft: 0.55, hautDunkel: 0.42, hautGlanz: 0.12 }, C), hautStd: 0 });
  const fw = bsChain3([[BQ3.body, [0, J.y, -0.2]], [BQ3.body, J.body], [BQ3.chest, J.chest], [BQ3.chest, [0, J.y, 0.4]], [BQ3.head, [0, J.y, 0.56]], [BQ3.head, [0, J.y, 0.7]]]);
  const O = spnRand3(fern ? 20 : 40), R = fern ? SPN_RINGE_F3 : SPN_RINGE3;
  spnPanzer3(A, id, J, C, (v, k) => { const i = Math.round(k * O.length) % O.length, q = R[Math.round(v * (R.length - 1))][1]; return fw(0, J.y, SPN_GRUBE3 + Math.cos((i / O.length) * SPN_TAU) * O[i] * q); });
  spnHinterleib3(A, id, J, C, L);
  const list = BS_SPI_LEGS3.map(([ub, lb, pb, sx, i]) => spnBein3(A, id, i, sx, J, C, [ub, lb, pb]));
  spnBeinhaare3(A, id, list, C);
  spnLeibhaare3(A, id, L, C);
  spnKopf3(A, id, J, C);
  const Q = { b, A, id, C, J, L, beine: list, fern };
  if (C.zusatz) for (const f of [].concat(C.zusatz)) f(Q);
  const H = C.ab, oben = Math.max(L.mitte(0.45) + H.o, J.y + 0.62 * (C.knie || 1));
  // Punkte des Rückens für die Lage nach dem Tod (spnLiegt3)
  const T = [];
  for (let v = 0.1; v < 0.95; v += 0.1) for (const w of [-0.8, -0.4, 0, 0.4, 0.8]) T.push([1, ...L.ort(v, w)]);
  for (const z of [-0.05, 0.1, 0.25, 0.4, 0.55]) for (const x of [-0.6, 0, 0.6]) { const q = x * mkrTab3(SPN_PANZER3, z, 1); T.push([0, q, J.y + spnRuecken3(q, z), z]); }
  return { rig, J, height: oben, noFlair: true, spn: { T, C } };
}

// --- Skelett und Beine ------------------------------------------------------------------------------------------
// Skelett: das des Vierbeiners (Beinpaare 1 und 4, Hinterleib am Schwanz, Taster an den Ohrknochen) und vier weitere Beine
// (Paare 2 und 3, Knochen 23–34). Je Bein: [Oberglied, Mittelglied, Endglied, Seite, Paar]
const BS_SPI_LEGS3 = [
  [BQ3.upFL, BQ3.loFL, BQ3.pwFL, 1, 0], [BQ3.upFR, BQ3.loFR, BQ3.pwFR, -1, 0], [23, 24, 25, 1, 1], [26, 27, 28, -1, 1],
  [29, 30, 31, 1, 2], [32, 33, 34, -1, 2], [BQ3.upBL, BQ3.loBL, BQ3.pwBL, 1, 3], [BQ3.upBR, BQ3.loBR, BQ3.pwBR, -1, 3]
];
function bsSpiderRig3(J) {
  const rig = bsQuadRig3(J);
  for (const L of [J.l2, J.l3]) {
    for (const sx of [1, -1]) {
      rig.push({ pos: [sx * L[0][0], L[0][1], L[0][2]], parent: BQ3.body });
      rig.push({ pos: [sx * L[1][0], L[1][1], L[1][2]], parent: rig.length - 1 });
      rig.push({ pos: [sx * L[2][0], L[2][1], L[2][2]], parent: rig.length - 1 });
    }
  }
  return rig;
}
// Maße der Beine einmal je Modell: Hüfte → Knie → Fußgelenk (zwei Glieder in der senkrechten Ebene des Beins, Knie oben), das
// Endglied behält seine Richtung. n0: Achse, um die das Bein in seiner Ebene hebt; off: Versatz im Gang
function spnBeine3(m) {
  if (m.spiLegs3) return m.spiLegs3;
  return m.spiLegs3 = BS_SPI_LEGS3.map(([ub, lb, pb, sx, i]) => {
    const [H, K, Ak] = m.J.beine[i].map((q) => [sx * q[0], q[1], q[2]]), dx = Ak[0] - H[0], dz = Ak[2] - H[2], r0 = Math.hypot(dx, dz);
    const n0 = new THREE.Vector3(dx / r0, 0, dz / r0).cross(new THREE.Vector3(0, 1, 0)).normalize(), kr = ((K[0] - H[0]) * dx + (K[2] - H[2]) * dz) / r0, ky = K[1] - H[1], ay = Ak[1] - H[1];
    return { ub, lb, pb, sx, i, H, Ak, n0, psi0: Math.atan2(dx, dz), La: Math.hypot(kr, ky), Lb: Math.hypot(r0 - kr, ay - ky), au0: Math.atan2(ky, kr), am0: Math.atan2(ay - ky, r0 - kr), off: ((i + (sx > 0 ? 0 : 1)) % 2) * 0.5 + (3 - i) * 0.055 };
  });
}
// Die Füße stehen am Boden, auch wenn sich der Leib darüber neigt, dreht oder duckt: im Gang gleitet das Fußgelenk im Leib
// genau so schnell nach hinten, wie der Leib vorankommt, im Schwung hebt es sich im Bogen nach vorn. fest: je Bein, wie
// fest es steht (0: die Pose hält es in der Luft); heb: zusätzliches Anheben des Fußes; gw: Stärke des Gangs; _spAus:
// wie weit der Fuß außen steht (1 = Ruhe)
const _spQ = new THREE.Quaternion(), _spQ2 = new THREE.Quaternion(), _spV = new THREE.Vector3(), _spB = new THREE.Quaternion(), _spFest = new Float32Array(8), _spHeb = new Float32Array(8), _spAus = new Float32Array(8).fill(1), _spRicht = [0, 1];
function spnStand3(a, B, S, gw) {
  const G = spnBeine3(a.model), body = B[BQ3.body], R = a.rest[BQ3.body];
  _spB.copy(body.quaternion).conjugate();
  const E = S.gE * gw, lift = S.gLift * gw, duty = S.gDuty, gDr = S.gDr * gw;
  for (let n = 0; n < 8; n++) {
    const g = G[n], w = _spFest[n];
    if (w <= 0.001) continue;
    let s = S.cyc + g.off, q, dy = _spHeb[n];
    s -= Math.floor(s);
    if (s < duty) q = 0.5 - s / duty;
    else {
      // Schwung: schnell anheben, vorn tastend absetzen
      const u = (s - duty) / (1 - duty);
      q = -0.5 * Math.cos(Math.PI * u);
      dy += lift * Math.sin(Math.PI * Math.pow(u, 0.8));
    }
    const ca = Math.cos(gDr * q), sa = Math.sin(gDr * q);
    const aus = _spAus[n], fx = g.H[0] + (g.Ak[0] - g.H[0]) * aus, fz = g.H[2] + (g.Ak[2] - g.H[2]) * aus;
    _spV.set(fx * ca + fz * sa + E * q * _spRicht[0] - body.position.x, g.Ak[1] + dy - body.position.y, fz * ca - fx * sa + E * q * _spRicht[1] - body.position.z).applyQuaternion(_spB);
    const hx = _spV.x + R.x - g.H[0], hz = _spV.z + R.z - g.H[2];
    let r = Math.hypot(hx, hz), hy = _spV.y + R.y - g.H[1], D = Math.hypot(r, hy);
    // ganz gestreckt wird das Bein nie: Kurz davor gibt es weich nach, sonst schnappt das Gelenk zu
    const Dm = (g.La + g.Lb) * 0.995, we = 0.05 * Dm;
    if (D > Dm - we) { const x = Dm - we * Math.exp((Dm - we - D) / we); r *= x / D; hy *= x / D; D = x; }
    const au = Math.atan2(hy, r) + Math.acos(Math.max(-1, Math.min(1, (g.La * g.La + D * D - g.Lb * g.Lb) / (2 * g.La * D))));
    const am = Math.atan2(hy - g.La * Math.sin(au), r - g.La * Math.cos(au)), du = au - g.au0, dm = am - g.am0 - du, psi = Math.atan2(hx, hz) - g.psi0;
    // Oberglied: in der Ebene heben, dann um die Hochachse drehen; Mittelglied knickt; Endglied bleibt, wie es stand
    _spQ2.setFromAxisAngle(_b3Y, psi).multiply(_spQ.setFromAxisAngle(g.n0, du));
    B[g.ub].quaternion.slerp(_spQ2, w);
    B[g.lb].quaternion.slerp(_spQ.setFromAxisAngle(g.n0, dm), w);
    _spQ2.setFromAxisAngle(g.n0, -du - dm).multiply(_spQ.setFromAxisAngle(_b3Y, -psi)).multiply(_spB);
    B[g.pb].quaternion.slerp(_spQ2, w);
  }
}
// Lage nach dem Tod: auf dem Rücken, der Hinterleib nach oben gebogen. Wie hoch die Mitte dann liegt, folgt aus der Form
const SPN_LAGE3 = { roll: Math.PI * 0.94, nick: 0.12, hinten: -0.36 }, _spX = new THREE.Vector3(1, 0, 0);
// Gefallene: so weit steigt der Leib, damit kein eingezogenes Bein im Boden steckt (die Beine drücken ihn hoch)
function spnHoch3(a, B) {
  const G = spnBeine3(a.model), J = a.model.J, M = B[0].parent.matrixWorld.elements, k = Math.hypot(M[4], M[5], M[6]) || 1;
  let tief = 0;
  B[0].updateMatrixWorld(true);
  for (let n = 0; n < 8; n++) {
    const g = G[n], E = J.beine[g.i][3], P = B[g.pb].matrixWorld;
    const y = Math.min(B[g.lb].matrixWorld.elements[13], P.elements[13], _spV.set(g.sx * E[0] - g.Ak[0], E[1] - g.Ak[1], E[2] - g.Ak[2]).applyMatrix4(P).y);
    tief = Math.min(tief, ((y - M[13]) / k - 0.03) * (1 - _spFest[n]));
  }
  return -tief;
}
function spnLiegt3(m) {
  if (m.spnLiegt != null) return m.spnLiegt;
  const J = m.J, E = new THREE.Euler(SPN_LAGE3.nick, 0, SPN_LAGE3.roll), v = new THREE.Vector3(), t1 = new THREE.Vector3(...J.tail[0]), mi = new THREE.Vector3(...J.body);
  let tief = 1e9;
  for (const [h, x, y, z] of m.spn.T) {
    v.set(x, y, z);
    if (h) v.sub(t1).applyAxisAngle(_spX, SPN_LAGE3.hinten).add(t1);
    tief = Math.min(tief, v.sub(mi).applyEuler(E).y);
  }
  return m.spnLiegt = 0.01 - tief;
}

// --- Bewegung ----------------------------------------------------------------------------------------------------
// Angriffe (Posenwerte wie BS_QUAD_DEF3): biss (mit erhobenen Vorderbeinen zurück, dann über die stehenden Beine
// vorschnellen und zupacken), sprung (tief ducken, losspringen), hieb (linkes Vorderbein), maul (aufbäumen, mit beiden
// Vorderbeinen niederfallen), spei (Giftspeierin: Hinterleib pumpt, der Kopf schnellt vor)
const SPN_HIEB3 = {
  biss: {
    A: { rear: 0.36, legsUp: 0.9, neckUp: 0.3, neckFwd: -0.3, jaw: 1, crouch: 0.08, vor: -0.36, glow: 0.15 },
    B: { rear: -0.13, legsUp: -0.12, neckUp: -0.1, neckFwd: 0.6, jaw: 0.3, crouch: 0.35, vor: 0.74 },
    C: { rear: 0.02, vor: 0.42, jaw: 0.65, kopfZ: 0.25, crouch: 0.3 }
  },
  sprung: {
    A: { rear: -0.06, crouch: 0.95, vor: -0.44, jaw: 0.5, neckUp: 0.1 },
    B: { rear: 0.14, crouch: -0.2, hover: 0.36, vor: 0.95, legsUp: 0.5, jaw: 1 },
    C: { rear: -0.06, hover: 0, crouch: 0.55, vor: 0.6, legsUp: 0, jaw: 0.2 }
  },
  hieb: {
    A: { rear: 0.24, clawUp: 1, clawS: 0.35, jaw: 0.6, twist: 0.22, vor: -0.18, gew: -0.6 },
    B: { rear: -0.02, clawUp: -0.05, clawS: -0.3, jaw: 0.9, twist: -0.18, vor: 0.4, crouch: 0.2, gew: 0.2 },
    C: { clawUp: 0, clawS: -0.55, twist: -0.28, vor: 0.3, crouch: 0.25 }
  },
  maul: {
    A: { rear: 0.85, legsUp: 1.05, neckUp: 0.6, jaw: 1, vor: -0.2, glow: 0.2 },
    B: { rear: -0.1, legsUp: -0.2, neckUp: -0.3, neckFwd: 0.5, jaw: 0.6, crouch: 0.5, vor: 0.42 },
    C: { rear: 0, jaw: 0.2, crouch: 0.42, vor: 0.3 }
  },
  spei: {
    A: { rear: 0.46, legsUp: 0.42, neckUp: 0.7, jaw: 0.75, crouch: 0.15, vor: -0.3, glow: 1 },
    B: { rear: -0.05, legsUp: 0.1, neckUp: -0.2, neckFwd: 0.9, jaw: 1, vor: 0.3, glow: 0.1 },
    C: { rear: 0.16, vor: -0.05, jaw: 0.4 }
  }
};
SPN_HIEB3.bite = SPN_HIEB3.biss;
SPN_HIEB3.claw = SPN_HIEB3.hieb;
const SPN_GESTEN3 = [
  [2.6, (T, k, u) => { T.legsUp += 0.42 * k; T.rear += 0.16 * k; T.jaw += 0.5 * k; }],
  [2.0, (T, k, u, s) => { T.twist += 0.24 * s * k; T.look *= 1 - k; T.crouch += 0.15 * k; }],
  [2.4, (T, k) => { T.crouch += 0.6 * k; T.vor -= 0.14 * k; }],
  [2.8, (T, k, u) => { T.glow += 0.7 * k * (0.6 + 0.4 * Math.sin(u * 30)); T.crouch += 0.2 * k; }],
  [1.4, (T, k, u) => { T.gew += 0.8 * Math.sin(u * 24) * k; T.crouch += 0.1 * k; }]
];
// Nach dem Teil des Vierbeiners (def.anim): Leib, Beine, Hinterleib, Kieferklauen. Im Stand federt der Leib über den Füßen,
// die Vorderbeine tasten, ab und zu setzt ein Bein neu auf oder wird geputzt. Tod: kippt auf den Rücken, die Beine ziehen
// sich nacheinander zusammen, zucken noch kurz
function spnPost3(P, c, e, stage, B, a) {
  if (stage !== 'post') return;
  const S = c.S, t = c.zt, m = a.model, J = m.J, G = spnBeine3(m), def = m.def3 || BOSS3[m.boss3], gw = S.gw || 0, gg = gw * (0.2 + 0.8 * (S.gv || 0)), ruhe = 1 - gw, cyc = S.cyc * SPN_TAU, body = B[BQ3.body], chest = B[BQ3.chest];
  chest.rotation.set(0, 0, 0);
  chest.scale.set(1, 1, 1);
  const u = c.corpse ? c.now - e.start - def.tod.at : -1, k = u <= 0 ? 0 : Math.min(1, u / def.tod.dur), rk = bwStufe(0.2, 1, k), kf = c.corpse ? bwStufe(-0.12, 0.42, u / def.tod.dur) : 0, seite = e.flip ? -1 : 1, rear = Math.max(0, P.rear), frei = Math.max(0, P.legsUp), hop = Math.min(1, Math.max(0, P.hover) * 5), still = S.spSt = (S.spSt == null ? 1 : S.spSt) + ((c.foe || c.cast || c.corpse ? 0 : 1) - (S.spSt == null ? 1 : S.spSt)) * (1 - Math.exp(-c.dt * 9));
  // im Tod sinkt ein gerade tastendes oder versetztes Bein herunter, statt sofort am Boden zu stehen
  const leb = c.corpse ? Math.exp(-13 * Math.max(0, c.now - e.start)) : 1;
  body.rotation.y += (0.16 * S.lookY + gg * 0.035 * Math.sin(cyc)) * (1 - rk);
  body.rotation.z = (0.06 * P.gew + 0.02 * bwWehen(t * 0.7, 3)) * ruhe + gg * 0.022 * Math.sin(cyc + 0.8) - 0.05 * bwKlemm(S.hvW.x, -1.5, 1.5) * gg;
  body.position.y += 0.014 * bwWehen(t * 0.9, 2) * ruhe - 0.05 * hop;
  body.position.x += 0.02 * bwWehen(t * 0.6, 8) * ruhe;
  // Tod: die Füße rutschen nach innen, der Leib sackt ab, dann kippt er über die Seite auf den Rücken
  body.position.y -= 0.24 * J.y * kf * (1 - rk);
  if (k > 0) {
    body.rotation.x += (SPN_LAGE3.nick - body.rotation.x) * rk;
    body.rotation.y *= 1 - rk;
    body.rotation.z += (seite * SPN_LAGE3.roll - body.rotation.z) * rk;
    body.position.y += (spnLiegt3(m) - body.position.y) * rk + 0.1 * Math.sin(Math.PI * k) + (k >= 1 ? 0.03 * Math.exp(-6 * (u - def.tod.dur)) * Math.abs(Math.sin((u - def.tod.dur) * 14)) : 0);
    body.position.x -= 0.34 * seite * rk;
  }
  // ein Vorderbein putzen: an den Mund führen, die Taster helfen
  const putz = still * ruhe * bwStufe(0.55, 0.9, bwWehen(t * 0.32, 15)), pn = Math.floor(t * 0.32 / 7) % 2;
  for (let n = 0; n < 8; n++) {
    const { ub, lb, pb, sx, i, n0 } = G[n], v = i === 0 ? 1 : i === 1 ? 0.45 : 0;
    // Vorderbeine tasten abwechselnd in die Luft
    const ta = i === 0 ? bwStufe(0.3, 0.9, bwWehen(t * 1.05, 3 + sx * 9)) * ruhe * (1 - Math.min(1, frei)) * leb : 0, pz = i === 0 && n === pn ? putz : 0;
    let hu = v * (0.5 * P.legsUp + 0.12 * rear) + 0.26 * ta + 0.3 * pz, hm = v * 0.62 * P.legsUp + 0.3 * ta * (0.6 + 0.4 * Math.sin(t * 6 + sx)) - 0.95 * pz, hp = v * 0.2 * P.legsUp - (0.7 + 0.18 * Math.sin(t * 11)) * pz, se = i === 0 ? sx * (0.16 * frei + 0.1 * ta * Math.sin(t * 4.2 + sx) - 0.42 * pz) : i === 1 ? sx * -0.12 * frei : 0;
    if (i === 0 && sx > 0) { hu += 0.55 * P.clawUp; hm += 0.62 * P.clawUp; hp += 0.2 * P.clawUp; se += 0.75 * P.clawS; }
    // im Sprung greifen die Vorderbeine voraus, die hinteren ziehen nach
    if (hop > 0) { hu += (i < 2 ? 0.05 : -0.5) * hop; hm += (i < 2 ? 0.4 : 0.6) * hop; se += (i > 1 ? sx * 0.25 : -sx * 0.1) * hop; }
    let f = (1 - hop) * (1 - ta) * (1 - pz);
    if (i === 0) f *= (1 - Math.min(1, 1.5 * frei + 1.2 * rear)) * (sx > 0 ? 1 - Math.min(1, 1.6 * Math.max(0, P.clawUp) + 0.8 * Math.abs(P.clawS)) : 1);
    else if (i === 1) f *= 1 - Math.min(1, 0.7 * frei + 0.4 * rear);
    if (c.corpse) {
      // Beine ziehen sich zusammen: Schenkel zum Bauch, Schiene und Fuß nach innen, jedes für sich
      const q = bwStufe(0.2, sx === -seite ? 0.62 : 0.85, k - 0.025 * ((n * 5) % 4)), nach = u - def.tod.dur, zuck = nach > 0 ? Math.exp(-2.6 * nach) * bwStufe(0, 0.11, nach) * Math.sin(nach * (17 + n) + n * 2) * (n % 3 ? 0.15 : 0.32) : 0.35 * Math.sin(u * 19 + n * 2.1) * bwStufe(0, 0.12, u) * (1 - q);
      const an = [-1.28, -0.34, -0.8];
      hu += (an[0] - hu) * q + 0.5 * zuck;
      hm += (an[1] - hm) * q + zuck;
      hp += (an[2] + 0.12 * ((n * 3) % 4) - hp) * q + 0.6 * zuck;
      se *= 1 - q;
      f *= 1 - bwStufe(0.24, 0.6, k);
    }
    _spFest[n] = Math.max(0, f);
    _spAus[n] = 1 - 0.55 * kf;
    // ab und zu setzt ein Bein neu auf
    _spHeb[n] = i > 0 ? 0.13 * leb * ruhe * bwStufe(0.72, 0.98, bwWehen(t * 0.8, 20 + n * 7)) : 0;
    B[ub].quaternion.setFromAxisAngle(_b3Y, se).multiply(_spQ.setFromAxisAngle(n0, hu));
    B[lb].quaternion.setFromAxisAngle(n0, hm);
    B[pb].quaternion.setFromAxisAngle(n0, hp);
  }
  if (k > 0 && k < 1) body.position.y += Math.min(0.34 * J.y, spnHoch3(a, B)) * (1 - bwStufe(0.8, 1, k));
  spnStand3(a, B, S, gw);
  _spAus.fill(1);
  // Hinterleib: atmet, bleibt beim Aufbäumen unten, hebt sich beim Spinnen und Speien, wippt im Gang, schwingt nach
  const t1 = B[BQ3.t1], t2 = B[BQ3.t2], t3 = B[BQ3.t3], pump = P.glow > 0.3 ? 0.03 * Math.sin(c.t * 17) * Math.min(1, P.glow) : 0;
  t1.rotation.y = t1.rotation.y * 0.35 - gg * 0.05 * Math.sin(cyc - 0.6);
  t2.rotation.y *= 0.3;
  t3.rotation.y *= 0.3;
  t1.rotation.x = 0.022 * c.atem + 0.52 * P.rear + 0.24 * P.glow * (1 - rear) - 0.5 * S.lehn.x + gg * 0.045 * Math.cos(cyc * 2 - 0.7) - 0.1 * P.crouch;
  t2.rotation.x = 0;
  t3.rotation.x = 0.08 * P.glow;
  if (k > 0) { t1.rotation.x += (SPN_LAGE3.hinten - t1.rotation.x) * rk; t1.rotation.y *= 1 - rk; }
  const br = 1 + 0.022 * c.atem + pump;
  t2.scale.set(br, br, 1 - pump * 0.6);
  // Kopf sitzt fest am Vorderleib: nur wenig mitdrehen
  const nk = B[BQ3.neck], hd = B[BQ3.head];
  nk.rotation.set(nk.rotation.x * 0.2, nk.rotation.y * 0.3, 0);
  hd.rotation.set(hd.rotation.x * 0.25, hd.rotation.y * 0.35, hd.rotation.z * 0.3);
  B[BQ3.jaw].rotation.x *= 0.3;
  // Kieferklauen schwingen vor und spreizen, die Giftzähne klappen aus; in Ruhe reiben sie leicht
  for (const sx of [1, -1]) {
    const reib = 0.05 * Math.sin(t * 3.1 + sx * 1.3) * Math.max(0, bwWehen(t * 0.5, 40)) * (1 - rk), j = Math.max(0, P.jaw) * (1 - 0.6 * rk);
    B[sx > 0 ? SPN_KN3.kieferL : SPN_KN3.kieferR].rotation.set(-0.52 * j + reib, 0, sx * (0.24 * j + 0.02));
    B[sx > 0 ? SPN_KN3.zahnL : SPN_KN3.zahnR].rotation.set(-0.8 * j, 0, 0);
  }
  // Taster tasten und trommeln
  for (const [eb, sx] of [[BQ3.earL, 1], [BQ3.earR, -1]]) {
    const tr = Math.max(0, bwWehen(t * 0.7, 50 + sx)) * ruhe * (1 - rk);
    B[eb].rotation.set(-0.16 * Math.max(0, bwWehen(t * 2.6, sx * 3)) - 0.42 * P.jaw + 0.13 * Math.sin(t * 13 + sx * 1.6) * tr + 0.3 * rk - 0.25 * putz, sx * (0.1 * bwWehen(t * 1.9, sx * 7) - 0.2 * putz), 0);
  }
  if (def.nachSpn) def.nachSpn(P, c, e, B, a, { k, rk, u, gg, ruhe, cyc });
}

// --- Punkte für Effekte, Anmeldung ----------------------------------------------------------------------------------
function spnPunkte3(C) {
  const J = spnMass3(C), y = J.y, L = spnLeib3(J, C), o = L.ort(0.45, 0), h = L.ort(1, 0);
  return {
    mouth: [BQ3.head, [0, y - 0.24, 0.76]], emit: [BQ3.head, [0, y + 0.05, 0.75]], core: [BQ3.chest, [0, y + 0.12, 0.3]], back: [BQ3.t2, [0, o[1] - 0.05, o[2]]],
    weapon: [BQ3.pwFL, [J.fl[2][0], 0.2, J.fl[2][2] + 0.15]], sky: [BQ3.t2, [0, o[1] + 0.05, o[2]]], tail: [BQ3.t3, [0, h[1], h[2]]], crown: [BQ3.chest, [0, y + 0.3, 0.4]]
  };
}
const SPN_TOD3 = { at: 0.24, dur: 0.62 };
function spnReg3(id, C, D) {
  C.id = id;
  C.bau = spnSpinne3;
  C.def = Object.assign({ kind: 'quad', spider: true, mob: 1, tod: SPN_TOD3, bruell: 0.6, blob: 1.7, gait: 1.1, melee: ['biss', 'biss', 'sprung', 'hieb'], hieb: SPN_HIEB3, gesten: SPN_GESTEN3, anim: spnPost3, pts: spnPunkte3(C), C }, D);
  GMO3[id] = C;
}
const SPN_NORM3 = { l: 1.02, b: 0.42, o: 0.37, u: 0.29, hoch: 0.12, q: 1.08, e: 0.8 };

// --- Schmuck auf Panzer, Hinterleib und Beinen ------------------------------------------------------------------------
// Dornen in einem Netz: mach(neu): neu(p, d, l, r, G, ton) – vierseitige Spitze ab p in Richtung d
function spnDorn3(A, key, mach, col, hell, o = {}) {
  A(geo3('spn:dorn:' + key + col + hell + GEO3_LOD, () => {
    const pos = [], cl = [], si = [], sw = [], c0 = new THREE.Color(col), c1 = new THREE.Color(hell), c = new THREE.Color(), D = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3();
    mach((p, d, l, r, G, ton = 0.5) => {
      D.set(d[0], d[1], d[2]).normalize();
      X.set(0, 1, 0);
      if (Math.abs(D.y) > 0.9) X.set(1, 0, 0);
      X.cross(D).normalize();
      Y.crossVectors(D, X);
      const F = [0, 1, 2, 3].map((i) => { const a = i * Math.PI * 0.5 + 0.6, x = Math.cos(a) * r, y = Math.sin(a) * r; return [0, 1, 2].map((k) => p[k] + X.getComponent(k) * x + Y.getComponent(k) * y - D.getComponent(k) * r * 0.6); }), sp = [p[0] + D.x * l, p[1] + D.y * l, p[2] + D.z * l];
      for (let i = 0; i < 4; i++) for (const [q, t] of [[F[i], 0], [F[(i + 1) % 4], 0], [sp, 1]]) {
        pos.push(q[0], q[1], q[2]);
        c.copy(c0).lerp(c1, t ? 0.6 + 0.4 * ton : 0.25 * ton).multiplyScalar(0.86 + 0.09 * i);
        cl.push(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b));
        aelPushW3(si, sw, G);
      }
    });
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    G.computeVertexNormals();
    return G;
  }), null, { mat: 'face', ao: 0, haut: 0, noShadow: true, shine: o.glanz || 0.5 });
}
// Dornen auf der Oberseite der Beine; an den Gelenken größere
function spnBeindornen3(Q, col, hell, o = {}) {
  spnDorn3(Q.A, Q.id + ':beine', (neu) => Q.beine.forEach(({ W, gew, punkt }, b) => {
    for (const [g0, l, r] of Q.fern ? [[3.6, 0.13, 0.024], [4.6, 0.2, 0.03]] : [[2.0, 0.08, 0.015], [2.9, 0.11, 0.018], [3.8, 0.13, 0.02], [4.65, 0.21, 0.028], [6.2, 0.09, 0.016], [7.0, 0.1, 0.016], [7.8, 0.13, 0.02], [9.2, 0.07, 0.012]]) {
      let K = W.Q[0];
      for (const q of W.Q) if (Math.abs(q.g - g0) < Math.abs(K.g - g0)) K = q;
      const a = Math.PI * 0.5 + (g0 > 4.4 && g0 < 5 ? 0 : (bkoZufall3(b * 7 + g0 * 3) - 0.5) * 1.1), p = punkt(K, W.S, a, 0.85), n = [0, 1, 2].map((i) => p[i] - K.p[i]), le = Math.hypot(...n) || 1;
      neu(p, [0, 1, 2].map((i) => n[i] / le + K.t[i] * 0.35), l * (o.l || 1), r * (o.r || 1), gew(K.g), bkoZufall3(b + g0));
    }
  }), col, hell);
}
// Seepocken: kleine Kegel mit offener Mitte
function spnPocken3(A, liste, C) {
  for (const [P, r, bone] of liste) {
    pointAt3(A, lathe3('spn:pocke', [[1, 0], [0.86, 0.42], [0.6, 0.8], [0.44, 0.84], [0.36, 0.66]], GEO3_LOD < 1 ? 11 : 9), C.pocke, P.p, P.n, { bone, s: [r, r * 1.05, r], top: C.pockeTop, topK: 0.5, noShadow: true, haut: 0, mat: 'face' });
    pointAt3(A, sphere3(0.4, 6, 4), C.pockeD, [0, 1, 2].map((i) => P.p[i] + P.n[i] * r * 0.66), P.n, { bone, s: [r, r * 0.3, r], noShadow: true, haut: 0, mat: 'face' });
  }
}
// Koralle: ein kurzer Stamm teilt sich in Äste mit hellen Spitzen
function spnKoralle3(A, key, P, s, C, bone, i) {
  const z = (q) => bkoZufall3(i * 13 + q), N = new THREE.Vector3(...P.n), X = new THREE.Vector3(1, 0, 0).addScaledVector(N, -N.x).normalize(), Y = new THREE.Vector3().crossVectors(N, X), at = (x, y, h) => [0, 1, 2].map((k) => P.p[k] + s * (X.getComponent(k) * x + Y.getComponent(k) * y + N.getComponent(k) * h));
  const farbe = { col: (v) => (v > 0.8 ? C.koralleTop : v > 0.45 ? mixColor(C.koralle, C.koralleTop, 0.35) : C.koralle), gew: () => [[bone, 1]], haut: 0, noShadow: true, mat: 'face', zu: 1 };
  const nr = GEO3_LOD < 1 ? 3 : 5, hoch = C.koralleHoch || 1, r = s * (C.koralleDick || 1);
  for (let k = 0; k < nr; k++) {
    const a = (k / nr) * SPN_TAU + z(k) * 0.9, w = 0.16 + 0.3 * z(k + 9), h = (0.75 + 0.45 * z(k + 5)) * hoch, c = Math.cos(a), d = Math.sin(a);
    bkoZug3(A, key + ':koralle' + i + '.' + k, [at(c * 0.05, d * 0.05, -0.06), at(c * w * 0.45, d * w * 0.45, h * 0.35), at(c * w * 1.1, d * w * 1.1, h * 0.68), at(c * w * 1.25 + 0.1 * (z(k + 3) - 0.5), d * w * 1.25, h)], [0.1 * r, 0.075 * r, 0.062 * r, 0.045 * r], 5, 5, farbe);
    if (GEO3_LOD >= 1 && k % 2 === 0) bkoZug3(A, key + ':korallenast' + i + '.' + k, [at(c * w * 0.7, d * w * 0.7, h * 0.48), at(c * w * 1.7, d * w * 1.7 + 0.08, h * 0.62), at(c * w * 2.1, d * w * 2.1 + 0.12, h * 0.86)], [0.055 * r, 0.05 * r, 0.036 * r], 4, 5, farbe);
  }
}
// Kristalle auf dem Hinterleib: [v, w, Länge, Dicke, wie weit nach hinten geneigt]
function spnKristalle3(Q, liste, C) {
  liste.forEach(([v, w, l, r, neig = 0.5], i) => {
    const P = Q.L.auf(v, w, -0.02), n = new THREE.Vector3(P.n[0], P.n[1] + 0.15, P.n[2] - neig).normalize();
    bqoKristall3(Q.A, P.p, [n.x, n.y, n.z], l, r, C, v > 0.66 ? BQ3.t3 : BQ3.t2, i);
  });
}
// Kristalle an den Knien (nur nah) und auf dem Schenkel
function spnKniekristalle3(Q, C, k = 1) {
  if (Q.fern) return;
  Q.beine.forEach(({ W }, b) => {
    const [ub, lb] = BS_SPI_LEGS3[b], K = W.Q[10], T = W.Q[5];
    bqoKristall3(Q.A, [0, 1, 2].map((i) => K.p[i] + K.hoch[i] * K.r * 0.5), [K.hoch[0] + W.d[0] * 0.3, K.hoch[1], K.hoch[2] + W.d[2] * 0.3], 0.2 * k, 0.032 * k, C, lb, b);
    if (b % 2) bqoKristall3(Q.A, [0, 1, 2].map((i) => T.p[i] + T.hoch[i] * T.r * 0.5), [T.hoch[0], T.hoch[1], T.hoch[2]], 0.11 * k, 0.024 * k, C, ub, b + 2);
  });
}

// Waldspinne: braun, haarig, rostrote Blattzeichnung wie eine Kreuzspinne
spnReg3('waldspinne', {
  h: 1.02, ab: SPN_NORM3, panz: '#4a3f33', panzTop: '#7a6750', panzD: '#211a14', panzRand: '#6d5a44', panzB: '#4a3d30', mitte: '#a08a68', abd: '#5a4a38', abdTop: '#8a7252', abdD: '#241a12', abdF: '#8f3a26', abdH: '#d8bf90', abdB: '#5a4a38', muster: 'blatt',
  bein1: '#4c4033', beinTop: '#85704f', beinD: '#211913', ring: '#a88f68', haar: '#4a3c2c', haarTop: '#a89070', kiefer: '#2c2119', fang: '#d8c4a0', gift: '#c8ff6a', eye: '#ff4a3a'
});
// Höhlenspinne: lange dünne Beine, schmaler blasser Leib, violett leuchtende Winkel
spnReg3('hoehlenspinne', {
  h: 1.06, hoch: 0.76, bein: 1.2, knie: 1.35, dick: 0.74, ab: { l: 0.86, b: 0.29, o: 0.29, u: 0.23, hoch: 0.12, q: 1.0, e: 0.74 }, kieferK: 0.8, zahnL: 0.85, haare: 0.35, leibhaare: 0.35, haarLang: 0.8,
  panz: '#54446a', panzTop: '#8a78a4', panzD: '#251b34', panzRand: '#6a5884', panzB: '#4a3a5e', panzGlanz: 0.35, abd: '#5c4a74', abdTop: '#9484b0', abdD: '#2a1e3c', abdF: '#c8a4ff', abdB: '#5a4a70', abdGlanz: 0.35, muster: 'winkel', hautKraft: 0.32,
  bein1: '#4e4064', beinTop: '#9080ac', beinD: '#221830', ring: '#c0b0dc', ringK: 0.6, haar: '#5a4a72', haarTop: '#b8a8d8', kiefer: '#2c2038', fang: '#e0d4f0', eye: '#ff4aff',
  zusatz: (Q) => { for (const [i, v] of [[0, 0.3], [1, 0.46], [2, 0.6], [3, 0.72]]) spnBand3(Q.A, Q.id + ':w' + i, Q.L, (t) => { const q = t * 2 - 1; return [v - 0.09 * Math.abs(q) + 0.035, q * (0.86 - 0.42 * v)]; }, (t) => 0.026 * Math.sin(Math.PI * (0.12 + 0.76 * t)) * (1.15 - 0.6 * v), 12, '#b48cff', { rand: '#7a4ad8' }); }
});
// Giftspeierin: kurze dicke Beine, praller Leib mit Giftblasen; speit aus der Ferne
spnReg3('giftspinne', {
  h: 1.1, hoch: 0.62, bein: 0.86, knie: 0.86, dick: 1.22, ab: { l: 1.16, b: 0.56, o: 0.52, u: 0.33, hoch: 0.2, q: 1.12, e: 0.7 }, kieferK: 1.12, haare: 0.6, leibhaare: 0.25, beulen: 0.03,
  panz: '#33522a', panzTop: '#648a4a', panzD: '#152410', panzRand: '#4c6e38', panzB: '#33482a', panzGlanz: 0.35, abd: '#3a5c2c', abdTop: '#7a9a50', abdD: '#182a10', abdF: '#b4dc74', abdB: '#4a5e34', abdGlanz: 0.42, muster: 'tupfen', hautArt: 'haut', hautKraft: 0.4,
  bein1: '#34502a', beinTop: '#6c8e4c', beinD: '#16260f', ring: '#a8c870', ringK: 0.6, haar: '#3c5428', haarTop: '#a8c47a', kiefer: '#1c2c14', fang: '#e0e4b0', gift: '#d8ff6a', eye: '#d8ff6a',
  zusatz: (Q) => {
    for (const [v, w, r] of [[0.3, 0.42, 0.075], [0.34, -0.5, 0.06], [0.47, 0.05, 0.1], [0.52, 0.72, 0.07], [0.55, -0.66, 0.085], [0.68, 0.34, 0.08], [0.72, -0.26, 0.062], [0.44, 1.05, 0.05], [0.42, -1.02, 0.055], [0.83, 0.05, 0.05]]) {
      if (Q.fern && r < 0.07) continue;
      const P = Q.L.auf(v, w, -r * 0.35), bone = v > 0.66 ? BQ3.t3 : BQ3.t2;
      pointAt3(Q.A, mkrKuppel3('spn:blase', 1.9, Q.fern ? 3 : 6, Q.fern ? 7 : 12, (x, y, z) => [x, z, -y], (f) => (f > 1.35 ? '#5a8a2a' : f > 0.9 ? '#a8d84a' : f > 0.4 ? '#c8f060' : '#e8ffa0')), null, P.p, P.n, { bone, s: [r, r * 0.86, r], mat: 'glow', noShadow: true, haut: 0 });
    }
  }
}, { melee: ['spei'] });
// Splitterspinne: dunkler Leib wie Schiefer, Kristalle wachsen aus Rücken und Knien
const SPN_KRI_BLAU3 = { gem: '#5a9ae0', gemTop: '#d8f0ff', glow: '#9fd8ff' };
spnReg3('splitterspinne', {
  h: 1.12, bein: 1.06, knie: 1.08, dick: 0.92, ab: { l: 0.98, b: 0.42, o: 0.38, u: 0.3, hoch: 0.12, q: 1.06, e: 0.74 }, haare: 0, leibhaare: 0,
  panz: '#352e5c', panzTop: '#6a64a4', panzD: '#15112a', panzRand: '#524a86', panzB: '#2e2850', panzGlanz: 0.5, abd: '#383064', abdTop: '#6e68ac', abdD: '#171230', abdF: '#7ab4ec', abdB: '#3a3262', abdGlanz: 0.5, muster: 'sattel', hautArt: 'fels', hautMass: 1.5, hautKraft: 0.5, hautGlanz: 0.3,
  bein1: '#322b58', beinTop: '#6c66a8', beinD: '#141028', ring: '#7ab4ec', ringK: 0.55, beinGlanz: 0.45, haar: '#352e5c', haarTop: '#8a84c4', kiefer: '#1c1636', fang: '#d8e8ff', gift: '#cfe4ff', eye: '#e0d8ff',
  zusatz: (Q) => {
    spnKristalle3(Q, [[0.46, 0.08, 0.42, 0.075, 0.45], [0.34, 0.42, 0.26, 0.055, 0.2], [0.36, -0.4, 0.3, 0.06, 0.3], [0.58, -0.38, 0.32, 0.062, 0.7], [0.6, 0.5, 0.36, 0.066, 0.6], [0.72, 0.06, 0.34, 0.06, 1.0], [0.5, 0.92, 0.2, 0.046, 0.3], [0.48, -0.9, 0.22, 0.048, 0.4], [0.82, -0.4, 0.2, 0.04, 1.2], [0.84, 0.42, 0.18, 0.04, 1.2]].slice(0, Q.fern ? 7 : 10), SPN_KRI_BLAU3);
    spnKniekristalle3(Q, SPN_KRI_BLAU3);
    for (const [x, z, l] of [[0.0, 0.28, 0.14], [0.13, 0.2, 0.11], [-0.14, 0.18, 0.12]]) { const P = spnAuf3(Q.J, x, z, -0.01); if (!Q.fern) bqoKristall3(Q.A, P.p, P.n, l, 0.032, SPN_KRI_BLAU3, BQ3.chest, 3); }
  }
});
// Aschespinne: verkohlte Haut, in den Rissen glüht es
spnReg3('aschespinne', {
  h: 1.02, ab: { l: 1.02, b: 0.44, o: 0.39, u: 0.3, hoch: 0.12, q: 1.06, e: 0.78 }, dick: 1.05, haare: 0.4, leibhaare: 0.25, haarLang: 0.8, risse: 1, lava: '#ff7a2a', beulen: 0.035,
  panz: '#4c4640', panzTop: '#8a8278', panzD: '#1c1613', panzRand: '#6a6258', panzB: '#3c342e', abd: '#524a43', abdTop: '#928a80', abdD: '#1e1814', abdF: '#3a322c', abdB: '#443c34', hautArt: 'glutrisse', hautMass: 1.7, hautKraft: 0.85, muster: 'sattel',
  abdHaut: (v, k) => [1, 0.95 * hautStufe3(-0.35, 0.3, Math.sin(k * SPN_TAU))],
  bein1: '#4a443e', beinTop: '#8c847a', beinD: '#1c1613', ring: '#c0632c', ringK: 0.5, haar: '#3c342e', haarTop: '#b0a698', kiefer: '#241c18', fang: '#f0d0a0', gift: '#ff7a2a', eye: '#ffb04a'
});
// Mondspinne: silbergraues Fell, eine leuchtende Mondsichel auf dem Rücken
spnReg3('mondspinne', {
  h: 1.06, ab: { l: 1.04, b: 0.45, o: 0.41, u: 0.3, hoch: 0.14, q: 1.1, e: 0.78 }, haarLang: 1.25, leibhaare: 1.2,
  panz: '#56607a', panzTop: '#98a6c4', panzD: '#232a3c', panzRand: '#a8b8d8', panzB: '#4e566c', mitte: '#c0d0ec', abd: '#5c6680', abdTop: '#a4b2d0', abdD: '#28304a', abdF: '#3c4664', abdH: '#dce8ff', abdB: '#5c667e', muster: 'sattel',
  bein1: '#525c74', beinTop: '#a0aecc', beinD: '#222a3a', ring: '#ccdaf4', haar: '#6a7692', haarTop: '#e4eeff', kiefer: '#2a3246', fang: '#eef4ff', gift: '#bfe8ff', eye: '#bfe8ff',
  zusatz: (Q) => {
    spnBand3(Q.A, Q.id + ':mond', Q.L, (t) => { const a = -2.3 + 4.6 * t; return [0.48 + 0.165 * Math.cos(a), 0.46 * Math.sin(a) + 0.03]; }, (t) => 0.004 + 0.098 * Math.pow(Math.sin(Math.PI * t), 1.35), 24, '#dcf2ff', { rand: '#8accff' });
    for (const [v, w, r] of [[0.24, 0, 0.022], [0.3, 0.3, 0.015], [0.3, -0.3, 0.015], [0.8, 0.0, 0.018], [0.52, 0.02, 0.026]]) if (!Q.fern || r > 0.02) { const P = Q.L.auf(v, w, Q.fern ? 0.008 : 0); pointAt3(Q.A, ball(6), '#bfe8ff', P.p, P.n, { bone: BQ3.t2, s: [r * 1.2, r * 0.5, r * 1.2], mat: 'glow', noShadow: true, haut: 0 }); }
  }
});
// Glasspinne: heller, glatter Leib wie Glas; hinten stellt sich ein Fächer aus Glassplittern auf
const SPN_KRI_GLAS3 = { gem: '#9ab4ec', gemTop: '#ffffff', glow: '#e0f4ff' };
function spnFaecher3(Q, k, nr, C) {
  for (let i = 0; i < nr; i++) {
    const q = nr > 1 ? (i / (nr - 1)) * 2 - 1 : 0, P = Q.L.auf(0.72 - 0.07 * Math.abs(q), q * 0.95, -0.03), l = k * (0.52 - 0.17 * Math.abs(q));
    bqoKristall3(Q.A, P.p, [Math.sin(q * 1.15), Math.cos(q * 1.15) + 0.1, -0.62], l, 0.055 * k * (1 - 0.2 * Math.abs(q)), C, BQ3.t3, i);
  }
}
spnReg3('i_glasspinne', {
  h: 1.12, bein: 1.08, knie: 1.12, dick: 0.86, ab: { l: 0.96, b: 0.41, o: 0.38, u: 0.29, hoch: 0.13, q: 1.05, e: 0.74 }, haare: 0, leibhaare: 0,
  panz: '#5a6cb0', panzTop: '#b4c6f8', panzD: '#26306a', panzRand: '#d0e0ff', panzB: '#4a5a9a', panzGlanz: 0.85, panzHaut: 0.25, abd: '#6272ba', abdTop: '#c4d4ff', abdD: '#303c80', abdF: '#eaf6ff', abdH: '#ffffff', abdB: '#5a6ab0', abdGlanz: 0.85, abdHaut: () => 0.25, muster: 'winkel', hautArt: 'haut', hautKraft: 0.3, hautGlanz: 0.5,
  bein1: '#5868ac', beinTop: '#bccefc', beinD: '#26306a', ring: '#f0f8ff', ringK: 0.7, beinGlanz: 0.8, beinHaut: 0.2, haar: '#8a9ad8', haarTop: '#ffffff', kiefer: '#34408a', kieferHaut: 0.2, fang: '#f0f6ff', gift: '#ffffff', eye: '#e0d8ff',
  zusatz: (Q) => {
    spnFaecher3(Q, 1, Q.fern ? 5 : 7, SPN_KRI_GLAS3);
    spnKristalle3(Q, [[0.36, 0.3, 0.2, 0.04, 0.4], [0.4, -0.34, 0.24, 0.045, 0.4], [0.5, 0.04, 0.26, 0.05, 0.6]].slice(0, Q.fern ? 0 : 3), SPN_KRI_GLAS3);
    spnKniekristalle3(Q, SPN_KRI_GLAS3, 0.9);
  }
});

// --- Bosse ---------------------------------------------------------------------------------------------------------
function spnBoss3(b, id, C) {
  C.id = id;
  const r = spnSpinne3(b, id, C), res = bsRes3(id, r.rig, r.J, r.height, C.worldH);
  res.spn = r.spn;
  if (b.haut3) { const h = b.haut3; res.hautArt = h.art; res.litMat = () => hautMat3(h); }
  return res;
}
const BS_SPI_BOSS3 = {
  kind: 'quad', spider: true, melee: ['biss', 'hieb', 'maul'], blob: 2.2, dome: 1.55, deathPts: ['core', 'back', 'mouth', 'tail'],
  skyAt: 'sky', gait: 1.1, jawOpen: 0.55, hieb: SPN_HIEB3, gesten: SPN_GESTEN3, tod: { at: 0.7, dur: 1.05 }, anim: spnPost3
};
function spnBossReg3(id, C, D) {
  MON3_BUILD[id] = (b) => spnBoss3(b, id, C);
  BOSS3[id] = Object.assign({}, BS_SPI_BOSS3, { pts: spnPunkte3(C), ambient: bsAmb3(id, D.amb) }, D);
  delete BOSS3[id].amb;
}
// Eikokon: mit Fäden umsponnen, an den Leib geheftet
function spnKokon3(Q, i, v, w, s, C) {
  const P = Q.L.auf(v, w, s * 0.5), bone = v > 0.66 ? BQ3.t3 : BQ3.t2, Z = new THREE.Vector3(0, 0.12 * (i % 3 - 1), -1).normalize(), N = new THREE.Vector3(...P.n).addScaledVector(Z, -Z.dot(new THREE.Vector3(...P.n))).normalize(), X = new THREE.Vector3().crossVectors(N, Z);
  const M = new THREE.Matrix4().makeBasis(X, N, Z).scale(new THREE.Vector3(s, s * 0.92, s * 1.5)).setPosition(P.p[0], P.p[1], P.p[2]);
  Q.A(geo3('spn:kokon' + C.seide + C.seideD + GEO3_LOD, () => {
    const g = new THREE.SphereGeometry(1, Q.fern ? 9 : 18, Q.fern ? 6 : 14), p = g.attributes.position, cl = [], a = new THREE.Color(C.seide), d = new THREE.Color(C.seideD), c = new THREE.Color();
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k), w1 = Math.atan2(y, x), f = 0.5 + 0.5 * Math.sin(z * 17 + 2.2 * Math.sin(w1 * 2)), g1 = 0.5 + 0.5 * Math.sin(z * 13 - 3 * Math.cos(w1) + 1), q = 1 + 0.03 * f + 0.05 * (gdrRausch3(x * 2 + 5, y * 2, z * 2) - 0.5);
      p.setXYZ(k, x * q, y * q, z * q);
      c.copy(d).lerp(a, 0.25 + 0.45 * f + 0.3 * g1).multiplyScalar(0.8 + 0.24 * hautStufe3(-0.7, 0.7, y));
      cl.push(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b));
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    g.deleteAttribute('uv');
    g.computeVertexNormals();
    return g;
  }), null, { bone, m: M, haut: 0, ao: 0, shine: 0.12, noShadow: true, mat: 'face' });
  // Haltefäden
  if (!Q.fern) for (const q of [-1, 1]) {
    const e = Q.L.auf(Math.min(0.95, Math.max(0.1, v - q * 0.17)), w * (q > 0 ? 0.55 : 0.8), 0.004), a = [P.p[0] + Z.x * s * 1.3 * -q, P.p[1] + Z.y * s * 1.3 * -q + s * 0.2, P.p[2] + Z.z * s * 1.3 * -q];
    bkoZug3(Q.A, Q.id + ':faden' + i + q, [a, bsLerp3(a, e.p, 0.5), e.p], [0.016, 0.008, 0.012], 3, 4, { col: () => C.seide, gew: () => [[bone, 1]], haut: 0, noShadow: true, mat: 'face' });
  }
}
// Totenkopf auf dem Hinterleib, in Leuchtstrichen gezeichnet: Stirnbogen, Augenhöhlen, Nase, Zähne
function spnSchaedelbild3(Q, C) {
  const v0 = 0.5, sv = 0.2, sw = 0.6, band = (key, weg, breit, n) => spnBand3(Q.A, Q.id + ':bild:' + key, Q.L, weg, breit, n, C.bild, { rand: C.bildRand, ab: 0.012 });
  band('stirn', (t) => { const a = -0.55 + (Math.PI + 1.1) * t; return [v0 + sv * Math.sin(a) + 0.02, sw * Math.cos(a) * (Math.sin(a) < 0 ? 0.9 : 1)]; }, (t) => 0.012 + 0.03 * Math.pow(Math.sin(Math.PI * t), 0.6), 26);
  for (const sx of [1, -1]) {
    band('auge' + sx, (t) => [v0 + 0.075 - 0.13 * t, sx * (0.22 + 0.06 * Math.sin(t * 3))], (t) => 0.095 * Math.pow(Math.sin(Math.PI * (0.08 + 0.86 * t)), 0.7), 9);
    band('wange' + sx, (t) => [v0 - 0.085 - 0.1 * t, sx * (0.52 - 0.24 * t)], (t) => 0.026 * Math.sin(Math.PI * (0.15 + 0.75 * t)), 6);
    if (!Q.fern) band('nase' + sx, (t) => [v0 - 0.045 - 0.055 * t, sx * (0.03 + 0.035 * t)], (t) => 0.026 * Math.sin(Math.PI * (0.1 + 0.8 * t)), 5);
  }
  for (const [k, w] of [-0.22, -0.11, 0, 0.11, 0.22].entries()) if (!Q.fern || k % 2 === 0) band('zahn' + k, (t) => [v0 - 0.15 - 0.055 * t - 0.12 * w * w, w], () => (Q.fern ? 0.034 : 0.022), 3);
}
// Krone aus Chitinzacken: ein Bogen hinter dem Kopf, die mittleren am längsten
function spnKrone3(Q, C) {
  const nr = Q.fern ? 5 : 9;
  for (let k = 0; k < nr; k++) {
    const q = (k / (nr - 1)) * 2 - 1, P = spnAuf3(Q.J, 0.17 * q, 0.4 - 0.1 * q * q, -0.02), l = 0.34 - 0.17 * Math.abs(q) + (k % 2 ? -0.06 : 0), aus = [q * 0.5, 1, -0.32];
    const p = (u, v) => [P.p[0] + aus[0] * l * u, P.p[1] + aus[1] * l * u, P.p[2] + aus[2] * l * u + v];
    bkoZug3(Q.A, Q.id + ':krone' + k, [p(0, 0), p(0.35, -0.02), p(0.7, -0.01), p(1, 0.045)], [0.042, 0.034, 0.021, 0.003], 7, 7, { col: (v) => (v < 0.6 ? C.krone : mixColor(C.krone, C.kroneTop, (v - 0.6) / 0.4)), gew: () => [[BQ3.chest, 1]], haut: 0, shine: 0.7, noShadow: true, zu: 1 });
  }
  const M = spnAuf3(Q.J, 0, 0.46, 0.0);
  pointAt3(Q.A, mkrKuppel3('spn:stein', 1.7, Q.fern ? 3 : 6, Q.fern ? 7 : 12, (x, y, z) => [x, z, -y], (f, a) => (f > 1.3 ? C.bildRand : f > 0.5 || Math.sin(a) < 0.2 ? C.bild : '#ffffff')), null, M.p, M.n, { bone: BQ3.chest, s: [0.045, 0.034, 0.06], mat: 'glow', noShadow: true, haut: 0 });
}
// Spinnenkönigin (Spinnenhöhle): violettschwarz, Chitinkrone, leuchtender Totenkopf, Eikokons in Spinnseide
const SPN_KOENIGIN3 = {
  worldH: 3.2, hoch: 0.72, knie: 1.12, dick: 1.12, ab: { l: 1.34, b: 0.6, o: 0.54, u: 0.4, hoch: 0.2, q: 1.1, e: 0.74 }, kieferK: 1.18, zahnL: 1.35, haare: 0.8, leibhaare: 0.7, haarLang: 0.9,
  panz: '#3a2648', panzTop: '#7a5a94', panzD: '#140c1c', panzRand: '#8a5ab0', panzB: '#2e1e3a', panzGlanz: 0.4, abd: '#42285a', abdTop: '#8a62ac', abdD: '#170c22', abdF: '#6a3f8c', abdH: '#b48cd8', abdB: '#3a2450', abdGlanz: 0.4, muster: 'sattel', hautKraft: 0.4,
  bein1: '#33213f', beinTop: '#7a5c90', beinD: '#120a18', ring: '#b48cff', ringK: 0.75, haar: '#33203e', haarTop: '#a884c8', kiefer: '#20132a', kieferTop: '#5a3c70', fang: '#e8dcc0', gift: '#c6f08a', eye: '#ff4ad8',
  bild: '#d49aff', bildRand: '#8a3ad0', krone: '#24142e', kroneTop: '#d8a8ff', seide: '#f0ecf6', seideD: '#a89cba',
  zusatz: (Q) => {
    const C = Q.C;
    spnSchaedelbild3(Q, C);
    spnKrone3(Q, C);
    [[0.62, 1.28, 0.15], [0.78, 0.98, 0.12], [0.66, -1.24, 0.16], [0.82, -0.86, 0.11], [0.42, 1.42, 0.11]].slice(0, Q.fern ? 4 : 5).forEach(([v, w, r], i) => spnKokon3(Q, i, v, w, r, C));
    spnBeindornen3(Q, '#2a1834', '#b48cd8', { l: 0.9 });
  }
};
spnBossReg3('spinnenkoenigin', SPN_KOENIGIN3, {
  fx: 'brut', emi: [0.06, 0.02, 0.08],
  // Gift tropft von den Zähnen, violetter Brutnebel am Boden, Funken aus der Krone
  amb: [{ k: 'drip', at: 'mouth', n: 3, sp: 0.9, r: 0.08, s: 0.12, col: '#c6f08a' }, { k: 'ground', n: 4, sp: 0.25, r: 1.8, col: '#2a1438', op: 0.3, s: 1.2 }, { k: 'rise', at: 'crown', n: 3, sp: 0.6, r: 0.2, h: 1.0, s: 0.14 }]
});
// Glimra, die Splitterweberin (Spiegelgruft): Leib wie Spiegelglas, ein doppelter Fächer aus Kristallen, leuchtende Bruchlinien
const SPN_KRI_GLIMRA3 = { gem: '#a8c0ff', gemTop: '#ffffff', glow: '#e8f6ff' };
const SPN_GLIMRA3 = {
  worldH: 2.6, bein: 1.12, knie: 1.2, dick: 0.84, ab: { l: 1.12, b: 0.46, o: 0.43, u: 0.32, hoch: 0.16, q: 1.05, e: 0.72 }, zahnL: 1.2, haare: 0, leibhaare: 0,
  panz: '#6474c0', panzTop: '#c4d4ff', panzD: '#28326e', panzRand: '#e0ecff', panzB: '#5262a8', panzGlanz: 0.95, panzHaut: 0.2, abd: '#7082cc', abdTop: '#dce8ff', abdD: '#36448e', abdF: '#f0f8ff', abdB: '#6070b8', abdGlanz: 0.95, abdHaut: () => 0.2, muster: 'sattel', hautArt: 'haut', hautKraft: 0.28, hautGlanz: 0.6,
  bein1: '#6070ba', beinTop: '#ccdaff', beinD: '#2a3472', ring: '#ffffff', ringK: 0.8, beinGlanz: 0.9, beinHaut: 0.15, haar: '#8a9ad8', haarTop: '#ffffff', kiefer: '#3a4896', kieferHaut: 0.15, fang: '#f0f6ff', gift: '#ffffff', eye: '#e8f6ff',
  zusatz: (Q) => {
    spnFaecher3(Q, 1.35, Q.fern ? 5 : 9, SPN_KRI_GLIMRA3);
    spnKristalle3(Q, [[0.52, 0.0, 0.42, 0.07, 0.55], [0.46, 0.45, 0.34, 0.058, 0.4], [0.46, -0.45, 0.34, 0.058, 0.4], [0.34, 0.2, 0.24, 0.045, 0.35], [0.34, -0.2, 0.24, 0.045, 0.35], [0.56, 0.95, 0.22, 0.045, 0.5], [0.56, -0.95, 0.22, 0.045, 0.5]].slice(0, Q.fern ? 3 : 7), SPN_KRI_GLIMRA3);
    spnKniekristalle3(Q, SPN_KRI_GLIMRA3, 1.25);
    // Kristallkamm auf dem Vorderleib
    for (const [x, z, l] of [[0, 0.4, 0.22], [0.09, 0.36, 0.16], [-0.09, 0.36, 0.16], [0.17, 0.28, 0.11], [-0.17, 0.28, 0.11]].slice(0, Q.fern ? 3 : 5)) { const P = spnAuf3(Q.J, x, z, -0.015); bqoKristall3(Q.A, P.p, [P.n[0] * 1.2, 1, -0.35], l, 0.036, SPN_KRI_GLIMRA3, BQ3.chest, 1); }
    // Bruchlinien im Glas
    for (const [i, w, a] of [[0, 0.55, 0.12], [1, -0.6, 0.1], [2, 1.05, 0.08], [3, -1.1, 0.09]]) spnBand3(Q.A, Q.id + ':bruch' + i, Q.L, (t) => [0.16 + 0.58 * t, w * Math.sin(Math.PI * (0.25 + 0.5 * t)) + a * (Math.abs(((t * 5 + i * 0.4) % 2) - 1) - 0.5) * 2], (t) => 0.016 * Math.sin(Math.PI * (0.08 + 0.84 * t)), 20, '#ffffff', { rand: '#c8dcff' });
  }
};
spnBossReg3('glimra', SPN_GLIMRA3, {
  fx: 'spiegel', emi: [0.05, 0.06, 0.12], gait: 1.3,
  // Glassplitter kreisen, Lichtfunken auf dem Hinterleib
  amb: [{ k: 'orbit', n: 4, R: 1.5, tex: 'shard' }, { k: 'rise', at: 'back', n: 3, sp: 0.5, r: 0.4, h: 1.0, s: 0.14 }]
});
// Kragg, die Riffspinne (Gezeitengrotte): harter, stacheliger Panzer in Korallenrot wie eine Seespinne, darauf wachsen
// Korallen, Muscheln und Seepocken; Perlmutt auf dem Hinterleib
const SPN_KRAGG3 = {
  worldH: 2.8, bein: 1.04, knie: 1.1, dick: 1.02, ab: { l: 0.96, b: 0.5, o: 0.42, u: 0.3, hoch: 0.12, q: 1.02, e: 0.62 }, beulen: 0.05, kieferK: 1.1, haare: 0.2, leibhaare: 0,
  beinR: [0.07, 0.1, 0.082, 0.108, 0.082, 0.086, 0.062, 0.066, 0.05, 0.05, 0.036, 0.006],
  panz: '#c4512c', panzTop: '#f09468', panzD: '#5a1f0e', panzRand: '#ffc8a0', panzB: '#b86a48', panzGlanz: 0.5, abd: '#c85832', abdTop: '#ff9c70', abdD: '#6a2612', abdF: '#ffd0b0', abdH: '#ffe8d8', abdB: '#d08a68', abdGlanz: 0.5, muster: 'tupfen', hautArt: 'fels', hautMass: 1.9, hautKraft: 0.5, hautGlanz: 0.25,
  bein1: '#c04c28', beinTop: '#f8946a', beinD: '#6a2612', ring: '#ffd8bc', ringK: 0.7, beinGlanz: 0.45, haar: '#a85a3c', haarTop: '#ffd8bc', kiefer: '#8a3218', kieferTop: '#e07a50', fang: '#f4e8d8', gift: '#5fe8d8', eye: '#4af0e0', eyeD: '#06222a',
  pocke: '#c8c0b0', pockeTop: '#f4eee0', pockeD: '#4a4038', koralle: '#e86a8a', koralleTop: '#ffd0dc', schale: '#d8b8c8', schaleTop: '#fff4f0',
  zusatz: (Q) => {
    const C = Q.C, A = Q.A, L = Q.L, J = Q.J;
    // Stacheln rund um Panzer und Hinterleib
    spnDorn3(A, Q.id + ':rand', (neu) => {
      for (const sx of [1, -1]) {
        for (const [z, l] of [[0.46, 0.13], [0.33, 0.15], [0.18, 0.16], [0.03, 0.13]]) { const P = spnAuf3(J, sx * mkrTab3(SPN_PANZER3, z, 1) * 0.86, z, -0.02); neu(P.p, [sx * 1, 0.75, 0.2], l, 0.03, [[BQ3.chest, 1]], 0.8); }
        for (const [v, l] of [[0.24, 0.13], [0.38, 0.17], [0.52, 0.18], [0.66, 0.16], [0.8, 0.13]]) { const P = L.auf(v, sx * 1.12, -0.03); neu(P.p, [P.n[0], P.n[1] + 0.25, P.n[2] - 0.35], l, 0.036, L.gew(0, P.p[1], P.p[2]), 0.8); }
      }
      if (!Q.fern) for (const [v, w, l] of [[0.3, 0.3, 0.07], [0.32, -0.42, 0.08], [0.6, 0.62, 0.08], [0.74, -0.5, 0.08], [0.86, 0.1, 0.1]]) { const P = L.auf(v, w, -0.02); neu(P.p, P.n, l, 0.024, L.gew(0, P.p[1], P.p[2]), 0.6); }
    }, '#b0502c', '#ffe0c8');
    spnBeindornen3(Q, '#a84a28', '#ffe0c8', { l: 1.05, r: 1.25 });
    [[0.4, 0.42, 0.3], [0.62, -0.36, 0.36], [0.72, 0.4, 0.25]].forEach(([v, w, s], i) => spnKoralle3(A, Q.id, L.auf(v, w, -0.01), s, C, v > 0.66 ? BQ3.t3 : BQ3.t2, i));
    [[0.46, -0.05, 0.16], [0.34, -0.52, 0.13], [0.58, 0.16, 0.12], [0.8, -0.1, 0.12]].forEach(([v, w, s], i) => { const P = L.auf(v, w, 0.0); gmoMuschel3(A, P.p, P.n, s, C, v > 0.66 ? BQ3.t3 : BQ3.t2, i); });
    const po = [[0.28, 0.75, 0.05], [0.52, 0.82, 0.06], [0.5, 0.98, 0.04], [0.48, -0.86, 0.055], [0.7, -0.8, 0.045], [0.28, 0.02, 0.04]].map(([v, w, r]) => [L.auf(v, w, -0.004), r, v > 0.66 ? BQ3.t3 : BQ3.t2]);
    po.push([spnAuf3(J, 0.16, 0.12, -0.004), 0.042, BQ3.chest], [spnAuf3(J, -0.19, 0.2, -0.004), 0.05, BQ3.chest], [spnAuf3(J, -0.12, 0.05, -0.004), 0.036, BQ3.chest]);
    spnPocken3(A, Q.fern ? po.slice(1, 5) : po, C);
  }
};
spnBossReg3('kragg', SPN_KRAGG3, {
  fx: 'gezeiten', emi: [0.06, 0.04, 0.03], gait: 1.2,
  amb: [{ k: 'drip', at: 'mouth', n: 3, sp: 0.8, r: 0.1, s: 0.12, col: '#bff8f0' }, { k: 'rise', at: 'back', n: 4, sp: 0.5, r: 0.6, h: 1.4, s: 0.12, col: '#e8fffc' }]
});
