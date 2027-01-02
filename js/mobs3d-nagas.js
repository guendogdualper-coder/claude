'use strict';
// ============================================================================================================
// Nagas in 3D (seit 16.82): Naga-Krieger, Naga-Priesterin, Brandungsnaga, Moornaga, Moorseherin
//
// Der Leib ist wie bei den Naga-Bossen ein Stück von der Schwanzspitze bis zum Hals (bnaLeib3, js/bosse3d-naga.js). Am Boden
// kriecht er aber wie bei den Schlangen genau durch seine Spur (mkrLeibAmBoden3, js/mobs3d-kriecher.js) und legt sich im
// Stand in Schleifen. Krieger tragen einen Schlangenkopf mit Haube oder Flossen, Priesterinnen ein Frauengesicht unter der
// Kobrahaube. Dreizack und Stab haben einen eigenen Knochen: Die Pose gibt vor, wo die Waffe ist, beide Arme greifen danach.
// Bis 16.81: Rohr mit aufgestecktem Oberkörper, Puppenkopf, Waffe starr an der Hand.
//
// Plan C (mnaReg3): art 'w' Frau oder 'm' Krieger, Farben wie bei den Schlangen (grund, grundTop, dunkel, muster, rand,
// bauch), dazu haut/hautTop, metall/metallD, holz, glow; haube, flosse, moos, waffe, zusatz(Q)
// ============================================================================================================
// Leib am Boden: [Anteil der Länge ab der Kontaktstelle, halbe Breite, Bauch, Rücken]
const MNA_BODEN3 = [[0.04, 0.203, 0.158, 0.198], [0.16, 0.195, 0.151, 0.189], [0.3, 0.178, 0.138, 0.173], [0.44, 0.154, 0.12, 0.15], [0.58, 0.125, 0.098, 0.122], [0.72, 0.092, 0.073, 0.09], [0.84, 0.058, 0.046, 0.058], [0.93, 0.03, 0.024, 0.03], [1, 0.006, 0.005, 0.006]];
const MNA_LANG = 2.6, MNA_GL = 12, MNA_Z = -0.06;
// Bogen vom Boden zur Hüfte und der Rumpf darüber: [x, y, z, halbe Breite, Bauch, Rücken]
const MNA_STEIG3 = [[0, 0.205, 0.05, 0.207, 0.172, 0.203], [0, 0.29, 0.2, 0.205, 0.184, 0.2], [0, 0.43, 0.262, 0.197, 0.186, 0.192], [0, 0.61, 0.215, 0.19, 0.18, 0.182], [0, 0.79, 0.125, 0.187, 0.17, 0.173], [0, 0.95, 0.045, 0.196, 0.162, 0.167]];
const MNA_RUMPF3 = {
  w: [[0, 1.08, 0.005, 0.2, 0.154, 0.16], [0, 1.18, 0.004, 0.18, 0.138, 0.142], [0, 1.28, 0.012, 0.151, 0.119, 0.117], [0, 1.38, 0.021, 0.147, 0.113, 0.105], [0, 1.5, 0.03, 0.173, 0.136, 0.115], [0, 1.62, 0.036, 0.197, 0.136, 0.126], [0, 1.72, 0.036, 0.2, 0.107, 0.118], [0, 1.8, 0.037, 0.155, 0.084, 0.095], [0, 1.87, 0.041, 0.082, 0.067, 0.071]],
  // Krieger: breite Brust, der Hals geht ohne Absatz in den Schlangenkopf über
  m: [[0, 1.08, 0.005, 0.207, 0.16, 0.166], [0, 1.18, 0.004, 0.192, 0.148, 0.152], [0, 1.28, 0.008, 0.178, 0.136, 0.136], [0, 1.38, 0.014, 0.186, 0.137, 0.135], [0, 1.5, 0.02, 0.222, 0.152, 0.148], [0, 1.62, 0.02, 0.252, 0.158, 0.16], [0, 1.72, 0.014, 0.25, 0.13, 0.152], [0, 1.8, 0.012, 0.18, 0.106, 0.124], [0, 1.87, 0.02, 0.122, 0.092, 0.1], [0, 1.94, 0.034, 0.1, 0.082, 0.086], [0, 2.0, 0.06, 0.09, 0.074, 0.075], [0, 2.035, 0.1, 0.082, 0.066, 0.064]]
};
const MNA_KOPF3 = [0, 2.035, 0.085]; // Nacken der Krieger, dort sitzt der Kopf
const _mnaG = {};
// Skelett, Weg des Leibs und Kette der Gelenke am Boden. Nummern 0 … 24 wie bei den Naga-Bossen (BN3), n0 … n6 aber mit der
// Wurzel als Elternknochen; danach die übrigen Schwanzglieder, die Waffe, Zunge und Giftzähne
function mnaGestell3(art) {
  if (_mnaG[art]) return _mnaG[art];
  const L = MNA_LANG, n = MNA_GL, s = Array.from({ length: n }, (_, j) => (j * L) / n), hoehe = (d) => mkrTab3(MNA_BODEN3, d / L, 2) + 0.022;
  const weg = MNA_BODEN3.map(([t, w, f, k]) => [0, f + 0.022, MNA_Z - t * L, w, f, k]).reverse().concat(MNA_STEIG3, MNA_RUMPF3[art]);
  const coil = [];
  for (let i = 0; i < 7; i++) coil.push([0, hoehe(s[6 - i]), MNA_Z - s[6 - i]]);
  coil.push([0, 0.66, 0.2], [0, 1.1, 0]);
  const J = Object.assign({}, BS_NAGA_J3, { coil }, art === 'm' ? { shX: 0.292, shY: 1.77, upper: 0.4, fore: 0.355, headY: MNA_KOPF3[1], headZ: MNA_KOPF3[2] } : null), { rig, P } = bsNagaRig3(J);
  for (let i = 1; i < 8; i++) rig[i].parent = 0;
  const kn = [];
  for (let j = 0; j < n; j++) { if (j < 7) kn.push(BN3.n6 - j); else { kn.push(rig.length); rig.push({ pos: [0, hoehe(s[j]), MNA_Z - s[j]], parent: 0 }); } }
  const G = bsLerp3(P[-1].W, P[-1].Hd, 0.5), G2 = bsLerp3(P[1].W, P[1].Hd, 0.5), waffe = rig.length;
  rig.push({ pos: G, parent: 0 });
  const K = { s, l: s.map(() => L / n), g: 0, n, L, kopf: BN3.head, kn, waffe, griff: G, griff2: G2, y: s.map(hoehe) };
  if (art === 'm') { K.zunge = rig.length; rig.push({ pos: MNA_KOPF3, parent: BN3.head }); K.zahn = rig.length; rig.push({ pos: MNA_KOPF3, parent: BN3.head }); }
  // Gewichte: am Boden wie bei den Schlangen (jedes Gelenk trägt an seiner Stelle allein), darüber wie bei den Bossen
  const W = bnaWegAus3(weg, J, (Q) => {
    const sc = Q.G[6], ob = [BN3.n7, BN3.pelvis, BN3.spine, BN3.chest, BN3.neck], g = [sc].concat(Q.G.slice(7));
    return {
      sBo: sc + 0.02, sHo: Q.G[7] - 0.35,
      gew(x) {
        const d = sc - x;
        if (d >= 0) { let j = 0; while (j < n - 1 && d > s[j + 1]) j++; if (j >= n - 1) return [[kn[n - 1], 1]]; const t = (d - s[j]) / (s[j + 1] - s[j]); return [[kn[j], 1 - t], [kn[j + 1], t]]; }
        if (d > -0.36) { const t = hautStufe3(0, 0.36, -d); return [[BN3.n6, 1 - t], [BN3.n7, t]]; }
        let j = 0;
        while (j < 4 && x > g[j + 1]) j++;
        const a = g[j], b = j < 4 ? g[j + 1] : Q.L + 0.2, r = Math.max(0, Math.min(1, (x - a) / (b - a)));
        if (r < 0.5) { const q = j ? 0.5 * (1 - hautStufe3(0, 0.5, r)) : 0; return [[ob[j], 1 - q], [ob[Math.max(0, j - 1)], q]]; }
        const q = j < 4 ? 0.5 * hautStufe3(0.5, 1, r) : 0;
        return [[ob[j], 1 - q], [ob[Math.min(4, j + 1)], q]];
      }
    };
  });
  return (_mnaG[art] = { art, J, rig, P, W, K, T: weg.filter((p) => p[1] > 0.9).map((p) => p.slice(1)) });
}
// Schaft längs z durch den Griffpunkt G, dazu Bänder
function mnaSchaft3(A, id, G, wb, C, z0, z1, r) {
  const um = () => [[wb, 1]], hell = lighter(C.holz, 0.4);
  bkoZug3(A, id + ':schaft', [[G[0], G[1], G[2] + z0], [G[0], G[1], G[2] + (z0 + z1) / 2], [G[0], G[1], G[2] + z1]], (v) => r * (1 + 0.07 * Math.sin(v * 90)) * (v < 0.02 ? 0.55 : 1), 22, 7, { col: (v, a) => (Math.abs(v - 0.44) < 0.05 ? mixColor(C.metallD, C.holz, 0.5 + 0.5 * Math.sin(v * 420)) : mixColor(C.holz, hell, 0.5 + 0.5 * Math.sin(a + v * 60))), gew: um, haut: 0, schatten: [3, 4], zu: 1 });
}
// Dreizack: metallene Zinken mit Lanzenspitzen, aus Knochen (C.knochen) mit Lederwicklung oder mit Korallen am Hals (C.koralle)
function mnaDreizack3(A, id, G, wb, C) {
  const um = () => [[wb, 1]], p = (x, y, z) => [G[0] + x, G[1] + y, G[2] + z], fern = GEO3_LOD < 1, kno = C.knochen;
  mnaSchaft3(A, id, G, wb, C, -1.02, 0.98, 0.02);
  const farbe = kno ? (v, a) => mixColor(kno, darker(kno, 0.42), 0.35 + 0.3 * Math.sin(a * 2 + v * 9) + 0.3 * (1 - v)) : (v, a) => mixColor(C.metallD, v > 0.55 ? lighter(C.metall, 0.25) : C.metall, 0.55 + 0.45 * Math.sin(a + 0.8));
  const me = { gew: um, haut: 0, shine: kno ? 0.25 : 1, col: farbe, schatten: [5, 4] };
  const spitz = kno ? (r) => (v) => r * Math.pow(1 - v, 0.7) * (1 + 0.1 * Math.sin(v * 17)) + 0.0015 : (r) => (v) => r * (v < 0.55 ? 0.72 - 0.2 * v : v < 0.68 ? 0.61 + 0.62 * hautStufe3(0.55, 0.68, v) : 1.23 * Math.pow(Math.max(0, (1 - v) / 0.32), 0.85)) + 0.001;
  bkoZug3(A, id + ':mitte', [p(0, 0, 0.92), p(0, 0, 1.12), p(0, 0, 1.28), p(0, 0, 1.46)], spitz(0.03), 14, 7, Object.assign({ platt: kno ? 1 : 0.62 }, me));
  for (const s of [-1, 1]) bkoZug3(A, id + ':zinke' + s, [p(0, 0, 0.97), p(s * 0.07, 0, 0.965), p(s * 0.132, 0, 1.03), p(s * 0.128, 0, 1.15), p(s * (kno ? 0.12 : 0.138), 0, 1.25), p(s * (kno ? 0.1 : 0.152), 0, 1.38)], spitz(0.026), 16, 7, me);
  if (kno) bkoZug3(A, id + ':wickel', [p(0, 0, 0.86), p(0, 0, 0.94), p(0, 0, 1.01)], (v) => 0.034 + 0.005 * Math.sin(v * 44), fern ? 4 : 12, 7, { col: (v) => mixColor(C.metallD, C.holz, 0.5 + 0.5 * Math.sin(v * 44)), gew: um, haut: 0, noShadow: true });
  else for (const z of fern ? [0.97] : [-1.0, 0.9, 0.97]) A(cyl3(1, 1, 1, fern ? 6 : 10), C.metall, { bone: wb, p: p(0, 0, z), r: [Math.PI / 2, 0, 0], s: [0.03, 0.032, 0.03], shine: 1, haut: 0, noShadow: true });
  if (C.koralle && !fern) [[0.8, 0.4, 0.12], [0.84, 2.4, 0.1], [0.74, 4.2, 0.085], [0.7, 5.6, 0.07]].forEach(([z, w, l], i) => { const x = Math.cos(w), y = Math.sin(w); bkoZug3(A, id + ':koralle' + i, [p(x * 0.012, y * 0.012, z), p(x * l * 0.6, y * l * 0.6, z + l * 0.35), p(x * l * 0.9 + 0.01, y * l * 0.8, z + l)], (v) => 0.013 * (1 - 0.6 * v) * (1 + 0.25 * Math.sin(v * 21 + i)), 6, 5, { col: (v) => mixColor(C.koralle, lighter(C.koralle, 0.45), v), gew: um, haut: 0, noShadow: true, zu: 1, mat: 'face' }); });
}
// Stab: goldene Schlange um den Schaft, die den Kristall hält, oder (C.wurzel) Wurzelholz mit Leuchtkugel und Pilzen
function mnaStab3(A, id, G, wb, C) {
  const um = () => [[wb, 1]], p = (x, y, z) => [G[0] + x, G[1] + y, G[2] + z], fern = GEO3_LOD < 1;
  if (C.wurzel) {
    const rinde = (v, a) => mixColor(darker(C.holz, 0.25), lighter(C.holz, 0.35), 0.5 + 0.5 * Math.sin(a * 3 + v * 9));
    bkoZug3(A, id + ':wurzelstab', [p(0.012, 0.012, -1.02), p(-0.01, 0.006, -0.5), p(0, 0, 0), p(-0.014, -0.01, 0.42), p(0.012, 0.004, 0.78), p(0, 0, 0.9)], (v) => 0.022 * (1 + 0.14 * Math.sin(v * 47)) * (0.75 + 0.4 * v) * (v < 0.02 ? 0.3 : 1), 24, 7, { col: rinde, gew: um, haut: 0, schatten: [5, 4] });
    for (let i = 0; i < 3; i++) { const w = (i / 3) * MKR_TAU + 0.5, x = Math.cos(w), y = Math.sin(w); bkoZug3(A, id + ':finger' + i, [p(x * 0.01, y * 0.01, 0.86), p(x * 0.075, y * 0.075, 0.93), p(x * 0.1, y * 0.1, 1.05), p(x * 0.055, y * 0.055, 1.19), p(x * 0.012, y * 0.012, 1.25)], (v) => 0.016 * (1 - 0.7 * v) + 0.002, 10, 5, { col: rinde, gew: um, haut: 0, schatten: [4, 3] }); }
    A(ball(fern ? 6 : 10), C.glow, { bone: wb, p: p(0, 0, 1.05), s: [0.052, 0.052, 0.06], mat: 'glow', noShadow: true });
    if (!fern) for (const [z, w, r] of [[0.62, 1.2, 0.02], [0.7, 1.9, 0.015], [0.36, 4, 0.017]]) bnaPilz3(A, p(Math.cos(w) * 0.018, Math.sin(w) * 0.018, z), [Math.cos(w), Math.sin(w), 0.4], r, { glow: C.glow, bone: '#c8c0a0' }, wb);
    return;
  }
  mnaSchaft3(A, id, G, wb, C, -1.02, 0.86, 0.018);
  const win = (t) => { const w = 0.6 + t * 9.5, r = 0.03 + 0.045 * hautStufe3(0.72, 1, t); return p(Math.cos(w) * r, Math.sin(w) * r, 0.3 + 0.72 * t); };
  const S = Array.from({ length: 15 }, (_, i) => win(i / 14)), e = S[14];
  S.push(p((e[0] - G[0]) * 1.1, (e[1] - G[1]) * 1.1, 1.1), p((e[0] - G[0]) * 0.55, (e[1] - G[1]) * 0.55, 1.19));
  bkoZug3(A, id + ':schlange', S, (v) => 0.0155 * Math.min(1, 0.35 + v * 5) * (v > 0.955 ? 1.5 * (1 - (v - 0.955) / 0.07) : 1), 44, 6, { col: (v, a) => mixColor(C.metallD, lighter(C.metall, 0.15), 0.5 + 0.5 * Math.sin(a * 2 + v * 60)), gew: um, haut: 0, shine: 1, schatten: [14, 3] });
  const k = geo3('mna:kristall', () => { const g = bsOcta3 ? bsOcta3().clone() : new THREE.OctahedronGeometry(1); return g; });
  A(k, C.glow, { bone: wb, p: p(0, 0, 1.03), r: [Math.PI / 2, 0, 0.4], s: [0.045, 0.1, 0.045], mat: 'glow', noShadow: true });
}
// Arm in einem Stück mit gemalter Armschiene
function mnaArme3(A, id, C, N, H, dk) {
  const { P } = N, mt = C.metall, md = C.metallD;
  for (const sx of [-1, 1]) {
    const [ub, fb, hd] = bsArmB3(sx), Q = P[sx], hs = H[sx > 0 ? 0 : 1], vE = 0.545, vW = 0.965, schiene = (v) => (C.schiene ? bwStufe(0.655, 0.67, v) * (1 - bwStufe(0.885, 0.9, v)) : 0);
    bkoZug3(A, id + ':arm' + sx, [[Q.S[0] - sx * 0.095, Q.S[1] - 0.012, Q.S[2]], [Q.S[0] - sx * 0.03, Q.S[1] - 0.004, Q.S[2]], [Q.S[0] + sx * 0.014, Q.S[1] - 0.05, Q.S[2] - 0.002], bsLerp3(Q.S, Q.E, 0.42), bsLerp3(Q.S, Q.E, 0.8), Q.E, bsLerp3(Q.E, Q.W, 0.3), bsLerp3(Q.E, Q.W, 0.7), Q.W, bsLerp3(Q.W, Q.Hd, 0.14)],
      (v) => BNA_ARM3(v) * dk + 0.008 * schiene(v), 26, 9, {
        col: (v, a) => {
          const s = schiene(v), z = Math.abs(((v * 10 + 0.25 * Math.sin(a * 2)) % 1) - 0.5), kante = Math.min(Math.abs(v - 0.68), Math.abs(v - 0.875)) < 0.018;
          const h = mixColor(z < 0.13 ? C.dunkel : mixColor(C.grund, C.grundTop, 0.5 + 0.5 * Math.sin(a)), mixColor(C.haut || C.grund, C.hautTop || C.grundTop, 0.4 + 0.4 * Math.sin(a)), hautStufe3(0.2, 0.44, v) * (C.haut ? 1 : 0.6));
          return s > 0.4 ? mixColor(kante ? lighter(mt, 0.25) : md, mt, 0.45 + 0.45 * Math.sin(a * 2)) : h;
        },
        gew: (v) => { const s = 0.72 * (1 - hautStufe3(0.04, 0.22, v)), e = hautStufe3(vE - 0.07, vE + 0.07, v), h = 0.6 * hautStufe3(vW - 0.1, 1, v); return [[hs, s], [ub, (1 - s) * (1 - e)], [fb, (1 - s) * e * (1 - h)], [hd, (1 - s) * e * h]]; }, haut: 0.75, shine: 0.3, schatten: [8, 5]
      });
    const HC = { skin: C.haut || C.grund, skinTop: C.hautTop || C.grundTop, skinD: C.dunkel, nagel: C.kralle };
    bkoHand3(A, sx, P, 0.05 * dk, C.stab && sx > 0 ? 'hand' : 'faust', HC, { claw: C.kralle, clawL: 0.03 });
  }
}
// Gewichte am Rumpf (BN3): Rücken, Brust, halbe Schultern
const _mnaT = [[BN3.spine, 0], [BN3.chest, 0], [23, 0]];
function mnaRumpfGew3(p, shX) {
  const t = hautStufe3(1.34, 1.6, p[1]), h = 0.6 * hautStufe3(0.5, 1, Math.abs(p[0]) / shX) * hautStufe3(1.6, 1.74, p[1]);
  _mnaT[0][1] = 1 - t; _mnaT[1][1] = t - h; _mnaT[2][0] = p[0] > 0 ? 23 : 24; _mnaT[2][1] = h;
  return _mnaT;
}
// Kragen und Schurz aus überlappenden Schuppenplatten: reihen = [[y, Neigung nach außen, Länge, Breite, Zahl, k]…]
function mnaPlatten3(A, id, name, N, reihen, F, gew, o = {}) {
  const T = N.T, fern = GEO3_LOD < 1, auf = (a, y, k) => { const ca = Math.cos(a), f = bkoStuetz3(T, y, 3), h = bkoStuetz3(T, y, 4); return [Math.sin(a) * bkoStuetz3(T, y, 2) * k, y, bkoStuetz3(T, y, 1) + ca * (h + (f - h) * hautStufe3(0.25, 0.75, 0.5 + 0.5 * ca)) * k]; };
  bgwGefieder3(A, 'mna:' + id + ':' + name, (E) => {
    reihen.forEach(([y, aus, l, b, z, k], r) => {
      const n = fern ? Math.ceil(z * 0.6) : z;
      for (let i = 0; i < n; i++) {
        const a = ((i + (r % 2) * 0.5) / n) * MKR_TAU, ca = Math.cos(a), sa = Math.sin(a), q = auf(a, y - (o.vorn || 0) * Math.max(0, ca) ** 2 + (o.seite || 0) * sa * sa, k), z1 = 0.92 + 0.16 * bkoZufall3(i * 3 + r * 17);
        const vo = o.lang ? 1 + o.lang * Math.pow(Math.abs(ca), 6) : 1, d = o.richtung ? o.richtung(sa, ca, r) : [sa * aus, -1, ca * aus * 0.8];
        bgwFeder3(E, q, d, [sa, 0.35, ca], l * z1 * vo, b * (fern ? 1.5 : 1), { m: 3, zwei: o.zwei || 0, spitz: o.spitz == null ? 0.35 : o.spitz, krumm: o.krumm == null ? 0.1 : o.krumm, farbe: bgwFederFarbe3(F[r % F.length], z1, 0.7, 0.55), gew: () => gew(q), glanz: o.glanz == null ? 0.8 : o.glanz });
      }
    });
  });
}
// Schlangenkopf mit Haube oder Ohrflossen (Krieger)
function mnaKopfM3(Q) {
  const { R0, id, C, N } = Q, K = N.K, rig = Q.rig, at = MNA_KOPF3, KO = MKR_KOPF3[C.kopf], b = C.kopfB, l = C.kopfL, y = (v) => mkrTab3(KO.rows, v, 3) * b;
  rig[BN3.jaw] = { pos: [0, at[1] + y(0.14), at[2] + 0.14 * l], parent: BN3.head };
  rig[K.zunge] = { pos: [0, at[1] + y(0.9), at[2] + 0.86 * l], parent: BN3.head };
  rig[K.zahn] = { pos: [0, at[1] + y(0.84) + 0.14 * b, at[2] + 0.84 * l], parent: BN3.head };
  Q.ort = mkrKopf3(R0, id, C, at, { kn: { kopf: BN3.head, kiefer: BN3.jaw, zunge: K.zunge, zahn: C.zaehne ? 0 : K.zahn } });
  if (C.flosse) mnaOhrflossen3(Q);
  if (!C.haube) return;
  // Haube um den Hals: am Hinterkopf schmal, breit über den Schultern, läuft auf dem Rücken aus
  const H = C.haube, y1 = 2.1, breit = mkrHaubenForm3(H), T = N.T, hz = [[BN3.neck, 0], [BN3.chest, 0], [BN3.hoodL, 0]];
  const gewP = (x, yy, w) => { const e = Math.min(1, Math.abs(x) / Math.max(0.02, w)), t = hautStufe3(1.7, 1.92, yy), h = 0.95 * Math.pow(e, 1.1); hz[0][1] = (1 - h) * t; hz[1][1] = (1 - h) * (1 - t); hz[2][0] = x > 0 ? BN3.hoodL : BN3.hoodR; hz[2][1] = h; return hz; };
  mkrHaubenNetz3(R0, id, C, {
    lang: H.lang, breit, gew: (v, e) => gewP(e * breit(v), y1 - H.lang * v, breit(v)), beiPunkt: (p) => gewP(p.x, p.y, breit((y1 - p.y) / H.lang)),
    pt: (e, v, ruecken, hub = 0) => {
      const yy = y1 - H.lang * v, r = Math.min(0.12, bkoStuetz3(T, yy, 2)) * (1 - 0.7 * hautStufe3(0.62, 1, v)), z = bkoStuetz3(T, yy, 1) - 0.035 - 0.06 * hautStufe3(1.93, 2.12, yy) - 0.085 * hautStufe3(0.5, 0.95, v), g = Math.abs(e), w = Math.max(r * 0.9, breit(v)), k = Math.pow(Math.max(0, 1 - Math.pow(g, 2.6)), 0.5), biege = 0.34 * w * g * g;
      return [e * w, yy, z + biege - (ruecken ? (0.86 * r - 0.08 * r * hautStufe3(0, 0.5, g)) * k + hub : -(0.5 * r - 0.25 * r * hautStufe3(0.15, 0.6, g)) * k - hub)];
    }
  });
}
// Ohrflossen aus Strahlen mit Haut dazwischen, die sich spreizen (hoodL/hoodR hängen dafür am Kopf), und ein Kamm auf dem
// Kopf (Brandungsnaga)
function mnaOhrflossen3(Q) {
  const { R0, id, C, fern, rig } = Q, at = MNA_KOPF3, b = C.kopfB, F = bgwFederFarbe3({ feather: C.flosse[0], featherTip: C.flosse[1], featherB: darker(C.flosse[0], 0.3) }, 1, 1, 0.25);
  for (const sx of [1, -1]) rig[sx > 0 ? BN3.hoodL : BN3.hoodR] = { pos: [sx * 0.8 * b, at[1] - 0.02, at[2] + 0.05], parent: BN3.head };
  bgwGefieder3(R0, 'mna:' + id + ':ohrflossen', (E) => {
    const n = fern ? 5 : 8;
    for (const sx of [1, -1]) for (let i = 0; i < n; i++) {
      const t = i / (n - 1), w = 1.15 - 2.0 * t, l = 0.17 + 0.17 * Math.sin(Math.PI * (0.22 + 0.62 * t)), p = [sx * 0.8 * b, at[1] + 0.06 - 0.13 * t, at[2] + 0.055 - 0.02 * Math.sin(Math.PI * t)];
      bgwFeder3(E, p, [sx * 0.78, Math.sin(w), -0.5 * Math.cos(w)], [0.2 * sx, 0.1, 1], l, fern ? 0.075 : 0.045, { m: 4, zwei: 1, spitz: 0.75, krumm: -0.12, seit: 0, farbe: F, gew: () => [[sx > 0 ? BN3.hoodL : BN3.hoodR, 1]], glanz: 0.4 });
    }
    // Kamm vom Scheitel bis in den Nacken
    for (let i = 0; i < (fern ? 4 : 7); i++) {
      const t = i / (fern ? 3 : 6), q = Q.ort(0.5 - 0.5 * t, 0, 1);
      bgwFeder3(E, [0, q[1] - 0.012, q[2]], [0, 1.0 - 0.45 * t, -0.75 - 0.5 * t], [1, 0, 0], 0.1 + 0.09 * Math.sin(Math.PI * (0.15 + 0.75 * t)), fern ? 0.06 : 0.036, { m: 3, zwei: 1, spitz: 0.7, krumm: 0, farbe: F, gew: () => [[BN3.head, 1]], glanz: 0.4 });
    }
  });
}
// Frauengesicht unter der Haube, Reif, Haar (Priesterinnen)
function mnaKopfW3(Q) {
  const { R0, A, id, C, N, b, fern } = Q, K0 = [0, 2.078, 0.064], KS = 0.114, J = N.J, AH = bnaNr3(bsLocal3(b, K0, 0, 0, 0, KS)), hb = BB3.head, um = () => [[hb, 1]];
  const S = { skin: C.haut, skinTop: C.hautTop, skinD: darker(C.haut, 0.4), hair: C.haar, hairTop: C.haarTop || lighter(C.haar, 0.3) };
  bgwHals3(A, 'mna:' + id, K0, KS, J, S);
  const ort = bkoKopf3(R0, 'frau', K0, KS, S, { nr: (k) => BNA_NR3[k], haar: C.haar, haut: 0.3, muskel: 0.3, glanz: 0.2, klein: 1, lippe: mixColor(C.haut, C.lippe || '#5a1a3a', 0.5) });
  bkoAugen3(AH, ort, C.eye, { s: 0.112, wut: 0.3, p: BKO_AUGEN.frau, dunkel: '#0a0c10' });
  Q.ort = ort;
  bnaHaube3(R0, id, { hood: C.haube.vorn, hoodEdge: C.haube.rand, scale: C.haube.hinten || C.grund, scaleTop: C.grundTop, scaleD: C.dunkel, bauch: C.bauch, mark: C.haube.zeichen }, { b: C.haube.b, y1: 2.42, fein: 0.62, rippen: C.haube.rippen || 7, zeichen: C.haube.art === 'ohne' ? 0 : 1, bogen: C.haube.welle || 0 });
  bkoStraehnen3(A, mnaHaar3(K0, KS, N.T, fern), { mitte: [K0[0], K0[1] - 0.2 * KS, K0[2]], col: S.hair, hell: S.hairTop, schwer: 0.3, haut: 0.1, glanz: 0.35, wurzel: 0.62, weich: 0.35 });
  // Reif mit Stein und Zacken
  const ring = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * MKR_TAU; return [Math.sin(a) * KS * 1.03, K0[1] + KS * (0.66 - 0.12 * Math.cos(a)), K0[2] - 0.03 * KS + Math.cos(a) * KS * 1.08]; });
  bkoZug3(A, 'mna:' + id + ':reif', ring, () => 0.0135, 22, 5, { col: (v, a) => mixColor(C.metallD, C.metall, 0.5 + 0.5 * Math.sin(a * 2)), gew: um, haut: 0, shine: 1, noShadow: true, mat: 'face' });
  for (let i = 0, n = fern ? 3 : 5; i < n; i++) {
    const a = ((i / (n - 1)) * 2 - 1) * 1.15, x = Math.sin(a), z = Math.cos(a), h = 0.13 * (1 - 0.45 * Math.abs(a / 1.15)), q = [x * KS * 1.05, K0[1] + KS * (0.67 - 0.12 * z), K0[2] - 0.03 * KS + z * KS * 1.1];
    bkoZug3(A, 'mna:' + id + ':zacke' + i, C.wurzel ? [q, [q[0] + x * 0.03, q[1] + h * 0.6, q[2] + 0.01], [q[0] + x * 0.09, q[1] + h * 1.25, q[2] - 0.02]] : [q, [q[0] + x * 0.01, q[1] + h * 0.5, q[2] + z * 0.018], [q[0] + x * 0.022, q[1] + h, q[2] + z * 0.008]], (v) => 0.0165 * Math.pow(1 - v, 0.75) + 0.001, 6, 5, { col: (v, a2) => mixColor(C.metallD, C.metall, 0.55 + 0.45 * Math.sin(a2)), platt: C.wurzel ? 1 : 0.6, gew: um, haut: 0, shine: C.wurzel ? 0.1 : 1, noShadow: true, mat: 'face' });
  }
  A(ball(fern ? 5 : 8), C.glow, { bone: hb, p: [0, K0[1] + KS * 0.56, K0[2] + KS * 1.13], s: [0.017, 0.022, 0.012], mat: 'glow', noShadow: true });
}
// Strähnen: je Seite von der Schläfe vor die Schulter, dazu über den Hinterkopf in den Nacken
function mnaHaar3(K0, KS, T, fern) {
  const L = [], aus = (p) => {
    // nicht durch Hals, Schultern und Brust
    if (p[1] > 1.86) return;
    const y = Math.max(1.5, p[1]), z = bkoStuetz3(T, y, 1) + bkoStuetz3(T, y, 3) * (1 - 0.5 * Math.min(1, Math.abs(p[0]) / 0.2) ** 2) + 0.05;
    if (p[2] > 0 && p[2] < z) p[2] = z;
  };
  for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) {
    const t = i / 6, w = 0.55 + 1.75 * t, x = Math.sin(w), z = Math.cos(w), vorn = t < 0.55;
    L.push({ p: [K0[0] + sx * x * KS * 0.86, K0[1] + KS * (0.62 - 0.25 * t), K0[2] + z * KS * 0.86 - 0.02 * KS], d: [sx * (0.35 + 0.3 * x), -1, vorn ? 0.12 : -0.18], l: vorn ? 0.62 - 0.2 * t : 0.3, b: 0.026 - 0.006 * t, bone: BB3.head, spitze: [BB3.chest, vorn ? 0.95 : 0.4], ton: (i * 0.37) % 1, w: 0.05 * (i % 2 ? 1 : -1), aus });
  }
  // Scheitel: flache Lagen von der Mitte zu den Seiten
  for (const sx of [-1, 1]) for (let i = 0; i < (fern ? 2 : 4); i++) L.push({ p: [K0[0] + sx * 0.06 * KS, K0[1] + KS * (0.98 - 0.12 * i), K0[2] + KS * (0.42 - 0.34 * i)], d: [sx, -0.1 - 0.12 * i, 0.12 - 0.15 * i], l: KS * 1.5, b: 0.03, bone: BB3.head, ton: (i * 0.41) % 1 });
  return L;
}
// Mieder, Schulterkragen, Gürtel und Schurz
function mnaKleid3(Q) {
  const { A, R0, id, C, N, fern } = Q, T = N.T, shX = N.J.shX, gew = (p) => mnaRumpfGew3(p, shX), becken = () => [[BN3.pelvis, 1]];
  const eng = T.map((r) => [r[0], r[1], r[2] + 0.013, r[3] + 0.015, r[4] + 0.013]), auf = (a, y, k = 1) => { const ca = Math.cos(a), f = bkoStuetz3(eng, y, 3), h = bkoStuetz3(eng, y, 4); return [Math.sin(a) * bkoStuetz3(eng, y, 2) * k, y, bkoStuetz3(eng, y, 1) + ca * (h + (f - h) * hautStufe3(0.25, 0.75, 0.5 + 0.5 * ca)) * k]; };
  const M = { feather: C.metall, featherTip: lighter(C.metall, 0.25), featherB: C.metallD }, D = { feather: C.metallD, featherTip: C.metall, featherB: darker(C.metallD, 0.3) };
  if (C.art !== 'm') {
    const s = C.stoff, mt = lighter(s, 0.2);
    bgwStoff3(R0, 'mna:' + id + ':mieder', (u, v) => { const a = Math.PI + u * MKR_TAU, ca = Math.cos(a), y0 = 1.375 - 0.085 * Math.pow(Math.max(0, ca), 5) + 0.02 * Math.abs(Math.sin(a)); return auf(a, 1.8 + (y0 - 1.8) * v, 1 + 0.02 * Math.exp(-(((v - 1) / 0.06) ** 2))); }, {
      zu: 1, nu: 26, nv: 8, hin: [0, 1.55, 0], haut: 0.5, glanz: 0.25, col: s, kamm: mt, tal: darker(s, 0.4), falte: () => 0, tief: 0,
      ton: (u, v, f, c) => c.lerp(new THREE.Color(mt), 0.5 * hautStufe3(0.2, 0.9, 0.5 + 0.5 * Math.cos((u - 0.5) * MKR_TAU)) * (1 - 0.6 * v)), borte: { col: C.metall, r: 0.0075, shine: 0.9 }, gew: (u, v, p) => gew(p)
    });
  }
  // Schulterkragen aus Schuppenplatten
  const kr = C.art === 'm' ? [[1.8, 1.25, 0.19, 0.058, 17, 1.12], [1.845, 0.95, 0.15, 0.05, 15, 1.1]] : [[1.815, 0.8, 0.15, 0.044, 17, 1.12], [1.85, 0.7, 0.115, 0.038, 15, 1.12]];
  mnaPlatten3(R0, id, 'kragen', N, kr, [D, M], gew, { spitz: C.wurzel || C.moos ? 0.8 : 0.35, krumm: 0.22, glanz: C.moos ? 0.25 : 0.85, zwei: 1 });
  // Gürtel, Schurz aus Schuppenblättern
  bgwGurt3(A, 'mna:' + id, T.map((r) => r.slice()), 1.165, { h: 0.06, k: 1.03, plus: 0.017, tiefer: 0.04, bone: BB3.pelvis, nu: 20, col: C.metallD, kamm: C.metall, glanz: C.moos ? 0.25 : 1 });
  const LA = C.stoff ? { feather: C.stoff, featherTip: lighter(C.stoff, 0.25), featherB: darker(C.stoff, 0.35) } : D;
  mnaPlatten3(R0, id, 'schurz', N, [[1.115, 0.14, 0.27, 0.05, 14, 1.06], [1.145, 0.16, 0.19, 0.046, 14, 1.08]], [LA, M], becken, { vorn: 0.03, lang: 0.35, spitz: 0.5, krumm: 0.05, zwei: 1, glanz: C.moos ? 0.25 : 0.7, richtung: (sa, ca) => [sa * 0.12, -1, ca * 0.1 + 0.34 * Math.max(0, ca) + 0.26 * Math.max(0, -ca)] });
  if (!fern) A(ball(8), C.glow || C.metall, { bone: BB3.pelvis, p: [0, 1.125, bkoStuetz3(T, 1.12, 1) + bkoStuetz3(T, 1.12, 3) + 0.03], s: [0.028, 0.03, 0.014], mat: C.glow ? 'glow' : undefined, shine: 1, noShadow: true });
}
function mnaNaga3(b, id, C) {
  const N = mnaGestell3(C.art), R0 = adder(b, null), A = bnaNr3(R0), fern = GEO3_LOD < 1, H = bkoHalb3(N.J), rig = N.rig.map((r) => Object.assign({}, r));
  const Q = { b, R0, A, id, C, N, K: N.K, W: N.W, fern, rig };
  bkoHaut3(b, { C: { hautArt: 'schuppen', hautMass: 5.6, hautKraft: 0.7, hautDunkel: 0.5, hautGlanz: 0.28, durch: true }, hautStd: 0 });
  const LC = { scale: C.grund, scaleTop: C.grundTop, scaleD: C.dunkel, mark: C.rand, bauch: C.bauch, skin: C.haut || C.grund, skinTop: C.hautTop || C.grundTop };
  bnaLeib3(R0, id, LC, { W: N.W, name: C.art, m: fern ? 12 : 20, ns: fern ? 36 : 62, shX: N.J.shX, flicken: C.moos || C.flicken, moos: C.moos });
  mnaArme3(A, id, C, N, H, C.art === 'm' ? 1.22 : 1);
  if (C.art === 'm') mnaKopfM3(Q); else mnaKopfW3(Q);
  mnaKleid3(Q);
  (C.stab ? mnaStab3 : mnaDreizack3)(R0, 'mna:' + id, N.K.griff, N.K.waffe, C);
  if (C.zusatz) C.zusatz(Q);
  return { rig, kette: N.K, height: 2.2, noFlair: true };
}
// Flossensaum über den Rücken und eine Schwanzflosse (Brandungsnaga)
function mnaFlossen3(Q) {
  const { R0, id, C, N, fern } = Q, W = N.W, sc = W.G[6];
  bnaKamm3(R0, 'mna' + id, { crest: C.flosse[0], kammTop: C.flosse[1], mark: C.flosse[1] }, { W, k: 1.25, breit: 0.6, spitz: 0.3, dicht: 1.15, von: 0.5, bis: W.s(1.62) });
  const sp = W.ring(0.14);
  bgwGefieder3(R0, 'mna:' + id + ':fluke', (E) => { for (const s of [-1, 1]) for (let k = 0; k < (fern ? 1 : 3); k++) bgwFeder3(E, sp.p, [s * (0.35 + 0.4 * k), 0.14 - 0.05 * k, -1], [0, 1, 0], 0.36 - 0.07 * k, 0.075, { m: 4, spitz: 0.6, krumm: -0.08, seit: s * 0.12, farbe: bgwFederFarbe3({ feather: C.flosse[0], featherTip: C.flosse[1], featherB: C.grund }, 1, 1, 0.2), gew: () => W.gew(0.14), glanz: 0.4 }); });
  // Flossen am Unterarm
  if (!fern) bgwGefieder3(R0, 'mna:' + id + ':armflosse', (E) => { for (const sx of [-1, 1]) { const P = N.P[sx], fb = sx > 0 ? BN3.foL : BN3.foR; for (let i = 0; i < 5; i++) { const c = bsLerp3(P.E, P.W, 0.08 + i * 0.15); bgwFeder3(E, [c[0] + sx * 0.02, c[1], c[2] - 0.045], [sx * 0.3, 0.25, -1], [sx, 0.1, 0.3], 0.15 - 0.014 * Math.abs(i - 1), 0.036, { m: 3, spitz: 0.4, krumm: 0.1, farbe: bgwFederFarbe3({ feather: C.flosse[0], featherTip: C.flosse[1], featherB: C.grund }, 1, 1, 0.3), gew: () => [[fb, 1]] }); } } });
}
// Schilf und Moosbärte an Gürtel und Schultern (Moornagas); die Moospolster selbst sind in die Haut gemalt
function mnaMoor3(Q) {
  const { R0, id, C, N, fern } = Q, T = N.T, M = [C.moos[0], C.moos[1], mixColor(C.moos[0], C.grund, 0.5)], shX = N.J.shX;
  const farbe = (i) => { const f = M[i % 3]; return bgwFederFarbe3({ feather: f, featherTip: lighter(f, 0.2), featherB: darker(f, 0.35) }, 0.8 + 0.3 * bkoZufall3(i), 0.7, 0.5); };
  bgwGefieder3(R0, 'mna:' + id + ':schilf', (E) => {
    // vom Gürtel hängend, ungleich lang
    for (let i = 0, n = fern ? 7 : 15; i < n; i++) {
      const a = 0.55 + ((MKR_TAU - 1.1) * (i + 0.5 * bkoZufall3(i))) / n, ca = Math.cos(a), sa = Math.sin(a), y = 1.13, k = 1.16;
      bgwFeder3(E, [sa * bkoStuetz3(T, y, 2) * k, y, bkoStuetz3(T, y, 1) + ca * bkoStuetz3(T, y, ca > 0 ? 3 : 4) * k], [sa * 0.16, -1, ca * 0.2 - 0.12 * Math.max(0, -ca)], [sa, 0.2, ca], 0.24 + 0.22 * bkoZufall3(i * 7 + 2), fern ? 0.03 : 0.017, { m: 4, zwei: 1, spitz: 0.9, krumm: 0.06, seit: 0.16 * (bkoZufall3(i * 3) - 0.5), farbe: farbe(i), gew: (t) => [[BN3.pelvis, 1 - 0.5 * t], [BN3.n7, 0.5 * t]], glanz: 0.1 });
    }
    // Moosbärte über den Schultern
    for (const sx of [-1, 1]) for (let i = 0, n = fern ? 3 : 7; i < n; i++) {
      const t = (i + 0.5) / n, a = 0.7 + 1.9 * t, sa = Math.sin(a) * sx, ca = Math.cos(a), y = 1.79 - 0.02 * Math.sin(Math.PI * t), q = [sa * shX * 0.98, y, 0.02 + ca * 0.13];
      bgwFeder3(E, q, [sa * 0.35, -1, ca * 0.25], [sa, 0.4, ca], 0.13 + 0.12 * bkoZufall3(i * 5 + 40 + sx), fern ? 0.04 : 0.024, { m: 3, zwei: 1, spitz: 0.85, krumm: 0.12, farbe: farbe(i + 3), gew: () => [[sx > 0 ? 23 : 24, 0.7], [BN3.chest, 0.3]], glanz: 0.05 });
    }
  });
}

