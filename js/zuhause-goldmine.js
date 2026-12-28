'use strict';
// Zuhause, Teil 15: die Goldmine (seit 16.61 neu gebaut, vorher in zuhause-werk.js).
//   Bauteil zhmine, 3 × 3 Kacheln, roof 'L<Stufe>F<Füllung 0–3>' (zaMineBild in zuhause-ausbau.js)
//   Berg aus kantigen Felsblöcken mit Simsen, Goldadern und Bewuchs · Stollen mit Portal · Gleis mit Prellbock ·
//   Förderturm über dem Schacht mit Seilrad · Winde (ab Form 4 eine Dampfmaschine) · Goldkiste, die sich mit dem Lager füllt
// Fünf Ausbauformen (je vier Stufen, zwForm), seit 16.70 jede mit eigenem Umriss und Baustoff:
//   1 Rundholz: Stollen und Förderturm aus Balken
//   2 Feldstein und Schindeln: Giebeldach mit Wappen, Dach über dem Seilrad, hölzerne Goldwäsche
//   3 Stein und Eisen: Tor mit Treppengiebel und Feuerschalen, Gitterturm, gepflasterter Hof, zweite volle Lore
//   4 Stahl und Dampf: Halle mit Tonnendach, Schornsteine, doppeltes Seilrad, Goldschmelze
//   5 Marmor und Gold: Tempel mit Kuppel, Goldfall, violetter Berg voller Seelensteine
// Innerhalb einer Form kommen je Stufe Goldadern und Kleinkram dazu. Die 2D-Ansicht malt dasselbe Modell (gm2Bild ganz unten).
// Seilrad, Förderkübel und Lore bewegen sich (gmTick3); für das Bild im Bauladen und das Stück in der Hand liegen sie still (gmStill3).
const GM = {
  stollen: { x: -0.44, z: 0.2 }, // Mitte und Vorderkante des Eingangs
  turm: { x: 0.8, z: -0.34, h: [0, 1.72, 1.86, 2.06, 2.26, 2.24] },
  rad: { r: [0, 0.3, 0.32, 0.36, 0.38, 0.42] }, // Halbmesser des Seilrads je Form
  kiste: { x: 0.84, z: 1.02 },
  lore: { ein: -0.12, aus: 1.0 },
  // Felsblöcke: [Form, x, z, Breite, Tiefe, Höhe, Drehung, Farbe]
  fels: [
    [0, -0.36, -1.0, 0.66, 0.46, 1.86, 0.3, 0], [1, -1.04, -0.86, 0.45, 0.52, 1.34, 1.1, 1], [2, 0.3, -1.1, 0.48, 0.36, 1.42, 2.2, 2], [3, 1.0, -1.18, 0.42, 0.29, 0.8, 0.7, 1],
    [4, -0.42, -0.5, 0.64, 0.42, 1.44, 1.9, 2], [5, -1.13, -0.16, 0.34, 0.46, 0.94, 0.4, 0], [6, 0.17, -0.4, 0.3, 0.44, 1.04, 2.8, 3], [7, -1.2, 0.38, 0.21, 0.25, 0.46, 1.2, 2], [8, 0.2, 0.08, 0.17, 0.2, 0.4, 0.2, 1]
  ],
  // Berg je Form: Breite, Höhe der großen Felsen (m: der Fels hinter dem Portal) und der kleinen, Farben, Zahl der Goldklumpen
  berg: [null,
    { g: 0.96, h: 0.95, m: 0.95, n: 0.95, c: ['#97876c', '#86775d', '#a29276', '#7c6e57'], hell: '#cdbb90', riss: '#54483a', klumpen: 0 },
    { g: 0.97, h: 1.02, m: 1.0, n: 0.98, c: ['#8f816b', '#7e705b', '#998a72', '#746751'], hell: '#c6b692', riss: '#4e4336', klumpen: 2 },
    { g: 0.98, h: 1.1, m: 1.06, n: 1.0, c: ['#857d72', '#746d64', '#918879', '#69635a'], hell: '#beb6a4', riss: '#45403a', klumpen: 4 },
    { g: 0.99, h: 1.17, m: 1.08, n: 1.0, c: ['#69676f', '#5a5862', '#757380', '#504e58'], hell: '#a19fac', riss: '#33313a', klumpen: 6 },
    { g: 1.0, h: 1.26, m: 0.98, n: 1.02, c: ['#62537f', '#53456d', '#715f92', '#473a5f'], hell: '#a18fca', riss: '#2a2040', klumpen: 9 }],
  holz: ['#a87c4c', '#96693d', '#b88a56', '#86592f'],
  // Form: Balken, Pfosten der Kiste, Beschlag, Rad
  bau: [null,
    { b: '#a9794a', d: '#8a5e36', m: '#6a6660', rad: '#8d6238' },
    { b: '#855a35', d: '#64442a', m: '#5e6068', rad: '#7a8290' },
    { b: '#4a5260', d: '#5a3e26', m: '#c9963c', rad: '#b23c2a' },
    { b: '#77849a', d: '#3b434f', m: '#c98448', rad: '#c98448' },
    { b: '#efe6d2', d: '#cfc3a8', m: '#f0c040', rad: '#f0c040' }]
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
// Felsen der Form t: der Berg wächst mit (einmal gerechnet)
const GM_FELSEN = [];
const gmFelsen = (t) => GM_FELSEN[t] || (GM_FELSEN[t] = GM.fels.map(([v, x, z, rx, rz, h, r, c], i) => {
  const W = GM.berg[t];
  return [v, x, z, rx * W.g, rz * W.g, h * (i === 4 ? W.m : i < 3 ? W.h : W.n), r, c];
}));
// Klumpen aus reinem Gold, die im Fels stecken: [Fels, Winkel, Höhe 0–1, Größe]
const GM_KLUMPEN = [[4, -0.6, 0.98, 0.14], [2, 0.2, 0.86, 0.17], [1, 0.15, 0.92, 0.18], [0, 0.5, 0.86, 0.2], [0, -0.45, 0.95, 0.23], [5, 0.1, 0.95, 0.15], [6, 0.3, 0.92, 0.16], [2, -0.6, 0.97, 0.2], [1, -0.9, 0.8, 0.17]];
function gmBerg3(b, M, t, lv) {
  const W = GM.berg[t];
  const F = gmFelsen(t);
  for (const [v, x, z, rx, rz, h, r, c] of F) b.add(gmKlotz(v), W.c[c], { parent: M, p: [x, -0.03, z], s: [rx, h + 0.03, rz], r: [0, r, 0], mat: 'bau', shine: BAU3_STATUE, top: W.hell, topK: 0.5, shade: 0.42 });
  // Geröll am Fuß
  for (const [v, x, z, s] of [[4, -1.36, 0.66, 0.12], [0, -1.02, 0.66, 0.09], [2, 0.42, 0.24, 0.1], [3, 1.4, -0.78, 0.15], [1, 1.36, -0.5, 0.08], [2, -1.42, -0.42, 0.13], [0, 0.02, 0.36, 0.07], [4, -0.9, 0.44, 0.1]].slice(t > 2 ? 3 : 0)) {
    b.add(rockGeo(v, 0), W.c[v % 4], { parent: M, p: [x, s * 0.35, z], s: [s, s * 0.75, s], r: [0, v * 2, 0], mat: 'bau', shine: BAU3_STATUE, top: W.hell, topK: 0.4 });
  }
  // Risse in den großen Wänden
  for (const [k, a, q0, q1] of [[0, -0.5, 0.95, 0.7], [1, -0.2, 0.9, 0.42], [5, 0.2, 0.9, 0.3], [2, 0.3, 0.92, 0.55], [4, -0.75, 0.95, 0.66], [6, 0.3, 0.92, 0.4]]) {
    for (let i = 0; i < 4; i++) {
      const [A, C] = [i / 4, (i + 1) / 4].map((q) => gmPunkt(F[k], a + Math.sin(q * 9 + k) * 0.12, q0 + (q1 - q0) * q));
      zwStab(b, M, A, C, 0.018 - i * 0.003, W.riss, { mat: 'detail' });
    }
  }
  // Goldadern: mit jeder Stufe mehr und länger
  const adern = [[4, 0.5, 0.94, 1.05, 0.72], [5, -0.15, 0.32, 0.45, 0.8], [0, 0.0, 0.93, 0.7, 0.8], [6, -0.3, 0.45, 0.35, 0.8], [1, 0.3, 0.66, 0.75, 0.94], [2, -0.2, 0.93, 0.35, 0.72], [7, -0.3, 0.3, 0.5, 0.75], [3, -0.4, 0.5, 0.4, 0.85], [0, -0.9, 0.7, -0.35, 0.95], [5, 0.7, 0.85, 1.2, 0.5], [2, 0.6, 0.9, 1.1, 0.6], [1, -0.8, 0.5, -0.2, 0.75]];
  adern.slice(0, 4 + Math.min(8, Math.floor(lv * 0.45))).forEach(([k, a0, q0, a1, q1], i) => gmAder(b, M, F[k], a0, q0, a1, q1, i < 3 ? 5 : 4, 0.062 + t * 0.006));
  // dicke Goldklumpen
  GM_KLUMPEN.slice(0, W.klumpen).forEach(([k, a, q, g], i) => {
    const [x, y, z] = gmPunkt(F[k], a, q);
    const s = g * (0.9 + t * 0.05);
    b.add(rockGeo(i % 5, 0), i % 2 ? '#f0b838' : '#e6a62a', { parent: M, p: [x + Math.sin(a) * s * 0.2, y, z + Math.cos(a) * s * 0.2], s: [s, s * 1.15, s * 0.9], r: [i * 0.6, i * 1.9, 0.2], shine: 0.7, top: '#ffd968', topK: 0.3 });
    b.add(rockGeo((i + 2) % 5, 0), '#e2a52e', { parent: M, p: [x + Math.cos(a) * s * 0.95, y - s * 0.55, z - Math.sin(a) * s * 0.95 + s * 0.3], s: s * 0.5, r: [0, i, 0.4], shine: 1 });
  });
  // Bewuchs
  const kuppe = (k, dx, dz, rx, rz, v) => gmGras(b, M, F[k][1] + dx, F[k][5] * 1.0, F[k][2] + dz, rx, rz, v);
  if (t < 5) {
    kuppe(1, 0.0, 0.02, 0.25, 0.28, 11);
    kuppe(0, -0.06, -0.02, 0.3, 0.2, 14);
  }
  kuppe(3, 0.02, 0, 0.23, 0.15, 12);
  kuppe(5, 0, 0, 0.17, 0.23, 13);
  if (t < 5) gmTanne(b, M, -1.06, F[1][5] + 0.02, -0.92, 1);
  if (t < 4) gmTanne(b, M, 1.08, F[3][5] + 0.02, -1.2, 0.72);
  for (const [x, z, k] of [[-1.42, 0.12, 0], [-1.4, 1.3, 1], [1.42, 0.98, 0], [1.36, -0.12, 1], [0.36, 1.42, 0], [-0.92, 1.44, 1], [1.4, -1.36, 0]]) if (t < 3 || z < 0.2) gmBuschel(b, M, x, 0, z, 0.19, k ? '#7fb04a' : '#6a9a3e');
  return F;
}
// Platte aus einem Umriss [[x, y] …], Dicke t nach vorn
const gmPlatte = (key, P, t) => geo3('gmpl' + key, () => new THREE.ExtrudeGeometry(new THREE.Shape(P.map(([x, y]) => new THREE.Vector2(x, y))), { depth: t, bevelEnabled: false }));
const gmKreisP = (r, y, n) => Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * Math.PI) * r, y + Math.sin((i / n) * Math.PI) * r]);
// Wand mit Bogen: Breite w, Oberkante h, Bogen mit Halbmesser r um die Höhe y; Halbring für Rahmen und Rippen
const gmBogenwand = (w, h, r, y, t) => gmPlatte(`bw${w},${h},${r},${y},${t}`, [[-w / 2, y], [-w / 2, h], [w / 2, h], [w / 2, y], ...gmKreisP(r, y, 8)], t);
const gmHalbring = (R, r, t, n = 9) => gmPlatte(`hr${R},${r},${t},${n}`, [...gmKreisP(R, 0, n), ...gmKreisP(r, 0, n).reverse()], t);
const gmGiebel = (w, h, t) => gmPlatte(`gi${w},${h},${t}`, [[-w / 2, 0], [w / 2, 0], [0, h]], t);
// Tonnendach: halber Zylinder, Achse längs z, Fuß bei 0
const gmTonne = (r, l, n) => geo3(`gmto${r},${l},${n}`, () => new THREE.CylinderGeometry(r, r, l, n, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2));
// Satteldach, First längs z: halbe Breite w, Traufe y0, First y1, von z0 bis z1; ein paar Schindeln sind lose
function gmDach(b, A, w, y0, y1, z0, z1, farbe, hell, o = {}) {
  const n = Math.atan2(y1 - y0, w);
  const l = Math.hypot(w, y1 - y0) + 0.05;
  for (const q of [-1, 1]) {
    b.add(gmQ(l, 0.07, z1 - z0), farbe, ztQ(o.art || BAU3_ROOF, { parent: A, p: [(q * w) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: [0, 0, -q * n], top: hell, topK: 0.35 }));
    for (let k = 0; k < (o.lose ?? 5); k++) {
      const [u, v] = [0.14 + zuHash(k, 41 + q) * 0.8, zuHash(k, 43 + q)];
      b.add(gmQ(0.17, 0.035, 0.13), k % 2 ? hell : mixColor(farbe, '#2a1c12', 0.25), { parent: A, p: [q * w * u, y1 - (y1 - y0) * u + 0.045, z0 + 0.1 + v * (z1 - z0 - 0.2)], r: [0.03, (v - 0.5) * 0.16, -q * n + 0.03], shade: 0 });
    }
  }
}
// Wappen der Mine: runde Scheibe mit zwei gekreuzten Hacken
function gmWappen(b, A, y, z, g, farbe, rand, nei = -0.3) {
  const Q = ztLage(A, [0, y, z], [nei, 0, 0]).scale(new THREE.Vector3(g, g, g));
  b.add(cyl3(0.2, 0.2, 0.05, 10), rand, { parent: Q, r: [Math.PI / 2, 0, 0], shine: 0.9 });
  b.add(cyl3(0.165, 0.165, 0.02, 10), farbe, { parent: Q, p: [0, 0, 0.03], r: [Math.PI / 2, 0, 0], mat: 'detail' });
  for (const q of [-1, 1]) {
    zwStab(b, Q, [q * 0.09, -0.11, 0.05], [-q * 0.075, 0.075, 0.05], 0.014, '#e8c890', { mat: 'detail' });
    zwStab(b, Q, [-q * 0.13, 0.02, 0.052], [-q * 0.02, 0.115, 0.052], 0.019, '#f4f6fa', { mat: 'detail' });
  }
}
// Stollen: vor dem dunklen Gang steht je Form ein anderes Portal
function gmStollen3(b, M, t, s) {
  const { x, z } = GM.stollen;
  const A = ztLage(M, [x, 0, z]);
  b.add(gmQ(0.86, 1.0, 0.6), '#120d0a', { parent: A, p: [0, 0.48, -0.36] });
  // zweiter Ausbau tief im Dunkeln und das Licht einer Grubenlampe
  const tief = t === 5 ? '#b98a34' : t === 4 ? '#4d5768' : '#5a4028';
  for (const sx of [-1, 1]) ztStab(b, A, [sx * 0.3, 0, -0.05], [sx * 0.27, 0.8, -0.05], 0.04, tief);
  ztStab(b, A, [-0.36, 0.82, -0.05], [0.36, 0.83, -0.05], 0.042, tief);
  b.add(sphere3(0.045, 7, 5), t === 5 ? '#d9b0ff' : '#ffbe5a', { parent: A, p: [0.17, 0.66, -0.03], mat: 'glow' });
  [null, gmPortal1, gmPortal2, gmPortal3, gmPortal4, gmPortal5][t](b, A, s);
}
// 1: Rundholz, leicht nach innen geneigt, Seitenwände aus Schwarten, Vordach aus Brettern, Schild mit gekreuzten Hacken
function gmPortal1(b, A, s) {
  const C = GM.bau[1];
  for (const sx of [-1, 1]) {
    gmStamm(b, A, [sx * 0.47, 0, 0.02], [sx * 0.41, 1.03, -0.01], 0.08, C.b, 2);
    for (let k = 0; k < 4; k++) gmBrett(b, A, 0.05, 0.19, 0.4, [sx * (0.47 - k * 0.012), 0.14 + k * 0.215, -0.24], [0, 0, sx * 0.05], GM.holz[(k + (sx > 0 ? 1 : 0)) % 4]);
  }
  gmStamm(b, A, [-0.66, 1.08, 0.02], [0.68, 1.11, 0.0], 0.095, C.b, 3);
  for (const sx of [-1, 1]) b.add(cyl3(0.108, 0.108, 0.09, 9), ZT_SEIL, { parent: A, p: [sx * 0.43, 1.09, 0.01], r: [0, 0, Math.PI / 2], mat: 'detail' });
  // Vordach: Bretter auf zwei Pfetten, keines genau wie das andere
  const y = 1.26;
  for (const [dz, dy] of [[0.24, -0.075], [-0.16, 0.115]]) gmStamm(b, A, [-0.7, y + dy - 0.045, dz], [0.7, y + dy - 0.045, dz], 0.035, C.d, 3);
  for (const sx of [-1, 1]) ztStab(b, A, [sx * 0.6, 1.1, 0.0], [sx * 0.6, y - 0.13, 0.25], 0.03, C.d);
  for (let k = 0; k < 8; k++) {
    const q = zuHash(k, 5);
    const X = -0.66 + k * 0.188;
    gmBrett(b, A, 0.172, 0.034, 0.46 + q * 0.09, [X, y + 0.03 + (k % 2) * 0.012, 0.015 + q * 0.03], [0.45, (q - 0.5) * 0.05, 0], GM.holz[(k * 3 + 1) % 4], { top: '#cda26a', topK: 0.3 });
    for (const [dz, dy] of [[0.19, -0.03], [-0.13, 0.125]]) gmNagel(b, A, [X + (q - 0.5) * 0.05, y + dy + 0.03, dz]);
  }
  // Schild
  gmBrett(b, A, 0.44, 0.25, 0.035, [0, y - 0.075, 0.32], [-0.4, 0, 0.03], '#c79a60');
  b.add(gmQ(0.48, 0.035, 0.05), C.m, { parent: A, p: [0, y + 0.045, 0.27], r: [-0.4, 0, 0.03], shine: 0.8 });
  for (const sx of [-1, 1]) {
    zwStab(b, A, [sx * 0.11, y - 0.165, 0.378], [-sx * 0.08, y - 0.02, 0.317], 0.013, '#6a4424', { mat: 'detail' });
    zwStab(b, A, [-sx * 0.15, y - 0.06, 0.334], [-sx * 0.02, y + 0.012, 0.304], 0.017, '#eef2f8', { mat: 'detail' });
  }
  // Laternen am Balken
  for (const sx of s >= 1 ? [-1, 1] : [-1]) {
    zwStab(b, A, [sx * 0.62, 1.09, 0.02], [sx * 0.79, 1.07, 0.14], 0.017, '#33302e');
    gmLaterne(b, A, sx * 0.79, 0.88, 0.14);
  }
}
// 2: Pfeiler aus Feldstein, ein schwerer Sturz und darüber ein Schindeldach mit Giebel
function gmPortal2(b, A, s) {
  const [holz, hell] = ['#6e4829', '#b5834f'];
  for (const q of [-1, 1]) {
    b.add(ztStumpf(0.38, 0.46, 0.3, 0.38, 1.02), q < 0 ? '#9b8e78' : '#8e826c', ztQ(BAU3_QUADER, { parent: A, p: [q * 0.63, 0, -0.02], shade: 0.15 }));
    [[0.6, 0.09, 0.25, 0.3, 0.22, 0.2, 0.3], [0.87, 0.08, 0.1, 0.2, 0.18, 0.26, 0.9], [0.8, 0.27, 0.19, 0.2, 0.16, 0.14, 0.5], [0.56, 0.55, 0.17, 0.22, 0.15, 0.12, 0.1]].forEach(([x, y, z, w, h, d, r], i) => b.add(fwStein((i * 2 + (q > 0 ? 1 : 0)) % 6), i % 2 ? '#a99c86' : '#7f7462', ztQ(BAU3_STATUE, { parent: A, p: [q * x, y, z], s: [w, h, d], r: [0, q * r, 0.05] })));
    ztStab(b, A, [q * 0.45, 0.66, 0.16], [q * 0.2, 1.0, 0.13], 0.042, holz, { kant: true });
    zwStab(b, A, [q * 0.86, 1.08, 0.33], [q * 0.86, 0.94, 0.33], 0.014, '#33302e');
    gmLaterne(b, A, q * 0.86, 0.83, 0.33);
  }
  gmStamm(b, A, [-0.9, 1.06, 0.12], [0.92, 1.08, 0.1], 0.1, holz, 3);
  const [w, y0, y1] = [0.96, 1.12, 1.76];
  gmDach(b, A, w, y0, y1, -0.66, 0.4, '#7c6248', '#a88d69', { lose: 7 });
  b.add(gmGiebel(1.72, 0.58, 0.05), hell, ztQ(BAU3_BRETTER, { parent: A, p: [0, 1.12, 0.27] }));
  const n = Math.atan2(y1 - y0, w);
  for (const q of [-1, 1]) gmBrett(b, A, 1.36, 0.12, 0.05, [q * 0.46, 1.5, 0.42 + (q > 0 ? 0.03 : 0)], [0, 0, -q * n], q > 0 ? hell : '#a87848');
  gmStamm(b, A, [0, y1 + 0.03, -0.62], [0, y1 + 0.03, 0.36], 0.05, holz, 2);
  gmWappen(b, A, 1.34, 0.42, 1, '#7a4a28', '#c9a46a', -0.25);
}
// 3: gemauertes Tor mit Treppengiebel, Schlussstein aus Gold, Feuer auf den Pfeilern, dahinter ein rotes Ziegeldach
function gmPortal3(b, A, s) {
  const [hell, stein, dunkel] = ['#cdbfa2', '#ab9c82', '#8d7f69'];
  for (const q of [-1, 1]) {
    b.add(ztStumpf(0.36, 0.5, 0.31, 0.42, 1.38), q < 0 ? stein : '#a29379', ztQ(BAU3_QUADER, { parent: A, p: [q * 0.68, 0, 0.02], shade: 0.12 }));
    b.add(ztKante(0.44, 0.13, 0.58), dunkel, ztQ(BAU3_STONE, { parent: A, p: [q * 0.68, 0.06, 0.02] }));
    b.add(ztKante(0.42, 0.09, 0.52), hell, ztQ(BAU3_STONE, { parent: A, p: [q * 0.68, 1.41, 0.02] }));
    b.add(lathe3('gmfeuer', [[0.04, 0], [0.12, 0.04], [0.17, 0.13], [0.14, 0.13], [0, 0.07]], 8), '#3d4450', { parent: A, p: [q * 0.68, 1.45, 0.04], shine: 0.7 });
    b.add(ztFlamme(0.3, 0.1), '#ff9a34', { parent: A, p: [q * 0.68, 1.52, 0.04], r: [0, q, 0.05], mat: 'glow' });
    b.add(ztFlamme(0.18, 0.06), '#ffe28a', { parent: A, p: [q * 0.68 + 0.02, 1.53, 0.08], mat: 'glow' });
  }
  b.add(gmBogenwand(1.08, 1.44, 0.48, 0.66, 0.26), stein, ztQ(BAU3_QUADER, { parent: A, p: [0, 0, -0.08] }));
  for (let k = 0; k < 9; k++) {
    if (k === 4) continue;
    const a = (k / 8) * Math.PI;
    b.add(ztKante(0.16, 0.2, 0.12), k % 2 ? hell : dunkel, ztQ(BAU3_STATUE, { parent: A, p: [Math.cos(a) * 0.53, 0.68 + Math.sin(a) * 0.53, 0.19], r: [0, 0, a - Math.PI / 2] }));
  }
  b.add(ztStumpf(0.13, 0.14, 0.2, 0.18, 0.27), '#e0a93a', { parent: A, p: [0, 1.1, 0.2], shine: 1 });
  // Treppengiebel mit hellen Abdeckplatten
  for (const [w, y] of [[1.42, 1.53], [0.98, 1.7], [0.54, 1.87]]) {
    b.add(ztKante(w, 0.17, 0.26), stein, ztQ(BAU3_QUADER, { parent: A, p: [0, y, 0.05] }));
    b.add(gmQ(w + 0.08, 0.055, 0.34), hell, ztQ(BAU3_STONE, { parent: A, p: [0, y + 0.1, 0.05] }));
  }
  gmWappen(b, A, 1.71, 0.22, 1.1, '#a8362a', ZW.gold, -0.2);
  b.add(ztStumpf(0.2, 0.2, 0.1, 0.1, 0.13), dunkel, ztQ(BAU3_STONE, { parent: A, p: [0, 1.99, 0.05] }));
  b.add(sphere3(0.085, 9, 6), ZW.gold, { parent: A, p: [0, 2.17, 0.05], shine: 1 });
  for (const q of [-1, 1]) b.add(sphere3(0.05, 7, 5), '#e0a93a', { parent: A, p: [q * 0.46, 1.86, 0.05], shine: 1 });
  gmDach(b, A, 0.98, 1.2, 1.86, -0.86, -0.06, '#b3432c', '#d9704e', { lose: 6 });
  ztStab(b, A, [0, 1.89, -0.86], [0, 1.89, -0.1], 0.05, '#8c3424', { kant: true, o: { shade: 0 } });
}
// Schornstein mit Kupferkrone, Ringen und rußigem Rand
function gmSchlot(b, A, x, z, y0, y1, r, farbe, krone, art) {
  b.add(cyl3(r * 0.8, r, y1 - y0, 9), farbe, ztQ(art || BAU3_RUNDSTAHL, { parent: A, p: [x, (y0 + y1) / 2, z] }));
  for (const q of [0.45, 0.8]) b.add(cyl3(r * (1.08 - 0.2 * q), r * (1.08 - 0.2 * q), 0.05, 9), krone, { parent: A, p: [x, y0 + (y1 - y0) * q, z], shine: 0.9 });
  b.add(cyl3(r * 1.28, r * 0.82, 0.16, 9), krone, { parent: A, p: [x, y1 + 0.02, z], shine: 0.9 });
  b.add(cyl3(r * 0.95, r * 0.95, 0.03, 9), '#17120f', { parent: A, p: [x, y1 + 0.1, z] });
}
// 4: Halle aus Stahl mit Tonnendach, glühenden Fenstern und zwei Schornsteinen
function gmPortal4(b, A, s) {
  const [st, du, cu] = ['#77849a', '#3b434f', '#c98448'];
  for (const q of [-1, 1]) {
    b.add(ztKante(0.36, 0.92, 0.5), st, ztQ(BAU3_STAHL, { parent: A, p: [q * 0.7, 0.45, 0.06] }));
    b.add(ztKante(0.44, 0.12, 0.6), du, ztQ(BAU3_STATUE, { parent: A, p: [q * 0.7, 0.05, 0.06] }));
    for (const y of [0.26, 0.5, 0.74]) for (const x of [0.58, 0.82]) b.add(gmQ(0.04, 0.04, 0.04), '#c5cedb', { parent: A, p: [q * x, y, 0.32], r: [0, 0, 0.78], mat: 'detail' });
  }
  b.add(gmPlatte('halle', [...gmKreisP(0.86, 0.9, 10), [-0.86, 0.64], [-0.46, 0.64], ...gmKreisP(0.46, 0.64, 8).reverse(), [0.46, 0.64], [0.86, 0.64]], 0.2), st, ztQ(BAU3_STAHL, { parent: A, p: [0, 0, 0.12] }));
  b.add(gmTonne(0.93, 1.1, 10), '#4f8f86', ztQ(BAU3_BLECH, { parent: A, p: [0, 0.9, -0.2], top: '#8fc9bb', topK: 0.4 }));
  for (const z of [0.3, -0.12, -0.5]) b.add(gmHalbring(1.0, 0.86, 0.1, 10), cu, { parent: A, p: [0, 0.9, z], shine: 0.9 });
  b.add(gmHalbring(0.58, 0.45, 0.1, 8), cu, { parent: A, p: [0, 0.64, 0.28], shine: 0.9 });
  // Fenster im Fächer, in der Mitte eine Druckuhr
  for (const a of [0.52, 0.98, 2.16, 2.62]) {
    const Q = ztLage(A, [Math.cos(a) * 0.68, 0.9 + Math.sin(a) * 0.68, 0.33], [0, 0, a - Math.PI / 2]);
    b.add(gmQ(0.25, 0.19, 0.03), du, { parent: Q });
    b.add(gmQ(0.19, 0.13, 0.03), '#ffab4a', { parent: Q, p: [0, 0, 0.012], mat: 'glow' });
  }
  const U = ztLage(A, [0, 1.47, 0.36], [-0.3, 0, 0]);
  b.add(cyl3(0.17, 0.17, 0.06, 10), cu, { parent: U, r: [Math.PI / 2, 0, 0], shine: 0.9 });
  b.add(cyl3(0.135, 0.135, 0.02, 10), '#f6ecd4', { parent: U, p: [0, 0, 0.035], r: [Math.PI / 2, 0, 0], mat: 'detail' });
  b.add(gmQ(0.02, 0.12, 0.012), '#b13f2e', { parent: U, p: [0.03, 0.03, 0.052], r: [0, 0, -0.8], mat: 'detail' });
  gmSchlot(b, A, -0.68, -0.52, 0.9, 2.34, 0.15, '#4a525f', cu);
  gmSchlot(b, A, 0.5, -0.62, 0.9, 2.06, 0.125, '#4a525f', cu);
  // Lampen über dem Tor
  for (const q of [-1, 1]) { zwStab(b, A, [q * 0.7, 0.98, 0.3], [q * 0.74, 1.02, 0.44], 0.018, du); gmLaterne(b, A, q * 0.74, 0.84, 0.46); }
}
// 5: Tempel aus Marmor mit goldener Kuppel, darauf ein Seelenkristall
function gmPortal5(b, A, s) {
  const [ma, sch, au, li] = ['#f2ead9', '#d6cab2', ZT_GOLD, '#7440c4'];
  b.add(gmBogenwand(1.9, 1.24, 0.48, 0.66, 0.16), ma, ztQ(BAU3_MARMOR, { parent: A, p: [0, 0, -0.1] }));
  for (const q of [-1, 1]) b.add(gmQ(0.47, 0.68, 0.16), ma, ztQ(BAU3_MARMOR, { parent: A, p: [q * 0.715, 0.34, -0.02] }));
  b.add(gmHalbring(0.58, 0.46, 0.08, 8), au, { parent: A, p: [0, 0.66, 0.06], shine: 1 });
  for (const x of [-0.88, -0.57, 0.57, 0.88]) {
    b.add(gmQ(0.2, 0.09, 0.2), sch, ztQ(BAU3_MARMOR, { parent: A, p: [x, 0.05, 0.3] }));
    b.add(cyl3(0.066, 0.08, 1.02, 8), ma, ztQ(BAU3_RUNDMARMOR, { parent: A, p: [x, 0.58, 0.3] }));
    b.add(cyl3(0.095, 0.095, 0.05, 8), au, { parent: A, p: [x, 0.13, 0.3], shine: 1 });
    b.add(cyl3(0.12, 0.072, 0.11, 8), au, { parent: A, p: [x, 1.09, 0.3], shine: 1 });
  }
  b.add(ztKante(2.04, 0.15, 0.46), ma, ztQ(BAU3_MARMOR, { parent: A, p: [0, 1.22, 0.2] }));
  b.add(gmQ(2.1, 0.05, 0.52), au, { parent: A, p: [0, 1.31, 0.2], shine: 1 });
  // Giebel: Goldrahmen, im Feld ein Auge aus Seelenstein und zwei Hacken
  const [w, y0, y1] = [1.06, 1.34, 1.82];
  b.add(gmGiebel(1.96, 0.45, 0.14), ma, ztQ(BAU3_MARMOR, { parent: A, p: [0, y0, 0.24] }));
  const n = Math.atan2(y1 - y0, w);
  gmDach(b, A, w, y0, y1, -0.86, 0.36, '#6534ae', '#a678ec', { lose: 0, art: BAU3_ROOF });
  for (const q of [-1, 1]) {
    b.add(gmQ(1.2, 0.09, 0.09), au, { parent: A, p: [q * 0.53, (y0 + y1) / 2 + 0.015, 0.4], r: [0, 0, -q * n], shine: 1 });
    b.add(horn3(0.3, 0.07, 5), au, { parent: A, p: [q * 1.05, 1.36, 0.36], r: [0, 0, -q * 0.5], shine: 1 });
    zwStab(b, A, [q * 0.46, 1.4, 0.4], [q * 0.18, 1.56, 0.4], 0.02, au);
  }
  b.add(ztRaute(0.3, 0.34, 0.08), au, { parent: A, p: [0, 1.54, 0.4], shine: 1 });
  b.add(ztRaute(0.2, 0.24, 0.08), '#d9b4ff', { parent: A, p: [0, 1.54, 0.42], mat: 'glow' });
  // Kuppel auf einem Tambour mit leuchtenden Fenstern
  const K = ztLage(A, [0, 1.62, -0.36]);
  b.add(cyl3(0.5, 0.52, 0.3, 12), ma, ztQ(BAU3_RUNDMARMOR, { parent: K, p: [0, 0.1, 0] }));
  for (let k = 0; k < 5; k++) { const Q = ztDreh(K, (k - 2) * 0.62); b.add(gmQ(0.12, 0.16, 0.03), '#e2c4ff', { parent: Q, p: [0, 0.1, 0.5], mat: 'glow' }); }
  b.add(cyl3(0.56, 0.56, 0.06, 12), au, { parent: K, p: [0, 0.27, 0], shine: 1 });
  b.add(lathe3('gmkuppel', [[0.52, 0], [0.5, 0.13], [0.42, 0.29], [0.28, 0.43], [0.1, 0.52], [0.05, 0.6]], 14), au, { parent: K, p: [0, 0.28, 0], shine: 1, top: '#fff0b8', topK: 0.3 });
  for (let k = 0; k < 7; k++) b.add(tubeProfile3([[0, 0.02, 0.53], [0, 0.17, 0.495], [0, 0.32, 0.4], [0, 0.46, 0.25], [0, 0.55, 0.08]], [0.022, 0.022, 0.02, 0.018, 0.014], 5, 4), li, { parent: ztDreh(K, (k - 3) * 0.449), p: [0, 0.28, 0], mat: 'detail' });
  kristall3(b, ztLage(K, [0, 0.82, 0], [0, 0.4, 0]), 0.12, 0.5, kristallPal3('#c58cff', '#35117a'), { v: 1, tip: 2.2, lod: 0 });
}
// Hof und Gleis: erst festgetretene Erde, ab Form 3 gepflastert; vorn ein Prellbock
function gmGleis3(b, M, t) {
  const { x, z } = GM.stollen;
  if (t <= 2) {
    // festgetretene Erde vor dem Stollen und um den Schacht, am Rand halb überwachsen
    for (const [v, px, pz, rx, rz, y, f] of [[0, -0.3, 0.74, 1.12, 0.86, 0.012, '#8d9152'], [1, 0.78, 0.5, 0.82, 1.06, 0.014, '#8d9152'], [2, -0.3, 0.74, 1.0, 0.76, 0.02, '#b2945f'], [3, 0.78, 0.5, 0.7, 0.96, 0.022, '#ae9060'], [1, -0.4, 0.8, 0.52, 0.66, 0.028, '#c2a672'], [0, 0.72, 0.56, 0.42, 0.66, 0.03, '#bfa36f']]) b.add(gmFleck(v), f, { parent: M, p: [px, y, pz], s: [rx, 1, rz], r: [0, v * 1.7, 0], mat: 'detail' });
    // Trittsteine
    if (t === 2) for (let k = 0; k < 9; k++) {
      const q = zuHash(k, 61);
      b.add(gmQ(0.2 + q * 0.08, 0.05, 0.16 + zuHash(k, 62) * 0.08), k % 2 ? '#a69b88' : '#8f8572', { parent: M, p: [0.02 + (k % 3) * 0.17 + q * 0.05, 0.035, 0.42 + Math.floor(k / 3) * 0.33 + q * 0.1], r: [0, q * 1.2 - 0.6, 0], mat: 'bau', shine: BAU3_STATUE });
    }
  } else {
    const [f, rand, art] = [null, null, null, ['#a99d89', '#8a7f6c', BAU3_QUADER], ['#7d838e', '#59606c', BAU3_QUADER], ['#efe6d4', '#d6cab2', BAU3_MARMOR]][t];
    b.add(gmQ(2.84, 0.05, 1.28), f, ztQ(art, { parent: M, p: [0, 0.004, 0.8] }));
    b.add(gmQ(1.16, 0.05, 1.3), f, ztQ(art, { parent: M, p: [0.86, 0.002, -0.3] }));
    if (t === 5) {
      // goldene Kante
      for (const q of [-1, 1]) b.add(gmQ(0.05, 0.07, 1.3), ZT_GOLD, { parent: M, p: [q * 1.42, 0.01, 0.8], shine: 1 });
      b.add(gmQ(2.88, 0.07, 0.05), ZT_GOLD, { parent: M, p: [0, 0.01, 1.44], shine: 1 });
    } else for (let k = 0; k < 13; k++) {
      // einzelne Steine am Rand, damit die Kante nicht wie geschnitten aussieht
      const [q, w] = [zuHash(k, 71), zuHash(k, 72)];
      const [px, pz] = k < 9 ? [-1.3 + k * 0.325, 1.44] : [k % 2 ? 1.42 : -1.42, 0.5 + (k - 9) * 0.24];
      b.add(gmQ(0.2 + q * 0.1, 0.06, 0.16 + w * 0.08), k % 2 ? f : rand, { parent: M, p: [px + (w - 0.5) * 0.08, 0.008, pz + (q - 0.5) * 0.06], r: [0, (q - 0.5) * 0.5, 0], mat: 'bau', shine: BAU3_STATUE });
    }
  }
  for (let k = 0; k < (t <= 2 ? 11 : 5); k++) {
    const a = k * 2.39;
    const q = 0.03 + zuHash(k, 17) * 0.03;
    b.add(rockGeo(k % 5, 0), GM.berg[t].c[k % 4], { parent: M, p: [0.2 + Math.cos(a) * (0.9 + (k % 3) * 0.16), q * 0.4, 0.78 + Math.sin(a) * 0.62], s: [q, q * 0.7, q], r: [0, a, 0], mat: 'detail', top: GM.berg[t].hell, topK: 0.5 });
  }
  for (let k = 0; k < 16; k++) {
    const q = zuHash(k, 31);
    b.add(rockGeo(k % 5, 0), k % 5 === 2 ? ZW.gold : GM.berg[t].c[k % 4], { parent: M, p: [x + (q - 0.5) * 0.86, 0.022, z + 0.12 + k * 0.066], s: 0.024 + zuHash(k, 7) * 0.026, r: [0, k, 0], mat: 'detail', shine: k % 5 === 2 ? 1 : 0 });
  }
  const stahl = t >= 4;
  const pf = t === 5 ? '#c9963c' : t === 4 ? '#3b434f' : '';
  for (let k = 0; k < 7; k++) {
    const q = zuHash(k, 3) - 0.5;
    if (stahl) b.add(gmQ(0.62, 0.05, 0.1), t === 5 ? '#6c3fae' : '#4a525f', { parent: M, p: [x, 0.045, z + 0.08 + k * 0.17], shine: 0.5 });
    else gmBrett(b, M, 0.62 + q * 0.07, 0.05, 0.1, [x + q * 0.03, 0.045, z + 0.08 + k * 0.17], [0, q * 0.13, 0], GM.holz[(k * 2 + 1) % 4]);
    for (const sx of [-1, 1]) b.add(tinyBox(0.085, 0.03, 0.05), '#4a4a50', { parent: M, p: [x + sx * 0.2, 0.078, z + 0.08 + k * 0.17], mat: 'detail' });
  }
  for (const sx of [-1, 1]) {
    b.add(tinyBox(0.036, 0.05, 1.22), t >= 5 ? '#d9b04a' : '#8d95a2', { parent: M, p: [x + sx * 0.2, 0.095, z + 0.56], shine: 0.7 });
    b.add(tinyBox(0.052, 0.014, 1.22), t >= 5 ? '#ffe08a' : '#c3cad6', { parent: M, p: [x + sx * 0.2, 0.124, z + 0.56], shine: 1 });
    ztStab(b, M, [x + sx * 0.2, 0, z + 1.2], [x + sx * 0.2, 0.3, z + 1.22], 0.042, pf || GM.holz[1]);
    ztStab(b, M, [x + sx * 0.2, 0.03, z + 1.02], [x + sx * 0.2, 0.24, z + 1.2], 0.028, pf || GM.holz[3]);
  }
  const [f1, f2] = [null, ['#b13f2e', '#f3e6c8'], ['#b13f2e', '#f3e6c8'], ['#a8362a', '#f3e6c8'], ['#e6b030', '#2f343d'], ['#6c3fae', '#f0c040']][t];
  gmBrett(b, M, 0.6, 0.12, 0.08, [x, 0.27, z + 1.2], [0, 0.02, 0.03], f1);
  for (const k of [-1, 0, 1]) b.add(tinyBox(0.075, 0.125, 0.086), f2, { parent: M, p: [x + k * 0.19, 0.27 + k * 0.006, z + 1.2], r: [0, 0.02, 0.5], mat: 'detail' });
}
// Abstellgleis ab Form 3: hier steht eine zweite, volle Lore
function gmAbstell3(b, M, t) {
  const x = 0.17;
  for (let k = 0; k < 6; k++) b.add(gmQ(0.44, 0.045, 0.08), t === 5 ? '#6c3fae' : t === 4 ? '#4a525f' : GM.holz[k % 4], { parent: M, p: [x + (zuHash(k, 81) - 0.5) * 0.03, 0.042, 0.42 + k * 0.16], r: [0, (zuHash(k, 82) - 0.5) * 0.08, 0], mat: 'bau', shine: t === 3 ? BAU3_HOLZ : BAU3_STAHL });
  for (const q of [-1, 1]) b.add(gmQ(0.04, 0.05, 0.98), t === 5 ? '#ffd870' : '#a9b2c0', { parent: M, p: [x + q * 0.155, 0.09, 0.83], shine: 1 });
  gmLore3(b, t, true, ztLage(M, [x, -0.02, 0.74], [0, 0.03, 0]).scale(new THREE.Vector3(0.78, 0.78, 0.78)), true);
}
// Fachwerk aus Eisen: vier Beine, Ringe auf den Höhen Y und Kreuze dazwischen; vorn unten bleibt es offen für den Kübel
function gmFachwerk(b, A, H, u, o, Y, r, farbe, hell, art) {
  const bei = (y) => [u[0] + ((o[0] - u[0]) * y) / H, u[1] + ((o[1] - u[1]) * y) / H];
  const E = (i, y) => { const [sx, sz] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][i & 3]; const [a, c] = bei(y); return [sx * a, y, sz * c]; };
  const q = { kant: true, o: ztQ(art, {}) };
  for (let i = 0; i < 4; i++) ztStab(b, A, E(i, 0), E(i, H), r, farbe, q);
  Y.forEach((y, k) => {
    for (let i = 0; i < 4; i++) {
      ztStab(b, A, E(i, y), E(i + 1, y), r * 0.72, hell, q);
      const p = E(i, y);
      b.add(gmQ(r * 3, r * 3, r * 3), farbe, { parent: A, p, shine: 0.6 });
      if (!k || (i === 0 && k === 1)) continue;
      ztStab(b, A, E(i, Y[k - 1]), E(i + 1, y), r * 0.46, hell, q);
      ztStab(b, A, E(i + 1, Y[k - 1]), E(i, y), r * 0.46, hell, q);
    }
  });
  return E;
}
// Förderturm über dem Schacht (ohne Rad, Seil und Kübel). Rahmen: Mitte des Schachts
const gmRadY = (t) => GM.turm.h[t] + GM.rad.r[t] + 0.02;
function gmTurm3(b, M, t, s) {
  const A = ztLage(M, [GM.turm.x, 0, GM.turm.z]);
  (t <= 2 ? gmHolzturm3 : t === 3 ? gmEisenturm3 : t === 4 ? gmStahlturm3 : gmPrachtturm3)(b, A, GM.turm.h[t], s, t);
  // Wimpel in der letzten Stufe jeder Form
  if (s >= 3) {
    const H = GM.turm.h[t];
    const p = t === 5 ? [-0.36, H + 0.4, -0.32] : [-0.15, H, -0.13];
    ztStab(b, A, p, [p[0], p[1] + 0.72, p[2]], 0.017, t >= 4 ? ZW.gold : '#8a5e36');
    b.add(sphere3(0.035, 7, 5), ZW.gold, { parent: A, p: [p[0], p[1] + 0.74, p[2]], shine: 1 });
    const F = t === 5 ? ['#7d4cc0', '#9a6ae0'] : ['#c8452f', '#e06a48'];
    b.add(tinyBox(0.16, 0.18, 0.014), F[0], { parent: A, p: [p[0] - 0.09, p[1] + 0.6, p[2]], r: [0, 0.2, 0.04] });
    b.add(tinyBox(0.13, 0.15, 0.014), F[1], { parent: A, p: [p[0] - 0.22, p[1] + 0.59, p[2] + 0.02], r: [0, -0.15, 0.08] });
    b.add(cyl3(0.001, 0.075, 0.15, 3), F[0], { parent: A, p: [p[0] - 0.35, p[1] + 0.575, p[2] + 0.01], r: [0, 0, Math.PI / 2 + 0.1], s: [1, 1, 0.12] });
  }
}
// Lager des Seilrads: zwei Böcke, Mitte des Rads bei [r, y]
function gmLager3(b, A, t, H, d, farbe, o) {
  const [r, y] = [GM.rad.r[t], gmRadY(t)];
  for (const q of [-1, 1]) {
    ztStab(b, A, [-0.14, H, q * d], [r + 0.03, y + 0.03, q * d], 0.036, farbe, o);
    ztStab(b, A, [r * 0.8, H, q * d], [r, y + 0.03, q * d], 0.034, farbe, o);
    b.add(cyl3(0.055, 0.055, 0.05, 8), GM.bau[t].m, { parent: A, p: [r, y, q * (d + 0.02)], r: [Math.PI / 2, 0, 0], shine: 1 });
  }
}
// 1 und 2: Rundholz mit Seilen gebunden; Form 2 steht auf Feldsteinen und trägt ein Dach über dem Rad
function gmHolzturm3(b, A, H, s, t) {
  const C = GM.bau[t];
  const bei = (y) => [0.4 - (0.24 * y) / H, 0.35 - (0.21 * y) / H];
  const E = (sx, sz, y) => [sx * bei(y)[0], y, sz * bei(y)[1]];
  // Schacht: schwarzes Loch mit Balkenkranz
  b.add(gmQ(0.56, 0.05, 0.46), '#0f0b09', { parent: A, p: [0, 0.05, 0] });
  for (const q of [-1, 1]) {
    gmStamm(b, A, [-0.42, 0.08, q * 0.27], [0.42, 0.08, q * 0.27], 0.055, C.d, 3);
    gmStamm(b, A, [q * 0.31, 0.1, -0.34], [q * 0.31, 0.1, 0.34], 0.05, C.b, 3);
  }
  const r = t === 2 ? 0.066 : 0.055;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    ztStab(b, A, E(sx, sz, 0), E(sx, sz, H + 0.02), r, C.b, { seg: 8 });
    if (t === 2) b.add(fwStein((sx + 1 + (sz + 1) / 2) | 0), '#9b8e78', ztQ(BAU3_STATUE, { parent: A, p: [sx * 0.41, 0.1, sz * 0.36], s: [0.26, 0.24, 0.25], r: [0, sx + sz * 0.4, 0] }));
  }
  // Riegel rundum, Streben an den Seiten und hinten; vorn bleibt der Kübel sichtbar
  const Y = [H * 0.36, H * 0.68];
  for (const y of Y) for (const q of [-1, 1]) {
    gmStamm(b, A, [E(-1, q, y)[0] - 0.06, y, E(-1, q, y)[2]], [E(1, q, y)[0] + 0.06, y, E(1, q, y)[2]], 0.034, C.b, 3);
    gmStamm(b, A, [E(q, -1, y)[0], y + 0.045, E(q, -1, y)[2] - 0.06], [E(q, 1, y)[0], y + 0.045, E(q, 1, y)[2] + 0.06], 0.032, C.b, 3);
    for (const sx of [-1, 1]) b.add(cyl3(0.07, 0.07, 0.1, 8), t === 2 ? '#565a63' : ZT_SEIL, { parent: A, p: E(sx, q, y + 0.02), mat: 'detail' });
  }
  for (const q of [-1, 1]) {
    ztStab(b, A, E(q, -1, 0.1), E(q, 1, Y[0]), 0.024, C.d);
    ztStab(b, A, E(q, 1, Y[0]), E(q, -1, Y[1]), 0.024, C.d);
    ztStab(b, A, E(-q, -1, 0.1), E(q, -1, Y[0]), 0.024, C.d);
  }
  ztStab(b, A, E(-1, 1, Y[0]), E(1, 1, Y[1]), 0.024, C.d);
  // Bühne aus Brettern, darauf die Lager des Seilrads
  for (let k = 0; k < 4; k++) gmBrett(b, A, 0.14, 0.04, 0.5 + zuHash(k, 9) * 0.07, [-0.225 + k * 0.15, H + 0.03, 0], [0, (zuHash(k, 2) - 0.5) * 0.06, 0], GM.holz[k % 4]);
  gmLager3(b, A, t, H, 0.11, C.b);
  if (t < 2) return;
  gmLeiter3(b, A, (y) => bei(y)[0] + 0.07, H, '#c49a62', '#a87c4c');
  // Dach über dem Rad, so schmal, dass man es darunter noch sieht
  const y = gmRadY(2) + GM.rad.r[2] + 0.1;
  const x = GM.rad.r[2] - 0.06;
  for (const q of [-1, 1]) ztStab(b, A, [-0.2, H, q * 0.2], [x - 0.2, y, q * 0.1], 0.03, C.d);
  ztStab(b, A, [0.2, H, -0.2], [x + 0.24, y, -0.1], 0.03, C.d);
  for (const q of [-1, 1]) b.add(gmQ(0.82, 0.045, 0.26), q > 0 ? '#80664b' : '#735b42', ztQ(BAU3_ROOF, { parent: A, p: [x, y + 0.03, q * 0.095], r: [q * 0.62, 0, 0], top: '#a88d69', topK: 0.35 }));
  gmStamm(b, A, [x - 0.45, y + 0.12, 0], [x + 0.46, y + 0.12, 0], 0.03, '#6e4829', 3);
  // Laterne an der Bühne
  zwStab(b, A, [-0.24, H, 0.24], [-0.24, H - 0.02, 0.34], 0.014, '#33302e');
  gmLaterne(b, A, -0.24, H - 0.16, 0.36);
}
// Leiter an der linken Seite; w(y) Abstand von der Mitte
function gmLeiter3(b, A, w, H, holm, sprosse) {
  const L = (q, y) => [-w(y), y, q * 0.09 + 0.05];
  for (const q of [-1, 1]) ztStab(b, A, L(q, 0), L(q, H - 0.1), 0.016, holm, { kant: true });
  for (let y = 0.18; y < H - 0.15; y += 0.19) b.add(tinyBox(0.026, 0.026, 0.2), sprosse, { parent: A, p: L(0, y), mat: 'detail' });
}
// 3: schwarzes Gitterwerk auf gemauertem Kranz, rotes Seilrad
function gmEisenturm3(b, A, H, s) {
  const [fe, hell] = ['#3f4653', '#5a6373'];
  b.add(ztStumpf(1.14, 1.02, 1.06, 0.94, 0.2), '#a4967d', ztQ(BAU3_QUADER, { parent: A }));
  b.add(gmQ(0.62, 0.03, 0.52), '#0f0b09', { parent: A, p: [0, 0.2, 0] });
  for (const [x, z] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) b.add(ztKante(0.24, 0.2, 0.24), '#c4b698', ztQ(BAU3_STONE, { parent: A, p: [x * 0.43, 0.24, z * 0.37] }));
  gmFachwerk(b, A, H, [0.43, 0.37], [0.19, 0.19], [0.5, 1.05, 1.56, H - 0.03], 0.046, fe, hell, BAU3_STAHL);
  b.add(ztKante(0.66, 0.07, 0.6), fe, ztQ(BAU3_STAHL, { parent: A, p: [0.02, H + 0.02, 0] }));
  for (const [x, z] of [[-0.29, 0.27], [-0.29, -0.27], [0.33, -0.27]]) ztStab(b, A, [x, H, z], [x, H + 0.26, z], 0.016, hell, { kant: true, o: { shine: 0.6 } });
  ztStab(b, A, [-0.29, H + 0.25, 0.27], [-0.29, H + 0.25, -0.27], 0.016, hell, { kant: true, o: { shine: 0.6 } });
  ztStab(b, A, [-0.29, H + 0.25, -0.27], [0.33, H + 0.25, -0.27], 0.016, hell, { kant: true, o: { shine: 0.6 } });
  gmLager3(b, A, 3, H, 0.13, fe, { kant: true, o: ztQ(BAU3_STAHL, {}) });
  gmLeiter3(b, A, (y) => 0.5 - (0.24 * y) / H, H, hell, '#8a93a2');
  for (const x of [-0.3, 0.32]) { zwStab(b, A, [x, H - 0.02, 0.28], [x, H - 0.05, 0.36], 0.014, '#33302e'); gmLaterne(b, A, x, H - 0.18, 0.37); }
}
// 4: Strebengerüst aus genietetem Stahl, zwei Seilräder nebeneinander, Führerstand mit Licht
function gmStahlturm3(b, A, H, s) {
  const [st, hell, cu] = ['#51617a', '#8fa2bd', '#c98448'];
  b.add(ztStumpf(1.1, 1.0, 1.02, 0.92, 0.2), '#7d8089', ztQ(BAU3_QUADER, { parent: A }));
  b.add(gmQ(0.58, 0.03, 0.5), '#0f0b09', { parent: A, p: [0, 0.2, 0] });
  gmFachwerk(b, A, H, [0.36, 0.34], [0.27, 0.27], [0.36, 1.0, 1.64, H - 0.03], 0.052, st, hell, BAU3_STAHL);
  // schräge Streben nach rechts unten
  const q0 = { kant: true, o: ztQ(BAU3_STAHL, {}) };
  const P = (k, q) => [0.24 + 0.42 * (1 - k), H * k, q * (0.27 + 0.1 * (1 - k))];
  for (const q of [-1, 1]) {
    ztStab(b, A, P(0, q), P(1, q), 0.062, st, q0);
    b.add(ztKante(0.22, 0.2, 0.22), '#8b8e96', ztQ(BAU3_STATUE, { parent: A, p: [0.66, 0.08, q * 0.37] }));
  }
  for (const [k, l] of [[0.2, 0.46], [0.46, 0.7]]) {
    ztStab(b, A, P(k, -1), P(k, 1), 0.034, hell, q0);
    ztStab(b, A, P(k, -1), P(l, 1), 0.022, hell, q0);
    ztStab(b, A, P(k, 1), P(l, -1), 0.022, hell, q0);
  }
  // Bühne mit gelb-schwarzer Kante
  b.add(ztKante(0.8, 0.08, 0.76), st, ztQ(BAU3_STAHL, { parent: A, p: [0.06, H + 0.02, 0] }));
  b.add(gmQ(0.82, 0.075, 0.03), '#e6b030', { parent: A, p: [0.06, H + 0.02, 0.385] });
  for (let k = 0; k < 5; k++) b.add(gmQ(0.07, 0.08, 0.034), '#2b3038', { parent: A, p: [-0.27 + k * 0.165, H + 0.02, 0.387], r: [0, 0, -0.5], mat: 'detail' });
  gmLager3(b, A, 4, H, 0.2, st, q0);
  gmLeiter3(b, A, (y) => 0.43 - (0.09 * y) / H, H, hell, '#aab6c8');
  // Führerstand am Turm, das Fenster leuchtet
  b.add(ztKante(0.42, 0.36, 0.3), '#6f8098', ztQ(BAU3_BLECH, { parent: A, p: [-0.02, 1.36, 0.4] }));
  b.add(gmQ(0.3, 0.17, 0.02), '#ffc062', { parent: A, p: [-0.02, 1.39, 0.555], mat: 'glow' });
  b.add(gmQ(0.02, 0.18, 0.026), '#39414d', { parent: A, p: [-0.02, 1.39, 0.56], mat: 'detail' });
  b.add(gmQ(0.5, 0.05, 0.4), cu, { parent: A, p: [-0.02, 1.57, 0.41], r: [0.16, 0, 0], shine: 0.8 });
}
// 5: vier Säulen aus Marmor mit goldenen Bögen, oben Türmchen mit Kristallspitzen um das große goldene Rad
function gmPrachtturm3(b, A, H, s) {
  const [ma, sch, au] = ['#f2ead9', '#d9ccb2', ZT_GOLD];
  b.add(ztStumpf(1.14, 1.04, 1.06, 0.96, 0.2), ma, ztQ(BAU3_MARMOR, { parent: A }));
  b.add(gmQ(1.1, 0.03, 1.0), au, { parent: A, p: [0, 0.19, 0], shine: 1 });
  b.add(gmQ(0.6, 0.03, 0.52), '#1a1026', { parent: A, p: [0, 0.21, 0] });
  const bei = (y) => [0.42 - (0.12 * y) / H, 0.38 - (0.1 * y) / H];
  const E = (i, y) => { const [sx, sz] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][i & 3]; const [a, c] = bei(y); return [sx * a, y, sz * c]; };
  const G = { shine: 1 };
  for (let i = 0; i < 4; i++) {
    b.add(gmQ(0.24, 0.16, 0.24), sch, ztQ(BAU3_MARMOR, { parent: A, p: [E(i, 0)[0], 0.27, E(i, 0)[2]] }));
    ztStab(b, A, E(i, 0.3), E(i, H), 0.078, ma, { seg: 9, r2: 0.066, o: ztQ(BAU3_RUNDMARMOR, {}) });
    for (const y of [0.4, H * 0.5, H - 0.1]) ztStab(b, A, E(i, y - 0.035), E(i, y + 0.035), 0.105, au, { seg: 9, o: G });
    // Gebälk in halber Höhe und goldene Spitzbögen darunter
    for (const y of [H * 0.5, H - 0.06]) ztStab(b, A, E(i, y + 0.07), E(i + 1, y + 0.07), 0.048, y < H * 0.7 ? ma : au, { kant: true, o: y < H * 0.7 ? ztQ(BAU3_MARMOR, {}) : G });
    for (const y of i ? [H * 0.5, H - 0.06] : [H - 0.06]) {
      const [p, q] = [E(i, y - 0.32), E(i + 1, y - 0.32)];
      const m = E(i, y + 0.03).map((v, k) => (v + E(i + 1, y + 0.03)[k]) / 2);
      ztStab(b, A, p, m, 0.026, au, { kant: true, o: G });
      ztStab(b, A, q, m, 0.026, au, { kant: true, o: G });
    }
  }
  b.add(ztKante(0.96, 0.12, 0.88), ma, ztQ(BAU3_MARMOR, { parent: A, p: [0, H + 0.06, 0] }));
  b.add(gmQ(1.02, 0.05, 0.94), au, { parent: A, p: [0, H + 0.02, 0], shine: 1 });
  const K = kristallPal3('#c58cff', '#35117a');
  for (let i = 0; i < 4; i++) {
    const [x, , z] = E(i, 0);
    const Q = ztLage(A, [x * 0.98, H + 0.1, z * 0.96]);
    b.add(ztStumpf(0.17, 0.17, 0.12, 0.12, 0.26), ma, ztQ(BAU3_MARMOR, { parent: Q }));
    b.add(gmQ(0.18, 0.04, 0.18), au, { parent: Q, p: [0, 0.27, 0], shine: 1 });
    kristall3(b, ztLage(Q, [0, 0.27, 0], [0, i, 0]), 0.07, i === 0 ? 0.24 : 0.4, K, { v: i, tip: 2.4, lod: 1 });
  }
  gmLager3(b, A, 5, H + 0.1, 0.2, au, { kant: true, o: G });
}
// Winde mit Kurbel; ab Form 4 eine Dampfmaschine mit Kessel, Schlot und Schwungrad
const GM_WINDE = { x: 1.2, z: 0.4 };
function gmWinde3(b, M, t) {
  const { x, z } = GM_WINDE;
  const C = GM.bau[t];
  const H = gmRadY(t);
  const rx = GM.turm.x + GM.rad.r[t] * 2;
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
    zwStab(b, M, [rx, H, GM.turm.z], [x, 0.49, z - 0.03], 0.016, '#e2d2a8', { mat: 'detail' });
    return;
  }
  const K = t === 5 ? '#f0c040' : '#c07a44';
  const D = t === 5 ? '#8a5cd0' : '#4c5562';
  b.add(ztKante(0.62, 0.12, 0.62), t === 5 ? '#e2d7bf' : '#7e8089', { parent: M, p: [x, 0.06, z], mat: 'bau', shine: t === 5 ? BAU3_MARMOR : BAU3_STATUE });
  // Kessel liegend, Bänder, Nieten, Feuerklappe
  b.add(cyl3(0.185, 0.185, 0.46, 11), K, { parent: M, p: [x - 0.04, 0.34, z + 0.02], r: [Math.PI / 2, 0, 0], shine: 0.8 });
  b.add(sphere3(0.186, 11, 6), K, { parent: M, p: [x - 0.04, 0.34, z + 0.25], s: [1, 1, 0.35], shine: 0.9 });
  for (const q of [-0.17, 0.02, 0.2]) b.add(cyl3(0.196, 0.196, 0.035, 11), D, { parent: M, p: [x - 0.04, 0.34, z + q], r: [Math.PI / 2, 0, 0], shine: 0.7 });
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
  zwStab(b, M, [rx, H, GM.turm.z], [x + 0.21, 0.42, z - 0.1], 0.016, t === 5 ? '#ffe48a' : '#b8c0cc', { mat: 'detail' });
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
  if (t <= 3) {
    gmHacke(b, M, [-0.98, 0.0, 0.86], [-0.92, 0.72, 0.44]);
    // Schaufel daneben
    zwStab(b, M, [-0.82, 0.1, 0.72], [-0.86, 0.74, 0.36], 0.021, '#b1834e');
    b.add(gmQ(0.15, 0.2, 0.025), '#98a0ac', { parent: M, p: [-0.815, 0.07, 0.745], r: [0.5, 0.1, 0], shine: 0.8 });
    b.add(tinyBox(0.12, 0.025, 0.025), '#b1834e', { parent: M, p: [-0.862, 0.75, 0.355] });
  }
  if (t === 1) gmFass(b, M, -1.24, 0.96, 0.86);
  // Säcke mit Gold, oben zugebunden
  const sack = (x, z, g, a) => {
    b.add(sphere3(0.15, 9, 6), '#c4a470', { parent: M, p: [x, 0.12 * g, z], s: [g, g * 0.92, g * 0.9], shade: 0.3, mat: 'bau', shine: BAU3_STATUE });
    b.add(cyl3(0.075, 0.05, 0.09, 8), '#d4b684', { parent: M, p: [x, 0.29 * g, z], s: g, r: [0.1, a, 0] });
    b.add(cyl3(0.056, 0.056, 0.028, 8), '#8a4a2c', { parent: M, p: [x, 0.25 * g, z], s: g, mat: 'detail' });
    b.add(rockGeo(1, 0), ZW.gold, { parent: M, p: [x + 0.02, 0.34 * g, z], s: 0.05 * g, shine: 1 });
  };
  // Haufen aus frisch gebrochenem Erz
  const erz = (x, z) => {
    for (const [dx, dz, y, q, k] of [[0, 0, 0.05, 0.1, 0], [0.13, 0.05, 0.04, 0.08, 1], [-0.11, 0.07, 0.04, 0.085, 2], [0.03, -0.1, 0.04, 0.08, 3], [0.03, 0.02, 0.14, 0.075, 1], [-0.04, 0.13, 0.03, 0.05, 2]]) {
      b.add(rockGeo(k, 0), GM.berg[t].c[k % 4], { parent: M, p: [x + dx, y, z + dz], s: q, r: [0, k * 2, 0], mat: 'bau', shine: BAU3_STATUE, top: GM.berg[t].hell, topK: 0.4 });
      b.add(rockGeo((k + 1) % 5, 0), ZW.gold, { parent: M, p: [x + dx + 0.03, y + q * 0.62, z + dz + q * 0.4], s: q * 0.42, shine: 1 });
    }
  };
  if (t === 1) {
    if (s >= 1) sack(-1.02, 1.24, 1, 0.3);
    if (s >= 2) { sack(-1.3, 1.34, 0.84, 1.8); erz(0.3, 1.18); }
    return;
  }
  if (t === 2) {
    gmWaesche3(b, M, t);
    gmFass(b, M, 0.28, 0.52, 0.8);
    gmKasten(b, M, 0.24, 1.26, 0.15, t);
    if (s >= 1) sack(-0.86, 1.3, 0.8, 0.3);
    if (s >= 2) erz(0.18, 0.9);
    return;
  }
  gmAbstell3(b, M, t);
  if (t === 3) {
    gmWaesche3(b, M, t);
    if (s >= 1) sack(-0.88, 1.28, 0.86, 0.3);
    if (s >= 2) sack(0.52, 0.52, 0.8, 1.2);
  } else if (t === 4) gmSchmelze3(b, M, s);
  else gmGoldfall3(b, M, s);
}
// Barren: Stapel aus n Reihen (unten n, oben einer), Mitte bei [x, z]
function gmBarren(b, A, n, g = 1) {
  let k = 0;
  for (let r = 0; r < n; r++) for (let i = 0; i < n - r; i++) b.add(ztStumpf(0.13, 0.24, 0.09, 0.2, 0.075), [ZW.gold, ZW.goldH, '#eab43c'][k++ % 3], { parent: A, p: [(i - (n - r - 1) / 2) * 0.145 * g, r * 0.074 * g, (zuHash(k, 91) - 0.5) * 0.03], s: g, r: [0, (zuHash(k, 92) - 0.5) * 0.12, 0], shine: 1, top: '#fff0b0', topK: 0.3 });
}
// Goldwäsche: Wasser aus dem Berg läuft über eine Rinne in ein Becken, das Gold bleibt liegen. Form 2 aus Holz, Form 3 aus Stein
function gmWaesche3(b, M, t) {
  const holz = t === 2;
  const x = -1.21;
  const [w1, w2, schaum] = ['#4fb4e0', '#8fdcf4', '#e6fbff'];
  const o = holz ? {} : { shine: BAU3_STATUE };
  const f = holz ? GM.holz : ['#b9ac93', '#a1937a', '#c6b99f', '#93866f'];
  const n = 0.27; // Neigung
  const R = ztLage(M, [x, 0.46, 0.86], [n, 0, 0]);
  if (holz) {
    gmStamm(b, M, [x, 0.66, 0.36], [x, 0.58, 0.66], 0.085, '#7d5533', 2);
    b.add(cyl3(0.05, 0.05, 0.03, 8), w2, { parent: M, p: [x, 0.577, 0.672], r: [Math.PI / 2 + 0.26, 0, 0], mat: 'glow' });
  } else {
    b.add(ztStumpf(0.56, 0.36, 0.48, 0.3, 0.86), f[1], ztQ(BAU3_QUADER, { parent: M, p: [x, 0, 0.44] }));
    b.add(ztKante(0.58, 0.09, 0.42), f[2], ztQ(BAU3_STONE, { parent: M, p: [x, 0.89, 0.44] }));
    b.add(ztSpitze(0.5, 0.34, 0.2), f[0], ztQ(BAU3_STATUE, { parent: M, p: [x, 0.93, 0.44] }));
    b.add(gmHalbring(0.17, 0.1, 0.06, 6), f[2], ztQ(BAU3_STONE, { parent: M, p: [x, 0.62, 0.6] }));
    b.add(gmQ(0.2, 0.14, 0.04), '#1d2a33', { parent: M, p: [x, 0.64, 0.6], mat: 'detail' });
  }
  b.add(gmQ(0.13, 0.03, 0.2), w1, { parent: M, p: [x, 0.58, 0.68], r: [0.9, 0, 0], mat: 'glow' });
  // Rinne mit Querleisten, dahinter bleibt das Gold liegen
  gmBrett(b, R, 0.34, 0.035, 0.66, [0, -0.05, 0], [0, 0, 0], f[1], o);
  for (const q of [-1, 1]) gmBrett(b, R, 0.045, 0.14, 0.68, [q * 0.17, 0.01, 0], [0, 0, q * -0.1], f[q > 0 ? 0 : 2], o);
  b.add(gmQ(0.29, 0.02, 0.66), w1, { parent: R, p: [0, 0.005, 0], mat: 'glow' });
  for (const [dx, z, l] of [[-0.07, -0.15, 0.2], [0.06, 0.02, 0.26], [-0.02, 0.2, 0.16], [0.09, -0.24, 0.12]]) b.add(gmQ(0.022, 0.012, l), dx > 0 ? schaum : w2, { parent: R, p: [dx, 0.016, z], mat: 'glow' });
  for (let k = 0; k < 7; k++) b.add(rockGeo(k % 5, 0), k % 2 ? ZW.goldH : ZW.gold, { parent: R, p: [(zuHash(k, 51) - 0.5) * 0.22, 0.02, -0.26 + k * 0.085], s: 0.028 + zuHash(k, 52) * 0.02, shine: 1 });
  for (const z of [0.68, 1.08]) for (const q of [-1, 1]) {
    if (holz) ztStab(b, M, [x + q * 0.2, 0, z], [x + q * 0.13, 0.45 - (z - 0.86) * 0.28, z], 0.028, '#6e4829');
    else if (q > 0) b.add(ztStumpf(0.3, 0.16, 0.3, 0.12, 0.44 - (z - 0.86) * 0.28), f[3], ztQ(BAU3_QUADER, { parent: M, p: [x, 0, z] }));
  }
  // Fall und Becken
  b.add(gmQ(0.24, 0.26, 0.025), w2, { parent: M, p: [x, 0.28, 1.2], r: [-0.18, 0, 0], mat: 'glow' });
  const B = ztLage(M, [x, 0, 1.28]);
  if (holz) {
    b.add(lathe3('gmbottich', [[0, 0], [0.2, 0], [0.235, 0.17], [0.205, 0.17], [0.19, 0.1]], 11), '#a5743f', ztQ(BAU3_HOLZ, { parent: B }));
    b.add(cyl3(0.232, 0.222, 0.04, 11), '#565a63', { parent: B, p: [0, 0.12, 0], shine: 0.7 });
  } else b.add(lathe3('gmbecken', [[0, 0], [0.27, 0], [0.27, 0.16], [0.29, 0.2], [0.22, 0.2], [0.21, 0.1]], 8), f[2], ztQ(BAU3_STONE, { parent: B, r: [0, 0.39, 0] }));
  const g = holz ? 1 : 1.1;
  b.add(cyl3(0.2 * g, 0.2 * g, 0.02, 11), w1, { parent: B, p: [0, 0.14, 0], mat: 'glow' });
  b.add(cyl3(0.11, 0.11, 0.02, 9), schaum, { parent: B, p: [0, 0.148, -0.06], s: [1, 1, 0.6], mat: 'glow' });
  for (let k = 0; k < (holz ? 5 : 9); k++) { const a = 0.4 + k * 0.62; b.add(rockGeo(k % 5, 0), k % 2 ? ZW.goldH : ZW.gold, { parent: B, p: [Math.cos(a) * 0.15 * g, 0.15, Math.sin(a) * 0.13 * g], s: 0.04 + 0.018 * (k % 3), r: [0, k, 0], shine: 1 }); }
}
// Goldschmelze: Ofen aus Ziegeln mit glühender Öffnung, das flüssige Gold läuft in eine Form, daneben stapeln sich Barren
function gmSchmelze3(b, M, s) {
  const [zi, du, cu] = ['#9a4e3a', '#39414d', '#c98448'];
  const A = ztLage(M, [-1.14, 0, 0.72]);
  b.add(ztKante(0.74, 0.12, 0.7), '#8b8e96', ztQ(BAU3_QUADER, { parent: A, p: [0, 0.06, 0] }));
  b.add(ztStumpf(0.64, 0.6, 0.5, 0.46, 0.7), zi, ztQ(BAU3_ZIEGEL, { parent: A, p: [0, 0.1, 0], shade: 0.15 }));
  for (const [y, w] of [[0.24, 0.64], [0.66, 0.55]]) b.add(ztKante(w, 0.06, w - 0.03), du, { parent: A, p: [0, y, 0], shine: 0.6 });
  b.add(ztStumpf(0.56, 0.52, 0.3, 0.3, 0.2), du, ztQ(BAU3_STAHL, { parent: A, p: [0, 0.79, 0] }));
  gmSchlot(b, A, 0, -0.04, 0.95, 1.66, 0.13, zi, cu, BAU3_RUNDZIEGEL);
  // Öffnung mit Glut
  b.add(gmHalbring(0.2, 0.14, 0.06, 7), du, { parent: A, p: [0, 0.36, 0.26], shine: 0.6 });
  for (const q of [-1, 1]) b.add(gmQ(0.06, 0.16, 0.06), du, { parent: A, p: [q * 0.17, 0.3, 0.29], shine: 0.6 });
  b.add(gmPlatte('glut', [...gmKreisP(0.145, 0.14, 7), [-0.145, 0], [0.145, 0]], 0.02), '#ff8a2a', { parent: A, p: [0, 0.22, 0.262], mat: 'glow' });
  b.add(gmPlatte('glut2', [...gmKreisP(0.09, 0.09, 6), [-0.09, 0], [0.09, 0]], 0.02), '#ffe07a', { parent: A, p: [0, 0.22, 0.272], mat: 'glow' });
  // Rinne: flüssiges Gold fließt nach vorn in die Barrenform
  const R = ztLage(A, [0, 0.2, 0.46], [0.24, 0, 0]);
  b.add(gmQ(0.2, 0.04, 0.4), du, { parent: R, p: [0, -0.02, 0], shine: 0.5 });
  for (const q of [-1, 1]) b.add(gmQ(0.035, 0.09, 0.4), du, { parent: R, p: [q * 0.09, 0.02, 0], shine: 0.5 });
  b.add(gmQ(0.14, 0.02, 0.4), '#ffb52e', { parent: R, p: [0, 0.014, 0], mat: 'glow' });
  b.add(gmQ(0.05, 0.014, 0.34), '#fff2b0', { parent: R, p: [0.01, 0.024, 0], mat: 'glow' });
  b.add(ztKante(0.44, 0.1, 0.22), du, ztQ(BAU3_STAHL, { parent: A, p: [0, 0.07, 0.76] }));
  for (const q of [-1, 0, 1]) b.add(gmQ(0.1, 0.02, 0.15), q ? '#ffb52e' : '#fff2b0', { parent: A, p: [q * 0.13, 0.122, 0.76], mat: 'glow' });
  // Schmelztiegel am Haken, Barren auf der Palette
  for (const q of [-1, 0, 1]) gmBrett(b, M, 0.1, 0.04, 0.4, [-0.86 + q * 0.13, 0.05, 1.24], [0, 0.03 * q, 0], GM.holz[q + 1]);
  gmBarren(b, ztLage(M, [-0.86, 0.07, 1.25]), s >= 2 ? 3 : 2);
  if (s >= 1) gmBarren(b, ztLage(M, [0.17, 0.025, 1.3], [0, Math.PI / 2, 0]), 2, 0.9);
}
// Goldfall: das Gold ist so reich, dass es geschmolzen aus dem Berg über zwei Schalen in ein Becken fällt
function gmGoldfall3(b, M, s) {
  const [ma, sch, au] = ['#f2ead9', '#d6cab2', ZT_GOLD];
  const [g1, g2, g3] = ['#ffb021', '#ffc638', '#fff4b4'];
  const A = ztLage(M, [-1.16, 0, 0.5]);
  // Rückwand mit goldenem Bogen, daraus quillt es
  b.add(ztStumpf(0.7, 0.34, 0.6, 0.28, 1.26), ma, ztQ(BAU3_MARMOR, { parent: A }));
  b.add(gmQ(0.4, 0.95, 0.03), '#4c2590', { parent: A, p: [0, 0.62, 0.15], r: [-0.024, 0, 0], shine: 0.6 });
  for (const q of [-1, 1]) b.add(gmQ(0.055, 1.12, 0.05), au, { parent: A, p: [q * 0.235, 0.62, 0.155], r: [-0.024, 0, q * 0.02], shine: 1 });
  b.add(ztKante(0.72, 0.09, 0.4), sch, ztQ(BAU3_MARMOR, { parent: A, p: [0, 1.29, 0] }));
  b.add(gmQ(0.76, 0.045, 0.44), au, { parent: A, p: [0, 1.35, 0], shine: 1 });
  kristall3(b, ztLage(A, [0, 1.36, 0], [0, 0.3, 0]), 0.11, 0.42, kristallPal3('#c58cff', '#35117a'), { v: 2, tip: 2.2, lod: 1 });
  for (const q of [-1, 1]) b.add(ztSpitze(0.13, 0.13, 0.26), au, { parent: A, p: [q * 0.29, 1.37, 0], shine: 1 });
  b.add(gmHalbring(0.2, 0.13, 0.08, 7), au, { parent: A, p: [0, 1.0, 0.12], shine: 1 });
  b.add(gmPlatte('quell', [...gmKreisP(0.135, 0, 6), [-0.135, -0.08], [0.135, -0.08]], 0.03), g3, { parent: A, p: [0, 1.0, 0.13], mat: 'glow' });
  // Schalen, dazwischen der Fall
  const schale = (y, z, r) => {
    b.add(lathe3('gmschale', [[0, 0], [0.4, 0.05], [0.86, 0.3], [1, 0.52], [0.86, 0.52], [0.7, 0.34]], 12), au, { parent: A, p: [0, y, z], s: [r, r * 0.6, r], shine: 1 });
    b.add(cyl3(r * 0.86, r * 0.86, 0.02, 12), g1, { parent: A, p: [0, y + r * 0.27, z], mat: 'glow' });
    b.add(cyl3(r * 0.4, r * 0.46, 0.022, 9), g3, { parent: A, p: [0.01, y + r * 0.27 + 0.006, z - r * 0.2], mat: 'glow' });
  };
  const fall = (P, w) => {
    b.add(tube3(P, w, w * 1.25, 6, 6), g2, { parent: A, s: [1.5, 1, 1], mat: 'glow', shade: 0 });
    for (const q of [-0.035, 0.045]) b.add(tube3(P.map(([, y, z]) => [q, y + 0.02, z + w * 0.92]), w * 0.26, w * 0.4, 5, 4), g3, { parent: A, mat: 'glow', shade: 0 });
  };
  fall([[0, 1.0, 0.14], [0, 0.97, 0.24], [0, 0.82, 0.31], [0, 0.6, 0.33]], 0.06);
  schale(0.42, 0.34, 0.27);
  b.add(cyl3(0.07, 0.1, 0.42, 8), ma, ztQ(BAU3_RUNDMARMOR, { parent: A, p: [0, 0.22, 0.34] }));
  fall([[0, 0.58, 0.55], [0, 0.55, 0.63], [0, 0.4, 0.68], [0, 0.16, 0.69]], 0.07);
  // Becken
  const B = ztLage(A, [0, 0, 0.68]);
  b.add(ztKante(0.74, 0.16, 0.5), ma, ztQ(BAU3_MARMOR, { parent: B, p: [0, 0.08, 0] }));
  b.add(gmQ(0.78, 0.045, 0.54), au, { parent: B, p: [0, 0.165, 0], shine: 1 });
  b.add(gmQ(0.62, 0.02, 0.38), g1, { parent: B, p: [0, 0.187, 0], mat: 'glow' });
  b.add(cyl3(0.17, 0.17, 0.02, 10), g3, { parent: B, p: [0, 0.194, 0.0], s: [1, 1, 0.7], mat: 'glow' });
  for (const [x, z, k] of [[-0.24, 0.1, 0], [0.25, -0.08, 1], [0.2, 0.13, 2]]) b.add(rockGeo(k, 0), ZW.goldH, { parent: B, p: [x, 0.2, z], s: 0.06, r: [0, k, 0], shine: 1 });
  // Schätze am Boden
  gmBarren(b, ztLage(M, [-0.3, 0.025, 1.32], [0, 0.1, 0]).multiply(new THREE.Matrix4().makeTranslation(0.47, 0, 0.0)), s >= 2 ? 3 : 2, 0.95);
  for (const [x, z, n] of [[-0.84, 0.74, 4], [-0.8, 0.98, 6], [0.44, 0.6, 5]].slice(0, s >= 1 ? 3 : 2)) for (let k = 0; k < n; k++) b.add(cyl3(0.075, 0.075, 0.028, 9), k % 2 ? ZW.goldH : ZW.gold, { parent: M, p: [x + (zuHash(k, 95) - 0.5) * 0.02, 0.04 + k * 0.03, z + (zuHash(k, 96) - 0.5) * 0.02], shine: 1 });
}
// Seelensteine wachsen in der letzten Form aus dem Berg, der größte krönt den Gipfel
function gmKristalle3(b, M, F, s) {
  const K = kristallPal3('#b98cff', '#2c0f6a');
  const stelle = (k, a, q, r, l, n) => {
    const P = gmPunkt(F[k], a, q);
    kristall3(b, ztLage(M, [P[0], P[1] - l * 0.14, P[2]], [Math.cos(a) * n, a, -Math.sin(a) * n]), r, l, K, { v: k & 3, tip: 2.6, lod: l > 0.7 ? 0 : 1 });
  };
  const L = [[0, 0.3, 0.98, 0.17, 1.02, 0.08], [0, -0.9, 0.97, 0.13, 0.72, 0.45], [0, 1.3, 0.96, 0.12, 0.66, 0.5], [1, -0.3, 0.98, 0.16, 0.86, 0.16], [1, -1.4, 0.94, 0.12, 0.6, 0.6], [1, 0.9, 0.92, 0.1, 0.46, 0.6], [2, 0.2, 0.98, 0.15, 0.8, 0.14], [2, 1.3, 0.94, 0.11, 0.54, 0.6], [2, -1.1, 0.94, 0.1, 0.46, 0.6], [5, -0.8, 0.95, 0.1, 0.44, 0.5], [3, 0.4, 0.95, 0.11, 0.46, 0.3], [6, 0.7, 0.96, 0.08, 0.34, 0.4]];
  L.slice(0, 9 + s).forEach((q) => stelle(...q));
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
  if (t >= 5) gmKristalle3(b, M, F, s);
}

