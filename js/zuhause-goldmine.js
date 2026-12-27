'use strict';
// Zuhause, Teil 15: die Goldmine (seit 16.61 neu gebaut, vorher in zuhause-werk.js).
//   Bauteil zhmine, 3 × 3 Kacheln, roof 'L<Stufe>F<Füllung 0–3>' (zaMineBild in zuhause-ausbau.js)
//   Berg aus kantigen Felsblöcken mit Simsen, Goldadern und Bewuchs · Stollen mit Holzausbau · Gleis mit Prellbock ·
//   Förderturm über dem Schacht mit Seilrad · Winde (ab Form 4 eine Dampfmaschine) · Goldkiste, die sich mit dem Lager füllt
// Fünf Ausbauformen (je vier Stufen, zwForm): 1 Rundholz, 2 starkes Holz, 3 Stein und Eisen, 4 Stahl und Dampf, 5 Marmor, Gold und
// Seelensteine. Innerhalb einer Form kommen je Stufe Goldadern und Kleinkram dazu.
// Seilrad, Förderkübel und Lore bewegen sich (gmTick3); für das Bild im Bauladen und das Stück in der Hand liegen sie still (gmStill3).
const GM = {
  stollen: { x: -0.44, z: 0.2 }, // Mitte und Vorderkante des Eingangs
  turm: { x: 0.8, z: -0.34, h: [0, 1.72, 1.84, 1.98, 2.1, 2.2] },
  rad: { r: 0.3 },
  kiste: { x: 0.84, z: 1.02 },
  lore: { ein: -0.12, aus: 1.0 },
  // Felsblöcke: [Form, x, z, Breite, Tiefe, Höhe, Drehung, Farbe]
  fels: [
    [0, -0.36, -1.0, 0.66, 0.46, 1.86, 0.3, 0], [1, -1.04, -0.86, 0.45, 0.52, 1.34, 1.1, 1], [2, 0.3, -1.1, 0.48, 0.36, 1.42, 2.2, 2], [3, 1.0, -1.18, 0.42, 0.29, 0.8, 0.7, 1],
    [4, -0.42, -0.5, 0.64, 0.42, 1.44, 1.9, 2], [5, -1.13, -0.16, 0.34, 0.46, 0.94, 0.4, 0], [6, 0.17, -0.4, 0.3, 0.44, 1.04, 2.8, 3], [7, -1.2, 0.38, 0.21, 0.25, 0.46, 1.2, 2], [8, 0.2, 0.08, 0.17, 0.2, 0.4, 0.2, 1]
  ],
  stein: ['#97876c', '#86775d', '#a29276', '#7c6e57'],
  hell: '#cdbb90',
  holz: ['#a87c4c', '#96693d', '#b88a56', '#86592f'],
  // Form: Balken, Pfosten der Kiste, Beschlag, Rad
  bau: [null,
    { b: '#a9794a', d: '#8a5e36', m: '#6a6660', rad: '#8d6238', art: 'holz' },
    { b: '#94673c', d: '#74502f', m: '#5e6068', rad: '#7a8290', art: 'holz' },
    { b: '#74502f', d: '#5a3e26', m: '#6a707c', rad: '#8a92a0', art: 'holz' },
    { b: '#747e8e', d: '#535c6a', m: '#c98a4e', rad: '#9aa4b2', art: 'stahl' },
    { b: '#efe6d2', d: '#cfc3a8', m: '#f0c040', rad: '#f0c040', art: 'marmor' }]
};

// === 3D: Grundformen =======================================================================================================
// Felsblock mit Höhe und Halbmesser 1: Ecken mit Winkel und je Ring [Höhe, Halbmesser], zwei Simse. Flächen kantig schattiert
const GM_RINGE = [[0, 1.05], [0.32, 1.0], [0.36, 0.89], [0.66, 0.84], [0.7, 0.72], [0.92, 0.64], [1, 0.42]];
const GM_ECKEN = new Map();
function gmEcken(v) {
  let E = GM_ECKEN.get(v);
  if (!E) {
    const rnd = mulberry32(977 + v * 61);
    const n = 7 + (v % 3);
    E = Array.from({ length: n }, (_, i) => {
      const r = 0.84 + rnd() * 0.24;
      const s = [0, (rnd() - 0.5) * 0.12, (rnd() - 0.5) * 0.12, (rnd() - 0.5) * 0.07];
      return { a: ((i + (rnd() - 0.5) * 0.55) / n) * Math.PI * 2 - Math.PI, R: GM_RINGE.map(([y, q], j) => [y + s[(j + 1) >> 1], q * r * (0.95 + rnd() * 0.1)]) };
    });
    GM_ECKEN.set(v, E);
  }
  return E;
}
const gmKlotz = (v) => geo3('gmk' + v, () => {
  const E = gmEcken(v);
  const n = E.length;
  const P = (i, j) => { const e = E[i % n]; return [Math.sin(e.a) * e.R[j][1], e.R[j][0], Math.cos(e.a) * e.R[j][1]]; };
  const D = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j + 1 < GM_RINGE.length; j++) {
      const [a, b, c, d] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
      D.push([a, b, c], [a, c, d]);
    }
    D.push([P(i, 6), P(i + 1, 6), [0, 1.03, 0]]);
  }
  const g = new THREE.BufferGeometry();
  const pos = [];
  const nor = [];
  const glatt = new Map();
  const key = (p) => p.map((q) => q.toFixed(3)).join();
  const N = D.map((T) => {
    for (const p of T) pos.push(...p);
    const u = new THREE.Vector3(T[1][0] - T[0][0], T[1][1] - T[0][1], T[1][2] - T[0][2]);
    const w = new THREE.Vector3(T[2][0] - T[0][0], T[2][1] - T[0][1], T[2][2] - T[0][2]);
    const m = u.cross(w).normalize();
    for (const p of T) {
      const k = key(p);
      const q = glatt.get(k);
      if (q) q.add(m); else glatt.set(k, m.clone());
    }
    return m;
  });
  // ein wenig weich, sonst reißt der Umriss an den Kanten auf
  D.forEach((T, i) => { for (const p of T) { const q = glatt.get(key(p)).clone().normalize().multiplyScalar(0.4).addScaledVector(N[i], 0.75).normalize(); nor.push(q.x, q.y, q.z); } });
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
});
// Punkt auf dem Fels B in Richtung a (0 = nach vorn, rechts positiv) auf der Höhe q (0 … 1)
function gmPunkt(B, a, q) {
  const [v, x, z, rx, rz, h, r] = B;
  const E = gmEcken(v);
  const n = E.length;
  const c = Math.cos(r);
  const s = Math.sin(r);
  const lx = (Math.sin(a) * c - Math.cos(a) * s) / rx;
  const lz = (Math.sin(a) * s + Math.cos(a) * c) / rz;
  let w = Math.atan2(lx, lz);
  if (w < E[0].a) w += Math.PI * 2;
  let i = n - 1;
  while (i > 0 && E[i].a > w) i--;
  const weit = (e) => {
    let j = 0;
    while (j + 2 < e.R.length && e.R[j + 1][0] < q) j++;
    const [A, C] = [e.R[j], e.R[j + 1]];
    return A[1] + (C[1] - A[1]) * Math.max(0, Math.min(1, (q - A[0]) / Math.max(1e-4, C[0] - A[0])));
  };
  const [e, f] = [E[i], E[(i + 1) % n]];
  const [r1, r2] = [weit(e), weit(f)];
  const [x1, z1, x2, z2] = [Math.sin(e.a) * r1, Math.cos(e.a) * r1, Math.sin(f.a) * r2, Math.cos(f.a) * r2];
  const [dx, dz] = [Math.sin(w), Math.cos(w)];
  // Schnitt des Strahls mit der Kante
  const den = dx * (z2 - z1) - dz * (x2 - x1);
  const k = Math.abs(den) < 1e-5 ? r1 : (x1 * (z2 - z1) - z1 * (x2 - x1)) / den;
  const X = dx * k * rx;
  const Z = dz * k * rz;
  return [x + X * c + Z * s, q * h, z - X * s + Z * c];
}
// Quader mit nur 12 Dreiecken: Flächen fast eben schattiert, zu den Ecken ein wenig rund (so schließt sich der Umriss)
const gmQ = (w, h, d) => geo3(`gmq${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)}`, () => {
  const g = new THREE.BoxGeometry(w, h, d);
  const P = g.attributes.position;
  const N = g.attributes.normal;
  const v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    v.set(N.getX(i) + Math.sign(P.getX(i)) * 0.3, N.getY(i) + Math.sign(P.getY(i)) * 0.3, N.getZ(i) + Math.sign(P.getZ(i)) * 0.3).normalize();
    N.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
});
const gmScheibe = () => geo3('gmscheibe', () => new THREE.CircleGeometry(1, 9).rotateX(-Math.PI / 2));
// Pyramiden ohne Boden: je Halm [x, z, Spitze x, Höhe, Spitze z, Breite]; Grasbüschel mit acht Halmen
function gmSpitzen(L) {
  const g = new THREE.BufferGeometry();
  const pos = [];
  const nor = [];
  for (const [x, z, tx, l, tz, b] of L) for (let j = 0; j < 3; j++) {
    const p = j * 2.0944 + x * 9;
    const q = p + 2.0944;
    pos.push(x + Math.cos(p) * b, 0, z + Math.sin(p) * b, tx, l, tz, x + Math.cos(q) * b, 0, z + Math.sin(q) * b);
    for (const a of [p, p + 1.05, q]) { const n = new THREE.Vector3(Math.cos(a) * 0.6, 0.9, Math.sin(a) * 0.6).normalize(); nor.push(n.x, n.y, n.z); }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}
const gmHalme = (v) => geo3('gmhalme' + v, () => {
  const rnd = mulberry32(5 + v * 13);
  return gmSpitzen(Array.from({ length: 8 }, (_, i) => {
    const a = i * 0.785 + rnd();
    const r = 0.12 + rnd() * 0.36;
    const l = 0.6 + rnd() * 0.55;
    const k = 0.25 + r * 0.9;
    return [Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * (r + k * l * 0.7), l, Math.sin(a) * (r + k * l * 0.7), 0.1];
  }));
});
const gmBuschel = (b, M, x, y, z, s, f) => b.add(gmHalme(Math.abs(Math.round(x * 7 + z * 11)) % 4), f, { parent: M, p: [x, y, z], s, r: [0, x * 5, 0], mat: 'detail' });
// Tannenetage: Kegel mit gezacktem Saum
const gmZweige = () => geo3('gmzweige', () => {
  const g = new THREE.BufferGeometry();
  const pos = [];
  const nor = [];
  const n = 18;
  const P = (i) => { const a = (i / n) * Math.PI * 2; const r = i % 2 ? 0.7 : 1 + 0.08 * Math.sin(i * 2.1); return [Math.cos(a) * r, i % 2 ? 0.14 : -0.04, Math.sin(a) * r]; };
  for (let i = 0; i < n; i++) {
    const [p, q] = [P(i), P(i + 1)];
    pos.push(...p, 0, 1, 0, ...q);
    for (const a of [p, [p[0] + q[0], 0, p[2] + q[2]], q]) { const m = new THREE.Vector3(a[0], 0.75, a[2]).normalize(); nor.push(m.x, m.y, m.z); }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
});
// flacher Fleck auf dem Boden mit unregelmäßigem Rand
const gmFleck = (v) => geo3('gmfleck' + v, () => {
  const rnd = mulberry32(41 + v * 7);
  const n = 26;
  const R = Array.from({ length: n }, (_, i) => 0.86 + 0.09 * Math.sin(i * 1.3 + v) + rnd() * 0.12);
  const g = new THREE.BufferGeometry();
  const pos = [];
  for (let i = 0; i < n; i++) {
    const [a, c] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2];
    pos.push(Math.cos(a) * R[i], 0, Math.sin(a) * R[i], 0, 0, 0, Math.cos(c) * R[(i + 1) % n], 0, Math.sin(c) * R[(i + 1) % n]);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return g;
});
// Rundholz mit hellen Schnittflächen und Jahresringen (kappe: 1 Anfang, 2 Ende, 3 beide)
function gmStamm(b, M, a, c, r, farbe, kappe = 0) {
  ztStab(b, M, a, c, r, farbe, { seg: r < 0.045 ? 6 : 8 });
  if (!kappe) return;
  const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize();
  for (const [p, s, an] of [[a, -1, kappe & 1], [c, 1, kappe & 2]]) {
    if (!an) continue;
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().multiplyScalar(s));
    for (const [k, h, f] of r < 0.05 ? [[0.86, 0.004, '#dfb985'], [0.4, 0.008, '#a97c48']] : [[0.88, 0.004, '#dfb985'], [0.58, 0.008, '#c1935a'], [0.42, 0.012, '#dbb27c'], [0.16, 0.016, '#8f6236']]) {
      b.add(gmScheibe(), f, { parent: M, m: new THREE.Matrix4().compose(new THREE.Vector3(...p).addScaledVector(d, s * h), q, new THREE.Vector3(r * k, r * k, r * k)), mat: 'detail' });
    }
  }
}
// Balken je Form: Rundholz, Stahlträger oder Marmorsäule mit Goldringen
function gmTraeger(b, M, a, c, r, t, kappe) {
  const C = GM.bau[t];
  if (C.art === 'holz') return gmStamm(b, M, a, c, r, C.b, kappe);
  ztStab(b, M, a, c, r * (t === 4 ? 0.82 : 0.9), C.b, { kant: t === 4, seg: 9, o: { mat: 'bau', shine: t === 4 ? BAU3_STAHL : BAU3_RUNDMARMOR } });
  const d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  for (const k of [0.04, 0.5, 0.96]) {
    const p = (q) => [a[0] + d[0] * q, a[1] + d[1] * q, a[2] + d[2] * q];
    ztStab(b, M, p(k - 0.02), p(k + 0.02), r * 1.22, C.m, { kant: t === 4, seg: 9, o: { shine: 1 } });
  }
}
const gmBrett = (b, M, w, h, d, p, r, farbe, o) => b.add(gmQ(w, h, d), farbe, Object.assign({ parent: M, p, r, mat: 'bau', shine: BAU3_HOLZ }, o));
const gmNagel = (b, M, p) => b.add(gmQ(0.03, 0.016, 0.03), '#3c3a3e', { parent: M, p, r: [0.45, 0, 0], mat: 'detail' });
// Goldader: ein dunkler Riss über den Fels, darin sitzen helle Klumpen, von (a0, q0) nach (a1, q1)
function gmAder(b, M, B, a0, q0, a1, q1, n, s) {
  const P = Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    const a = a0 + (a1 - a0) * k + Math.sin(i * 2.3 + a0 * 5) * 0.09;
    return [...gmPunkt(B, a, Math.max(0.05, Math.min(0.97, q0 + (q1 - q0) * k + Math.cos(i * 1.9 + q0 * 7) * 0.05))), a];
  });
  P.forEach(([x, y, z, a], i) => {
    if (i < n) zwStab(b, M, [x, y, z], P[i + 1].slice(0, 3), 0.034 + 0.012 * (i % 2), '#4a3a26', { mat: 'detail' });
    const g = s * (0.78 + 0.5 * Math.abs(Math.sin(i * 3.1 + a0 * 9)));
    const f = [ZW.gold, ZW.goldH, '#e2a52e'][i % 3];
    b.add(rockGeo(i % 5, 0), f, { parent: M, p: [x + Math.sin(a) * 0.02, y + 0.006, z + Math.cos(a) * 0.02], s: [g, g * 0.94, g], r: [i * 0.7, i * 1.7, 0], shine: 1, top: '#fff0b0', topK: 0.45 });
    if (g > s) b.add(rockGeo((i + 1) % 5, 0), i % 2 ? ZW.goldH : ZW.gold, { parent: M, p: [x + Math.sin(a) * 0.03 + Math.cos(a) * g * 1.15, y - g * 0.5, z + Math.cos(a) * 0.03 - Math.sin(a) * g * 1.15], s: g * 0.5, shine: 1, mat: 'detail' });
  });
}
// Bewuchs auf der Kuppe: Grasnarbe, die gezackt über die Kante hängt, mit Halmen
const gmNarbe = (v) => geo3('gmnarbe' + v, () => {
  const rnd = mulberry32(71 + v * 19);
  const n = 11;
  const R = Array.from({ length: n * 2 }, (_, i) => [0.82 + rnd() * 0.2, i % 2 ? -0.35 - rnd() * 0.25 : -0.9 - rnd() * 0.6]);
  const g = new THREE.BufferGeometry();
  const pos = [];
  const nor = [];
  const P = (i, unten) => { const j = i % (n * 2); const a = (j / (n * 2)) * Math.PI * 2; const r = R[j][0] * (unten ? 1.14 : 0.9); return [Math.cos(a) * r, unten ? R[j][1] : 0.02 * (j % 3), Math.sin(a) * r]; };
  const N = (p, h) => { const m = new THREE.Vector3(p[0], h, p[2]).normalize(); nor.push(m.x, m.y, m.z); };
  for (let i = 0; i < n * 2; i++) {
    const [a, c, d, e] = [P(i), P(i + 1), P(i, 1), P(i + 1, 1)];
    pos.push(...a, 0, 0.32, 0, ...c, ...d, ...a, ...e, ...a, ...c, ...e);
    for (const [p, h] of [[a, 1.5], [[0, 0, 0], 1], [c, 1.5], [d, 0.5], [a, 1.5], [e, 0.5], [a, 1.5], [c, 1.5], [e, 0.5]]) N(p, h);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
});
function gmGras(b, M, x, y, z, rx, rz, v) {
  b.add(gmNarbe(v % 4), '#6f9e42', { parent: M, p: [x, y + 0.02, z], s: [rx, 0.12, rz], r: [0, v, 0], top: '#8dbb50', topK: 0.55, shade: 0.35 });
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + v;
    gmBuschel(b, M, x + Math.sin(a) * rx * 0.6, y + 0.03, z + Math.cos(a) * rz * 0.6, 0.11 + 0.03 * (i % 2), i % 2 ? '#86b94c' : '#6fa241');
  }
}
function gmTanne(b, M, x, y, z, g) {
  b.add(cyl3(0.035, 0.055, 0.3, 6), '#7a5232', { parent: M, p: [x, y + 0.1 * g, z], s: g });
  for (const [k, r, h, f] of [[0.14, 0.27, 0.34, '#35672f'], [0.3, 0.215, 0.31, '#41783a'], [0.46, 0.155, 0.28, '#4f8b44'], [0.61, 0.095, 0.24, '#62a052']]) b.add(gmZweige(), f, { parent: M, p: [x, y + k * g, z], s: [r * g, h * g, r * g], r: [0.03, k * 9, -0.02], top: '#86bd5e', topK: 0.3 });
}
function gmLaterne(b, M, x, y, z) {
  b.add(gmQ(0.12, 0.15, 0.12), '#ffd27a', { parent: M, p: [x, y, z], mat: 'glow' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(tinyBox(0.022, 0.18, 0.022), '#33302e', { parent: M, p: [x + sx * 0.062, y, z + sz * 0.062], mat: 'detail' });
  b.add(cyl3(0.03, 0.115, 0.07, 4), '#3a3634', { parent: M, p: [x, y + 0.115, z], r: [0, Math.PI / 4, 0] });
  b.add(tinyBox(0.16, 0.03, 0.16), '#3a3634', { parent: M, p: [x, y - 0.09, z] });
}
// Spitzhacke: Stiel von a nach c, der Kopf sitzt bei c
function gmHacke(b, M, a, c, g = 1) {
  zwStab(b, M, a, c, 0.024 * g, '#b1834e');
  const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize();
  const Q = M.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...c).addScaledVector(d, -0.04 * g), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), new THREE.Vector3(g, g, g)));
  b.add(tinyBox(0.07, 0.075, 0.07), '#7c8490', { parent: Q, p: [0, 0, 0], shine: 0.8 });
  for (const s of [-1, 1]) b.add(horn3(0.25, 0.04, 6), '#aeb6c2', { parent: Q, p: [s * 0.02, 0, 0], r: [0, 0, -s * 1.72], shine: 0.9 });
}

