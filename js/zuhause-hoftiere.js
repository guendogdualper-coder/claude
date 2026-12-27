'use strict';
// Zuhause, Teil 22: die Tiere auf dem Bauernhof (seit 16.68)
//   Hühner und Hahn gehen ihre Runden, picken, scharren, schauen sich um und putzen sich; Bienen pendeln zwischen Kasten und
//   Blüten; die Kuh grast, kaut und wedelt mit dem Schwanz, eine zweite liegt im Gras, ab Stufe 10 steht ein Kälbchen dabei
// Eine Schar ist EIN Modell mit Knochen (hoModell3): alle Vögel und Bienen zusammen, alle Rinder zusammen. Die Lage folgt allein der
// Uhr (hoLage3) – kein Zufall, keine Daten, bei Gästen dasselbe Bild. 2D malt dieselben Tiere (zuhause-hof2d.js)
const HOT = { modelle: new Map(), gen: -1 };
const hoMix = (a, b, k) => a + (b - a) * k;
const hoGlatt = (k) => { const u = k < 0 ? 0 : k > 1 ? 1 : k; return u * u * (3 - 2 * u); };
// Wert aus einer Reihe gleichmäßig verteilter Stützwerte, weich verbunden
const hoReihe = (L) => (t) => { const x = Math.max(0, Math.min(1, t)) * (L.length - 1); const i = Math.min(L.length - 2, Math.floor(x)); return hoMix(L[i], L[i + 1], hoGlatt(x - i)); };

// === Was auf dem Hof lebt ==================================================================================================
const HO_ART = {
  weiss: { l: ['#f7f1e4', '#efe6d4', '#fbf8f0'], s: '#d9ccb6', f: '#e6dac4', h: '#f7f1e4', w: '#efe5d2' },
  braun: { l: ['#b0683a', '#a25c30', '#bd7646'], s: '#6e3c22', f: '#8a4b28', h: '#c98a56', w: '#99542c' },
  perl: { l: ['#8b8a90', '#6e6d75', '#a5a3a8'], s: '#4a4952', f: '#5c5b64', h: '#c3bfc0', w: '#78767e' },
  gold: { l: ['#d79a4a', '#c98a3c', '#e0a95c'], s: '#8f5a26', f: '#a86c2c', h: '#ecc27c', w: '#bd7e34' },
  hahn: { l: ['#8e2f20', '#7c2719', '#a03c28'], s: '#1f4a44', f: '#24584e', h: '#e8a636', w: '#b9602a', hahn: true }
};
// Hühner je Stufe; ihr Weg über den Hof: [x, z, was, Sekunden] – p picken, s scharren, u umschauen, k putzen, f flattern, r krähen
const HO_HUEHNER = [
  { art: 'braun', ab: 1, g: 0.72, weg: [[-0.92, 0.32, 'p', 4.2], [-0.62, 0.62, 's', 3.4], [-0.98, 0.72, 'u', 2.2], [-0.72, 0.18, 'p', 5]] },
  { art: 'weiss', ab: 1, g: 0.7, weg: [[-0.28, 0.44, 'p', 5.2], [-0.02, 0.2, 'u', 2.4], [-0.3, -0.12, 's', 3.8], [-0.48, 0.24, 'k', 3.2]] },
  { art: 'gold', ab: 2, g: 0.68, weg: [[0.1, 0.62, 's', 3.6], [-0.22, 0.82, 'p', 4.6], [0.14, 0.98, 'f', 1.8], [0.24, 0.42, 'u', 2.6]] },
  { art: 'hahn', ab: 4, g: 0.82, weg: [[-0.52, -0.06, 'r', 3.4], [-0.86, 0.04, 'u', 2.8], [-0.58, 0.4, 'p', 3], [-0.24, 0.14, 'u', 2.4]] },
  { art: 'perl', ab: 6, g: 0.68, weg: [[-0.04, -0.4, 'p', 4.4], [-0.06, -0.06, 's', 3], [-0.24, -0.18, 'k', 3], [-0.36, -0.5, 'u', 2.2]] },
  { art: 'braun', ab: 9, g: 0.66, weg: [[-0.62, 0.92, 'p', 4.8], [-0.4, 0.68, 'u', 2], [-0.12, 1.06, 's', 3.2], [-0.42, 1.0, 'f', 1.6]] }
];
// Rinder: Ort, Blickrichtung (0 = nach vorn), Haltung
const HO_RINDER = [
  { fell: 'fleck', ab: 5, g: 0.72, x: 1.04, z: 0.3, ry: 1.82, was: 'grast' },
  { fell: 'schwarz', ab: 8, g: 0.68, x: 1.46, z: 0.76, ry: -1.32, was: 'liegt' },
  { fell: 'fleck', ab: 10, g: 0.46, x: 0.68, z: 0.74, ry: 0.75, was: 'steht', kopf: 1.26 }
];
const HO_BIENEN = 6;
const HO_KN = { huhn: 8, rind: 15 };