// --- Bewegliche Teile ------------------------------------------------------------------------------------------------------
// Seilrad um die z-Achse, Mitte bei 0; ab Form 4 zwei nebeneinander
function gmRad3(b, t) {
  const C = GM.bau[t];
  const r = GM.rad.r[t];
  const n = t === 3 ? 8 : 6;
  for (const z of t >= 4 ? [-0.09, 0.09] : [0]) {
    b.add(torus3(r - 0.03, t >= 4 ? 0.028 : 0.034, Math.PI * 2, t >= 4 ? 5 : 6, 18), C.rad, t === 1 ? { p: [0, 0, z], mat: 'bau', shine: BAU3_HOLZ } : { p: [0, 0, z], shine: 0.9 });
    if (t < 4) b.add(torus3(r - 0.004, 0.014, Math.PI * 2, 4, 20), '#d8c69c', { p: [0, 0, z], mat: 'detail' });
    for (let k = 0; k < n; k++) {
      const a = (k * Math.PI * 2) / n;
      b.add(tinyBox(t >= 4 ? 0.048 : 0.035, r - 0.05, 0.03), t === 1 ? '#a9794a' : t === 5 ? '#ffe08a' : t === 3 ? '#d0604a' : t === 4 ? '#e8b07a' : '#6f7784', { p: [Math.sin(a) * r * 0.46, Math.cos(a) * r * 0.46, z], r: [0, 0, -a], shine: t === 1 ? 0 : 0.7 });
    }
  }
  b.add(cyl3(0.055, 0.055, t >= 4 ? 0.36 : 0.16, 9), t === 5 ? '#7d4cc0' : '#46464c', { r: [Math.PI / 2, 0, 0], shine: 0.6 });
  if (t === 5) for (const z of [-0.12, 0.12]) b.add(ztRaute(0.2, 0.2, 0.05), '#d9b4ff', { p: [0, 0, z + (z > 0 ? 0.05 : -0.05)], mat: 'glow' });
}
// Förderkübel, Aufhängung oben bei 0
function gmKuebel3(b, t) {
  const f = t <= 2 ? '#96693d' : ['#5a6373', '#c98448', '#f0c040'][t - 3];
  b.add(cyl3(0.115, 0.085, 0.19, 10), f, t <= 2 ? { p: [0, -0.27, 0], mat: 'bau', shine: BAU3_HOLZ } : { p: [0, -0.27, 0], shine: 0.8 });
  for (const y of [-0.215, -0.325]) b.add(cyl3(y > -0.25 ? 0.119 : 0.102, y > -0.25 ? 0.117 : 0.098, 0.026, 10), '#4a4a50', { p: [0, y, 0], mat: 'detail' });
  b.add(torus3(0.1, 0.011, Math.PI, 4, 10), '#4a4a50', { p: [0, -0.19, 0], s: [1.05, 1.5, 1] });
  for (const [x, z, s] of [[0, 0, 0.07], [0.055, 0.03, 0.05], [-0.05, 0.03, 0.052], [0.01, -0.055, 0.05], [-0.01, 0.06, 0.04]]) b.add(rockGeo(2, 0), s > 0.06 ? ZW.goldH : ZW.gold, { p: [x, -0.165, z], s, shine: 1 });
}
// Lore: Wanne mit schrägen Wänden auf vier Rädern, Mitte bei 0 (im Rahmen M); karg: ohne Nieten und mit weniger Klumpen
function gmLore3(b, t, voll, M = new THREE.Matrix4(), karg = false) {
  const C = GM.bau[t];
  const holz = t <= 2;
  const wand = holz ? C.b : t === 5 ? '#f4ecd8' : t === 4 ? '#5d6b80' : '#4f5866';
  const rand = t === 5 ? ZW.gold : holz ? '#4c4a4e' : t === 4 ? '#c98448' : '#8d97a6';
  const o = holz ? { mat: 'bau', shine: BAU3_HOLZ } : t === 5 ? { mat: 'bau', shine: BAU3_MARMOR } : { mat: 'bau', shine: BAU3_STAHL };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    b.add(cyl3(0.105, 0.105, 0.05, 11), '#3c3c42', { parent: M, p: [sx * 0.2, 0.225, sz * 0.18], r: [0, 0, Math.PI / 2], shine: 0.5 });
    b.add(cyl3(0.07, 0.07, 0.058, 8), rand, { parent: M, p: [sx * 0.203, 0.225, sz * 0.18], r: [0, 0, Math.PI / 2], shine: 0.7 });
    b.add(cyl3(0.03, 0.03, 0.075, 7), '#2c2c30', { parent: M, p: [sx * 0.203, 0.225, sz * 0.18], r: [0, 0, Math.PI / 2] });
  }
  b.add(gmQ(0.32, 0.07, 0.7), holz ? C.d : '#3f4650', { parent: M, p: [0, 0.29, 0] });
  for (const q of [-1, 1]) {
    b.add(cyl3(0.045, 0.045, 0.05, 8), '#8a92a0', { parent: M, p: [0.1, 0.3, q * 0.375], r: [Math.PI / 2, 0, 0], shine: 0.8 });
    b.add(cyl3(0.045, 0.045, 0.05, 8), '#8a92a0', { parent: M, p: [-0.1, 0.3, q * 0.375], r: [Math.PI / 2, 0, 0], shine: 0.8 });
    if (holz) for (let k = 0; k < 3; k++) {
      gmBrett(b, M, 0.036, 0.115, 0.6 + k * 0.03, [q * (0.215 + k * 0.026), 0.385 + k * 0.108, 0], [0, 0, -q * 0.23], GM.holz[(k + 1 + (q > 0 ? 2 : 0)) % 4]);
      gmBrett(b, M, 0.42 + k * 0.052, 0.115, 0.036, [0, 0.385 + k * 0.108, q * (0.292 + k * 0.014)], [q * 0.13, 0, 0], GM.holz[(k * 2 + (q > 0 ? 1 : 0)) % 4]);
    } else {
      b.add(gmQ(0.04, 0.34, 0.64), wand, Object.assign({ parent: M, p: [q * 0.243, 0.49, 0], r: [0, 0, -q * 0.23] }, o));
      b.add(gmQ(0.5, 0.34, 0.04), wand, Object.assign({ parent: M, p: [0, 0.49, q * 0.308], r: [q * 0.13, 0, 0] }, o));
    }
    // Rand und Bänder
    b.add(gmQ(0.05, 0.05, 0.75), rand, { parent: M, p: [q * 0.292, 0.665, 0], shine: 0.8 });
    b.add(gmQ(0.62, 0.05, 0.05), rand, { parent: M, p: [0, 0.665, q * 0.34], shine: 0.8 });
    for (const k of [-1, 1]) {
      b.add(gmQ(0.05, 0.35, 0.016), rand, { parent: M, p: [k * 0.17, 0.49, q * 0.335], r: [q * 0.13, 0, k * -0.1], shine: 0.7 });
      b.add(gmQ(0.016, 0.35, 0.05), rand, { parent: M, p: [q * 0.268, 0.49, k * 0.2], r: [0, 0, -q * 0.23], shine: 0.7 });
      if (!karg) for (const y of [0.38, 0.6]) b.add(sphere3(0.017, 5, 3), '#e8ecf2', { parent: M, p: [k * (0.155 + y * 0.03), y, q * (0.322 + y * 0.035)], mat: 'detail' });
    }
  }
  b.add(tinyBox(0.48, 0.03, 0.6), '#1d1713', { parent: M, p: [0, 0.44, 0] });
  if (!voll) return;
  b.add(sphere3(0.27, karg ? 9 : 12, karg ? 5 : 7), '#d3962a', { parent: M, p: [0, 0.6, 0], s: [0.96, 0.62, 1.16], shine: 0.7, top: ZW.gold, topK: 0.6 });
  const n = karg ? 11 : 24;
  for (let k = 0; k < n; k++) {
    const q = (k + 0.5) / n;
    const a = k * 2.399;
    const e = Math.sqrt(q);
    b.add(rockGeo(k % 5, 0), k % 4 === 1 ? ZW.goldH : k % 4 === 3 ? '#e0a42c' : ZW.gold, { parent: M, p: [Math.cos(a) * e * 0.22, 0.655 + 0.13 * (1 - q), Math.sin(a) * e * 0.28], r: [k, k * 1.7, 0], s: (karg ? 0.075 : 0.052) + zuHash(k, 21) * 0.04, shine: 1, top: '#fff2b8', topK: 0.4, mat: k % 5 ? 'detail' : 'lit' });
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
  L.rad = -L.y / GM.rad.r[form];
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
  const Y = gmRadY(t);
  const teil = (bau, m) => { const c = new Bake3(false); bau(c); b.addTemplate(c.raw(), m); };
  const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
  teil((c) => gmRad3(c, t), T(GM.turm.x + GM.rad.r[t], Y, GM.turm.z));
  teil((c) => gmKuebel3(c, t), T(GM.turm.x, 1.05, GM.turm.z));
  teil(gmSeil3, T(GM.turm.x, Y, GM.turm.z).multiply(new THREE.Matrix4().makeScale(1, Y - 1.05, 1)));
  teil((c) => gmLore3(c, t, true), T(GM.stollen.x, 0, GM.lore.aus));
}
// Lichter je Form [x, y, z, Größe, Farbe, Stärke] und Rauch [x, y, z, Größe, Farbe]; die Zahl bleibt klein, jedes ist ein Zeichenaufruf
const GM_LICHT = [null,
  [[-0.39, 0.6, 0.32, 0.8, '#ff9a3c', 0.24], [-1.23, 0.88, 0.4, 0.55, '#ffb04a', 0.31]],
  [[-0.39, 0.6, 0.32, 0.8, '#ff9a3c', 0.24], [-0.44, 0.85, 0.62, 1.7, '#ffb04a', 0.16]],
  [[-1.12, 1.62, 0.28, 0.8, '#ff9a3c', 0.42], [0.24, 1.62, 0.28, 0.8, '#ff9a3c', 0.42]],
  [[-1.14, 0.3, 1.1, 1.1, '#ff8a2a', 0.42], [-0.44, 1.2, 0.62, 1.5, '#ffa040', 0.24]],
  [[-1.16, 0.72, 0.92, 1.5, '#ffc84a', 0.4], [-0.44, 2.56, -0.12, 1.1, '#b98cff', 0.4]]
];
const GM_RAUCH = [null, [], [], [],
  [[-1.12, 2.5, -0.32, 0.5, '#d2cdc6'], [0.06, 2.2, -0.42, 0.44, '#d2cdc6'], [-1.14, 1.84, 0.68, 0.4, '#c9bdb0'], [1.16, 1.28, 0.28, 0.4, '#e2e2e2']],
  [[1.16, 1.28, 0.28, 0.44, '#d8c8f0'], [1.16, 1.28, 0.28, 0.44, '#e6dcf6'], [-1.16, 0.4, 1.18, 0.4, '#ffe6a0'], [-1.16, 0.7, 0.84, 0.36, '#ffe6a0']]
];
function gmTick3(h, t, low) {
  const w = game.world;
  if (!w || !w.zg || typeof ztTeil !== 'function') return;
  for (const g of w.zg) {
    const pr = g && g.props.find((q) => q.type === 'zhmine');
    if (!pr || (typeof v3InView === 'function' && !v3InView(pr.x, pr.y, 160))) continue;
    const [lv, f] = zwMineRoof(pr.roof);
    const k = zwForm(lv);
    const Y = gmRadY(k);
    const r = GM.rad.r[k];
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
    rad.position.set(X(GM.turm.x + r, GM.turm.z), Y, Z(GM.turm.x + r, GM.turm.z));
    rad.rotation.set(0, rot, L.rad);
    rad.scale.setScalar(1);
    const kb = ztTeil(h, 'gmkuebel' + k, (b) => gmKuebel3(b, k));
    kb.position.set(X(GM.turm.x, GM.turm.z), L.y, Z(GM.turm.x, GM.turm.z));
    kb.rotation.set(0.03 * Math.sin(t * 1.9), t * 0.15, 0.03 * Math.sin(t * 1.4));
    kb.scale.setScalar(1);
    const se = ztTeil(h, 'gmseil', gmSeil3);
    se.position.set(X(GM.turm.x, GM.turm.z), Y, Z(GM.turm.x, GM.turm.z));
    se.rotation.set(0, 0, 0);
    se.scale.set(1, Math.max(0.05, Y - L.y), 1);
    const voll = L.voll && (f > 0 || L.faehrt);
    const lo = ztTeil(h, `gmlore${k}${voll ? 'v' : 'l'}`, (b) => gmLore3(b, k, voll));
    lo.position.set(X(GM.stollen.x, L.z), L.faehrt ? 0.004 * Math.sin(t * 31) : 0, Z(GM.stollen.x, L.z));
    lo.rotation.set(0, rot, L.faehrt ? 0.01 * Math.sin(t * 23) : 0);
    lo.scale.setScalar(1);
    if (low) continue;
    // Lichter flackern, Gold blitzt, ab Form 4 steigt Rauch aus den Schornsteinen
    const p = 0.5 + 0.3 * Math.sin(t * 9) + 0.2 * Math.sin(t * 15.3);
    for (const [a, y, c, w, f1, k1] of GM_LICHT[k]) ztGlow(h, X(a, c), y, Z(a, c), w, f1, k1 * (0.8 + 0.4 * p));
    const F = gmFelsen(k);
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.45 + i * 0.27) % 1;
      const n = Math.floor(t * 0.45 + i * 0.27) * 3 + i;
      const [a, y, c] = i < 2 && f > 0 ? [GM.kiste.x + (zuHash(n, 1) - 0.5) * 0.5, 0.24 + f * 0.07, GM.kiste.z + (zuHash(n, 2) - 0.5) * 0.3] : gmPunkt(F[[4, 5, 0, 6][n & 3]], 0.3 + zuHash(n, 3) * 0.5, 0.5 + zuHash(n, 4) * 0.4);
      ztFunke(h, X(a, c + 0.05), y + 0.03, Z(a, c + 0.05), 0.13 * Math.sin(u * Math.PI), '#fff3c0', Math.sin(u * Math.PI));
    }
    if (typeof ztRauch === 'function' && !baut) GM_RAUCH[k].forEach(([a, y, c, g, farbe], i) => {
      const u = (t * 0.28 + i * 0.37) % 1;
      ztRauch(h, X(a, c) + 0.24 * u + 0.05 * Math.sin(t + i * 2), y + u * 1.0, Z(a, c), g * (0.45 + u), farbe, 0.36 * Math.min(1, u * 6) * (1 - u));
    });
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
  const S3 = ([px, y, pz]) => { const [a, c] = O(px, pz); return [a + SUN_DX * y, c + SUN_DZ * y]; };
  const huelle = (L) => shdBox3(out, L.map(S3), 0, K);
  const stab = (a, c, w) => shdSeg3(out, ...S3(a), ...S3(c), w, K);
  const saum = (px, pz, a, c) => shdBox3(out, V4(px, pz, a, c), 0, 0.32, 0.07);
  for (const [, px, pz, rx, rz, h] of gmFelsen(t)) {
    const P = [];
    for (let i = 0; i < 8; i++) for (const [q, y] of [[0.98, 0], [0.84, 0.68], [0.6, 1]]) P.push([px + Math.cos(i * 0.785) * rx * q, y * h, pz + Math.sin(i * 0.785) * rz * q]);
    huelle(P);
    shdBox3(out, ztVieleck(...O(px, pz), Math.min(rx, rz) * 1.04, 8), 0, 0.32, 0.07);
  }
  // Förderturm: Beine, Riegel, Bühne, Rad
  const [tx, tz] = [GM.turm.x, GM.turm.z];
  const H = GM.turm.h[t];
  const [u0, u1, o0, o1] = [[0.4, 0.35, 0.16, 0.14], [0.4, 0.35, 0.16, 0.14], [0.43, 0.37, 0.19, 0.19], [0.36, 0.34, 0.27, 0.27], [0.42, 0.38, 0.3, 0.28]][t - 1];
  const E = (sx, sz, y) => [tx + sx * (u0 + ((o0 - u0) * y) / H), y, tz + sz * (u1 + ((o1 - u1) * y) / H)];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) stab(E(sx, sz, 0), E(sx, sz, H), t === 5 ? 0.075 : 0.055);
  for (const y of [H * 0.36, H * 0.68]) for (const q of [-1, 1]) {
    stab(E(-1, q, y), E(1, q, y), 0.035);
    stab(E(q, -1, y), E(q, 1, y), 0.035);
  }
  if (t === 4) for (const q of [-1, 1]) stab([tx + 0.66, 0, tz + q * 0.37], [tx + 0.24, H, tz + q * 0.27], 0.062);
  if (t >= 3) saum(tx, tz, 0.56, 0.5);
  const w = t === 5 ? 0.48 : t === 4 ? 0.4 : 0.31;
  huelle([-1, 1].flatMap((q) => [[tx - w, H, tz + q * w * 0.9], [tx + w, H, tz + q * w * 0.9]]));
  const [R, Y] = [GM.rad.r[t], gmRadY(t)];
  for (let i = 0; i < 12; i++) {
    const [a, c] = [(i / 12) * Math.PI * 2, ((i + 1) / 12) * Math.PI * 2];
    const P = (v) => [tx + R + Math.cos(v) * (R - 0.01), Y + Math.sin(v) * (R - 0.01), tz];
    stab(P(a), P(c), t >= 4 ? 0.06 : 0.035);
    if (i % 2) stab([tx + R, Y, tz], P(a), 0.02);
  }
  if (t === 2) huelle([-1, 1].flatMap((q) => [[tx - 0.17, Y + 0.42, tz + q * 0.2], [tx + 0.68, Y + 0.42, tz + q * 0.2], [tx + 0.26, Y + 0.56, tz]]));
  // Portal: Dach (Umriss als Hülle), Pfeiler, dazu Schornsteine und Kuppel
  const S = GM.stollen;
  const D = [[0.76, 1.18, 1.4, -0.22, 0.26, 0.76], [0.98, 1.1, 1.8, -0.66, 0.42, 0], [0.86, 1.4, 1.95, -0.86, 0.3, 0.3], [1.0, 0.95, 1.88, -0.55, 0.4, 0.5], [1.06, 1.34, 1.86, -0.86, 0.42, 0]][t - 1]; // halbe Breite, Traufe, First, hinten, vorn, halbe Breite des Firsts
  huelle([D[3], D[4]].flatMap((q) => [[S.x - D[0], D[1], S.z + q], [S.x + D[0], D[1], S.z + q], [S.x - D[5], t === 1 && q > 0 ? D[1] : D[2], S.z + q], [S.x + D[5], t === 1 && q > 0 ? D[1] : D[2], S.z + q]]));
  if (t === 1) for (const q of [-1, 1]) stab([S.x + q * 0.47, 0, S.z], [S.x + q * 0.42, 1, S.z], 0.08);
  else for (const q of [-1, 1]) { shdBox3(out, V4(S.x + q * 0.68, S.z, 0.2, 0.26), D[1], K); saum(S.x + q * 0.68, S.z, 0.22, 0.28); }
  const schlot = (a, c, y, d) => stab([a, 0.6, c], [a, y, c], d);
  if (t === 4) { schlot(-1.12, -0.32, 2.45, 0.15); schlot(0.06, -0.42, 2.15, 0.13); schlot(-1.14, 0.68, 1.75, 0.14); }
  if (t === 5) {
    const P = [];
    for (let i = 0; i < 10; i++) for (const [q, y] of [[0.55, 1.88], [0.45, 2.2], [0.1, 2.42]]) P.push([S.x + Math.cos(i * 0.628) * q, y, S.z - 0.36 + Math.sin(i * 0.628) * q]);
    huelle(P);
    stab([S.x, 2.4, S.z - 0.36], [S.x, 2.9, S.z - 0.36], 0.09);
    for (const [k, l, d] of [[0, 1.0, 0.15], [1, 0.84, 0.14], [2, 0.78, 0.13]]) { const F = gmFelsen(5)[k]; stab([F[1], F[5] * 0.95, F[2]], [F[1], F[5] + l, F[2] + 0.06], d); }
  }
  // Kiste, Winde oder Kessel, Fass, Goldwäsche, Ofen, Goldfall, zweite Lore
  shdBox3(out, V4(GM.kiste.x, GM.kiste.z, 0.44, 0.31), 0.36, K);
  saum(GM.kiste.x, GM.kiste.z, 0.44, 0.31);
  const W = GM_WINDE;
  if (t <= 3) { stab([W.x - 0.2, 0, W.z], [W.x - 0.2, 0.42, W.z], 0.05); stab([W.x + 0.2, 0, W.z], [W.x + 0.2, 0.42, W.z], 0.05); stab([W.x - 0.2, 0.42, W.z], [W.x + 0.2, 0.42, W.z], 0.07); } else {
    shdBox3(out, V4(W.x, W.z, 0.3), 0.5, K);
    stab([W.x - 0.04, 0.5, W.z - 0.12], [W.x - 0.04, 1.22, W.z - 0.12], 0.08);
    saum(W.x, W.z, 0.31, 0.31);
  }
  for (const [a, c, b1, d1, h] of [
    [[-1.24, 0.96, 0.18, 0.18, 0.46]],
    [[-1.21, 0.9, 0.18, 0.34, 0.42], [-1.21, 1.28, 0.22, 0.22, 0.17], [0.28, 0.52, 0.17, 0.17, 0.42], [0.24, 1.26, 0.16, 0.16, 0.29]],
    [[-1.21, 0.44, 0.27, 0.18, 0.95], [-1.21, 0.9, 0.18, 0.34, 0.4], [-1.21, 1.28, 0.27, 0.25, 0.2], [0.17, 0.74, 0.24, 0.29, 0.54]],
    [[-1.14, 0.72, 0.32, 0.3, 0.9], [-1.14, 1.45, 0.22, 0.12, 0.12], [0.17, 0.74, 0.24, 0.29, 0.54]],
    [[-1.16, 0.5, 0.36, 0.18, 1.35], [-1.16, 0.84, 0.27, 0.26, 0.56], [-1.16, 1.18, 0.39, 0.27, 0.18], [0.17, 0.74, 0.24, 0.29, 0.54]]][t - 1]) {
    shdBox3(out, V4(a, c, b1, d1), h, K);
    saum(a, c, b1, d1);
  }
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
// Das Bild von vorn kommt wie die gedrehten Ansichten aus dem Zeichner (zqPropBild in zuhause-drehen.js): in 2D steht dieselbe Mine
// wie in 3D. Seilrad, Kübel und Lore sind darin still (gmStill3)
if (typeof PROP_ART !== 'undefined') {
  const gm2Bild = (pr) => zqPropBild({ type: 'zhmine', roof: (pr && pr.roof) || 'L1F2' }, zqViertel((pr && pr.rot) || 0));
  PROP_ART.zhmine = (ctx, pr) => { const sp = gm2Bild(pr); const b = sp.bounds; ctx.drawImage(sp.img, b.x, b.y, b.w, b.h); };
  PROP_BOUNDS.zhmine = { x: -62, y: -142, w: 124, h: 188 };
  if (typeof propSprite === 'function') {
    const _gmPropSprite = propSprite;
    // eslint-disable-next-line no-global-assign
    propSprite = function (pr) {
      return pr && pr.type === 'zhmine' ? gm2Bild(pr) : _gmPropSprite.apply(this, arguments);
    };
  }
}