// === 3D: die Mine ==========================================================================================================
function gmBerg3(b, M, t, lv) {
  const g = 0.94 + t * 0.02;
  const F = GM.fels.map(([v, x, z, rx, rz, h, r, c]) => [v, x, z, rx * g, rz * g, h * (0.92 + t * 0.03), r, c]);
  for (const [v, x, z, rx, rz, h, r, c] of F) b.add(gmKlotz(v), GM.stein[c], { parent: M, p: [x, -0.03, z], s: [rx, h + 0.03, rz], r: [0, r, 0], mat: 'bau', shine: BAU3_STATUE, top: GM.hell, topK: 0.5, shade: 0.42 });
  // Geröll am Fuß
  for (const [v, x, z, s] of [[4, -1.36, 0.66, 0.12], [0, -1.02, 0.66, 0.09], [2, 0.42, 0.24, 0.1], [3, 1.4, -0.78, 0.15], [1, 1.36, -0.5, 0.08], [2, -1.42, -0.42, 0.13], [0, 0.02, 0.36, 0.07], [4, -0.9, 0.44, 0.1]]) {
    b.add(rockGeo(v, 0), GM.stein[v % 4], { parent: M, p: [x, s * 0.35, z], s: [s, s * 0.75, s], r: [0, v * 2, 0], mat: 'bau', shine: BAU3_STATUE, top: GM.hell, topK: 0.4 });
  }
  // Risse in den großen Wänden
  for (const [k, a, q0, q1] of [[0, -0.5, 0.95, 0.7], [1, -0.2, 0.9, 0.42], [5, 0.2, 0.9, 0.3], [2, 0.3, 0.92, 0.55], [4, -0.75, 0.95, 0.66], [6, 0.3, 0.92, 0.4]]) {
    for (let i = 0; i < 4; i++) {
      const [A, C] = [i / 4, (i + 1) / 4].map((q) => gmPunkt(F[k], a + Math.sin(q * 9 + k) * 0.12, q0 + (q1 - q0) * q));
      zwStab(b, M, A, C, 0.018 - i * 0.003, '#54483a', { mat: 'detail' });
    }
  }
  // Goldadern: mit jeder Stufe mehr und länger
  const adern = [[4, 0.5, 0.94, 1.05, 0.72], [5, -0.15, 0.32, 0.45, 0.8], [0, 0.0, 0.93, 0.7, 0.8], [6, -0.3, 0.45, 0.35, 0.8], [1, 0.3, 0.66, 0.75, 0.94], [2, -0.2, 0.93, 0.35, 0.72], [7, -0.3, 0.3, 0.5, 0.75], [3, -0.4, 0.5, 0.4, 0.85], [0, -0.9, 0.7, -0.35, 0.95], [5, 0.7, 0.85, 1.2, 0.5], [2, 0.6, 0.9, 1.1, 0.6], [1, -0.8, 0.5, -0.2, 0.75]];
  adern.slice(0, 4 + Math.min(8, Math.floor(lv * 0.45))).forEach(([k, a0, q0, a1, q1], i) => gmAder(b, M, F[k], a0, q0, a1, q1, i < 3 ? 5 : 4, 0.062 + t * 0.004));
  // Bewuchs
  const kuppe = (k, dx, dz, rx, rz, v) => gmGras(b, M, F[k][1] + dx, F[k][5] * 1.0, F[k][2] + dz, rx, rz, v);
  kuppe(1, 0.0, 0.02, 0.25, 0.28, 11);
  kuppe(3, 0.02, 0, 0.23, 0.15, 12);
  kuppe(5, 0, 0, 0.17, 0.23, 13);
  if (t < 5) kuppe(0, -0.06, -0.02, 0.3, 0.2, 14);
  gmTanne(b, M, -1.06, F[1][5] + 0.02, -0.92, 1);
  if (t < 5) gmTanne(b, M, 1.08, F[3][5] + 0.02, -1.2, 0.72);
  for (const [x, z, k] of [[-1.42, 0.12, 0], [-1.4, 1.3, 1], [1.42, 0.98, 0], [1.36, -0.12, 1], [0.36, 1.42, 0], [-0.92, 1.44, 1], [1.4, -1.36, 0]]) gmBuschel(b, M, x, 0, z, 0.19, k ? '#7fb04a' : '#6a9a3e');
  return F;
}
// Stollen: Ausbau aus Rundholz, ab Form 3 ein gemauerter Bogen, Vordach aus Brettern, Schild mit gekreuzten Hacken
function gmStollen3(b, M, t, s) {
  const { x, z } = GM.stollen;
  const C = GM.bau[t];
  const P = (p) => [x + p[0], p[1], z + p[2]];
  b.add(gmQ(0.86, 1.0, 0.6), '#120d0a', { parent: M, p: P([0, 0.48, -0.36]) });
  // zweiter Ausbau tief im Dunkeln und das Licht einer Grubenlampe
  for (const sx of [-1, 1]) ztStab(b, M, P([sx * 0.3, 0, -0.05]), P([sx * 0.27, 0.8, -0.05]), 0.04, '#5a4028');
  ztStab(b, M, P([-0.36, 0.82, -0.05]), P([0.36, 0.83, -0.05]), 0.042, '#5a4028');
  b.add(sphere3(0.045, 7, 5), '#ffbe5a', { parent: M, p: P([0.17, 0.66, -0.03]), mat: 'glow' });
  if (t <= 2) {
    // Rundholz, leicht nach innen geneigt; Seitenwände aus Schwarten
    for (const sx of [-1, 1]) {
      gmStamm(b, M, P([sx * 0.47, 0, 0.02]), P([sx * 0.41, 1.03, -0.01]), 0.08, C.b, 2);
      for (let k = 0; k < 4; k++) gmBrett(b, M, 0.05, 0.19, 0.4, P([sx * (0.47 - k * 0.012), 0.14 + k * 0.215, -0.24]), [0, 0, sx * 0.05], GM.holz[(k + (sx > 0 ? 1 : 0)) % 4]);
      if (t >= 2) gmStamm(b, M, P([sx * 0.7, 0, 0.2]), P([sx * 0.46, 0.86, 0.02]), 0.045, C.d);
    }
    gmStamm(b, M, P([-0.66, 1.08, 0.02]), P([0.68, 1.11, 0.0]), 0.095, C.b, 3);
    for (const sx of [-1, 1]) b.add(cyl3(0.108, 0.108, 0.09, 9), ZT_SEIL, { parent: M, p: P([sx * 0.43, 1.09, 0.01]), r: [0, 0, Math.PI / 2], mat: 'detail' });
  } else {
    // gemauerter Bogen: Quader links und rechts, neun Keilsteine, Schlussstein mit Gold
    const st = t === 5 ? ['#efe6d2', '#ddd2b9'] : t === 4 ? ['#8e8a86', '#7a7672'] : ['#a99c86', '#918570'];
    const mat = { mat: 'bau', shine: t === 5 ? BAU3_MARMOR : BAU3_STATUE };
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) b.add(wbox(0.25 - (k % 2) * 0.03, 0.225, 0.3, 0.025), st[(k + (sx > 0 ? 1 : 0)) % 2], Object.assign({ parent: M, p: P([sx * 0.51, 0.11 + k * 0.23, -0.04]) }, mat));
    for (let k = 0; k < 9; k++) {
      const a = (k / 8) * Math.PI;
      const m = k === 4;
      b.add(wbox(m ? 0.2 : 0.16, m ? 0.31 : 0.24, m ? 0.36 : 0.29, 0.025), m ? C.m : st[k % 2], Object.assign({ parent: M, p: P([Math.cos(a) * 0.5, 0.68 + Math.sin(a) * 0.46, m ? -0.02 : -0.04]), r: [0, 0, a - Math.PI / 2] }, m ? { shine: 1 } : mat));
    }
    for (const sx of [-1, 1]) b.add(wbox(0.34, 0.1, 0.38, 0.02), st[1], Object.assign({ parent: M, p: P([sx * 0.51, 0.02, -0.02]) }, mat));
  }
  // Vordach: Bretter auf zwei Pfetten, keines genau wie das andere
  const y = t <= 2 ? 1.26 : 1.36;
  for (const [dz, dy] of [[0.24, -0.075], [-0.16, 0.115]]) gmStamm(b, M, P([-0.7, y + dy - 0.045, dz]), P([0.7, y + dy - 0.045, dz]), 0.035, C.art === 'holz' ? C.d : '#5a3e26', 3);
  for (const sx of [-1, 1]) ztStab(b, M, P([sx * 0.6, t <= 2 ? 1.1 : 0.98, 0.0]), P([sx * 0.6, y - 0.13, 0.25]), 0.03, C.art === 'holz' ? C.d : '#5a3e26');
  for (let k = 0; k < 8; k++) {
    const q = zuHash(k, 5);
    const X = -0.66 + k * 0.188;
    if (t < 4) {
      gmBrett(b, M, 0.172, 0.034, 0.46 + q * 0.09, P([X, y + 0.03 + (k % 2) * 0.012, 0.015 + q * 0.03]), [0.45, (q - 0.5) * 0.05, 0], GM.holz[(k * 3 + 1) % 4], { top: '#cda26a', topK: 0.3 });
      for (const [dz, dy] of [[0.19, -0.03], [-0.13, 0.125]]) gmNagel(b, M, P([X + (q - 0.5) * 0.05, y + dy + 0.03, dz]));
    } else if (k < 7) b.add(wbox(0.205, 0.04, 0.52, 0.015), t === 5 ? (k % 2 ? '#7d4cc0' : '#6c3fae') : k % 2 ? '#8c5a42' : '#7d4d38', { parent: M, p: P([-0.62 + k * 0.207, y + 0.03, 0.02]), r: [0.45, 0, 0], mat: 'bau', shine: t === 5 ? BAU3_BLECH : BAU3_ROSTBLECH, top: t === 5 ? '#b48cf0' : '#b07a58', topK: 0.3 });
  }
  if (t >= 4) b.add(gmQ(1.5, 0.055, 0.06), C.m, { parent: M, p: P([0, y - 0.08, 0.26]), r: [0.45, 0, 0], shine: 1 });
  // Schild
  gmBrett(b, M, 0.44, 0.25, 0.035, P([0, y - 0.075, 0.32]), [-0.4, 0, 0.03], t === 5 ? '#5a3a9a' : '#c79a60');
  b.add(gmQ(0.48, 0.035, 0.05), C.m, { parent: M, p: P([0, y + 0.045, 0.27]), r: [-0.4, 0, 0.03], shine: 0.8 });
  for (const sx of [-1, 1]) {
    zwStab(b, M, P([sx * 0.11, y - 0.165, 0.378]), P([-sx * 0.08, y - 0.02, 0.317]), 0.013, '#6a4424', { mat: 'detail' });
    zwStab(b, M, P([-sx * 0.15, y - 0.06, 0.334]), P([-sx * 0.02, y + 0.012, 0.304]), 0.017, '#eef2f8', { mat: 'detail' });
  }
  // Laternen links und rechts am Balken
  for (const sx of t >= 2 || s >= 1 ? [-1, 1] : [-1]) {
    zwStab(b, M, P([sx * 0.62, t <= 2 ? 1.09 : 1.0, 0.02]), P([sx * 0.79, t <= 2 ? 1.07 : 0.99, 0.14]), 0.017, '#33302e');
    gmLaterne(b, M, ...P([sx * 0.79, 0.88, 0.14]));
  }
}
// Gleis auf Schotter, vorn ein Prellbock
function gmGleis3(b, M, t) {
  const { x, z } = GM.stollen;
  // festgetretene Erde vor dem Stollen und um den Schacht, am Rand halb überwachsen
  for (const [v, px, pz, rx, rz, y, f] of [[0, -0.3, 0.74, 1.12, 0.86, 0.012, '#8d9152'], [1, 0.78, 0.5, 0.82, 1.06, 0.014, '#8d9152'], [2, -0.3, 0.74, 1.0, 0.76, 0.02, '#b2945f'], [3, 0.78, 0.5, 0.7, 0.96, 0.022, '#ae9060'], [1, -0.4, 0.8, 0.52, 0.66, 0.028, '#c2a672'], [0, 0.72, 0.56, 0.42, 0.66, 0.03, '#bfa36f']]) b.add(gmFleck(v), f, { parent: M, p: [px, y, pz], s: [rx, 1, rz], r: [0, v * 1.7, 0], mat: 'detail' });
  for (let k = 0; k < 11; k++) {
    const a = k * 2.39;
    const q = 0.03 + zuHash(k, 17) * 0.03;
    b.add(rockGeo(k % 5, 0), GM.stein[k % 4], { parent: M, p: [0.2 + Math.cos(a) * (0.9 + (k % 3) * 0.16), q * 0.4, 0.78 + Math.sin(a) * 0.62], s: [q, q * 0.7, q], r: [0, a, 0], mat: 'detail', top: GM.hell, topK: 0.5 });
  }
  for (let k = 0; k < 16; k++) {
    const q = zuHash(k, 31);
    b.add(rockGeo(k % 5, 0), k % 5 === 2 ? ZW.gold : GM.stein[k % 4], { parent: M, p: [x + (q - 0.5) * 0.86, 0.022, z + 0.12 + k * 0.066], s: 0.024 + zuHash(k, 7) * 0.026, r: [0, k, 0], mat: 'detail', shine: k % 5 === 2 ? 1 : 0 });
  }
  for (let k = 0; k < 7; k++) {
    const q = zuHash(k, 3) - 0.5;
    gmBrett(b, M, 0.62 + q * 0.07, 0.05, 0.1, [x + q * 0.03, 0.045, z + 0.08 + k * 0.17], [0, q * 0.13, 0], GM.holz[(k * 2 + 1) % 4]);
    for (const sx of [-1, 1]) b.add(tinyBox(0.085, 0.03, 0.05), '#4a4a50', { parent: M, p: [x + sx * 0.2, 0.078, z + 0.08 + k * 0.17], mat: 'detail' });
  }
  for (const sx of [-1, 1]) {
    b.add(tinyBox(0.036, 0.05, 1.22), t >= 5 ? '#d9b04a' : '#8d95a2', { parent: M, p: [x + sx * 0.2, 0.095, z + 0.56], shine: 0.7 });
    b.add(tinyBox(0.052, 0.014, 1.22), t >= 5 ? '#ffe08a' : '#c3cad6', { parent: M, p: [x + sx * 0.2, 0.124, z + 0.56], shine: 1 });
    ztStab(b, M, [x + sx * 0.2, 0, z + 1.2], [x + sx * 0.2, 0.3, z + 1.22], 0.042, GM.holz[1]);
    ztStab(b, M, [x + sx * 0.2, 0.03, z + 1.02], [x + sx * 0.2, 0.24, z + 1.2], 0.028, GM.holz[3]);
  }
  gmBrett(b, M, 0.6, 0.12, 0.08, [x, 0.27, z + 1.2], [0, 0.02, 0.03], '#b13f2e');
  for (const k of [-1, 0, 1]) b.add(tinyBox(0.075, 0.125, 0.086), '#f3e6c8', { parent: M, p: [x + k * 0.19, 0.27 + k * 0.006, z + 1.2], r: [0, 0.02, 0.5], mat: 'detail' });
}
// Förderturm über dem Schacht (ohne Rad, Seil und Kübel)
function gmTurm3(b, M, t, s) {
  const { x, z } = GM.turm;
  const H = GM.turm.h[t];
  const C = GM.bau[t];
  const bei = (y) => [0.4 - (0.24 * y) / H, 0.35 - (0.21 * y) / H];
  const E = (sx, sz, y) => [x + sx * bei(y)[0], y, z + sz * bei(y)[1]];
  // Schacht: schwarzes Loch mit Balkenkranz
  b.add(gmQ(0.56, 0.05, 0.46), '#0f0b09', { parent: M, p: [x, 0.05, z] });
  for (const q of [-1, 1]) {
    if (t <= 2) {
      gmStamm(b, M, [x - 0.42, 0.08, z + q * 0.27], [x + 0.42, 0.08, z + q * 0.27], 0.055, C.d, 3);
      gmStamm(b, M, [x + q * 0.31, 0.1, z - 0.34], [x + q * 0.31, 0.1, z + 0.34], 0.05, C.b, 3);
    } else {
      b.add(wbox(0.86, 0.17, 0.12, 0.02), t === 5 ? '#e6dcc6' : '#95897a', { parent: M, p: [x, 0.08, z + q * 0.29], mat: 'bau', shine: BAU3_STATUE });
      b.add(wbox(0.12, 0.17, 0.5, 0.02), t === 5 ? '#d8ccb2' : '#85796a', { parent: M, p: [x + q * 0.36, 0.08, z], mat: 'bau', shine: BAU3_STATUE });
    }
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    if (t >= 3) b.add(wbox(0.2, 0.2, 0.2, 0.03), t === 5 ? '#efe6d2' : '#a49882', { parent: M, p: [x + sx * 0.4, 0.1, z + sz * 0.35], mat: 'bau', shine: BAU3_STATUE });
    gmTraeger(b, M, E(sx, sz, 0), E(sx, sz, H + 0.02), 0.055, t, 0);
  }
  // Riegel rundum, Streben an den Seiten und hinten; vorn bleibt der Kübel sichtbar
  const Y = [H * 0.36, H * 0.68];
  for (const y of Y) {
    for (const q of [-1, 1]) {
      gmTraeger(b, M, [E(-1, q, y)[0] - 0.06, y, E(-1, q, y)[2]], [E(1, q, y)[0] + 0.06, y, E(1, q, y)[2]], 0.034, t <= 3 ? t : 4, 3);
      gmTraeger(b, M, [E(q, -1, y)[0], y + 0.045, E(q, -1, y)[2] - 0.06], [E(q, 1, y)[0], y + 0.045, E(q, 1, y)[2] + 0.06], 0.032, t <= 3 ? t : 4, 3);
      if (t <= 3) for (const sx of [-1, 1]) b.add(cyl3(0.07, 0.07, 0.1, 8), t === 3 ? '#5a606a' : ZT_SEIL, { parent: M, p: E(sx, q, y + 0.02), mat: 'detail' });
    }
  }
  const st = t <= 3 ? C.d : C.b;
  const so = t <= 3 ? undefined : { kant: true, o: { mat: 'bau', shine: BAU3_STAHL } };
  for (const q of [-1, 1]) {
    ztStab(b, M, E(q, -1, 0.1), E(q, 1, Y[0]), 0.024, st, so);
    ztStab(b, M, E(q, 1, Y[0]), E(q, -1, Y[1]), 0.024, st, so);
    ztStab(b, M, E(-q, -1, 0.1), E(q, -1, Y[0]), 0.024, st, so);
  }
  ztStab(b, M, E(-1, 1, Y[0]), E(1, 1, Y[1]), 0.024, st, so);
  // Bühne aus Brettern, darauf die Lager des Seilrads
  for (let k = 0; k < 4; k++) gmBrett(b, M, 0.14, 0.04, 0.5 + zuHash(k, 9) * 0.07, [x - 0.225 + k * 0.15, H + 0.03, z], [0, (zuHash(k, 2) - 0.5) * 0.06, 0], t === 5 ? (k % 2 ? '#e6dcc6' : '#f4ecd8') : t === 4 ? (k % 2 ? '#6a7280' : '#7a8290') : GM.holz[k % 4], t >= 4 ? { shine: t === 5 ? BAU3_MARMOR : BAU3_STAHL } : undefined);
  const [rx, ry] = [x + GM.rad.r, H + 0.32];
  for (const q of [-1, 1]) {
    gmTraeger(b, M, [x - 0.12, H, z + q * 0.11], [rx + 0.02, ry + 0.02, z + q * 0.11], 0.036, t <= 3 ? t : 4, 2);
    gmTraeger(b, M, [x + 0.22, H, z + q * 0.11], [rx, ry + 0.02, z + q * 0.11], 0.034, t <= 3 ? t : 4, 0);
    b.add(cyl3(0.05, 0.05, 0.05, 8), C.m, { parent: M, p: [rx, ry, z + q * 0.13], r: [Math.PI / 2, 0, 0], shine: 1 });
  }
  // Leiter
  if (t >= 2) {
    const L = (q, y) => [x - bei(y)[0] - 0.07, y, z + q * 0.09 + 0.05];
    for (const q of [-1, 1]) ztStab(b, M, L(q, 0), L(q, H - 0.1), 0.016, '#c49a62');
    for (let y = 0.18; y < H - 0.15; y += 0.19) b.add(tinyBox(0.026, 0.026, 0.2), '#a87c4c', { parent: M, p: L(0, y), mat: 'detail' });
  }
  // Wimpel in der letzten Stufe jeder Form
  if (s >= 3 || t === 5) {
    const p = [x - 0.15, H, z - 0.13];
    ztStab(b, M, p, [p[0], H + 0.72, p[2]], 0.017, '#8a5e36');
    b.add(sphere3(0.035, 7, 5), ZW.gold, { parent: M, p: [p[0], H + 0.74, p[2]], shine: 1 });
    const F = t === 5 ? ['#7d4cc0', '#9a6ae0'] : ['#c8452f', '#e06a48'];
    b.add(tinyBox(0.16, 0.18, 0.014), F[0], { parent: M, p: [p[0] - 0.09, H + 0.6, p[2]], r: [0, 0.2, 0.04] });
    b.add(tinyBox(0.13, 0.15, 0.014), F[1], { parent: M, p: [p[0] - 0.22, H + 0.59, p[2] + 0.02], r: [0, -0.15, 0.08] });
    b.add(cyl3(0.001, 0.075, 0.15, 3), F[0], { parent: M, p: [p[0] - 0.35, H + 0.575, p[2] + 0.01], r: [0, 0, Math.PI / 2 + 0.1], s: [1, 1, 0.12] });
  }
}
// Winde mit Kurbel; ab Form 4 eine Dampfmaschine mit Kessel, Schlot und Schwungrad
const GM_WINDE = { x: 1.2, z: 0.4 };
function gmWinde3(b, M, t) {
  const { x, z } = GM_WINDE;
  const C = GM.bau[t];
  const H = GM.turm.h[t] + 0.32;
  const rx = GM.turm.x + GM.rad.r * 2;
  if (t <= 3) {
    for (const q of [-1, 1]) {
      gmStamm(b, M, [x + q * 0.2, 0, z - 0.13], [x + q * 0.18, 0.44, z], 0.034, C.b, 0);
      gmStamm(b, M, [x + q * 0.2, 0, z + 0.13], [x + q * 0.18, 0.44, z], 0.034, C.b, 0);
      gmStamm(b, M, [x + q * 0.2, 0.03, z - 0.2], [x + q * 0.2, 0.03, z + 0.2], 0.035, C.d, 3);
      zwStab(b, M, [x + q * 0.2, 0.4, z], [x + q * 0.27, 0.4, z], 0.017, '#4a4a50');
      zwStab(b, M, [x + q * 0.27, 0.4, z], [x + q * 0.27, 0.4 + q * 0.12, z + 0.09], 0.017, '#4a4a50');
      zwStab(b, M, [x + q * 0.27, 0.4 + q * 0.12, z + 0.09], [x + q * 0.36, 0.4 + q * 0.12, z + 0.09], 0.022, '#b1834e');
    }
    b.add(cyl3(0.07, 0.07, 0.36, 9), C.d, { parent: M, p: [x, 0.4, z], r: [0, 0, Math.PI / 2] });
    for (let k = 0; k < 5; k++) b.add(cyl3(0.094, 0.094, 0.036, 9), k % 2 ? '#c4ab7c' : '#dcc89c', { parent: M, p: [x - 0.08 + k * 0.04, 0.4, z], r: [0, 0, Math.PI / 2], mat: 'detail' });
    zwStab(b, M, [rx, H, GM.turm.z], [x, 0.49, z - 0.03], 0.011, '#e2d2a8', { mat: 'detail' });
    return;
  }
  const K = t === 5 ? '#f0c040' : '#c07a44';
  const D = t === 5 ? '#8a5cd0' : '#4c5562';
  b.add(wbox(0.62, 0.12, 0.62, 0.02), t === 5 ? '#d8ccb2' : '#7e786f', { parent: M, p: [x, 0.05, z], mat: 'bau', shine: BAU3_STATUE });
  // Kessel liegend, Bänder, Nieten, Feuerklappe
  b.add(cyl3(0.185, 0.185, 0.46, 14), K, { parent: M, p: [x - 0.04, 0.34, z + 0.02], r: [Math.PI / 2, 0, 0], shine: 0.8 });
  b.add(sphere3(0.186, 14, 8), K, { parent: M, p: [x - 0.04, 0.34, z + 0.25], s: [1, 1, 0.35], shine: 0.9 });
  for (const q of [-0.17, 0.02, 0.2]) b.add(cyl3(0.196, 0.196, 0.035, 14), D, { parent: M, p: [x - 0.04, 0.34, z + q], r: [Math.PI / 2, 0, 0], shine: 0.7 });
  for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; b.add(sphere3(0.015, 5, 3), '#ffe0b0', { parent: M, p: [x - 0.04 + Math.cos(a) * 0.14, 0.34 + Math.sin(a) * 0.14, z + 0.305], mat: 'detail' }); }
  b.add(cyl3(0.075, 0.075, 0.03, 10), '#2e2a28', { parent: M, p: [x - 0.04, 0.33, z + 0.315], r: [Math.PI / 2, 0, 0] });
  b.add(cyl3(0.05, 0.05, 0.03, 8), t === 5 ? '#c9a0ff' : '#ff9a3c', { parent: M, p: [x - 0.04, 0.33, z + 0.325], r: [Math.PI / 2, 0, 0], mat: 'glow' });
  // Schlot
  b.add(cyl3(0.06, 0.075, 0.66, 10), D, { parent: M, p: [x - 0.04, 0.82, z - 0.12], shine: 0.6 });
  b.add(cyl3(0.1, 0.065, 0.12, 10), K, { parent: M, p: [x - 0.04, 1.18, z - 0.12], shine: 0.9 });
  b.add(cyl3(0.07, 0.07, 0.02, 10), '#17120f', { parent: M, p: [x - 0.04, 1.24, z - 0.12] });
  // Rohr zum Turm, Manometer
  b.add(tube3([[x - 0.04, 0.5, z + 0.1], [x - 0.04, 0.62, z + 0.08], [x - 0.2, 0.66, z - 0.02], [x - 0.3, 0.6, z - 0.2], [x - 0.34, 0.2, z - 0.34]], 0.026, 0.026, 12, 6), K, { parent: M, shine: 0.8 });
  b.add(cyl3(0.055, 0.055, 0.03, 10), '#f6ecd4', { parent: M, p: [x + 0.12, 0.55, z + 0.16], r: [Math.PI / 2 - 0.3, 0, 0], mat: 'detail' });
  b.add(tinyBox(0.012, 0.05, 0.036), '#b13f2e', { parent: M, p: [x + 0.13, 0.555, z + 0.165], r: [-0.3, 0, -0.6], mat: 'detail' });
  zwStab(b, M, [rx, H, GM.turm.z], [x + 0.21, 0.42, z - 0.1], 0.012, t === 5 ? '#ffe48a' : '#b8c0cc', { mat: 'detail' });
}
// Goldkiste: je voller das Lager, desto höher der Berg darin; ganz voll quillt sie über
function gmKiste3(b, M, t, f) {
  const { x, z } = GM.kiste;
  const C = GM.bau[t];
  const br = (k) => (t <= 3 ? GM.holz[k % 4] : t === 4 ? (k % 2 ? '#6c7584' : '#7a8494') : k % 2 ? '#efe6d2' : '#e2d7bf');
  const o = t <= 3 ? undefined : { shine: t === 4 ? BAU3_STAHL : BAU3_MARMOR };
  const [w, d] = [0.8, 0.54];
  b.add(tinyBox(w - 0.06, 0.05, d - 0.06), '#3a2a1a', { parent: M, p: [x, 0.05, z] });
  for (let k = 0; k < 3; k++) {
    const y = 0.075 + k * 0.105;
    for (const q of [-1, 1]) {
      gmBrett(b, M, w + (zuHash(k, 4) - 0.5) * 0.03, 0.094, 0.04, [x, y, z + q * (d / 2)], [0, 0, (zuHash(k, 8 + q) - 0.5) * 0.02], br(k + (q > 0 ? 1 : 0)), o);
      gmBrett(b, M, 0.04, 0.094, d, [x + q * (w / 2), y, z], [0, 0, 0], br(k + 2), o);
    }
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    b.add(gmQ(0.09, 0.37, 0.09), t >= 4 ? C.m : C.d, Object.assign({ parent: M, p: [x + sx * (w / 2), 0.18, z + sz * (d / 2)] }, t >= 4 ? { shine: 1 } : { mat: 'bau', shine: BAU3_HOLZ }));
    if (t >= 2) b.add(tinyBox(0.1, 0.03, 0.1), C.m, { parent: M, p: [x + sx * (w / 2), 0.37, z + sz * (d / 2)], shine: 0.9 });
  }
  if (t >= 2) for (const q of [-0.16, 0.16]) b.add(tinyBox(0.045, 0.33, 0.016), C.m, { parent: M, p: [x + q, 0.18, z + d / 2 + 0.026], shine: 0.8 });
  if (f < 1) {
    for (const [dx, dz, s] of [[-0.18, 0.05, 0.05], [-0.1, -0.06, 0.04], [0.2, 0.08, 0.045]]) b.add(rockGeo(1, 0), ZW.gold, { parent: M, p: [x + dx, 0.09, z + dz], s, shine: 1 });
    return;
  }
  const y0 = [0, 0.13, 0.25, 0.33][f];
  b.add(sphere3(0.3, 12, 6), '#d3962a', { parent: M, p: [x, y0 - 0.03, z], s: [1.18, 0.2 + f * 0.13, 0.78], shine: 0.7, top: ZW.gold, topK: 0.6 });
  for (let k = 0; k < 10 + f * 7; k++) {
    const q = (k + 0.5) / (10 + f * 7);
    const a = k * 2.399;
    const e = Math.sqrt(q);
    const s = 0.05 + zuHash(k, 12) * 0.035;
    b.add(rockGeo(k % 5, 0), k % 4 === 1 ? ZW.goldH : k % 4 === 3 ? '#e0a42c' : ZW.gold, { parent: M, p: [x + Math.cos(a) * e * 0.33, y0 + (0.06 + f * 0.036) * (1 - q) * 1.6 - 0.01, z + Math.sin(a) * e * 0.2], r: [k, k * 1.7, 0], s, shine: 1, top: '#fff2b8', topK: 0.4, mat: k % 5 ? 'detail' : 'lit' });
  }
  if (f < 3) return;
  for (const [dx, dz, s] of [[-0.5, 0.14, 0.07], [-0.44, 0.3, 0.05], [0.1, 0.38, 0.065], [0.24, 0.41, 0.045], [-0.12, 0.42, 0.05], [0.5, 0.2, 0.06]]) b.add(rockGeo(2, 0), s > 0.055 ? ZW.gold : ZW.goldH, { parent: M, p: [x + dx, s * 0.5, z + dz], s, r: [0, dx * 9, 0], shine: 1 });
  for (const [dx, dz, n] of [[0.38, 0.4, 5], [-0.28, 0.42, 3]]) for (let k = 0; k < n; k++) b.add(cyl3(0.062, 0.062, 0.024, 10), k % 2 ? ZW.goldH : ZW.gold, { parent: M, p: [x + dx + (k % 2) * 0.012, 0.014 + k * 0.026, z + dz], shine: 1 });
}
function gmFass(b, M, x, z, g) {
  b.add(lathe3('gmfass', [[0, 0], [0.19, 0], [0.235, 0.12], [0.252, 0.27], [0.235, 0.42], [0.195, 0.54], [0.17, 0.54], [0.165, 0.5], [0, 0.5]], 12), '#a5743f', { parent: M, p: [x, 0, z], s: g, shade: 0.3, mat: 'bau', shine: BAU3_HOLZ, top: '#c99a5e', topK: 0.35 });
  for (const [y, r] of [[0.1, 0.236], [0.44, 0.234]]) b.add(cyl3(r, r, 0.045, 12), '#565a63', { parent: M, p: [x, y * g, z], s: g, shine: 0.7 });
  for (const q of [-0.055, 0.055]) b.add(gmQ(0.012, 0.01, 0.3), '#6a4826', { parent: M, p: [x + q * g, 0.505 * g, z], s: g, r: [0, 0.4, 0], mat: 'detail' });
}
function gmKasten(b, M, x, z, g, t) {
  const f = (k) => GM.holz[k % 4];
  b.add(gmQ(g * 1.9, g * 1.7, g * 1.9), '#7a5630', { parent: M, p: [x, g * 0.86, z], r: [0, 0.24, 0], mat: 'bau', shine: BAU3_HOLZ });
  const Q = M.clone().multiply(placeAt(x, z, 0.24, 1, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) gmBrett(b, Q, g * 0.3, g * 1.84, g * 0.3, [sx * g * 0.9, g * 0.92, sz * g * 0.9], [0, 0, 0], f(sx + sz + 2));
  for (const q of [-1, 1]) for (const y of [0.16, 1.68]) {
    gmBrett(b, Q, g * 1.6, g * 0.27, g * 0.1, [0, g * y, q * g * 0.99], [0, 0, 0], f(y > 1 ? 0 : 1));
    gmBrett(b, Q, g * 0.1, g * 0.27, g * 1.6, [q * g * 0.99, g * y, 0], [0, 0, 0], f(y > 1 ? 2 : 3));
  }
  gmBrett(b, Q, g * 0.22, g * 1.66, g * 0.08, [0, g * 0.92, g * 0.98], [0, 0, 0.78], f(2));
  for (let k = 0; k < 4; k++) gmBrett(b, Q, g * 0.5, g * 0.09, g * 1.96, [(k - 1.5) * g * 0.53, g * 1.86, 0], [0, (k % 2) * 0.03, 0], f(k + 1));
  if (t >= 4) for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(gmQ(g * 0.36, g * 0.36, g * 0.36), GM.bau[t].m, { parent: Q, p: [sx * g * 0.9, g * 1.74, sz * g * 0.9], shine: 1 });
}
// Kleinkram: Hacke, Schaufel, Fass, Säcke, Kiste, Erzhaufen – mit den Stufen wird der Platz voller
function gmKram3(b, M, t, s) {
  gmHacke(b, M, [-0.98, 0.0, 0.86], [-0.92, 0.72, 0.44]);
  // Schaufel daneben
  zwStab(b, M, [-0.82, 0.1, 0.72], [-0.86, 0.74, 0.36], 0.021, '#b1834e');
  b.add(gmQ(0.15, 0.2, 0.025), '#98a0ac', { parent: M, p: [-0.815, 0.07, 0.745], r: [0.5, 0.1, 0], shine: 0.8 });
  b.add(tinyBox(0.12, 0.025, 0.025), '#b1834e', { parent: M, p: [-0.862, 0.75, 0.355] });
  gmFass(b, M, -1.24, 0.96, 0.86);
  if (t >= 2 || s >= 1) {
    // Säcke mit Gold, oben zugebunden
    for (const [x, z, g, a] of t >= 3 || s >= 2 ? [[-1.02, 1.24, 1, 0.3], [-1.3, 1.34, 0.84, 1.8]] : [[-1.02, 1.24, 1, 0.3]]) {
      b.add(sphere3(0.15, 11, 8), '#c4a470', { parent: M, p: [x, 0.12 * g, z], s: [g, g * 0.92, g * 0.9], shade: 0.3, mat: 'bau', shine: BAU3_STATUE });
      b.add(cyl3(0.075, 0.05, 0.09, 8), '#d4b684', { parent: M, p: [x, 0.29 * g, z], s: g, r: [0.1, a, 0] });
      b.add(cyl3(0.056, 0.056, 0.028, 8), '#8a4a2c', { parent: M, p: [x, 0.25 * g, z], s: g, mat: 'detail' });
      b.add(rockGeo(1, 0), ZW.gold, { parent: M, p: [x + 0.02, 0.34 * g, z], s: 0.05 * g, shine: 1 });
    }
  }
  if (t >= 3) gmKasten(b, M, 0.3, 0.54, 0.2, t);
  if (s >= 2 || t >= 4) {
    // Haufen aus frisch gebrochenem Erz
    for (const [dx, dz, y, q, k] of [[0, 0, 0.05, 0.1, 0], [0.13, 0.05, 0.04, 0.08, 1], [-0.11, 0.07, 0.04, 0.085, 2], [0.03, -0.1, 0.04, 0.08, 3], [0.03, 0.02, 0.14, 0.075, 1], [-0.04, 0.13, 0.03, 0.05, 2]]) {
      b.add(rockGeo(k, 0), GM.stein[k % 4], { parent: M, p: [0.3 + dx, y, 1.18 + dz], s: q, r: [0, k * 2, 0], mat: 'bau', shine: BAU3_STATUE, top: GM.hell, topK: 0.4 });
      b.add(rockGeo((k + 1) % 5, 0), ZW.gold, { parent: M, p: [0.3 + dx + 0.03, y + q * 0.62, 1.18 + dz + q * 0.4], s: q * 0.42, shine: 1 });
    }
  }
}
// Kristall, der von P in Richtung d (muss nicht normiert sein) wächst
function zwDorn(b, M, P, d, l, r, farbe) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...P), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize()), new THREE.Vector3(1, 1, 1));
  b.add(horn3(l, r, 5), farbe, { parent: M, m, mat: 'glow' });
}
// Seelensteine wachsen in der letzten Form aus dem Berg
function gmKristalle3(b, M, F) {
  for (const [k, a, q, l] of [[0, -0.7, 0.92, 0.72], [0, 0.6, 0.9, 0.56], [1, -0.5, 0.86, 0.66], [2, 0.3, 0.9, 0.6], [5, -0.9, 0.8, 0.5], [3, 0.4, 0.86, 0.5], [6, 0.8, 0.9, 0.4]]) {
    const P = gmPunkt(F[k], a, q);
    const d = [Math.sin(a) * 0.8, 1, Math.cos(a) * 0.45];
    zwDorn(b, M, [P[0] - d[0] * 0.08, P[1] - 0.1, P[2] - d[2] * 0.1], d, l, 0.13, ZW.lila);
    zwDorn(b, M, [P[0] + 0.08, P[1] - 0.1, P[2] + 0.03], [d[0] + 0.55, 0.85, d[2] + 0.25], l * 0.62, 0.09, ZW.lilaH);
    zwDorn(b, M, [P[0] - 0.09, P[1] - 0.1, P[2] + 0.02], [d[0] - 0.55, 0.85, d[2] + 0.2], l * 0.5, 0.085, '#8f5cf0');
  }
}
function gmMine3(b, M, lv, f) {
  const t = zwForm(lv);
  const s = (lv - 1) % 4;
  gmGleis3(b, M, t);
  const F = gmBerg3(b, M, t, lv);
  gmStollen3(b, M, t, s);
  gmTurm3(b, M, t, s);
  gmWinde3(b, M, t);
  gmKiste3(b, M, t, f);
  gmKram3(b, M, t, s);
  if (t >= 5) gmKristalle3(b, M, F);
}