// === Modelle ===============================================================================================================
// Huhn (o: Farben), Knochen ab k: 0 Stand, 1 Leib, 2 Hals, 3 Kopf, 4/5 Flügel, 6/7 Beine
function hoHuhn(b, rig, k, o, st) {
  const hahn = !!o.hahn;
  const N = (n) => (GEO3_LOD < 1 ? Math.max(4, Math.round(n * 0.7)) : n);
  rig.push({ parent: 0, pos: [0, 0, 0] }, { parent: k, pos: [0, 0.125, 0] }, { parent: k + 1, pos: [0, 0.18, 0.055] }, { parent: k + 2, pos: [0, 0.272, 0.092] },
    { parent: k + 1, pos: [0.05, 0.19, 0.035] }, { parent: k + 1, pos: [-0.05, 0.19, 0.035] }, { parent: k, pos: [0.028, 0.1, 0] }, { parent: k, pos: [-0.028, 0.1, 0] });
  const L = (geo, bone, m, p = {}) => b.add(geo, p.c || null, Object.assign({ bone: k + bone }, m ? { m } : null, p));
  const gefieder = (F, saum) => (t, i) => (Math.round(t * 9) % 2 === i % 2 ? hoF(F, i + Math.round(t * 9)) : t > 0.12 && t < 0.72 && i % 3 === 0 ? saum : F[0]);
  // Leib: hinten hochgezogen, tiefe Brust
  L(bzStrang([[0, 0.235, -0.118], [0, 0.19, -0.075], [0, 0.155, -0.015], [0, 0.155, 0.045], [0, 0.188, 0.086]], hoReihe([0.01, 0.047, 0.066, 0.064, 0.034]), hoReihe([0.012, 0.046, 0.07, 0.07, 0.034]), [0, 1, 0], { n: N(9), m: N(8), kante: 0.45, ton: 0.05, f: gefieder(o.l, o.s) }), 1);
  // Flaum am Bauch
  L(sphere3(1, 9, 6), 1, null, { c: lighter(o.l[0], 0.08), p: [0, 0.108, -0.008], s: [0.046, 0.032, 0.056], noShadow: true });
  // Schwanz
  if (hahn) {
    // Sicheln: hoch und im Bogen nach hinten
    [[0, 0.3, 0.2, 0], [0.018, 0.285, 0.19, 1], [-0.018, 0.285, 0.19, 1], [0.036, 0.255, 0.175, 0], [-0.036, 0.255, 0.175, 0], [0.05, 0.215, 0.15, 1], [-0.05, 0.215, 0.15, 1]].forEach(([x, h, l, f], i) => L(bzStrang([[x * 0.3, 0.225, -0.095], [x * 0.7, 0.225 + h * 0.36, -0.13], [x, 0.225 + h * 0.42, -0.15 - l * 0.45], [x * 1.3, 0.2 + h * 0.18, -0.15 - l * 0.95]], hoReihe([0.012, 0.02, 0.019, 0.003]), 0.0045, [1, 0.1, 0], { n: 4, m: N(5), eck: 0, kante: 0.6, f: (t) => (t > 0.55 ? lighter(f ? o.s : o.f, 0.1) : f ? o.s : o.f) }), 1));
    L(sphere3(1, 8, 6), 1, null, { c: '#7c2719', p: [0, 0.21, -0.095], s: [0.036, 0.034, 0.04], noShadow: true });
  } else for (const s of [0, 1, -1, 2, -2]) L(bzStrang([[s * 0.006, 0.215, -0.095], [s * 0.016, 0.262 - Math.abs(s) * 0.008, -0.132], [s * 0.027, 0.312 - Math.abs(s) * 0.018, -0.158]], hoReihe([0.012, 0.02, 0.012]), 0.004, [1, 0.2, 0.3], { n: 4, m: N(3), eck: 0, kante: 0.6, f: (t) => (t > 0.62 ? o.s : s % 2 ? o.f : darker(o.f, 0.08)) }), 1);
  // Flügel: drei Lagen Federn
  for (const [n, s] of [[4, 1], [5, -1]]) {
    L(bzStrang([[s * 0.053, 0.198, 0.052], [s * 0.071, 0.184, 0.0], [s * 0.064, 0.176, -0.055], [s * 0.045, 0.188, -0.105]], hoReihe([0.016, 0.042, 0.034, 0.005]), hoReihe([0.008, 0.013, 0.01, 0.004]), [s, 0.12, 0], { n: N(7), m: N(6), kante: 0.5, f: (t, i) => (t > 0.66 ? o.s : t > 0.4 ? (i % 2 ? o.f : o.w) : i % 2 ? o.w : lighter(o.w, 0.08)) }), n);
    for (let i = 0; i < 3; i++) L(gmQ(0.004, 0.011, 0.062), n, null, { c: i % 2 ? o.s : darker(o.f, 0.12), mat: 'face', p: [s * (0.071 - i * 0.004), 0.166 + i * 0.013, -0.05 - i * 0.008], r: [0.18, s * -0.16, 0] });
  }
  // Hals; beim Hahn ein Kragen aus goldenen Federn
  L(bzStrang([[0, 0.17, 0.045], [0, 0.222, 0.076], [0, 0.288, 0.094]], hoReihe(hahn ? [0.056, 0.044, 0.026] : [0.044, 0.031, 0.024]), hoReihe(hahn ? [0.058, 0.044, 0.026] : [0.046, 0.032, 0.025]), [0, 0.3, 1], { n: N(8), m: N(5), kante: 0.45, f: (t, i) => (hahn ? hoF(['#e8a636', '#f2bd52', '#d58c26'], i + Math.round(t * 6)) : (Math.round(t * 6) + i) % 3 ? o.h : o.l[1]) }), 2);
  if (hahn) for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; L(ztSpitze(0.026, 0.008, 0.05), 2, null, { c: i % 2 ? '#d58c26' : '#f0b848', mat: 'face', p: [Math.sin(a) * 0.054, 0.185, 0.05 + Math.cos(a) * 0.054], r: [Math.PI - 0.35 * Math.cos(a), a * 0, 0.35 * Math.sin(a)] }); }
  // Kopf mit Kamm, Kehllappen, Schnabel und Auge
  const kopf = (geo, c, p, s, r, m = 'face', x) => L(geo, 3, null, Object.assign({ c, p, s, mat: m }, r ? { r } : null, x));
  kopf(sphere3(1, 9, 7), hahn ? '#e8a636' : o.h, [0, 0.296, 0.1], [0.029, 0.031, 0.034], null, 'lit');
  const kg = hahn ? 1.5 : 1;
  for (const [z, h] of [[0.122, 0.018], [0.104, 0.027], [0.085, 0.026], [0.069, 0.018]]) kopf(sphere3(1, 5, 4), '#d3302a', [0, 0.322 + h * 0.36 * kg, z], [0.0065, h * kg, 0.0125 * (hahn ? 1.25 : 1)], [-0.35, 0, 0], 'lit', { noShadow: true });
  for (const s of [-1, 1]) {
    kopf(sphere3(1, 5, 4), '#d3302a', [s * 0.008, 0.27 - 0.006 * kg, 0.123], [0.0065, 0.0145 * kg, 0.0095]);
    kopf(sphere3(1, 6, 4), '#e88a2c', [s * 0.0235, 0.303, 0.113], [0.0065, 0.0105, 0.0105]);
    kopf(sphere3(1, 5, 4), '#17120f', [s * 0.0275, 0.303, 0.1145], [0.005, 0.0072, 0.0072]);
    kopf(sphere3(1, 4, 3), '#ffffff', [s * 0.0312, 0.3065, 0.117], [0.002, 0.0024, 0.0024]);
  }
  kopf(ztSpitze(0.021, 0.015, 0.036), '#eda63a', [0, 0.298, 0.126], null, [Math.PI / 2 + 0.16, 0, 0], 'lit', { noShadow: true });
  kopf(ztSpitze(0.016, 0.009, 0.026), '#c9822a', [0, 0.288, 0.125], null, [Math.PI / 2 + 0.02, 0, 0]);
  // Beine mit drei Zehen vorn und einer hinten
  for (const [n, s] of [[6, 1], [7, -1]]) {
    L(sphere3(1, 7, 6), n, null, { c: o.l[1], p: [s * 0.03, 0.098, -0.002], s: [0.021, 0.034, 0.026], noShadow: true });
    L(cyl3(0.0068, 0.0078, 0.07, 5), n, null, { c: '#e0a03a', p: [s * 0.03, 0.042, 0.002], noShadow: true });
    for (const [a, l] of [[-0.45, 0.04], [0, 0.046], [0.45, 0.04], [Math.PI, 0.026]]) L(gmQ(0.0085, 0.007, l), n, null, { c: '#d9952f', mat: 'face', p: [s * 0.03 + Math.sin(a) * l * 0.5, 0.0045, 0.003 + Math.cos(a) * l * 0.5], r: [0, a, 0] });
    if (hahn) L(ztSpitze(0.009, 0.009, 0.022), n, null, { c: '#f2dca8', mat: 'face', p: [s * 0.03, 0.03, -0.006], r: [-1.9, 0, 0] });
  }
}
// Biene, Knochen k: Leib, Streifen, zwei Flügel
function hoBiene(b, rig, k) {
  rig.push({ parent: 0, pos: [0, 0, 0] });
  const A = (geo, c, p, s, r, mat = 'face') => b.add(geo, c, { bone: k, p, s, r, mat });
  A(sphere3(1, 8, 6), '#f0b52a', [0, 0, 0], [0.017, 0.016, 0.025], [0, 0, 0], 'lit');
  for (const z of [-0.008, 0.008]) A(cyl3(1, 1, 1, 8), '#2d2016', [0, 0, z], [0.0172, 0.006, 0.0165], [Math.PI / 2, 0, 0]);
  A(sphere3(1, 6, 5), '#3a2a1c', [0, 0.001, 0.025], [0.011, 0.011, 0.01]);
  for (const s of [-1, 1]) A(sphere3(1, 6, 4), '#eef5fb', [s * 0.021, 0.015, -0.002], [0.02, 0.0025, 0.0105], [0, s * 0.35, s * 0.42]);
}
// Fleck im Fell: unregelmäßige Insel, die dem Strang (Q, halbe Breite b, halbe Dicke d wie in bzStrang) knapp aufliegt.
// t0 längs (0–1), w0 rundum (Bogenmaß, π/2 oben), r Halbmesser längs, v Form
function hoFellfleck(Q, bw, dw, t0, w0, r, v, farbe) {
  const C = new THREE.CatmullRomCurve3(Q.map((q) => new THREE.Vector3(...q)), false, 'catmullrom', 0.5);
  const lang = C.getLength();
  const n = GEO3_LOD < 1 ? 9 : 13;
  const punkt = (t, w) => {
    const u = Math.max(0.01, Math.min(0.99, t));
    const c = C.getPoint(u);
    const T = C.getTangent(u);
    const S = new THREE.Vector3().crossVectors(T, new THREE.Vector3(0, 1, 0)).normalize();
    const N = new THREE.Vector3().crossVectors(S, T);
    const nor = S.clone().multiplyScalar(Math.cos(w) / bw(u)).addScaledVector(N, Math.sin(w) / dw(u)).normalize();
    return [c.addScaledVector(S, Math.cos(w) * bw(u)).addScaledVector(N, Math.sin(w) * dw(u)).addScaledVector(nor, 0.0045), nor];
  };
  const quer = r * lang / Math.max(0.05, (bw(t0) + dw(t0)) / 2);
  const rand = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [a, 0.72 + 0.5 * zuHash(i, v) * (i % 2 ? 1 : 0.7)]; });
  const ring = (k) => rand.map(([a, q]) => punkt(t0 + Math.cos(a) * r * q * k, w0 + Math.sin(a) * quer * q * k));
  const [m, A, B] = [punkt(t0, w0), ring(0.55), ring(1)];
  const pos = [];
  const nor = [];
  const col = [];
  const f = new THREE.Color(farbe);
  const tri = (p, q, s) => {
    // nach außen gewandt
    const e = q[0].clone().sub(p[0]).cross(s[0].clone().sub(p[0]));
    for (const x of e.dot(p[1]) > 0 ? [p, q, s] : [p, s, q]) { pos.push(x[0].x, x[0].y, x[0].z); nor.push(x[1].x, x[1].y, x[1].z); }
    const k = 0.95 + 0.1 * zuHash(pos.length, v);
    for (let i = 0; i < 3; i++) col.push(f.r * k, f.g * k, f.b * k);
  };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    tri(m, A[i], A[j]);
    tri(A[i], B[i], B[j]);
    tri(A[i], B[j], A[j]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
// Rind (fell: braun-weiß gefleckt oder schwarzbunt), Knochen ab k: 0 Stand, 1 Leib, 2 Hals, 3 Kopf, 4 Kiefer, 5/6 Schwanz, 7–14 Beine (oben, unten)
const HO_FELL = { fleck: { d: ['#a45f32', '#96552c', '#b06a3a'], w: ['#f6efe2', '#ece2d0'], maul: '#dfa79c', horn: '#eadcbc' }, schwarz: { d: ['#36313a', '#2c2830', '#413b46'], w: ['#f7f3ec', '#ebe5da'], maul: '#d9a3a0', horn: '#ded2ba' } };
function hoRind(b, rig, k, fell, v) {
  const F = HO_FELL[fell];
  const N = (n) => (GEO3_LOD < 1 ? Math.max(4, Math.round(n * 0.7)) : n);
  rig.push({ parent: 0, pos: [0, 0, 0] }, { parent: k, pos: [0, 0.5, 0] }, { parent: k + 1, pos: [0, 0.6, 0.27] }, { parent: k + 2, pos: [0, 0.735, 0.44] }, { parent: k + 3, pos: [0, 0.675, 0.5] },
    { parent: k + 1, pos: [0, 0.66, -0.43] }, { parent: k + 5, pos: [0, 0.44, -0.49] });
  for (const [x, z] of [[0.105, 0.22], [-0.105, 0.22], [0.105, -0.31], [-0.105, -0.31]]) { rig.push({ parent: k + 1, pos: [x, 0.44, z] }); rig.push({ parent: rig.length - 1, pos: [x, 0.225, z + (z > 0 ? 0.0 : -0.035)] }); }
  const L = (geo, bone, c, o) => b.add(geo, c, Object.assign({ bone: k + bone }, o));
  // Leib von der Kruppe zur Brust, darauf große Flecken
  const LQ = [[0, 0.6, -0.455], [0, 0.575, -0.36], [0, 0.545, -0.2], [0, 0.525, 0.0], [0, 0.54, 0.18], [0, 0.575, 0.32]];
  const [LB, LD] = [hoReihe([0.05, 0.142, 0.172, 0.182, 0.155, 0.075]), hoReihe([0.07, 0.15, 0.172, 0.192, 0.18, 0.1])];
  L(bzStrang(LQ, LB, LD, [0, 1, 0], { n: N(13), m: N(12), kante: 0.28, ton: 0.03, f: (t, i) => hoF(F.w, i + Math.round(t * 12)) }), 1, null, {});
  const W = Math.PI;
  const flecken = [
    [[0.24, W * 0.62, 0.17], [0.56, W * 0.42, 0.15], [0.46, W * 0.98, 0.13], [0.82, W * 0.72, 0.14], [0.36, W * 0.08, 0.15], [0.74, W * 0.1, 0.13], [0.1, W * 0.28, 0.08]],
    [[0.3, W * 0.45, 0.2], [0.68, W * 0.6, 0.18], [0.52, W * 0.04, 0.12], [0.2, W * 0.95, 0.12], [0.86, W * 0.2, 0.13], [0.5, W * 0.85, 0.09]]][v % 2];
  flecken.forEach(([t, w, r], i) => L(hoFellfleck(LQ, LB, LD, t, w, r, i + v * 10, hoF(F.d, i)), 1, null, { mat: 'face' }));
  // Hüfthöcker und Schulter geben dem Rücken Form
  for (const s of [-1, 1]) {
    L(sphere3(1, 8, 6), 1, F.w[0], { p: [s * 0.095, 0.662, -0.345], s: [0.05, 0.044, 0.06], noShadow: true });
    L(sphere3(1, 9, 7), 1, F.w[0], { p: [s * 0.108, 0.55, 0.215], s: [0.062, 0.125, 0.09], noShadow: true });
    L(sphere3(1, 9, 7), 1, F.w[1], { p: [s * 0.105, 0.52, -0.31], s: [0.064, 0.13, 0.1], noShadow: true });
  }
  // Euter
  L(sphere3(1, 9, 7), 1, '#e8b0a4', { p: [0, 0.345, -0.2], s: [0.082, 0.058, 0.095], noShadow: true });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) L(cyl3(0.012, 0.009, 0.04, 6), 1, '#d9948a', { mat: 'face', p: [sx * 0.036, 0.29, -0.2 + sz * 0.036] });
  // Hals mit Wamme
  L(bzStrang([[0, 0.585, 0.2], [0, 0.65, 0.33], [0, 0.745, 0.455]], hoReihe([0.1, 0.076, 0.06]), hoReihe([0.145, 0.11, 0.075]), [0, 0.8, -0.6], { n: N(10), m: N(6), kante: 0.32, ton: 0.03, f: (t, i) => (fell === 'schwarz' ? t > 0.25 || i % 4 : t > 0.35 || i % 3) ? hoF(F.d, i + Math.round(t * 7)) : F.w[0] }), 2, null, {});
  L(bzStrang([[0, 0.5, 0.29], [0, 0.545, 0.38], [0, 0.64, 0.455]], hoReihe([0.016, 0.014, 0.01]), hoReihe([0.05, 0.05, 0.02]), [0, 0.75, -0.65], { n: 6, m: 5, kante: 0.4, f: F.d[1] }), 2, null, { noShadow: true });
  // Halsband mit Glocke
  L(torus3(0.09, 0.0115, Math.PI * 2, 5, 16), 2, '#8a2f28', { p: [0, 0.615, 0.33], r: [Math.PI / 2 - 0.62, 0, 0], s: [0.92, 1.3, 1], noShadow: true });
  L(lathe3('hoglocke', [[0.036, 0], [0.033, 0.018], [0.026, 0.05], [0.012, 0.06], [0, 0.06]], 10), 2, '#e3b23c', { p: [0, 0.46, 0.405], shine: 1, noShadow: true });
  L(sphere3(0.01, 6, 4), 2, '#7a5a20', { mat: 'face', p: [0, 0.457, 0.405] });
  // Kopf: Stirn mit Blesse, schmaler Nasenrücken, breites Maul
  L(bzStrang([[0, 0.79, 0.425], [0, 0.765, 0.485], [0, 0.7, 0.575], [0, 0.65, 0.645]], hoReihe([0.045, 0.07, 0.05, 0.046]), hoReihe([0.04, 0.07, 0.056, 0.046]), [0, 0.75, 0.65], { n: N(12), m: N(7), kante: 0.35, ton: 0.03, f: (t, i) => { const u = (i + 0.5) / N(12); return Math.abs(u - 0.25) < (t < 0.35 ? 0.05 : 0.1) ? F.w[0] : hoF(F.d, i + Math.round(t * 9)); } }), 3, null, {});
  L(sphere3(1, 10, 7), 3, F.maul, { p: [0, 0.648, 0.648], s: [0.053, 0.04, 0.036], r: [0.5, 0, 0], noShadow: true });
  L(sphere3(1, 8, 6), 4, F.maul, { p: [0, 0.622, 0.61], s: [0.04, 0.023, 0.05], r: [0.6, 0, 0], noShadow: true });
  L(sphere3(1, 8, 6), 4, F.d[1], { p: [0, 0.655, 0.545], s: [0.04, 0.032, 0.06], r: [0.65, 0, 0], noShadow: true });
  for (const s of [-1, 1]) {
    L(sphere3(1, 6, 5), 3, '#6d3f3a', { mat: 'face', p: [s * 0.024, 0.658, 0.681], s: [0.011, 0.008, 0.006] });
    // Auge mit Lid und Glanz
    L(sphere3(1, 8, 6), 3, '#1a1310', { mat: 'face', p: [s * 0.061, 0.752, 0.52], s: [0.013, 0.018, 0.018] });
    L(sphere3(1, 5, 4), 3, '#ffffff', { mat: 'face', p: [s * 0.0725, 0.758, 0.526], s: [0.003, 0.005, 0.005] });
    L(bzStrang([[s * 0.058, 0.765, 0.495], [s * 0.069, 0.776, 0.518], [s * 0.06, 0.765, 0.544]], 0.008, 0.005, [s, 0.4, 0], { n: 4, m: 4, f: darker(F.d[0], 0.12) }), 3, null, { mat: 'face' });
    // Ohr, innen rosa; Horn
    L(bzStrang([[s * 0.05, 0.79, 0.435], [s * 0.1, 0.798, 0.425], [s * 0.152, 0.776, 0.432]], hoReihe([0.016, 0.034, 0.008]), hoReihe([0.012, 0.012, 0.005]), [0, 0.45, 0.9], { n: 6, m: 5, kante: 0.4, f: (t, i) => (i === 1 || i === 2 ? '#d9a296' : F.d[0]) }), 3, null, { noShadow: true });
    L(bzStrang([[s * 0.036, 0.818, 0.425], [s * 0.074, 0.848, 0.425], [s * 0.088, 0.892, 0.445]], hoReihe([0.0165, 0.0135, 0.004]), hoReihe([0.0165, 0.0135, 0.004]), [0, 0, 1], { n: 6, m: 5, kante: 0.25, f: (t) => (t > 0.7 ? '#6a5a48' : F.horn) }), 3, null, { noShadow: true });
  }
  // Stirnlocke
  for (let i = -1; i <= 1; i++) L(ztSpitze(0.026, 0.014, 0.052), 3, i ? F.w[1] : F.w[0], { mat: 'face', p: [i * 0.017, 0.828, 0.452], r: [2.45, 0, i * 0.35] });
  // Schwanz mit Quaste
  L(bzStrang([[0, 0.68, -0.44], [0, 0.6, -0.485], [0, 0.43, -0.49]], hoReihe([0.02, 0.014, 0.011]), hoReihe([0.02, 0.014, 0.011]), [1, 0, 0], { n: 6, m: 5, f: F.w[1] }), 5, null, { noShadow: true });
  L(bzStrang([[0, 0.45, -0.49], [0, 0.33, -0.49], [0, 0.21, -0.485]], hoReihe([0.011, 0.02, 0.006]), hoReihe([0.011, 0.02, 0.006]), [1, 0, 0], { n: 6, m: 6, kante: 0.6, f: (t) => (t > 0.34 ? darker(F.d[1], 0.15) : F.w[1]) }), 6, null, { noShadow: true });
  // Beine
  [[0.105, 0.22, 1], [-0.105, 0.22, 1], [0.105, -0.31, 0], [-0.105, -0.31, 0]].forEach(([x, z, vorn], i) => {
    const o = 7 + i * 2;
    L(bzStrang([[x * 0.94, 0.52, z], [x, 0.36, z + (vorn ? 0.004 : 0.012)], [x, 0.21, z + (vorn ? 0 : -0.035)]], hoReihe(vorn ? [0.05, 0.04, 0.03] : [0.052, 0.046, 0.029]), hoReihe(vorn ? [0.06, 0.044, 0.032] : [0.08, 0.06, 0.032]), [0, 0, 1], { n: N(7), m: N(5), kante: 0.3, ton: 0.03, f: (t, j) => (vorn ? (t > 0.75 ? F.w[1] : F.w[0]) : t < 0.7 ? hoF(F.d, j + Math.round(t * 6)) : F.w[0]) }), o, null, { noShadow: i > 0 });
    L(bzStrang([[x, 0.235, z + (vorn ? 0 : -0.035)], [x, 0.12, z + (vorn ? 0 : -0.028)], [x, 0.045, z + (vorn ? 0.006 : -0.018)]], hoReihe([0.03, 0.0225, 0.028]), hoReihe([0.032, 0.0235, 0.03]), [0, 0, 1], { n: N(6), m: N(4), kante: 0.3, f: F.w[1] }), o + 1, null, { noShadow: true });
    L(ztStumpf(0.066, 0.078, 0.054, 0.06, 0.05), o + 1, '#4a3a30', { p: [x, 0, z + (vorn ? 0.012 : -0.012)], noShadow: true });
  });
}