// --- Bewegung ---------------------------------------------------------------------------------------------------
// Zusätzliche Posenwerte: wX, wY, wZ Griff der rechten Hand vom Brustgelenk aus, wG Gier (+ = nach links) und wN Neigung
// (+ = Spitze hoch) der Waffe im Rahmen des Körpers, wL Anteil der linken Hand am Schaft, wA ihr Abstand von der rechten
const MNA_BASIS3 = { wX: -0.4, wY: -0.44, wZ: 0.27, wG: 0, wN: 1.47, wL: 0, wA: 0.58, aLz: 0.16, aLx: -0.04, aLe: -0.62 };
Object.assign(BS_NAGA_HIEB3, {
  // gerader Stoß: Waffe weit zurück, dann mit dem ganzen Leib nach vorn
  stoss: {
    A: { twist: -0.75, lean: -0.22, rise: 0.25, headUp: 0.15, jaw: 0.35, hood: 1.15, wX: -0.36, wY: 0.06, wZ: -0.3, wG: 0.14, wN: 0.0, wL: 1, wA: 0.6 },
    B: { twist: 0.6, lean: 0.85, rise: -0.1, headUp: 0.1, jaw: 0.9, hood: 0.9, wX: -0.1, wY: -0.16, wZ: 0.5, wG: -0.04, wN: -0.16, wL: 1, wA: 0.42 },
    C: { lean: 0.5, twist: 0.3, wZ: 0.3, wY: -0.24, wN: 0.05, jaw: 0.2 }
  },
  // breit von rechts nach links
  feg: {
    A: { twist: -0.95, lean: -0.05, rise: 0.15, side: -0.12, jaw: 0.3, hood: 1.1, wX: -0.42, wY: -0.1, wZ: 0.02, wG: -1.55, wN: 0.22, wL: 1, wA: 0.46 },
    B: { twist: 0.1, lean: 0.42, jaw: 0.75, hood: 1, wX: -0.2, wY: -0.2, wZ: 0.36, wG: -0.1, wN: -0.02, wL: 1, wA: 0.46 },
    C: { twist: 0.95, lean: 0.4, side: 0.12, wX: 0.02, wY: -0.16, wZ: 0.34, wG: 1.45, wN: 0.1 }
  },
  // Kopfstoß mit Biss, die Waffe bleibt am Leib
  naBiss: {
    A: { rise: 0.45, lean: -0.5, headUp: 0.45, jaw: 0.5, hood: 1.4, aLx: 0.3, aLz: 0.6, aLe: -1.1, wN: 1.1, wX: -0.42, wZ: 0.1, wL: 0 },
    B: { rise: -0.1, lean: 1.0, headUp: 0.1, jaw: 1, hood: 1.0, aLx: -1.1, aLz: 0.3, aLe: -0.3, wN: 1.0, wX: -0.42, wZ: 0.12, wL: 0 },
    C: { lean: 0.6, jaw: 0.1, kopfZ: 0.45 }
  },
  // Zauber: Stab hoch, freie Hand sammelt die Kraft, dann stößt beides nach vorn
  spruch: {
    A: { rise: 0.55, lean: -0.32, twist: -0.3, headUp: 0.3, jaw: 0.35, hood: 1.4, glow: 1.1, aLx: -1.9, aLz: 0.55, aLe: -1.25, wX: -0.38, wY: 0.14, wZ: 0.3, wN: 1.5, wL: 0 },
    B: { rise: 0.1, lean: 0.42, twist: 0.35, headUp: -0.05, jaw: 0.8, hood: 1.2, glow: 1.3, aLx: -1.55, aLz: 0.0, aLe: -0.12, wX: -0.3, wY: -0.06, wZ: 0.42, wN: 0.72, wL: 0 },
    C: { lean: 0.2, aLx: -1.1, aLe: -0.5, wN: 1.1 }
  },
  // Segen: Stab mit beiden Händen über den Kopf und nach unten
  bann: {
    A: { rise: 0.6, lean: -0.42, headUp: 0.55, jaw: 0.4, hood: 1.45, glow: 1.2, wX: -0.16, wY: 0.4, wZ: 0.24, wG: 1.45, wN: 0.0, wL: 1, wA: 0.42 },
    B: { rise: -0.05, lean: 0.62, headUp: 0, jaw: 0.85, hood: 1.1, glow: 1.3, wX: -0.2, wY: -0.18, wZ: 0.46, wG: 1.1, wN: 0.05, wL: 1, wA: 0.4 },
    C: { lean: 0.3, wN: 0.5, wG: 0.6 }
  }
});
const _naV = Array.from({ length: 12 }, () => new THREE.Vector3()), _naQ = Array.from({ length: 6 }, () => new THREE.Quaternion()), _naM = new THREE.Matrix4(), _naN = new THREE.Matrix4();
// Drehung, die die Achsen (a, b, a × b) auf (c, d, c × d) legt; a ⊥ b, c ⊥ d
function mnaAchsen3(out, a, b, c, d) {
  const x = _naV[10].crossVectors(a, b), y = _naV[11].crossVectors(c, d);
  _naM.makeBasis(a, b, x);
  _naN.makeBasis(c, d, y);
  return out.setFromRotationMatrix(_naN.multiply(_naM.transpose()));
}
// Arm greift nach dem Punkt T (Rahmen der Brust): b [Oberarm, Unterarm, Hand], G Griffpunkt in der Ruhelage, d Richtung des
// Schafts, h Richtung des Ellbogens, w Anteil gegenüber der Pose
function mnaArm3(B, R, b, G, T, d, h, w) {
  const V = _naV, br = R[BN3.chest].pos, s = R[b[0]].pos, e = R[b[1]].pos, u0 = V[0].set(e[0] - s[0], e[1] - s[1], e[2] - s[2]), f0 = V[1].set(G[0] - e[0], G[1] - e[1], G[2] - e[2]), La = u0.length(), Lb = f0.length();
  u0.divideScalar(La);
  f0.divideScalar(Lb);
  const n0 = V[2].crossVectors(u0, f0).normalize(), D = V[3].set(T.x - s[0] + br[0], T.y - s[1] + br[1], T.z - s[2] + br[2]), ab = D.length() || 1;
  D.divideScalar(ab);
  const di = bwKlemm(ab, Math.abs(La - Lb) + 0.06, (La + Lb) * 0.997), a = (La * La - Lb * Lb + di * di) / (2 * di), q = Math.sqrt(Math.max(1e-6, La * La - a * a));
  const Nn = V[4].set(h[0], h[1], h[2]).addScaledVector(D, -(h[0] * D.x + h[1] * D.y + h[2] * D.z)).normalize();
  const u1 = V[5].copy(D).multiplyScalar(a).addScaledVector(Nn, q), f1 = V[6].copy(D).multiplyScalar(di).sub(u1).divideScalar(Lb);
  u1.divideScalar(La);
  const n1 = V[7].crossVectors(Nn, D);
  const qU = mnaAchsen3(_naQ[0], u0, n0, u1, n1), qF = mnaAchsen3(_naQ[1], f0, n0, f1, n1);
  // Hand: Schaft (in der Ruhe längs z) auf d, der Rest folgt dem Unterarm
  const z0 = V[0].set(0, 0, 1).addScaledVector(f0, -f0.z).normalize(), y1 = V[2].copy(f1).addScaledVector(d, -f1.dot(d));
  const qH = _naQ[2];
  if (y1.lengthSq() < 0.02) qH.copy(qF); else mnaAchsen3(qH, z0, f0, V[3].copy(d), y1.normalize());
  const o = B[b[0]].quaternion, m = B[b[1]].quaternion, k = B[b[2]].quaternion;
  _naQ[3].copy(qU).invert().multiply(qF);
  _naQ[4].copy(qF).invert().multiply(qH);
  if (w >= 1) { o.copy(qU); m.copy(_naQ[3]); k.copy(_naQ[4]); } else { o.slerp(qU, w); m.slerp(_naQ[3], w); k.slerp(_naQ[4], w); }
}
const MNA_ARMR = [BN3.upR, BN3.foR, BN3.haR], MNA_ARML = [BN3.upL, BN3.foL, BN3.haL], MNA_ARME = [...MNA_ARMR, ...MNA_ARML], _naE = new THREE.Euler(0, 0, 0, 'YXZ'), _naP = new THREE.Vector3(), _naD = new THREE.Vector3();
// Winkel des Leibs gegen die Hüfte: Liegt er genau entgegengesetzt, gibt es kein Links und Rechts – dann bleibt sie gerade
const mnaHalb3 = (g) => { const w = bwWinkel(g); return w * (1 - bwStufe(1.7, 3, Math.abs(w))); };
function mnaHaken3(P, c, e, was, B, a) {
  const S = c.S, K = a.model.kette, C = a.model.def3.C;
  if (was === 'pre') {
    // --- Haltung der Waffe je nach Lage (P ist hier das Ziel T) ---
    const w1 = bwWehen(c.zt * 1.1, 3), w2 = bwWehen(c.zt * 0.8, 7), stab = C.stab;
    if (c.corpse) return;
    if (c.stagger || e.stun > 0) Object.assign(P, { wN: 0.95, wG: 0.3 * Math.sin(c.now * 2), wY: -0.42, wL: 0 });
    else if (c.roar < 1.95) { const k = bwStufe(0.3, 0.6, c.roar) * (1 - bwStufe(1.45, 1.95, c.roar)); Object.assign(P, { wX: -0.42, wY: -0.3 + 0.5 * k, wZ: 0.18, wN: 1.1 - 0.35 * k, wG: -0.25 * k, wL: 0, aLx: -0.7 * k, aLz: 0.3 + 0.8 * k, aLe: -0.9 }); }
    else if (c.moving) Object.assign(P, stab ? { wN: 1.2, wZ: 0.3, wY: -0.4, aLx: -0.25, aLz: 0.35, aLe: -0.7 } : c.foe ? { wX: -0.32, wY: -0.3, wZ: 0.14, wN: 0.5, wG: 0.3, wL: 1, wA: 0.52 } : { wN: 1.15, wZ: 0.27 });
    else if (c.foe) Object.assign(P, stab ? { wX: -0.4, wY: -0.34 + 0.03 * w1, wZ: 0.3, wN: 1.25 + 0.06 * w2, wG: 0.1, aLx: -0.95 + 0.1 * w2, aLz: 0.3, aLe: -1.05 } : { wX: -0.28 + 0.03 * w2, wY: -0.27 + 0.03 * w1, wZ: 0.1 + 0.05 * w2, wN: 0.3 + 0.05 * w1, wG: 0.32 + 0.06 * w2, wL: 1, wA: 0.56 });
    else Object.assign(P, { wN: MNA_BASIS3.wN + 0.03 * w1, wX: MNA_BASIS3.wX + 0.01 * w2 });
    return;
  }
  const R = a.model.rig, fall = P.fall > 0 ? P.fall * P.fall * (3 - 2 * Math.min(1, P.fall)) : 0, sd = e.flip ? 1 : -1, atem = c.atem;
  // --- Leib am Boden ---
  const O = S.krO || (S.krO = {}), eng = c.foe && !c.corpse ? 1 : 0;
  S.nEng = (S.nEng || 0) + (eng - (S.nEng || 0)) * (1 - Math.exp(-c.dt * 1.8));
  O.welle = 0.1; O.lambda = 1.5; O.vorn = MNA_Z; O.weit = bwMisch(1.05, 1.5, S.nEng) * (1 - 0.3 * fall); O.lang = bwMisch(2.2, 1.55, S.nEng); O.rate = c.foe ? 1.3 : c.corpse ? 0.8 : 1; O.kringel = 0.9;
  const W = mkrLeibAmBoden3(a, S, c, K, c.px, c.pz, O), n = K.n;
  if (c.corpse) { const u = c.now - e.start, q = Math.exp(-u * 2.4) * bwStufe(0, 0.16, u); for (let k = 0; k < n; k++) W.psi[k] += c.dt * 5.5 * q * Math.sin(c.now * 15 - k * 0.8); }
  for (let j = 0; j < n; j++) {
    const b = B[K.kn[j]], gv = j ? _mkG[j - 1] : 0;
    b.position.set(_mkX[j], K.y[j], _mkZ[j]);
    mkrDreh3(b, j ? gv + 0.5 * (_mkG[j] - gv) : 0.5 * mnaHalb3(_mkG[0]), 0, fall * sd * 1.1 * hautStufe3(0, 0.25, j / n) * hautStufe3(1, 0.55, j / n));
    const q = 0.018 * atem * Math.exp(-(((j / n - 0.1) / 0.3) ** 2));
    b.scale.set(1 + q, 1 + q, 1);
  }
  // --- Oberkörper: kippt im Tod zur Seite statt nach vorn ---
  const o = B[BN3.n7], sp = B[BN3.spine], ch = B[BN3.chest], nk = B[BN3.neck], hd = B[BN3.head];
  o.position.x += _mkX[0];
  // im Kriechen folgt die Hüfte der Spur, die Schultern bleiben ruhiger und drehen gegen
  const wP = (W.weg * MKR_TAU) / O.lambda, wS = W.m * Math.sin(wP), wC = W.m * Math.cos(wP);
  if (W.m > 0.002) {
    o.rotation.y += 0.2 * wC;
    o.rotation.z += 0.1 * wS;
    sp.rotation.y -= 0.05 * wC;
    ch.rotation.y -= 0.26 * wC;
    ch.rotation.z -= 0.05 * wS;
    nk.rotation.y += 0.06 * wC;
    nk.rotation.z -= 0.03 * wS;
    hd.rotation.y += 0.05 * wC;
    const k = 1 - bwKlemm(P.wL, 0, 1);
    B[BN3.upL].rotation.x += 0.3 * k * wC;
    B[BN3.foL].rotation.x -= 0.14 * k * (0.5 + 0.5 * wC);
  }
  if (fall > 0) {
    const rf = 1 - fall;
    o.rotation.set((o.rotation.x - 1.68 * fall) * rf + 0.1 * fall, sd * 0.55 * fall + o.rotation.y * rf, sd * 1.36 * fall + o.rotation.z * rf);
    sp.rotation.set(sp.rotation.x + 0.22 * fall + 0.15 * fall, sp.rotation.y, sp.rotation.z + sd * 0.16 * fall);
    ch.rotation.x += 0.1 * fall;
    ch.rotation.z += sd * 0.12 * fall;
    nk.rotation.set(0.15 * fall + nk.rotation.x * rf, 0.25 * sd * fall + nk.rotation.y * rf, sd * 0.2 * fall + nk.rotation.z * rf);
    hd.rotation.set(0.1 * fall + hd.rotation.x * rf, 0.4 * sd * fall + hd.rotation.y * rf, -sd * 0.1 * fall + hd.rotation.z * rf);
  }
  // Haube der Krieger: wird breiter statt zu klappen
  if (C.flosse) for (const sx of [1, -1]) B[sx > 0 ? BN3.hoodL : BN3.hoodR].rotation.set(0, sx * (0.62 - 0.78 * P.hood - 0.05 * atem), sx * (0.12 * P.hood - 0.05));
  else if (C.art === 'm') for (const sx of [1, -1]) { const h = B[sx > 0 ? BN3.hoodL : BN3.hoodR]; h.rotation.set(0, sx * (0.3 - 0.35 * P.hood), 0); h.scale.set(0.45 + 0.6 * P.hood + 0.03 * atem, 1, 1); }
  if (K.zunge) {
    // Zunge und Giftzähne wie bei den Schlangen
    const za = Math.min(1, Math.max(0, P.jaw) * 1.7);
    B[K.zahn].rotation.x = 1.3 * (1 - za);
    B[K.zahn].scale.set(1, 0.3 + 0.7 * za, 0.3 + 0.7 * za);
    B[BN3.jaw].rotation.x = 0.9 * Math.max(0, P.jaw - 0.05);
    S.zT = (S.zT == null ? 0.5 + Math.random() * 2 : S.zT) - c.dt;
    if (S.zT < -0.5) S.zT = 0.9 + Math.random() * 2.6;
    const zz = c.corpse ? 0.8 * bwStufe(0.5, 0.95, fall) : S.zT < 0 && c.wind === 0 && c.hit === 0 && P.jaw < 0.3 ? Math.max(0, Math.sin((-S.zT / 0.5) * MKR_TAU)) : 0, zu = S.zuA = (S.zuA || 0) + (zz - (S.zuA || 0)) * (1 - Math.exp(-c.dt * 34));
    B[K.zunge].scale.set(1, 1, 0.04 + 0.96 * zu);
    B[K.zunge].rotation.x = zu * (c.corpse ? 0.4 : 0.3 * Math.sin(c.t * 38));
  }
  // --- Waffe und Arme ---
  const M = _naM2, qB = _naQ[5], w = B[K.waffe];
  M.identity();
  qB.identity();
  for (const i of [BN3.n7, BN3.pelvis, BN3.spine, BN3.chest]) { B[i].updateMatrix(); M.multiply(B[i].matrix); qB.multiply(B[i].quaternion); }
  if (!c.corpse) {
    S.wF = 0;
    const g = P.wG, q = P.wN;
    _naP.set(P.wX, P.wY, P.wZ).applyMatrix4(M);
    // Stabende nicht in den Boden
    const unten = _naP.y - 1.0 * Math.sin(Math.max(0, q));
    if (unten < 0.03) _naP.y += 0.03 - unten;
    w.position.copy(_naP);
    mkrDreh3(w, g, q, 0);
    S.wP = S.wP || new THREE.Vector3();
    S.wP.copy(_naP);
    S.wG = g;
    S.wN = q;
    _naD.set(Math.sin(g) * Math.cos(q), Math.sin(q), Math.cos(g) * Math.cos(q));
    qB.invert();
    const d = _naD.applyQuaternion(qB), T = _naP.applyMatrix4(_naM3.copy(M).invert());
    mnaArm3(B, R, MNA_ARMR, K.griff, T, d, [-0.6, -0.65, -0.45], 1);
    const wl = bwKlemm(P.wL, 0, 1);
    if (wl > 0.001) mnaArm3(B, R, MNA_ARML, K.griff2, T.addScaledVector(d, P.wA), d, [0.6, -0.75, -0.25], wl);
    // Haltung merken: Aus ihr heraus fallen die Arme, wenn sie stirbt
    S.armQ = S.armQ || MNA_ARME.map(() => new THREE.Quaternion());
    for (let i = 0; i < 6; i++) S.armQ[i].copy(B[MNA_ARME[i]].quaternion);
  } else {
    // aus der Hand gefallen: sie kippt und schlägt flach auf
    if (!S.wP) { S.wP = new THREE.Vector3(-0.42, 1.1, 0.35); S.wG = 0; S.wN = 1.2; }
    const u = Math.max(0, c.now - e.start - 0.12), k = Math.min(1, u / 0.5), f = k * k, h = u > 0.5 ? 0.05 * Math.exp(-(u - 0.5) * 9) * Math.abs(Math.sin((u - 0.5) * 19)) : 0;
    w.position.set(S.wP.x - 0.25 * sd * f, S.wP.y + (0.05 - S.wP.y) * f + h, S.wP.z + 0.15 * f);
    mkrDreh3(w, S.wG - 0.5 * sd * f, S.wN * (1 - f) + 0.02 * f, 0);
    // Arme: der untere liegt nach vorn gestreckt, der obere fällt vor den Leib
    const [un, ob] = sd < 0 ? [MNA_ARML, MNA_ARMR] : [MNA_ARMR, MNA_ARML], s = sd < 0 ? 1 : -1;
    B[un[0]].rotation.set(-1.7 * fall, 0, s * 0.35 * fall);
    B[un[1]].rotation.x = -0.5 * fall;
    B[ob[0]].rotation.set(-1.05 * fall, 0, s * 0.75 * fall);
    B[ob[1]].rotation.x = -0.65 * fall;
    const af = bwStufe(0, 0.42, c.now - e.start);
    if (S.armQ && af < 1) for (let i = 0; i < 6; i++) { const b = B[MNA_ARME[i]].quaternion; _naQ[0].copy(b); b.copy(S.armQ[i]).slerp(_naQ[0], af); }
  }
  mkrHuelle3(a, K, 0.9, 3.1);
}
const _naM2 = new THREE.Matrix4(), _naM3 = new THREE.Matrix4();
const MNA_TOD3 = { at: 0.34, dur: 0.6 };
function mnaReg3(id, C, D) {
  C.id = id;
  C.bau = mnaNaga3;
  C.def = Object.assign({ kind: 'naga', mob: 1, tod: MNA_TOD3, bruell: 0.5, blob: 0.72, melee: C.stab ? ['spruch', 'spruch', 'bann'] : ['stoss', 'feg', 'stoss', 'naBiss'], base: MNA_BASIS3, anim: mnaHaken3, C }, D);
  GMO3[id] = C;
}
const MNA_M3 = { art: 'm', kopf: 'kobra', kopfB: 0.112, kopfL: 0.29, h: 2.2, schiene: 1, zeichen: 'binden', kralle: '#e8dcc0' }, MNA_W3 = { art: 'w', h: 2.15, stab: 1, schiene: 1, zeichen: 'binden', kralle: '#d8c8e0' };
mnaReg3('naga', Object.assign({}, MNA_M3, {
  grund: '#2a7564', grundTop: '#51a58d', dunkel: '#123a32', muster: '#1c564a', rand: '#d9b85c', bauch: '#d3dcae', eye: '#ffd34d', metall: '#c9a35a', metallD: '#7a5a2a', holz: '#5a3e26', zunge: '#7a1c2c',
  haube: { lang: 0.58, b: 0.37, vorn: '#cdd6a4', hinten: '#24685a', zeichen: '#e6c670', rand: '#123a32', mitte: 0.37 }
}));
// Brandungsnaga: Meeresfarben, Flossen statt Haube, Silber und Korallen
mnaReg3('brandungsnaga', Object.assign({}, MNA_M3, {
  kopf: 'aal', kopfB: 0.115, kopfL: 0.27, zaehne: 4, kinn: 0.05, grund: '#4c7a80', grundTop: '#86b2b0', dunkel: '#223f48', muster: '#3a636a', rand: '#c4d8d0', bauch: '#d2ddd2', eye: '#9ffbe8', metall: '#a9b7ba', metallD: '#54686e', holz: '#6a7f84', koralle: '#dc7a62', zunge: '#3a5a6a', rachen: '#7a5a6a', kralle: '#d8e4e0',
  flosse: ['#4f98a2', '#d2f4ea'], zusatz: mnaFlossen3
}));
// Moornaga: Vipernkopf mit Brauenhörnern, Moos, Dreizack aus Knochen
mnaReg3('moornaga', Object.assign({}, MNA_M3, {
  kopf: 'viper', kopfB: 0.128, kopfL: 0.3, brauenhorn: 1, zeichen: 'flecken', grund: '#2f5a44', grundTop: '#5a8060', dunkel: '#14281e', muster: '#274836', rand: '#8a8a52', bauch: '#97996c', eye: '#8af0b4', metall: '#7d7746', metallD: '#45462c', holz: '#4a3a26', knochen: '#d8cfae', moos: ['#4a6428', '#74863a'], zunge: '#2c4a3a', rachen: '#6a4a44', kralle: '#cfc6a2', zusatz: mnaMoor3
}));
mnaReg3('nagapriesterin', Object.assign({}, MNA_W3, {
  grund: '#6c3f8c', grundTop: '#a478c0', dunkel: '#381a54', muster: '#532c70', rand: '#e2c46a', bauch: '#dcc6ee', haut: '#b48fc8', hautTop: '#d2b4e0', haar: '#d8cfe6', haarTop: '#f4eefa', eye: '#e0b8ff', metall: '#e8c84a', metallD: '#96701e', holz: '#4a2e4e', stoff: '#46306a', glow: '#c89aff', lippe: '#6a1a5a',
  haube: { b: 0.4, vorn: '#8a5cab', rand: '#e8c84a', hinten: '#5c3478', zeichen: '#e8c84a' }
}));
mnaReg3('moorseherin', Object.assign({}, MNA_W3, {
  grund: '#4b3160', grundTop: '#7c6290', dunkel: '#231431', muster: '#3a244c', rand: '#8d7f5a', bauch: '#96859e', haut: '#7d6a8c', hautTop: '#a08fac', haar: '#5c5a48', haarTop: '#8a8a66', eye: '#a8ffc8', metall: '#8a7a4c', metallD: '#4e4128', holz: '#3e3022', stoff: '#33294a', glow: '#7ae0a8', lippe: '#2a2438', wurzel: 1, moos: ['#465a2a', '#6f7f3a'], kralle: '#b8ac94',
  haube: { b: 0.38, vorn: '#6a5480', rand: '#6f7f3a', hinten: '#3e2a50', zeichen: '#7ae0a8', welle: 0.14 }, zusatz: mnaMoor3
}));