// --- Bewegliche Teile ------------------------------------------------------------------------------------------------------
// Seilrad um die z-Achse, Mitte bei 0
function gmRad3(b, t) {
  const C = GM.bau[t];
  const r = GM.rad.r;
  b.add(torus3(r - 0.03, 0.034, Math.PI * 2, 6, 20), C.rad, t === 1 ? { mat: 'bau', shine: BAU3_HOLZ } : { shine: 0.9 });
  b.add(torus3(r - 0.004, 0.014, Math.PI * 2, 4, 20), '#d8c69c', { mat: 'detail' });
  for (let k = 0; k < 6; k++) b.add(tinyBox(0.035, r - 0.05, 0.03), t === 1 ? '#a9794a' : t === 5 ? '#ffe08a' : '#6f7784', { p: [Math.sin((k * Math.PI) / 3) * r * 0.46, Math.cos((k * Math.PI) / 3) * r * 0.46, 0], r: [0, 0, (-k * Math.PI) / 3], shine: t === 1 ? 0 : 0.7 });
  b.add(cyl3(0.055, 0.055, 0.16, 9), t === 5 ? '#7d4cc0' : '#46464c', { r: [Math.PI / 2, 0, 0], shine: 0.6 });
}
// Förderkübel, Aufhängung oben bei 0
function gmKuebel3(b, t) {
  const f = t <= 2 ? '#96693d' : t === 5 ? '#f0c040' : '#7a828e';
  b.add(cyl3(0.115, 0.085, 0.19, 10), f, t <= 2 ? { p: [0, -0.27, 0], mat: 'bau', shine: BAU3_HOLZ } : { p: [0, -0.27, 0], shine: 0.8 });
  for (const y of [-0.215, -0.325]) b.add(cyl3(y > -0.25 ? 0.119 : 0.102, y > -0.25 ? 0.117 : 0.098, 0.026, 10), '#4a4a50', { p: [0, y, 0], mat: 'detail' });
  b.add(torus3(0.1, 0.011, Math.PI, 4, 10), '#4a4a50', { p: [0, -0.19, 0], s: [1.05, 1.5, 1] });
  for (const [x, z, s] of [[0, 0, 0.07], [0.055, 0.03, 0.05], [-0.05, 0.03, 0.052], [0.01, -0.055, 0.05], [-0.01, 0.06, 0.04]]) b.add(rockGeo(2, 0), s > 0.06 ? ZW.goldH : ZW.gold, { p: [x, -0.165, z], s, shine: 1 });
}
// Lore: Wanne mit schrägen Wänden auf vier Rädern, Mitte bei 0
function gmLore3(b, t, voll) {
  const M = new THREE.Matrix4();
  const C = GM.bau[t];
  const holz = t <= 2;
  const wand = holz ? C.b : t === 5 ? '#f4ecd8' : '#66707f';
  const rand = t === 5 ? ZW.gold : holz ? '#4c4a4e' : '#98a2b0';
  const o = holz ? { mat: 'bau', shine: BAU3_HOLZ } : t === 5 ? { mat: 'bau', shine: BAU3_MARMOR } : { mat: 'bau', shine: BAU3_STAHL };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    b.add(cyl3(0.105, 0.105, 0.05, 11), '#3c3c42', { p: [sx * 0.2, 0.225, sz * 0.18], r: [0, 0, Math.PI / 2], shine: 0.5 });
    b.add(cyl3(0.07, 0.07, 0.058, 8), rand, { p: [sx * 0.203, 0.225, sz * 0.18], r: [0, 0, Math.PI / 2], shine: 0.7 });
    b.add(cyl3(0.03, 0.03, 0.075, 7), '#2c2c30', { p: [sx * 0.203, 0.225, sz * 0.18], r: [0, 0, Math.PI / 2] });
  }
  b.add(gmQ(0.32, 0.07, 0.7), holz ? C.d : '#3f4650', { p: [0, 0.29, 0] });
  for (const q of [-1, 1]) {
    b.add(cyl3(0.045, 0.045, 0.05, 8), '#8a92a0', { p: [0.1, 0.3, q * 0.375], r: [Math.PI / 2, 0, 0], shine: 0.8 });
    b.add(cyl3(0.045, 0.045, 0.05, 8), '#8a92a0', { p: [-0.1, 0.3, q * 0.375], r: [Math.PI / 2, 0, 0], shine: 0.8 });
    if (holz) for (let k = 0; k < 3; k++) {
      gmBrett(b, M, 0.036, 0.115, 0.6 + k * 0.03, [q * (0.215 + k * 0.026), 0.385 + k * 0.108, 0], [0, 0, -q * 0.23], GM.holz[(k + 1 + (q > 0 ? 2 : 0)) % 4]);
      gmBrett(b, M, 0.42 + k * 0.052, 0.115, 0.036, [0, 0.385 + k * 0.108, q * (0.292 + k * 0.014)], [q * 0.13, 0, 0], GM.holz[(k * 2 + (q > 0 ? 1 : 0)) % 4]);
    } else {
      b.add(gmQ(0.04, 0.34, 0.64), wand, Object.assign({ p: [q * 0.243, 0.49, 0], r: [0, 0, -q * 0.23] }, o));
      b.add(gmQ(0.5, 0.34, 0.04), wand, Object.assign({ p: [0, 0.49, q * 0.308], r: [q * 0.13, 0, 0] }, o));
    }
    // Rand und Bänder
    b.add(gmQ(0.05, 0.05, 0.75), rand, { p: [q * 0.292, 0.665, 0], shine: 0.8 });
    b.add(gmQ(0.62, 0.05, 0.05), rand, { p: [0, 0.665, q * 0.34], shine: 0.8 });
    for (const k of [-1, 1]) {
      b.add(gmQ(0.05, 0.35, 0.016), rand, { p: [k * 0.17, 0.49, q * 0.335], r: [q * 0.13, 0, k * -0.1], shine: 0.7 });
      b.add(gmQ(0.016, 0.35, 0.05), rand, { p: [q * 0.268, 0.49, k * 0.2], r: [0, 0, -q * 0.23], shine: 0.7 });
      for (const y of [0.38, 0.6]) b.add(sphere3(0.017, 5, 3), '#e8ecf2', { p: [k * (0.155 + y * 0.03), y, q * (0.322 + y * 0.035)], mat: 'detail' });
    }
  }
  b.add(tinyBox(0.48, 0.03, 0.6), '#1d1713', { p: [0, 0.44, 0] });
  if (!voll) return;
  b.add(sphere3(0.27, 12, 7), '#d3962a', { p: [0, 0.6, 0], s: [0.96, 0.62, 1.16], shine: 0.7, top: ZW.gold, topK: 0.6 });
  for (let k = 0; k < 24; k++) {
    const q = (k + 0.5) / 24;
    const a = k * 2.399;
    const e = Math.sqrt(q);
    b.add(rockGeo(k % 5, 0), k % 4 === 1 ? ZW.goldH : k % 4 === 3 ? '#e0a42c' : ZW.gold, { p: [Math.cos(a) * e * 0.22, 0.655 + 0.13 * (1 - q), Math.sin(a) * e * 0.28], r: [k, k * 1.7, 0], s: 0.052 + zuHash(k, 21) * 0.04, shine: 1, top: '#fff2b8', topK: 0.4, mat: k % 5 ? 'detail' : 'lit' });
  }
}
const gmSeil3 = (b) => b.add(cyl3(0.013, 0.013, 1, 5), '#e2d2a8', { p: [0, -0.5, 0], mat: 'detail' });
// Lage der beweglichen Teile zur Zeit t (Sekunden): Kübel (Höhe der Aufhängung), Rad, Lore (z, Drehung der Räder, voll)
const GM_LAGE = {};
function gmLage(t, form) {
  const H = GM.turm.h[form];
  const glatt = (k) => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
  const u = t % 11;
  const hoch = u < 4 ? glatt(u / 4) : u < 6 ? 1 : u < 9.5 ? 1 - glatt((u - 6) / 3.5) : 0;
  const L = GM_LAGE;
  L.y = 0.3 + hoch * (H - 0.62);
  L.rad = -L.y / GM.rad.r;
  const v = t % 30;
  const drin = v < 9 ? 0 : v < 12.5 ? glatt((v - 9) / 3.5) : v < 18 ? 1 : v < 22.5 ? 1 - glatt((v - 18) / 4.5) : 0;
  L.z = GM.lore.aus + (GM.lore.ein - GM.lore.aus - 0.2) * drin;
  L.voll = v >= 15 || v < 7;
  L.faehrt = (v > 9 && v < 12.5) || (v > 18 && v < 22.5);
  return L;
}
// Rad, Kübel, Seil und Lore einmal still in die Vorlage b gelegt (Bild im Laden, Stück in der Hand, Karte)
function gmStill3(b, lv) {
  const t = zwForm(lv);
  const H = GM.turm.h[t];
  const teil = (bau, m) => { const c = new Bake3(false); bau(c); b.addTemplate(c.raw(), m); };
  const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
  teil((c) => gmRad3(c, t), T(GM.turm.x + GM.rad.r, H + 0.32, GM.turm.z));
  teil((c) => gmKuebel3(c, t), T(GM.turm.x, 1.05, GM.turm.z));
  teil(gmSeil3, T(GM.turm.x, H + 0.32, GM.turm.z).multiply(new THREE.Matrix4().makeScale(1, H + 0.32 - 1.05, 1)));
  teil((c) => gmLore3(c, t, true), T(GM.stollen.x, 0, GM.lore.aus));
}
function gmTick3(h, t, low) {
  const w = game.world;
  if (!w || !w.zg || typeof ztTeil !== 'function') return;
  for (const g of w.zg) {
    const pr = g && g.props.find((q) => q.type === 'zhmine');
    if (!pr || (typeof v3InView === 'function' && !v3InView(pr.x, pr.y, 160))) continue;
    const [lv, f] = zwMineRoof(pr.roof);
    const k = zwForm(lv);
    const H = GM.turm.h[k];
    const x = pr.x * U3;
    const z = (pr.y - 0.25 * TILE) * U3;
    // gedreht (seit 16.66): Ort (a, c) des Modells in der Welt
    const rot = pr.rot || 0;
    const [cs, sn] = [Math.cos(rot), Math.sin(rot)];
    const X = (a, c) => x + a * cs + c * sn;
    const Z = (a, c) => z - a * sn + c * cs;
    // unter dem Gerüst ruht die Arbeit
    const baut = g.props.some((q) => q.type === 'zhgeruest' && Math.abs(q.x - pr.x) < 8 && Math.abs(q.y - pr.y) < 60);
    const L = gmLage(baut ? 4.5 : t + (pr.x % 7), k);
    const rad = ztTeil(h, 'gmrad' + k, (b) => gmRad3(b, k));
    rad.position.set(X(GM.turm.x + GM.rad.r, GM.turm.z), H + 0.32, Z(GM.turm.x + GM.rad.r, GM.turm.z));
    rad.rotation.set(0, rot, L.rad);
    rad.scale.setScalar(1);
    const kb = ztTeil(h, 'gmkuebel' + k, (b) => gmKuebel3(b, k));
    kb.position.set(X(GM.turm.x, GM.turm.z), L.y, Z(GM.turm.x, GM.turm.z));
    kb.rotation.set(0.03 * Math.sin(t * 1.9), t * 0.15, 0.03 * Math.sin(t * 1.4));
    kb.scale.setScalar(1);
    const se = ztTeil(h, 'gmseil', gmSeil3);
    se.position.set(X(GM.turm.x, GM.turm.z), H + 0.32, Z(GM.turm.x, GM.turm.z));
    se.rotation.set(0, 0, 0);
    se.scale.set(1, Math.max(0.05, H + 0.32 - L.y), 1);
    const voll = L.voll && (f > 0 || L.faehrt);
    const lo = ztTeil(h, `gmlore${k}${voll ? 'v' : 'l'}`, (b) => gmLore3(b, k, voll));
    lo.position.set(X(GM.stollen.x, L.z), L.faehrt ? 0.004 * Math.sin(t * 31) : 0, Z(GM.stollen.x, L.z));
    lo.rotation.set(0, rot, L.faehrt ? 0.01 * Math.sin(t * 23) : 0);
    lo.scale.setScalar(1);
    if (low) continue;
    // Laternen flackern, Gold blitzt, ab Form 4 steigt Rauch aus dem Schlot
    const p = 0.5 + 0.3 * Math.sin(t * 9) + 0.2 * Math.sin(t * 15.3);
    for (const [a, y, c, r, f1, k1] of [[GM.stollen.x + 0.05, 0.6, GM.stollen.z + 0.12, 0.8, '#ff9a3c', 0.2 + 0.08 * p], [GM.stollen.x - 0.79, 0.88, GM.stollen.z + 0.2, 0.55, '#ffb04a', 0.26 + 0.1 * p]]) ztGlow(h, X(a, c), y, Z(a, c), r, f1, k1);
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.45 + i * 0.27) % 1;
      const n = Math.floor(t * 0.45 + i * 0.27) * 3 + i;
      const [a, Y, c] = i < 2 && f > 0 ? [GM.kiste.x + (zuHash(n, 1) - 0.5) * 0.5, 0.24 + f * 0.07, GM.kiste.z + (zuHash(n, 2) - 0.5) * 0.3] : gmPunkt(GM.fels[[4, 5, 0, 6][n & 3]], 0.3 + zuHash(n, 3) * 0.5, 0.5 + zuHash(n, 4) * 0.4);
      ztFunke(h, X(a, c + 0.05), Y + 0.03, Z(a, c + 0.05), 0.13 * Math.sin(u * Math.PI), '#fff3c0', Math.sin(u * Math.PI));
    }
    if (k >= 4 && typeof ztRauch === 'function' && !baut) for (let i = 0; i < 4; i++) {
      const u = (t * 0.3 + i / 4) % 1;
      ztRauch(h, X(GM_WINDE.x - 0.04, GM_WINDE.z - 0.12) + 0.22 * u + 0.05 * Math.sin(t + i * 2), 1.28 + u * 1.0, Z(GM_WINDE.x - 0.04, GM_WINDE.z - 0.12), 0.2 + u * 0.44, k === 5 ? '#d8c8f0' : '#cfcac2', 0.34 * Math.min(1, u * 6) * (1 - u));
    }
  }
}