// art: 'schar' (Hühner, Hahn, Bienen) oder 'vieh' (Rinder); null, wenn es auf dieser Stufe keine gibt
function hoModell3(art, st, fein) {
  if (HOT.gen !== (V3.ctxGen || 0)) {
    HOT.modelle.clear();
    HOT.gen = V3.ctxGen || 0;
  }
  const key = art + (fein ? 'F' : '') + (art === 'schar' ? HO_HUEHNER.filter((h) => st >= h.ab).length + (st >= 3 ? 'b' : '') : HO_RINDER.filter((r) => st >= r.ab).length);
  let m = HOT.modelle.get(key);
  if (m !== undefined) return m;
  const b = new Bake3(true);
  const alt = GEO3_LOD;
  const rig = [{ parent: -1, pos: [0, 0, 0] }];
  const wer = [];
  GEO3_LOD = fein ? 1 : 0.6;
  try {
    if (art === 'schar') {
      HO_HUEHNER.forEach((h, i) => { if (st >= h.ab) { wer.push({ typ: 'huhn', i, k: rig.length }); hoHuhn(b, rig, rig.length, HO_ART[h.art], st); } });
      if (st >= 3) for (let i = 0; i < HO_BIENEN; i++) { wer.push({ typ: 'biene', i, k: rig.length }); hoBiene(b, rig, rig.length); }
    } else HO_RINDER.forEach((r, i) => { if (st >= r.ab) { wer.push({ typ: 'rind', i, k: rig.length }); hoRind(b, rig, rig.length, r.fell, i); } });
  } finally {
    GEO3_LOD = alt;
  }
  if (wer.length) {
    if (!b.lists.shadow) b.lists.shadow = [];
    const n = mergeFace3(b);
    delete b.lists.shadow;
    m = { geos: finishGeos3(b.build(), n), rig, wer, key: 'ho' + key, scale: 1 };
    for (const g of Object.values(m.geos)) if (g) g.shared = true;
  } else m = null;
  HOT.modelle.set(key, m);
  return m;
}
// Schatten: je Huhn und Rind ein liegendes Rechteck mit dem runden Fleck der Figuren
const HO_FLECK = { huhn: [0.12, 0.17, 0], rind: [0.23, 0.42, 0.03] };
function hoSchatten3(m) {
  if (m.schatten !== undefined) return m.schatten;
  const L = m.wer.filter((T) => HO_FLECK[T.typ]);
  if (!L.length) return (m.schatten = null);
  const P = [];
  const U = [];
  const I = [];
  const W = [];
  const X = [];
  L.forEach((T, n) => {
    const [a, c, z] = HO_FLECK[T.typ];
    const liegt = T.typ === 'rind' && HO_RINDER[T.i].was === 'liegt' ? 1.15 : 1;
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      P.push(x * a * liegt, 0.032, z + y * c * liegt);
      U.push((x + 1) / 2, (y + 1) / 2);
      I.push(T.k, 0, 0, 0);
      W.push(1, 0, 0, 0);
    }
    X.push(n * 4, n * 4 + 2, n * 4 + 1, n * 4, n * 4 + 3, n * 4 + 2);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((v, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(I, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4));
  g.setIndex(X);
  g.shared = true;
  return (m.schatten = g);
}
function hoFigur3(art, st, low) {
  const m = hoModell3(art, st, !low);
  if (!m) return null;
  const group = new THREE.Group();
  const bones = m.rig.map(() => new THREE.Bone());
  m.rig.forEach((r, i) => {
    const pp = r.parent >= 0 ? m.rig[r.parent].pos : [0, 0, 0];
    bones[i].position.set(r.pos[0] - pp[0], r.pos[1] - pp[1], r.pos[2] - pp[2]);
    if (r.parent >= 0) bones[r.parent].add(bones[i]);
  });
  group.add(bones[0]);
  group.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  const add = (geo, mat) => {
    const o = new THREE.SkinnedMesh(geo, mat);
    o.bind(skeleton);
    // die Schar läuft über den ganzen Hof: die Kugel der Ruhelage sagt nichts darüber, wo sie ist
    o.frustumCulled = false;
    group.add(o);
  };
  add(m.geos.lit, mat3('twLit', () => addFade(addRimShine(toonMat({ skinning: true })), 0.45)));
  // runder Schatten unter jedem Tier, am Knochen „Stand“ (ein Aufruf für die ganze Schar)
  const s = hoSchatten3(m);
  if (s) {
    blobMat();
    add(s, mat3('hoSchatten', () => new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, skinning: true })));
    group.children[group.children.length - 1].renderOrder = 2;
  }
  if (!low) add(m.geos.outline || m.geos.lit, mat3('hoUmriss', () => addFade(outlineMat(0.009, true, FIG_OUTLINE_BIAS3), 0.45)));
  group.userData.ho = { group, bones, model: m, skeleton, rest: bones.map((q) => q.position.clone()) };
  return group;
}
// alle Tiere einer Stufe (für Bilder): ein bis zwei Gruppen
const hoTiere3 = (st, low) => ['schar', 'vieh'].map((a) => hoFigur3(a, st, low)).filter(Boolean);