if (typeof PROP3 !== 'undefined') PROP3.zhmine = (b, M, pr) => gmMine3(b, zwM(M), ...zwMineRoof(pr && pr.roof));
// Schatten am Boden: Felsen, Gerüst, Rad, Vordach, Kiste und Fass mit ihrer echten Form (die runden Flecken aus PROP_CASTER3
// lägen unter dem Berg; der Eintrag bleibt für „Niedrig“ und damit der Boden beim Bauen neu gemalt wird)
if (typeof PROP_CASTER3 !== 'undefined') PROP_CASTER3.zhmine = [1.2, 1.2, 0.4];
function gmWirft3(out, x, z, lv, rot) {
  const r = Math.round((rot || 0) / (Math.PI / 2)) & 3;
  // Ort im Modell → Welt; Viereck mit halber Breite a und Tiefe c um (px, pz)
  const O = (px, pz) => { const [a, c] = zuUm(px, pz, r); return [x + a, z + c]; };
  const V4 = (px, pz, a, c = a) => ztViereck(...O(px, pz), r & 1 ? c : a, r & 1 ? a : c);
  const t = zwForm(lv);
  const K = 0.42;
  const g = 0.94 + t * 0.02;
  const S3 = ([px, y, pz]) => { const [a, c] = O(px, pz); return [a + SUN_DX * y, c + SUN_DZ * y]; };
  const huelle = (L) => shdBox3(out, L.map(S3), 0, K);
  const stab = (a, c, w) => shdSeg3(out, ...S3(a), ...S3(c), w, K);
  const saum = (px, pz, a, c) => shdBox3(out, V4(px, pz, a, c), 0, 0.32, 0.07);
  for (const [, px, pz, rx, rz, h] of GM.fels) {
    const H = h * (0.92 + t * 0.03);
    const P = [];
    for (let i = 0; i < 8; i++) for (const [q, y] of [[0.98, 0], [0.84, 0.68], [0.6, 1]]) P.push([px + Math.cos(i * 0.785) * rx * g * q, y * H, pz + Math.sin(i * 0.785) * rz * g * q]);
    huelle(P);
    shdBox3(out, ztVieleck(...O(px, pz), Math.min(rx, rz) * g * 1.04, 8), 0, 0.32, 0.07);
  }
  // Förderturm: Beine, Riegel, Bühne, Rad
  const [tx, tz] = [GM.turm.x, GM.turm.z];
  const H = GM.turm.h[t];
  const E = (sx, sz, y) => [tx + sx * (0.4 - (0.24 * y) / H), y, tz + sz * (0.35 - (0.21 * y) / H)];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) stab(E(sx, sz, 0), E(sx, sz, H), 0.055);
  for (const y of [H * 0.36, H * 0.68]) for (const q of [-1, 1]) {
    stab(E(-1, q, y), E(1, q, y), 0.035);
    stab(E(q, -1, y), E(q, 1, y), 0.035);
  }
  huelle([[tx - 0.3, H, tz - 0.27], [tx + 0.3, H, tz - 0.27], [tx + 0.3, H, tz + 0.27], [tx - 0.3, H, tz + 0.27]]);
  for (let i = 0; i < 12; i++) {
    const [a, c] = [(i / 12) * Math.PI * 2, ((i + 1) / 12) * Math.PI * 2];
    const P = (w) => [tx + GM.rad.r + Math.cos(w) * 0.29, H + 0.32 + Math.sin(w) * 0.29, tz];
    stab(P(a), P(c), 0.035);
    if (i % 2) stab([tx + GM.rad.r, H + 0.32, tz], P(a), 0.02);
  }
  // Vordach mit Pfosten, Kiste, Winde oder Kessel, Fass
  const S = GM.stollen;
  const y = t <= 2 ? 1.26 : 1.36;
  huelle([[S.x - 0.76, y + 0.14, S.z - 0.22], [S.x + 0.76, y + 0.14, S.z - 0.22], [S.x + 0.76, y - 0.08, S.z + 0.26], [S.x - 0.76, y - 0.08, S.z + 0.26]]);
  for (const q of [-1, 1]) stab([S.x + q * 0.47, 0, S.z], [S.x + q * 0.42, 1, S.z], 0.08);
  shdBox3(out, V4(GM.kiste.x, GM.kiste.z, 0.44, 0.31), 0.36, K);
  saum(GM.kiste.x, GM.kiste.z, 0.44, 0.31);
  const W = GM_WINDE;
  if (t <= 3) { stab([W.x - 0.2, 0, W.z], [W.x - 0.2, 0.42, W.z], 0.05); stab([W.x + 0.2, 0, W.z], [W.x + 0.2, 0.42, W.z], 0.05); stab([W.x - 0.2, 0.42, W.z], [W.x + 0.2, 0.42, W.z], 0.07); } else {
    shdBox3(out, V4(W.x, W.z, 0.3), 0.5, K);
    stab([W.x - 0.04, 0.5, W.z - 0.12], [W.x - 0.04, 1.22, W.z - 0.12], 0.08);
    saum(W.x, W.z, 0.31, 0.31);
  }
  shdBox3(out, ztVieleck(...O(-1.24, 0.96), 0.2, 8), 0.46, K);
  saum(-1.24, 0.96, 0.2, 0.2);
  if (t >= 3) shdBox3(out, V4(0.3, 0.54, 0.21), 0.38, K);
}
if (typeof shadeCasters3 === 'function' && typeof shdBox3 === 'function') {
  const _gmWerfer = shadeCasters3;
  // eslint-disable-next-line no-global-assign
  shadeCasters3 = function (x0, y0, x1, y1) {
    const out = _gmWerfer(x0, y0, x1, y1);
    const w = game.world;
    if (w && w.zg) for (const g of w.zg) {
      const pr = g && g.props.find((q) => q.type === 'zhmine');
      if (!pr) continue;
      const [x, z] = [pr.x * U3, pr.y * U3 - 0.25];
      if (x > x0 - 3 && x < x1 + 3 && z > y0 - 3 && z < y1 + 3) gmWirft3(out, x, z, zwMineRoof(pr.roof)[0], pr.rot);
    }
    return out;
  };
}
if (typeof ztTuerme3 === 'function') {
  const _gmTuerme3 = ztTuerme3;
  // eslint-disable-next-line no-global-assign
  ztTuerme3 = function (h, t, low) {
    _gmTuerme3(h, t, low);
    gmTick3(h, t, low);
  };
}

// === 2D ====================================================================================================================
// Ursprung wie bei allen Stücken eine Viertelkachel vor der Mitte; der Platz reicht von −56 bis 40, vorn ist unten
function gmHaufen2(ctx, x, y, r, n) {
  oval(ctx, x, y + 1, r + 1.6, r * 0.44, '#7d5418');
  for (let k = 0; k < n; k++) {
    const q = k / Math.max(1, n - 1);
    const a = k * 2.399;
    const s = 2.3 + ((k * 37) % 10) * 0.11;
    const [px, py] = [x + Math.cos(a) * r * (1 - q), y + Math.sin(a) * r * (1 - q) * 0.36 - q * r * 0.55];
    poly(ctx, [[px - s, py + s * 0.3], [px - s * 0.6, py - s * 0.6], [px + s * 0.3, py - s * 0.85], [px + s, py - s * 0.1], [px + s * 0.6, py + s * 0.7], [px - s * 0.4, py + s * 0.8]], k % 3 === 1 ? '#dc9d28' : ZW.gold);
    poly(ctx, [[px - s * 0.6, py - s * 0.5], [px + s * 0.25, py - s * 0.75], [px + s * 0.1, py - s * 0.1], [px - s * 0.5, py]], ZW.goldH);
  }
}
// einfache Fläche ohne Umriss und Glanz
function gmFlach(ctx, pts, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}
// Felsblock: Umriss U, Lichtseite links, dunkle Seite rechts, zwei Simse, Riss
function gmFels2(ctx, x, y, w, h, c, v) {
  const n = (k) => (zuHash(k, v) - 0.5) * 2;
  const L = [[x - w, y], [x - w * 1.02, y - h * 0.34], [x - w * 0.86 + n(1), y - h * 0.38], [x - w * 0.82, y - h * 0.7], [x - w * 0.62 + n(2), y - h * 0.74], [x - w * 0.46, y - h * 0.97]];
  const R = [[x + w * 0.4, y - h], [x + w * 0.62 + n(3), y - h * 0.8], [x + w * 0.8, y - h * 0.75], [x + w * 0.88 + n(4), y - h * 0.4], [x + w * 1.02, y - h * 0.34], [x + w, y]];
  poly(ctx, [...L, ...R], c);
  poly(ctx, [[x + w * 0.18, y], [x + w * 0.22, y - h * 0.5], [x + w * 0.4, y - h], ...R.slice(1)], darker(c, 0.2));
  poly(ctx, [...L, [x - w * 0.24, y - h * 0.9], [x - w * 0.42, y - h * 0.5], [x - w * 0.5, y]], lighter(c, 0.13));
  poly(ctx, [[x - w * 0.46, y - h * 0.97], [x + w * 0.4, y - h], [x + w * 0.52, y - h * 0.9], [x - w * 0.3, y - h * 0.86], [x - w * 0.56, y - h * 0.86]], '#cdbb90');
  for (const [q, a, e] of [[0.72, -0.8, 0.78], [0.36, -1, 0.98]]) {
    stroke(ctx, lighter(c, 0.24), 1.3, [[x + w * a, y - h * q], [x + w * (a + e) * 0.5, y - h * (q + 0.035)], [x + w * e, y - h * q]]);
    stroke(ctx, darker(c, 0.32), 1.1, [[x + w * a, y - h * q + 1.6], [x + w * (a + e) * 0.5, y - h * (q + 0.035) + 1.7], [x + w * e, y - h * q + 1.6]]);
  }
  stroke(ctx, '#54483a', 1, [[x + w * 0.1, y - h * 0.94], [x - w * 0.02 + n(5), y - h * 0.8], [x + w * 0.1, y - h * 0.66], [x + w * 0.02, y - h * 0.5]]);
}
function gmGras2(ctx, x, y, r) {
  const P = [[x - r, y]];
  for (let k = 0; k <= 8; k++) P.push([x - r + (k / 8) * 2 * r, y + (k % 2 ? 1.2 : 3.6 + (k % 3))]);
  poly(ctx, [...P, [x + r, y], [x + r * 0.7, y - 3], [x, y - 4.4], [x - r * 0.7, y - 3]], '#6f9e42');
  poly(ctx, [[x - r * 0.9, y - 0.6], [x - r * 0.6, y - 2.6], [x, y - 3.8], [x + r * 0.5, y - 2.8], [x, y - 1.4]], '#93c052');
  for (let k = 0; k < 4; k++) stroke(ctx, k % 2 ? '#86b94c' : '#5f9038', 1.1, [[x - r * 0.6 + k * r * 0.4, y - 2.4], [x - r * 0.7 + k * r * 0.44, y - 6.4 - (k % 2) * 1.6]]);
}
function gmTanne2(ctx, x, y, g) {
  box(ctx, x - 1.3 * g, y - 5 * g, 2.6 * g, 5 * g, 0.5, '#7a5232');
  for (const [q, r, h, f] of [[3, 9, 10, '#35672f'], [8.5, 7.2, 9.5, '#41783a'], [14, 5.2, 9, '#4f8b44'], [19, 3.2, 8, '#62a052']]) {
    const Y = y - q * g;
    poly(ctx, [[x - r * g, Y], [x - r * 0.6 * g, Y - 1.6 * g], [x - r * 0.4 * g, Y + 0.6 * g], [x, Y - 1.2 * g], [x + r * 0.4 * g, Y + 0.6 * g], [x + r * 0.6 * g, Y - 1.6 * g], [x + r * g, Y], [x, Y - h * g]], f);
    poly(ctx, [[x - r * 0.7 * g, Y - 1.8 * g], [x - r * 0.1 * g, Y - 2 * g], [x, Y - h * g]], lighter(f, 0.16));
  }
}
function gmMine2(ctx, lv, f) {
  const t = zwForm(lv);
  const s = (lv - 1) % 4;
  const C = GM.bau[t];
  // Balken mit Lichtkante; hell: Schnittfläche am Ende
  const balken = (w, a, c, farbe = C.b) => {
    stroke(ctx, darker(farbe, 0.42), w + 1.6, [a, c]);
    stroke(ctx, farbe, w, [a, c]);
    const [dx, dy] = [c[0] - a[0], c[1] - a[1]];
    const l = Math.hypot(dx, dy) || 1;
    const [nx, ny] = [(-Math.abs(dy) / l) * w * 0.26, (-Math.abs(dx) / l) * w * 0.26];
    stroke(ctx, lighter(farbe, 0.2), w * 0.3, [[a[0] + nx, a[1] + ny], [c[0] + nx, c[1] + ny]]);
  };
  // Boden: festgetretene Erde
  const fleck = (x, y, rx, ry, c, v) => gmFlach(ctx, Array.from({ length: 22 }, (_, i) => {
    const r = 0.92 + 0.07 * Math.sin(i * 1.7 + v) + zuHash(i, v) * 0.08;
    return [x + Math.cos(i * 0.2856) * rx * r, y + Math.sin(i * 0.2856) * ry * r];
  }), c);
  fleck(-8, 18, 41, 18, 'rgba(141,145,82,0.8)', 1);
  fleck(26, 14, 27, 22, 'rgba(141,145,82,0.8)', 2);
  fleck(-8, 18, 36, 15, '#b2945f', 3);
  fleck(26, 14, 22, 18, '#b2945f', 4);
  fleck(-12, 19, 18, 12, '#c2a672', 5);
  fleck(27, 12, 13, 11, '#c2a672', 6);
  for (const [x, y, r] of [[-44, 14, 1.8], [9, 27, 1.4], [17, 38, 1.8], [-26, 36, 1.3], [46, 12, 1.6], [12, 5, 1.5]]) {
    dot(ctx, x, y + 0.6, r * 1.1, r * 0.8, '#7a6a4c');
    dot(ctx, x, y, r, r * 0.7, '#b8a785');
  }
  // Berg: hinten, links, rechts, vorn über dem Stollen
  const g = 0.97 + t * 0.015;
  const F = [[-12, -26, 21, 58, 0], [10, -30, 15, 45, 2], [-34, -22, 15, 40, 1], [32, -34, 13, 24, 1], [-37, 0, 11, 26, 3], [6, -4, 10, 32, 3], [-14, -8, 21, 42, 2]].map(([x, y, w, h, c]) => [x, y, w * g, h * g * (0.94 + t * 0.02), GM.stein[c]]);
  gmFels2(ctx, ...F[3], 3);
  if (t < 5) gmTanne2(ctx, 34, F[3][1] - F[3][3] + 1, 0.72);
  gmGras2(ctx, F[3][0], F[3][1] - F[3][3], 7);
  gmFels2(ctx, ...F[1], 1);
  gmFels2(ctx, ...F[0], 0);
  if (t < 5) gmGras2(ctx, F[0][0] - 1, F[0][1] - F[0][3], 9);
  gmFels2(ctx, ...F[2], 2);
  gmTanne2(ctx, -35, F[2][1] - F[2][3] + 1, 1);
  gmGras2(ctx, F[2][0], F[2][1] - F[2][3], 8.5);
  gmFels2(ctx, ...F[5], 5);
  gmFels2(ctx, ...F[4], 4);
  gmGras2(ctx, F[4][0], F[4][1] - F[4][3], 6);
  gmFels2(ctx, ...F[6], 6);
  if (t >= 5) for (const [x, y, l, a] of [[-24, -78, 19, -0.5], [-16, -82, 25, -0.12], [-5, -80, 18, 0.36], [16, -72, 17, 0.42], [9, -73, 14, 0], [-46, -58, 16, -0.6], [-41, -60, 20, -0.2], [-47, -22, 13, -0.7]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    poly(ctx, [[-3.6, 0], [-2.8, -l * 0.68], [0, -l], [2.8, -l * 0.68], [3.6, 0]], '#8f5cf0');
    poly(ctx, [[-3.6, 0], [-2.8, -l * 0.68], [0, -l], [-0.4, 0]], ZW.lilaH);
    ctx.restore();
  }
  // Goldadern: Riss mit Klumpen
  const ad = [[-18, -45, 1], [7, -30, 0], [-9, -72, 1], [13, -66, 0], [-33, -52, 1], [-38, -18, 0], [-24, -64, 0], [3, -20, 1], [-7, -42, 0], [30, -50, 1]];
  ad.slice(0, 4 + Math.min(6, Math.floor(lv * 0.36))).forEach(([x, y, d], k) => {
    const Z = [[-5, d ? 3 : -3], [-1.6, d ? 0.4 : -1], [1.6, d ? 0.8 : 1.4], [5, d ? -3 : 3]].map(([a, c]) => [x + a, y + c]);
    stroke(ctx, '#4a3a26', 2.2, Z);
    Z.forEach(([a, c], i) => {
      const r = 2.1 + ((i + k) % 3) * 0.55;
      poly(ctx, [[a - r, c + r * 0.4], [a - r * 0.5, c - r * 0.8], [a + r * 0.5, c - r * 0.8], [a + r, c + r * 0.1], [a + r * 0.3, c + r * 0.9]], (i + k) % 3 ? ZW.gold : '#e2a52e');
      poly(ctx, [[a - r * 0.5, c - r * 0.7], [a + r * 0.4, c - r * 0.7], [a, c]], ZW.goldH);
    });
  });
  // --- Förderturm über dem Schacht
  const [X, Y] = [27, -4];
  const o = -70 - t * 3;
  gmFlach(ctx, [[X - 12, Y - 10], [X + 12, Y - 10], [X + 12, Y + 1], [X - 12, Y + 1]], '#0f0b09');
  for (const q of [-1, 1]) balken(t >= 4 ? 2.4 : 3, [X + q * 9.5, Y - 13], [X + q * 5, o + 4], darker(C.b, 0.22));
  for (const [y, w] of [[-30, 11.2], [-50, 8.6]]) balken(2.2, [X - w, y - 4], [X + w, y - 4], darker(C.b, 0.22));
  balken(1.6, [X - 8, -34], [X + 7, -54], C.d);
  // Seil und Kübel
  stroke(ctx, '#e2d2a8', 1, [[X, o], [X, -31]]);
  poly(ctx, [[X - 4, -30], [X + 4, -30], [X + 3, -21], [X - 3, -21]], t <= 2 ? GM.holz[1] : t === 5 ? ZW.gold : '#7a828e');
  for (const y of [-28.4, -23.6]) stroke(ctx, '#3f3f45', 1.1, [[X - 3.8, y], [X + 3.8, y]]);
  gmHaufen2(ctx, X, -30.4, 3.4, 7);
  for (const q of [-1, 1]) {
    balken(t >= 4 ? 3 : 3.8, [X + q * 14, Y + 3], [X + q * 7, o + 6]);
    if (t >= 4) for (const k of [0.04, 0.36, 0.68, 0.95]) box(ctx, X + q * (14 - 7 * k) - 2.6, Y + 3 + (o + 3 - Y) * k - 1.2, 5.2, 2.4, 0.4, C.m);
  }
  for (const [y, w] of [[-28, 12.6], [-48, 10]]) {
    balken(2.8, [X - w, y], [X + w, y]);
    if (t <= 3) for (const q of [-1, 1]) box(ctx, X + q * (w - 1.6) - 2.2, y - 2.2, 4.4, 4.4, 0.8, t === 3 ? '#5a606a' : ZT_SEIL);
  }
  balken(1.8, [X - 11, -28], [X + 9, -48], C.d);
  balken(3.4, [X - 15, Y + 2], [X + 15, Y + 2], C.d);
  box(ctx, X - 11, o + 2, 22, 4.4, 0.8, darker(C.b, 0.3));
  for (let k = 0; k < 5; k++) box(ctx, X - 10.6 + k * 4.3, o + 1.6, 3.8, 3.4, 0.5, t === 5 ? '#f4ecd8' : t === 4 ? (k % 2 ? '#6a7280' : '#7a8290') : GM.holz[k % 4]);
  if (t >= 2) {
    for (const q of [-1.6, 1.6]) stroke(ctx, '#c49a62', 1, [[X - 16 + q, Y + 2], [X - 9.6 + q, o + 6]]);
    for (let k = 1; k < 9; k++) stroke(ctx, '#a87c4c', 0.9, [[X - 17.6 + k * 0.7, Y + 2 - k * 7.4], [X - 14.4 + k * 0.7, Y + 2 - k * 7.4]]);
  }
  if (s >= 3 || t === 5) {
    const q = t === 5 ? ['#7d4cc0', '#9a6ae0'] : ['#c8452f', '#e06a48'];
    stroke(ctx, '#7a5232', 1.6, [[X - 8, o + 2], [X - 8, o - 22]]);
    poly(ctx, [[X - 8, o - 21], [X - 21, o - 18.4], [X - 8, o - 13.6]], q[0]);
    poly(ctx, [[X - 8, o - 21], [X - 15, o - 19.6], [X - 13, o - 15.4], [X - 8, o - 13.6]], q[1]);
    dot(ctx, X - 8, o - 22.6, 1.5, 1.5, ZW.gold);
  }
  // Seilrad
  const [rx, ry] = [X + 8.6, o - 7];
  balken(2.4, [X - 4, o + 2], [rx, ry]);
  balken(2.4, [X + 9, o + 2], [rx, ry]);
  for (const [w, c] of [[5, '#2a2420'], [3, C.rad], [1, lighter(C.rad, 0.3)]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(rx, ry, w < 2 ? 9 : 8.6, w < 2 ? 3.4 : 0, w < 2 ? 5.4 : 7);
    ctx.stroke();
  }
  for (let k = 0; k < 3; k++) stroke(ctx, C.rad, 1.4, [[rx + Math.cos(k * 1.047) * 8, ry + Math.sin(k * 1.047) * 8], [rx - Math.cos(k * 1.047) * 8, ry - Math.sin(k * 1.047) * 8]]);
  dot(ctx, rx, ry, 2.2, 2.2, t === 5 ? '#7d4cc0' : '#46464c');
  stroke(ctx, t >= 4 ? '#b8c0cc' : '#e2d2a8', 1, [[rx + 8.6, ry], [40, t <= 3 ? -2 : -4]]);
  // Winde oder Dampfmaschine
  if (t <= 3) {
    for (const q of [-1, 1]) {
      balken(2, [39 + q * 7 - 2.4, 10], [39 + q * 6.4, -1]);
      balken(2, [39 + q * 7 + 2.4, 11], [39 + q * 6.4, -1]);
    }
    box(ctx, 32.5, -3, 13, 5, 2, C.d);
    for (let k = 0; k < 5; k++) box(ctx, 35 + k * 1.7, -3.8, 1.5, 6.6, 0.7, k % 2 ? '#c4ab7c' : '#dcc89c');
    stroke(ctx, '#4a4a50', 1.4, [[46, -0.6], [48.6, -0.6], [48.6, 4]]);
    stroke(ctx, '#b1834e', 2, [[48.6, 4], [51.4, 4]]);
  } else {
    const [K, D] = t === 5 ? ['#f0c040', '#8a5cd0'] : ['#c07a44', '#4c5562'];
    box(ctx, 31, 5, 20, 7, 1, t === 5 ? '#d8ccb2' : '#7e786f');
    box(ctx, 35.4, -30, 5.2, 26, 0.8, D);
    stroke(ctx, lighter(D, 0.2), 1.1, [[36.8, -29], [36.8, -6]]);
    poly(ctx, [[33.6, -34], [42.4, -34], [41, -28.6], [35, -28.6]], K);
    box(ctx, 34.6, -34.6, 6.8, 1.8, 0.8, '#17120f');
    dot(ctx, 39.4, 0, 8.4, 8.4, '#2e2622');
    dot(ctx, 39.4, 0, 7.4, 7.4, K);
    dot(ctx, 37.4, -2.6, 3.4, 2.6, lighter(K, 0.26));
    dot(ctx, 39.4, 1, 3.4, 3.4, '#2e2622');
    dot(ctx, 39.4, 1.2, 2.3, 2.3, t === 5 ? '#c9a0ff' : '#ff9a3c');
    for (let k = 0; k < 7; k++) dot(ctx, 39.4 + Math.cos(k * 0.9) * 6, Math.sin(k * 0.9) * 6, 0.7, 0.7, '#ffe0b0');
    ctx.strokeStyle = K;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(31, -4, 5, 3.4, 6);
    ctx.stroke();
  }
  // --- Stollen
  const x = -14;
  gmFlach(ctx, [[x - 14, 6], [x - 14, -18], [x - 9, -26], [x + 9, -26], [x + 14, -18], [x + 14, 6]], '#120d0a');
  for (const q of [-1, 1]) stroke(ctx, '#4a3422', 2.4, [[x + q * 9, 5], [x + q * 8, -16]]);
  stroke(ctx, '#4a3422', 2.4, [[x - 10, -16.6], [x + 10, -16.4]]);
  dot(ctx, x + 5, -12, 5, 4.4, 'rgba(255,170,70,0.28)');
  dot(ctx, x + 5, -12, 1.6, 1.9, '#ffc46a');
  if (t <= 2) {
    for (const q of [-1, 1]) {
      if (t >= 2) balken(2.6, [x + q * 21, 9], [x + q * 15, -16], C.d);
      balken(4.6, [x + q * 15, 8], [x + q * 13.4, -24]);
    }
    balken(5.4, [x - 20, -26], [x + 20, -26.6]);
    for (const q of [-1, 1]) {
      dot(ctx, x + q * 20.6, -26.3, 1.9, 2.9, '#dfb985');
      dot(ctx, x + q * 20.6, -26.3, 0.9, 1.5, '#b07f48');
      box(ctx, x + q * 13.4 - 2.6, -29.4, 5.2, 6.4, 1, ZT_SEIL);
    }
  } else {
    const st = t === 5 ? ['#efe6d2', '#d6caae'] : t === 4 ? ['#918d89', '#777370'] : ['#ab9e88', '#8c806b'];
    for (const q of [-1, 1]) for (let k = 0; k < 3; k++) box(ctx, x + q * 16.4 - 4.2 + (k % 2) * q * 0.6, 0 - k * 7.6, 8.4, 7.2, 1, st[(k + (q > 0 ? 1 : 0)) % 2]);
    for (let k = 0; k < 7; k++) {
      const a = (k / 6) * Math.PI;
      ctx.save();
      ctx.translate(x + Math.cos(a) * 15.6, -17 - Math.sin(a) * 11);
      ctx.rotate(Math.PI / 2 - a);
      box(ctx, -3.6, -4, 7.2, 8, 1, k === 3 ? C.m : st[k % 2]);
      ctx.restore();
    }
  }
  // Vordach aus Brettern oder Blech
  const y = t <= 2 ? -31 : -33;
  for (let k = 0; k < 8; k++) {
    const q = zuHash(k, 5);
    const a = x - 22 + k * 5.5;
    const c = t === 5 ? (k % 2 ? '#7d4cc0' : '#6c3fae') : t === 4 ? (k % 2 ? '#94614a' : '#7d4d38') : GM.holz[(k * 3 + 1) % 4];
    const u = t < 4 ? q * 1.8 : 0;
    poly(ctx, [[a + 0.7, y - 11 + u], [a + 5.6, y - 11 + u], [a + 5.4, y + 3 + u], [a, y + 3 + u]], darker(c, 0.35));
    poly(ctx, [[a + 0.9, y - 11 + u], [a + 5.2, y - 11 + u], [a + 4.9, y + 1.8 + u], [a + 0.2, y + 1.8 + u]], c);
    stroke(ctx, lighter(c, 0.16), 0.9, [[a + 1.9, y - 10 + u], [a + 1.4, y + 1 + u]]);
    if (t < 4) for (const e of [-8.6, -0.6]) dot(ctx, a + 2.9, y + e + u, 0.7, 0.7, '#3c3a3e');
  }
  if (t >= 4) box(ctx, x - 22.6, y + 1.6, 45, 2.4, 0.8, C.m);
  // Schild mit gekreuzten Hacken
  box(ctx, x - 7.4, y - 1.6, 14.8, 9.4, 1, '#4a3422');
  box(ctx, x - 6.8, y - 1, 13.6, 8.2, 0.8, t === 5 ? '#5a3a9a' : '#d0a468');
  box(ctx, x - 7.8, y - 2.4, 15.6, 1.8, 0.6, C.m);
  for (const q of [-1, 1]) {
    stroke(ctx, '#6a4424', 1.2, [[x + q * 3.8, y + 6.2], [x - q * 2.8, y + 1.4]]);
    stroke(ctx, '#eef2f8', 1.5, [[x - q * 5, y + 3], [x - q * 3.2, y + 1.2], [x - q * 0.8, y + 0.8]]);
  }
  for (const q of t >= 2 || s >= 1 ? [-1, 1] : [-1]) {
    const a = x + q * 25;
    stroke(ctx, '#2e2822', 1.2, [[x + q * 20, -26], [a, -25.4]]);
    dot(ctx, a, -18.6, 6.4, 6, 'rgba(255,190,90,0.22)');
    box(ctx, a - 3, -23, 6, 7.6, 1, '#2e2822');
    box(ctx, a - 2, -22, 4, 5.8, 0.6, '#ffd27a');
    poly(ctx, [[a - 4, -22.6], [a, -26], [a + 4, -22.6]], '#2e2822');
  }
  // --- Gleis, Prellbock, Lore
  for (let k = 0; k < 6; k++) box(ctx, x - 11 - k * 0.2, 7 + k * 5, 22 + k * 0.4, 2.8, 0.6, GM.holz[(k * 2 + 1) % 4]);
  for (const q of [-1, 1]) {
    stroke(ctx, '#4f555f', 2.4, [[x + q * 6.6, 5], [x + q * 7.2, 37]]);
    stroke(ctx, t >= 5 ? '#ffe08a' : '#c8d0da', 1, [[x + q * 6.4, 5], [x + q * 7, 37]]);
  }
  for (const q of [-1, 1]) {
    dot(ctx, x + q * 7.4, 28, 3.4, 3.8, '#26262c');
    dot(ctx, x + q * 7.4, 28, 2.2, 2.5, t === 5 ? ZW.gold : '#8a92a0');
    dot(ctx, x + q * 7.4, 28, 0.8, 0.9, '#26262c');
  }
  const wand = t <= 2 ? C.b : t === 5 ? '#f4ecd8' : '#66707f';
  const rand = t === 5 ? ZW.gold : t <= 2 ? '#4c4a4e' : '#98a2b0';
  poly(ctx, [[x - 12.6, 10], [x + 12.6, 10], [x + 9.8, 27.4], [x - 9.8, 27.4]], '#2a2018');
  poly(ctx, [[x - 11.8, 11], [x + 11.8, 11], [x + 9.2, 26.6], [x - 9.2, 26.6]], wand);
  if (t <= 2) for (const e of [16, 21.4]) stroke(ctx, darker(wand, 0.36), 0.9, [[x - 11 + (e - 11) * 0.16, e], [x + 11 - (e - 11) * 0.16, e]]);
  gmFlach(ctx, [[x + 7.6, 11.4], [x + 11.4, 11.4], [x + 8.8, 26.2], [x + 6.2, 26.2]], 'rgba(30,20,10,0.24)');
  for (const q of [-1, 1]) stroke(ctx, rand, 1.8, [[x + q * 6.4, 11.6], [x + q * 5.2, 26.4]]);
  for (const q of [-1, 1]) for (const e of [14.6, 23.4]) dot(ctx, x + q * (6.6 - (e - 11) * 0.08), e, 0.7, 0.7, '#e8ecf2');
  gmFlach(ctx, [[x - 13, 5.4], [x + 13, 5.4], [x + 12.6, 11.6], [x - 12.6, 11.6]], '#1d1713');
  gmHaufen2(ctx, x, 8, 9.6, 20);
  box(ctx, x - 13.6, 9.6, 27.2, 3, 1, '#26221e');
  box(ctx, x - 13, 9.8, 26, 2, 0.8, rand);
  for (const q of [-1, 1]) balken(2.6, [x + q * 8, 39.4], [x + q * 8, 31.6], GM.holz[1]);
  box(ctx, x - 12, 32, 24, 4.8, 0.8, '#4a2018');
  box(ctx, x - 11.6, 32.3, 23.2, 3.8, 0.6, '#c0452f');
  for (const q of [-8, 0, 8]) poly(ctx, [[x + q - 1, 36.1], [x + q + 1.6, 36.1], [x + q + 3, 32.3], [x + q + 0.4, 32.3]], '#f3e6c8');
  // --- Goldkiste
  const [kx, ky] = [28, 25];
  const br = (k) => (t <= 3 ? GM.holz[k % 4] : t === 4 ? (k % 2 ? '#6c7584' : '#7a8494') : k % 2 ? '#efe6d2' : '#ddd2ba');
  box(ctx, kx - 14.6, ky - 8, 29.2, 18, 1.4, '#2a2018');
  box(ctx, kx - 13, ky - 7, 26, 4, 0.6, br(2));
  gmFlach(ctx, [[kx - 12.4, ky - 3.6], [kx + 12.4, ky - 3.6], [kx + 12.4, ky + 3], [kx - 12.4, ky + 3]], '#35271a');
  if (f >= 1) gmHaufen2(ctx, kx, ky + 1.4 - f * 1.2, 8.6 + f * 1.1, 8 + f * 7);
  else for (const [a, c] of [[-5, 0.4], [4, -0.6], [0, 1.2]]) dot(ctx, kx + a, ky + c, 1.6, 1.3, ZW.gold);
  for (let k = 0; k < 2; k++) box(ctx, kx - 13.4, ky + 1 + k * 4.1, 26.8, 3.8, 0.6, br(k + 1));
  for (const q of [-1, 1]) {
    box(ctx, kx + q * 13 - 2, ky - 8.4, 4, 18.6, 0.8, t >= 4 ? C.m : C.d);
    if (t >= 2) {
      box(ctx, kx + q * 13 - 2.4, ky - 9, 4.8, 1.8, 0.5, C.m);
      box(ctx, kx + q * 5.4 - 0.9, ky + 0.8, 1.8, 8.6, 0.3, C.m);
    }
  }
  if (f >= 3) {
    for (const [a, c, r] of [[-19, 7, 2.6], [-5, 12.6, 2.4], [3, 13, 1.8], [17, 6, 2.2]]) { dot(ctx, kx + a, ky + c, r, r * 0.8, '#a8751c'); dot(ctx, kx + a, ky + c - 0.6, r * 0.86, r * 0.6, ZW.goldH); }
    for (const [a, n] of [[11, 5], [-11, 3]]) for (let k = 0; k < n; k++) {
      oval(ctx, kx + a, ky + 13 - k * 1.7, 2.9, 1.5, ZW.goldD);
      oval(ctx, kx + a, ky + 12.5 - k * 1.7, 2.7, 1.2, k % 2 ? ZW.goldH : ZW.gold);
    }
  }
  // --- Kleinkram: Hacke und Schaufel am Fels, Fass, Säcke, Kiste
  stroke(ctx, '#7d5a34', 2.6, [[-33, 19], [-30, 0]]);
  stroke(ctx, '#b1834e', 1.6, [[-33, 19], [-30, 0]]);
  stroke(ctx, '#4e555f', 3.4, [[-37, 4], [-33, 0], [-28, -0.6], [-23.4, 3]]);
  stroke(ctx, '#c2cad4', 1.8, [[-36.6, 3.6], [-33, 0], [-28, -0.6], [-23.8, 2.6]]);
  box(ctx, -46.4, 7, 13, 17, 3.4, '#3f2a18');
  box(ctx, -45.8, 7.6, 11.8, 15.8, 3, '#a5743f');
  for (const q of [-42.6, -38.4]) stroke(ctx, '#7a5230', 0.9, [[q, 9], [q, 23]]);
  for (const e of [10.4, 19]) box(ctx, -46.6, e, 13.4, 2.2, 0.6, '#5f646e');
  oval(ctx, -39.9, 8, 5.4, 2, '#3f2a18');
  oval(ctx, -39.9, 7.8, 4.6, 1.5, '#c99a5e');
  if (t >= 2 || s >= 1) for (const [a, c, r] of t >= 3 || s >= 2 ? [[-35, 32, 1], [-44, 34, 0.84]] : [[-35, 32, 1]]) {
    poly(ctx, [[a - 2.2 * r, c - 5 * r], [a - 5 * r, c - 2 * r], [a - 5.8 * r, c + 2.4 * r], [a - 4 * r, c + 5 * r], [a + 4 * r, c + 5 * r], [a + 5.8 * r, c + 2.4 * r], [a + 5 * r, c - 2 * r], [a + 2.2 * r, c - 5 * r]], '#c4a470');
    gmFlach(ctx, [[a - 1.8 * r, c - 4.4 * r], [a - 4.2 * r, c - 1.6 * r], [a - 4.8 * r, c + 2 * r], [a - 2.4 * r, c + 3.6 * r], [a - 1.6 * r, c - 0.6 * r]], '#dcc294');
    poly(ctx, [[a - 2 * r, c - 5 * r], [a - 3.6 * r, c - 8 * r], [a - 1.2 * r, c - 7 * r], [a, c - 8.6 * r], [a + 1.4 * r, c - 7 * r], [a + 3.6 * r, c - 7.8 * r], [a + 2 * r, c - 5 * r]], '#d4b684');
    stroke(ctx, '#8a4a2c', 1.8 * r, [[a - 2.4 * r, c - 5 * r], [a + 2.4 * r, c - 5 * r]]);
    dot(ctx, a + 0.6 * r, c + 1 * r, 2 * r, 2 * r, ZW.goldD);
    dot(ctx, a + 0.6 * r, c + 0.8 * r, 1.5 * r, 1.5 * r, ZW.gold);
  }
  if (t >= 3) {
    box(ctx, 1.6, 8, 11, 10.6, 1, '#4a3422');
    box(ctx, 2.2, 8.6, 9.8, 9.4, 0.8, '#a87c4c');
    stroke(ctx, '#6b4a2e', 1.2, [[2.8, 9.4], [11.4, 17.4]]);
    box(ctx, 2.2, 8.6, 9.8, 2.2, 0.5, '#c99a5e');
    box(ctx, 2.2, 15.9, 9.8, 2, 0.5, '#8a6038');
  }
  if (s >= 2 || t >= 4) for (const [a, c, r] of [[1, 31, 3.4], [6.4, 33, 3], [3.6, 28.6, 2.7]]) {
    poly(ctx, [[a - r, c + r * 0.6], [a - r * 0.7, c - r * 0.6], [a + r * 0.3, c - r], [a + r, c - r * 0.1], [a + r * 0.7, c + r * 0.7]], '#7c6e57');
    poly(ctx, [[a - r * 0.6, c - r * 0.5], [a + r * 0.3, c - r * 0.9], [a, c]], '#b3a27e');
    dot(ctx, a + r * 0.2, c, r * 0.34, r * 0.3, ZW.gold);
  }
  for (const [a, c] of [[-47, 38], [46, 24], [12, 39], [48, -8]]) for (const d of [-1.6, 0, 1.6]) stroke(ctx, d ? '#6a9a3e' : '#7fb04a', 1.1, [[a + d * 0.6, c], [a + d * 1.7, c - (d ? 4 : 5.6)]]);
}
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.zhmine = (ctx, pr) => gmMine2(ctx, ...zwMineRoof(pr && pr.roof));
  PROP_BOUNDS.zhmine = { x: -62, y: -122, w: 124, h: 168 };
}