// === Bewegung ==============================================================================================================
// Runde eines Huhns: wo ist es zur Zeit t, was tut es? { x, z, ry, was, u (0–1 in der Tätigkeit), s (Sekunden darin), schritt }
const HO_V = 0.24; // Kacheln je Sekunde
const _hoW = { x: 0, z: 0, ry: 0, was: 'u', u: 0, s: 0, d: 1, schritt: 0 };
function hoWeg(i, t, out = _hoW) {
  const W = HO_HUEHNER[i].weg;
  if (!W.dauer) {
    // je Halt: Dauer des Halts, Dauer des Weges zum nächsten, Richtung dorthin
    W.halt = W.map((p, j) => { const q = W[(j + 1) % W.length]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { d: p[3], w: l / HO_V, ry: Math.atan2(q[0] - p[0], q[1] - p[1]) }; });
    W.dauer = W.halt.reduce((a, h) => a + h.d + h.w, 0);
  }
  let u = (t + i * 7.3) % W.dauer;
  if (u < 0) u += W.dauer;
  let j = 0;
  while (u >= W.halt[j].d + W.halt[j].w) { u -= W.halt[j].d + W.halt[j].w; j++; }
  const h = W.halt[j];
  const vor = W.halt[(j + W.length - 1) % W.length];
  const p = W[j];
  const q = W[(j + 1) % W.length];
  let dr = h.ry - vor.ry;
  dr = Math.atan2(Math.sin(dr), Math.cos(dr));
  if (u < h.d) {
    // steht; in der letzten halben Sekunde dreht es sich zum nächsten Weg
    const k = hoGlatt((u - (h.d - 0.55)) / 0.55);
    out.x = p[0]; out.z = p[1];
    out.ry = vor.ry + dr * k;
    out.was = k > 0 ? 'u' : p[2];
    out.s = u;
    out.d = h.d - 0.55;
    out.u = Math.min(1, u / out.d);
    out.schritt = 0;
    return out;
  }
  const k = (u - h.d) / h.w;
  out.x = hoMix(p[0], q[0], k);
  out.z = hoMix(p[1], q[1], k);
  out.ry = h.ry;
  out.was = 'g';
  out.s = u - h.d;
  out.d = h.w;
  out.u = k;
  out.schritt = Math.min(1, out.s / 0.2, (h.w - out.s) / 0.2);
  return out;
}
// Haltung eines Huhns auf seinem Weg W: Winkel der Gelenke
const _hoP = {};
function hoHuhnHaltung(W, i, t) {
  const w = t * 1.0 + i * 1.7;
  let [leib, hals, kopf, ky, kr, fl, bl, br, vor] = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  let hoch = 0;
  const atem = Math.sin(w * 2.6) * 0.012;
  if (W.was === 'g') {
    // Schritt: der Kopf bleibt beim Auftreten stehen und schnellt dann nach vorn
    const f = W.s * 2.35;
    const a = Math.sin(f * Math.PI * 2);
    bl = a * 0.62 * W.schritt;
    br = -a * 0.62 * W.schritt;
    const r = (f * 2) % 1;
    vor = (r < 0.72 ? 0.5 - r / 0.72 : (r - 0.72) / 0.28 - 0.5) * 0.034 * W.schritt;
    leib = Math.abs(a) * 0.03;
    kr = Math.sin(f * Math.PI * 2) * 0.05 * W.schritt;
  } else if (W.was === 'p' || (W.was === 's' && W.u > 0.62)) {
    // picken: hinunter, zwei Hiebe, kurz hoch
    const p = (W.s / 1.35) % 1;
    const ein = hoGlatt(W.s / 0.25) * hoGlatt((W.d - W.s) / 0.25);
    const runter = (p < 0.16 ? hoGlatt(p / 0.16) : p < 0.72 ? 1 : 1 - hoGlatt((p - 0.72) / 0.2)) * ein;
    const hieb = p > 0.16 && p < 0.72 ? Math.abs(Math.sin((p - 0.16) * 17)) : 0;
    leib = 0.62 * runter;
    hals = (0.95 + 0.16 * hieb) * runter;
    kopf = (0.3 - 0.2 * hieb) * runter;
    ky = p > 0.9 ? 0.4 * Math.sin(w * 3) * ein : 0;
  } else if (W.was === 's') {
    // scharren: abwechselnd links und rechts nach hinten
    const p = (W.s * 1.55) % 2;
    const a = Math.sin((p % 1) * Math.PI);
    leib = 0.2;
    hals = 0.32;
    if (p < 1) bl = -a * 1.05; else br = -a * 1.05;
    kr = (p < 1 ? -1 : 1) * a * 0.12;
  } else if (W.was === 'k') {
    // putzen: Kopf zur Schulter gedreht
    const e = hoGlatt(W.s / 0.4) * hoGlatt((W.d - W.s) / 0.4);
    ky = 2.0 * e;
    hals = 0.35 * e + 0.08 * Math.sin(w * 13) * e;
    kopf = 0.5 * e;
    fl = 0.2 * e;
  } else if (W.was === 'f') {
    const e = hoGlatt(W.s / 0.2) * hoGlatt((W.d - W.s) / 0.3);
    fl = (0.95 + 0.55 * Math.sin(t * 27)) * e;
    leib = -0.32 * e;
    hals = -0.15 * e;
    hoch = 0.012 * Math.abs(Math.sin(t * 13)) * e;
  } else if (W.was === 'r') {
    // krähen: aufrecht, Schnabel zum Himmel
    const e = hoGlatt((W.s - 0.4) / 0.35) * hoGlatt((2.7 - W.s) / 0.4);
    leib = -0.24 * e;
    hals = -0.38 * e;
    kopf = -0.55 * e + 0.05 * Math.sin(t * 31) * e;
    fl = 0.16 * e;
  } else {
    // umschauen: der Kopf ruckt von Blick zu Blick
    const n = Math.floor(w * 1.3);
    const k = hoGlatt(((w * 1.3) % 1) / 0.14);
    ky = hoMix((zuHash(n - 1, i) - 0.5) * 1.7, (zuHash(n, i) - 0.5) * 1.7, k);
    kopf = hoMix((zuHash(n - 1, i + 9) - 0.5) * 0.3, (zuHash(n, i + 9) - 0.5) * 0.3, k);
    kr = kopf;
  }
  return Object.assign(_hoP, { leib, hals, kopf, ky, kr, fl, bl, br, vor, hoch, atem });
}
// Lage der Knochen eines Huhns; B(n) liefert den Knochen n
function hoHuhnLage(B, R, i, t, g, W = hoWeg(i, t), P = hoHuhnHaltung(W, i, t)) {
  const { leib, hals, kopf, ky, kr, fl, bl, br, vor, hoch, atem } = P;
  const st = B(0);
  st.position.set(W.x, 0, W.z);
  st.rotation.set(0, W.ry, 0);
  st.scale.setScalar(g);
  B(1).position.copy(R(1));
  B(1).position.y += hoch;
  B(1).rotation.set(leib + atem, 0, kr * 0.5);
  B(2).position.copy(R(2));
  B(2).position.z += vor;
  B(2).rotation.set(hals, ky * 0.45, 0);
  B(3).rotation.set(kopf - leib * 0.45 - Math.min(0, hals) * 0.2, ky * 0.65, kr);
  B(4).rotation.set(0, fl * 0.2, fl);
  B(5).rotation.set(0, -fl * 0.2, -fl);
  B(6).rotation.set(bl, 0, 0);
  B(7).rotation.set(br, 0, 0);
}
// Biene: Achter zwischen Kasten und Blüten
const _hoB = [0, 0, 0, 0];
function hoBieneOrt(i, t, st, out = _hoB) {
  const K = HOF_BAU.beuten.filter((q) => st >= q[3]);
  const [x, z] = K[i % K.length];
  const w = t * (1.05 + 0.13 * i) + i * 2.1;
  out[0] = x + 0.2 + Math.sin(w) * 0.17 + Math.sin(w * 2.3 + i) * 0.045;
  out[1] = 0.3 + Math.sin(w * 1.7 + i * 2) * 0.13 + 0.02 * Math.sin(t * 9 + i);
  out[2] = z + 0.14 + Math.cos(w * 0.8 + i) * 0.16;
  out[3] = Math.atan2(Math.cos(w), -Math.sin(w * 0.8 + i) * 0.7);
  return out;
}
// Lage der Knochen eines Rinds
const _hoR = {};
function hoRindHaltung(o, i, t) {
  const w = t + i * 5.3;
  const liegt = o.was === 'liegt';
  const D = o.was === 'grast' ? 15 : 11;
  const u = (w % D) / D;
  const n = Math.floor(w / D);
  // unten grasen, oben kauen und schauen
  const unten = o.was === 'grast' ? hoGlatt(u / 0.09) * (1 - hoGlatt((u - 0.6) / 0.1)) : 0;
  const zupf = unten * Math.max(0, Math.sin(w * 3.6)) * 0.09;
  const kau = (1 - unten) * (Math.sin(w * 5.2) * 0.5 + 0.5);
  const blick = (1 - unten) * hoMix((zuHash(n, i) - 0.5) * 1.1, (zuHash(n + 1, i) - 0.5) * 1.1, hoGlatt((u - 0.85) / 0.12));
  const hieb = Math.max(0, Math.sin(w * 0.62 + i)) ** 6;
  return Object.assign(_hoR, {
    atem: Math.sin(w * 1.5) * 0.006, kipp: liegt ? 0.07 : Math.sin(w * 0.5) * 0.012,
    // Hals, Kopf, Maul
    hx: unten * 1.05 + zupf + (liegt ? 0.08 : 0) + Math.sin(w * 0.8) * 0.02, hy: blick * 0.6 + unten * Math.sin(w * 0.55) * 0.22,
    kx: unten * 0.12 + zupf * 0.8 + (1 - unten) * Math.sin(w * 1.1) * 0.03, ky: blick * 0.35, kz: Math.max(0, Math.sin(w * 0.9 + 1) - 0.93) * 2.2 * Math.sin(w * 22),
    mx: kau * 0.13 + unten * Math.max(0, Math.sin(w * 3.6 + 1)) * 0.16, mz: Math.sin(w * 5.2) * 0.07 * (1 - unten),
    // Schwanz: hängt, schlägt ab und zu nach den Fliegen
    s1: Math.sin(w * 1.3) * 0.1 + hieb * Math.sin(w * 6.5) * 0.75, s2: Math.sin(w * 1.3 - 0.8) * 0.16 + hieb * Math.sin(w * 6.5 - 1.1) * 0.95
  });
}
function hoRindLage(B, R, o, i, t, P = hoRindHaltung(o, i, t)) {
  const st = B(0);
  st.position.set(o.x, 0, o.z);
  st.rotation.set(0, o.ry, 0);
  st.scale.setScalar(o.g);
  const liegt = o.was === 'liegt';
  B(1).position.copy(R(1));
  B(1).position.y += P.atem + (liegt ? -0.315 : 0);
  B(1).rotation.set(0, 0, P.kipp);
  B(2).rotation.set(P.hx, P.hy, 0);
  B(3).rotation.set(P.kx, P.ky, P.kz);
  B(3).scale.setScalar(o.kopf || 1);
  B(4).rotation.set(P.mx, 0, P.mz);
  B(5).rotation.set(-0.08 - (liegt ? 0.5 : 0), 0, P.s1);
  B(6).rotation.set(-0.05 - (liegt ? 0.4 : 0), 0, P.s2);
  for (let q = 0; q < 4; q++) {
    const vorn = q < 2;
    const s = q % 2 ? -1 : 1;
    const [oben, un] = liegt ? (vorn ? [-1.36, 2.55] : [-1.2, 1.5]) : [0, 0];
    B(7 + q * 2).rotation.set(oben, 0, liegt ? s * (vorn ? 0.12 : 0.34) : 0);
    B(8 + q * 2).rotation.set(un, 0, 0);
  }
}
// ganze Schar zur Zeit t; da: 1 alle draußen, 0 alle im Stall (Überfall)
function hoLage3(a, t, st = 10, da = 1) {
  const m = a.model;
  for (const T of m.wer) {
    const B = (n) => a.bones[T.k + n];
    const R = (n) => a.rest[T.k + n];
    if (T.typ === 'huhn') hoHuhnLage(B, R, T.i, t, HO_HUEHNER[T.i].g * da);
    else if (T.typ === 'rind') {
      hoRindLage(B, R, HO_RINDER[T.i], T.i, t);
      B(0).scale.multiplyScalar(da);
    }
    else {
      const [x, y, z, ry] = hoBieneOrt(T.i, t, st);
      B(0).position.set(x, y, z);
      B(0).rotation.set(0.1 * Math.sin(t * 7 + T.i), ry, 0.16 * Math.sin(t * 38 + T.i));
      B(0).scale.setScalar(1.15 * da);
    }
  }
}
