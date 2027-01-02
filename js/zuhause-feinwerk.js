'use strict';
// Zuhause, Teil 16 (seit 16.62): Feinwerk – was Mauern, Türme, Haus und Boden gewachsen und bewohnt aussehen lässt.
//   Steine     behauen statt gegossen: jede Zinne aus eigenen, leicht schiefen Blöcken (fwStein), Buckelsteine in der Wand
//   Bewuchs    Efeu und Rosen an Trieben (fwRanke), Moospolster, Pilze, Blumen, ein ausgetretener Erdsaum am Fuß
//   Kram       Kisten, Fässer, Säcke, Leitern, Speere, Schilde, Fackeln, Pfeile, die stecken geblieben sind
//   Mauern bekommen je Kachel eine Spielart (pr.va, fwSpielart): 0–7, dazu 8, wenn „vorn“ (+z des Zuges) zur Landmitte zeigt.
//   So wiederholt sich nichts Stück für Stück, und Kram steht innen, Fackeln und steckende Pfeile sind außen.
// Kleinteile liegen im Material „detail“ (ohne Umriss), damit es auf dem Handy flüssig bleibt; „Niedrig“ lässt sie weg.
// Haken: tplProp (drei-welt.js) nimmt pr.va in den Schlüssel, ztZug/ztPalisade/ztKrone (zuhause-tuerme.js) rufen fwZinne,
// fwMauer, fwTor und fwTurm, zwHaus3 (zuhause-werk.js) fwHaus, objectJob (drei-welt.js) fwBoden3. Vorsilbe: fw.

const fwFein = () => opts.graphics !== 'niedrig';
// Spielart einer Kachel aus ihrer Lage
const fwMisch = (x, y) => { let h = Math.imul((x + 211) * 73856093 ^ (y + 97) * 19349663, 0x45d9f3b); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return (h ^ (h >>> 13)) >>> 0; };
function fwSpielart(x, y, mask, tor) {
  const m = mask & 15;
  // Zug von West nach Ost: +z ist Süden; Zug von Nord nach Süd: +z ist Westen (ztZuege), beim Tor Osten (PROP3.zhtor)
  const innen = m === 10 ? (tor ? x < 0 : x > 0) : y < 0;
  return (fwMisch(x, y) & 7) | (innen ? 8 : 0);
}
const FW_ERDE = ['#8a7a4a', '#6f5c3a'];
const FW_LAUB = ['#3c7431', '#4d9140', '#64a84a', '#7fbf57', '#2f6029'];
const FW_MOOS = ['#6f9b3b', '#93b94f'];
const FW_DACHMOOS = ['#5d7434', '#7d9443'];

// === Grundformen ===========================================================================================================
// behauener Stein: Würfel 1 × 1 × 1 um die Mitte, Ecken verrückt, Kanten gefast; auf: ohne Unterseite
const fwStein = (v, auf) => geo3('fwst' + v + (auf ? 'u' : ''), () => {
  const g = ztFase(1, 1, 1, 0.085, auf ? 'u' : '').clone();
  const rnd = mulberry32(311 + v * 37);
  const E = Array.from({ length: 8 }, () => [(rnd() - 0.5) * 0.2, (rnd() - 0.5) * 0.16, (rnd() - 0.5) * 0.2]);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const q = [P.getX(i), P.getY(i), P.getZ(i)];
    const d = [0, 0, 0];
    for (let e = 0; e < 8; e++) {
      const w = (e & 1 ? 0.5 + q[0] : 0.5 - q[0]) * (e & 2 ? 0.5 + q[1] : 0.5 - q[1]) * (e & 4 ? 0.5 + q[2] : 0.5 - q[2]);
      for (let k = 0; k < 3; k++) d[k] += E[e][k] * w;
    }
    P.setXYZ(i, q[0] + d[0], q[1] + d[1], q[2] + d[2]);
  }
  return g;
});
// Dreiecke aus Punktlisten: T = [[p, p, p, n, n, n, farbe], …]
function fwNetz(T, bunt) {
  const g = new THREE.BufferGeometry();
  const pos = [];
  const nor = [];
  const col = [];
  const c = new THREE.Color();
  for (const [a, b, d, na, nb, nd, f] of T) {
    pos.push(...a, ...b, ...d);
    nor.push(...na, ...nb, ...nd);
    if (bunt) { c.set(f); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  if (bunt) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const fwN = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
// Buckelstein in der Wand: Vorderseite nach +z, Breite, Höhe und Tiefe 1, hinten offen (10 Dreiecke)
const fwBuckel = (v) => geo3('fwbu' + v, () => {
  const rnd = mulberry32(57 + v * 23);
  const S = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const H = S.map(([x, y]) => [x * (0.47 + rnd() * 0.06), y * (0.46 + rnd() * 0.07), 0]);
  const V = S.map(([x, y]) => [x * (0.34 + rnd() * 0.07), y * (0.29 + rnd() * 0.09), 0.86 + rnd() * 0.2]);
  const nv = S.map(([x, y]) => fwN(x * 0.34, y * 0.34, 1));
  const nh = S.map(([x, y]) => fwN(x, y, 0.35));
  const T = [[V[0], V[1], V[2], nv[0], nv[1], nv[2]], [V[0], V[2], V[3], nv[0], nv[2], nv[3]]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    T.push([H[i], H[j], V[j], nh[i], nh[j], nv[j]], [H[i], V[j], V[i], nh[i], nv[j], nv[i]]);
  }
  return fwNetz(T);
});
// Kletterpflanze: Blätter an Trieben, Fuß bei y = 0, Wand bei z = 0 (Blick nach +z), Höhe 1, Breite rund 0,8.
// blueten: Farbe der Blüten oder ''; R: Halbmesser der Wand (0 = eben), haengt: Triebe hängen von oben herab
const fwRanke = (v, blueten = '', R = 0, haengt = false) => geo3(`fwranke${v}${blueten}${R}${haengt ? 'h' : ''}`, () => {
  const rnd = mulberry32(131 + v * 53);
  const T = [];
  const bieg = (x, y, z) => (R ? [Math.sin(x / R) * (R + z), y, Math.cos(x / R) * (R + z) - R] : [x, y, z]);
  const dreh = (x, n) => { if (!R) return n; const [s, c] = [Math.sin(x / R), Math.cos(x / R)]; return [n[0] * c + n[2] * s, n[1], n[2] * c - n[0] * s]; };
  const Y = (y) => (haengt ? 1 - y : y);
  const blatt = (x, y, z, g, a, f) => {
    const [s, c] = [Math.sin(a), Math.cos(a)];
    const p = (u, w, t) => bieg(x + u * c + w * s, y - u * s + w * c, z + t);
    const [fuss, li, sp, re] = [p(0, 0, 0.012), p(-0.44 * g, 0.42 * g, 0.004), p(0, g, 0.018), p(0.44 * g, 0.42 * g, 0.004)];
    const kipp = (rnd() - 0.5) * 0.5;
    const nl = dreh(x, fwN(-0.5 * c + kipp * 0.3, 0.5 * s + 0.4, 1));
    const nr = dreh(x, fwN(0.5 * c + kipp * 0.3, -0.5 * s + 0.4, 1));
    T.push([fuss, sp, li, nl, nl, nl, f], [fuss, re, sp, nr, nr, nr, darker(f, 0.1)]);
  };
  const n = 5;
  for (let k = 0; k < n; k++) {
    const x0 = (k - (n - 1) / 2) * 0.155 + (rnd() - 0.5) * 0.08;
    const h = [0.62, 0.98, 0.76, 0.9, 0.48][(k + v) % 5] * (0.88 + rnd() * 0.16);
    const w = 0.06 + rnd() * 0.09;
    const ph = rnd() * 6;
    const X = (t) => x0 + Math.sin(ph + t * 5.2) * w * (0.4 + t) + (rnd() - 0.5) * 0.004;
    const m = 7;
    // dunkler Grund, damit zwischen dichten Blättern keine Wand durchscheint, darüber der Trieb
    for (let i = 0; i < m; i++) {
      const [t, u] = [(i / m) * h, ((i + 1) / m) * h];
      const [a, b] = [0.1 * (1 - (t / h) * 0.85), 0.1 * (1 - (u / h) * 0.85)];
      const N = dreh(X(t), [0, 0.3, 0.95]);
      const [p, q, r, s] = [bieg(X(t) - a, Y(t), 0.004), bieg(X(t) + a, Y(t), 0.004), bieg(X(u) + b, Y(u), 0.004), bieg(X(u) - b, Y(u), 0.004)];
      if (haengt) T.push([p, r, q, N, N, N, '#2c5426'], [p, s, r, N, N, N, '#2c5426']);
      else T.push([p, q, r, N, N, N, '#2c5426'], [p, r, s, N, N, N, '#2c5426']);
    }
    const L = Math.round(16 * h + 4);
    for (let i = 0; i < L; i++) {
      const t = Math.pow((i + rnd() * 0.7) / L, 1.12) * h;
      const streu = 0.13 * (1 - (t / h) * 0.6);
      const x = X(t) + (rnd() - 0.5) * 2 * streu;
      const g = (0.125 + rnd() * 0.06) * (1 - (t / h) * 0.35);
      blatt(x, Y(t) + g * 0.5, 0.012 + rnd() * 0.035, g, Math.PI + (rnd() - 0.5) * 1.9, FW_LAUB[Math.min(4, Math.floor(rnd() * 5))]);
      if (blueten && i % 5 === 2) {
        const c = bieg(x, Y(t), 0.07);
        for (let q = 0; q < 5; q++) {
          const [a, b] = [q * 1.257 + rnd() * 0.2, (q + 1) * 1.257];
          const N = dreh(x, fwN(Math.cos(a + 0.6) * 0.5, Math.sin(a + 0.6) * 0.5 + 0.2, 1));
          T.push([c, bieg(x + Math.cos(a) * 0.042, Y(t) + Math.sin(a) * 0.042, 0.05), bieg(x + Math.cos(b) * 0.042, Y(t) + Math.sin(b) * 0.042, 0.05), N, N, N, q % 2 ? blueten : lighter(blueten, 0.25)]);
        }
      }
    }
  }
  return fwNetz(T, true);
});
// Erdsaum am Fuß einer Mauer: Streifen von z = 0 bis etwa 1 über die ganze Kachel (−0,5 … 0,5), außen ausgefranst
const fwSaum = (v) => geo3('fwsaum' + v, () => {
  const rnd = mulberry32(83 + v * 31);
  const n = 9;
  const K = Array.from({ length: n + 1 }, (_, i) => (i % n ? 0.7 + rnd() * 0.42 : 0.88));
  const O = [0, 1, 0];
  const T = [];
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n - 0.5, (i + 1) / n - 0.5];
    T.push([[a, 0, 0], [a, 0, K[i]], [b, 0, K[i + 1]], O, O, O], [[a, 0, 0], [b, 0, K[i + 1]], [b, 0, 0], O, O, O]);
  }
  return fwNetz(T);
});

// Flammenzunge, Höhe und Halbmesser 1: in sich gedreht, innen weißgelb, an der Spitze rot (Seelenfeuer: violett)
const FW_FEUER = { feuer: ['#fff6c8', '#ffd24c', '#ff8f26', '#e04a1a'], seele: ['#ffffff', '#ead2ff', '#b67cff', '#6f3ad6'], frost: ['#ffffff', '#d2f6ff', '#7fd4ff', '#2f86d8'] };
const fwFlamme = (art, dreh) => geo3('fwfl' + art + dreh, () => bzFlaeche(6, 6, (u, v, i, j) => {
  const t = 1 - v;
  const a = u * 6.283 + t * dreh * 1.7;
  const k = [0, 0.26, 0.6, 0.92, 1, 0.7, 0][j];
  const s = Math.sin(t * 3.3) * 0.4 * dreh;
  return [Math.sin(a) * k + t * s, t, Math.cos(a) * k + 0.28 * Math.sin(t * 5)];
}, { zu: true, ton: 0, f: (u, v, i) => {
  const C = FW_FEUER[art];
  const t = Math.max(0, Math.min(0.999, 1 - v + (i % 3) * 0.09 - 0.1)) * 3;
  return bzMix(C[Math.floor(t)], C[Math.floor(t) + 1], t - Math.floor(t));
} }));
function fwFeuer(b, F, x, y, z, g, art = 'feuer') {
  for (const [dx, dz, h, r, d, a] of [[0, 0, 0.36, 0.1, 0.9, 0.3], [0.045, 0.03, 0.23, 0.062, -1.1, 1.7], [-0.045, 0.015, 0.19, 0.055, 1, 3.6]]) b.add(fwFlamme(art, d), null, { parent: F, p: [x + dx * g, y, z + dz * g], s: [r * g, h * g, r * g], r: [0, a, 0], mat: 'glow' });
}

// === Bausteine =============================================================================================================
const fwMoos = (b, M, x, y, z, rx, rz, v, dick = 0.05, F = FW_MOOS) => b.add(gmNarbe(v & 3), F[0], { parent: M, p: [x, y, z], s: [rx, dick, rz], r: [0, v * 1.7, 0], mat: 'detail', top: F[1], topK: 0.6, shade: 0.3 });
// Moos auf einem Dach: dunkler, ein großes und zwei kleine Polster
function fwDachmoos(b, Q, u, y, d, g, v) {
  for (const [du, dd, k] of [[0, 0, 1], [0.17, 0.09, 0.55], [-0.13, 0.12, 0.42]]) fwMoos(b, Q, u + du * g * 6, y, d + dd * g * 6, 0.16 * g * 6 * k, 0.11 * g * 6 * k, v + (k * 7 | 0), 0.04, FW_DACHMOOS);
}
// Riss: gezackte, dünne Linie über eine ebene Wand (Punkte [x, y], Wand bei z)
function fwRiss(b, F, P, z, farbe = '#2b2724') {
  for (let i = 0; i + 1 < P.length; i++) {
    const [[x0, y0], [x1, y1]] = [P[i], P[i + 1]];
    const l = Math.hypot(x1 - x0, y1 - y0);
    b.add(gmQ(0.03 - i * 0.003, 1, 0.012), farbe, { parent: F, p: [(x0 + x1) / 2, (y0 + y1) / 2, z], r: [0, 0, -Math.atan2(x1 - x0, y1 - y0)], s: [1, l * 1.08, 1], mat: 'detail' });
  }
}
// eine Zinne auf der Brüstung; S: Farben der Stufe, v: Form (behauener Block mit Deckstein, zwei Blöcke, abgebrochen)
function fwZinne(b, A, x, y, z, S, v, o = {}) {
  const rnd = mulberry32((v * 7919 + 17) >>> 0);
  const [w, h, d] = [o.w || 0.28, o.h || 0.25, o.d || 0.17];
  const f = () => { const r = rnd(); return r < 0.34 ? S.s : r < 0.67 ? mixColor(S.s, S.h, 0.55) : mixColor(S.s, S.d, 0.3); };
  const stein = (px, py, pz, a, c, e, k) => b.add(fwStein(k % 6, true), f(), ztQ(BAU3_STATUE, { parent: A, p: [px, py, pz], s: [a, c, e], r: [(rnd() - 0.5) * 0.06, (o.a || 0) + (rnd() - 0.5) * 0.14, (rnd() - 0.5) * 0.07] }));
  const art = o.ganz || o.schnee ? 0 : rnd();
  const k = Math.floor(rnd() * 6);
  if (art < 0.58) {
    stein(x, y + h / 2, z, w, h, d, k);
    if (o.kappe) {
      b.add(ztKante(+(w + 0.05).toFixed(3), 0.045, +(d + 0.05).toFixed(3)), o.kappe, { parent: A, p: [x, y + h + 0.02, z], r: [0, o.a || 0, 0] });
      b.add(ztStumpf(+(w * 0.72).toFixed(3), +(d * 0.72).toFixed(3), 0.02, 0.02, 0.1), o.kappe, { parent: A, p: [x, y + h + 0.035, z], r: [0, o.a || 0, 0], mat: 'detail' });
    } else if (o.schnee) b.add(gmNarbe(k & 3), '#f8fcff', { parent: A, p: [x, y + h + 0.012, z], s: [w * 0.66, 0.1, d * 0.72], r: [0, (o.a || 0) + rnd() * 0.3, 0], mat: 'detail', shade: 0.12 });
    else b.add(fwStein((k + 2) % 6, true), S.h, ztQ(BAU3_STATUE, { parent: A, p: [x, y + h + 0.02, z], s: [w + 0.07, 0.065, d + 0.07], r: [0, (o.a || 0) + (rnd() - 0.5) * 0.12, (rnd() - 0.5) * 0.05] }));
  } else if (art < 0.84) {
    const q = 0.42 + rnd() * 0.16;
    const [ca, sa] = [Math.cos(o.a || 0), Math.sin(o.a || 0)];
    const t = [-w * (1 - q) / 2, w * q / 2];
    stein(x + ca * t[0], y + h * 0.42, z - sa * t[0], w * q, h * 0.84, d, k);
    stein(x + ca * t[1], y + h * 0.5, z - sa * t[1], w * (1 - q), h, d * 0.96, k + 1);
    if (fwFein()) fwMoos(b, A, x + ca * t[0], y + h * 0.84, z - sa * t[0], w * q * 0.5, d * 0.5, v);
  } else {
    stein(x, y + h * 0.3, z, w * 0.98, h * 0.62, d, k);
    stein(x - w * 0.16, y + h * 0.68, z, w * 0.5, h * 0.34, d * 0.8, k + 3);
  }
  if (o.dorn) b.add(ztStumpf(0.065, 0.065, 0.006, 0.006, 0.2), o.dorn, { parent: A, p: [x, y + h + (art < 0.58 ? 0.04 : -0.03), z] });
}
// Buckelsteine über eine Wand gestreut: L = [[x, y, Breite, Höhe], …], zf(y) Lage der Wandfläche
function fwBuckelwand(b, F, S, L, zf, v) {
  L.forEach(([x, y, w, h], i) => b.add(fwBuckel((i + v) % 6), [mixColor(S.s, S.h, 0.45), mixColor(S.s, S.h, 0.2), mixColor(S.s, S.d, 0.3), mixColor(S.s, '#8a7a62', 0.22)][(i + v) & 3], ztQ(BAU3_STATUE, { parent: F, p: [x, y, zf(y) - 0.004], s: [w, h, 0.055] })));
}
// Holzkiste (Kante g), Fass, Sack, Leiter, Speere, Steinhaufen
function fwKiste(b, M, x, z, g, r = 0, y = 0) {
  const Q = ztLage(M, [x, y, z], [0, r, 0]);
  b.add(gmQ(g, g * 0.92, g), '#a5753f', ztQ(BAU3_BRETTER, { parent: Q, p: [0, g * 0.46, 0], shade: 0.2 }));
  for (const h of [0.1, 0.82]) b.add(gmQ(g * 1.07, g * 0.14, g * 1.07), '#7a5430', { parent: Q, p: [0, g * h, 0], mat: 'detail' });
  b.add(gmQ(g * 0.13, g * 1.02, g * 0.03), '#8a6136', { parent: Q, p: [0, g * 0.47, g * 0.515], r: [0, 0, 0.75], mat: 'detail' });
}
function fwFass(b, M, x, z, g, y = 0, liegt = 0) {
  const Q = liegt ? ztLage(M, [x, y + g * 0.23, z], [0, liegt, Math.PI / 2]).multiply(new THREE.Matrix4().makeTranslation(0, -g * 0.27, 0)) : ztLage(M, [x, y, z], [0, x * 7, 0]);
  b.add(lathe3('fwfass', [[0.18, 0], [0.235, 0.16], [0.24, 0.32], [0.19, 0.54], [0.165, 0.54], [0.16, 0.5], [0, 0.5]], 9), '#a06d3a', ztQ(BAU3_HOLZ, { parent: Q, s: g, shade: 0.25 }));
  for (const [h, r] of [[0.13, 0.232], [0.41, 0.225]]) b.add(cyl3(r, r, 0.05, 9), '#5a5e68', { parent: Q, p: [0, h * g, 0], s: g, mat: 'detail' });
}
function fwSack(b, M, x, z, g, r = 0, f = '#c9ad7c') {
  const Q = ztLage(M, [x, 0, z], [0.06, r, 0.08]);
  b.add(lathe3('fwsack', [[0.12, 0], [0.185, 0.07], [0.17, 0.24], [0.06, 0.35], [0.1, 0.42], [0, 0.4]], 8), f, { parent: Q, s: g, shade: 0.35 });
  b.add(cyl3(0.068, 0.068, 0.035, 7), '#7a5a34', { parent: Q, p: [0, 0.345 * g, 0], s: g, mat: 'detail' });
}
function fwLeiter(b, M, x, z, h, nei) {
  const Q = ztLage(M, [x, 0, z], [nei, 0, 0]);
  for (const s of [-1, 1]) b.add(gmQ(0.045, +h.toFixed(3), 0.04), '#8f6a42', ztQ(BAU3_HOLZ, { parent: Q, p: [s * 0.13, h / 2, 0] }));
  for (let k = 0; k < 6; k++) b.add(gmQ(0.29, 0.03, 0.03), '#b98d5a', { parent: Q, p: [0, 0.14 + (k * (h - 0.24)) / 5, 0.012], mat: 'detail' });
}
function fwSpeere(b, M, x, z, h) {
  b.add(gmQ(0.5, 0.05, 0.06), '#6b4a2c', ztQ(BAU3_BALKEN, { parent: M, p: [x, h * 0.6, z - 0.05] }));
  for (const [k, q] of [[-0.17, 0.05], [0.0, -0.03], [0.17, 0.04]]) {
    const Q = ztLage(M, [x + k, 0, z + 0.08], [-0.13, 0, q]);
    b.add(gmQ(0.03, +h.toFixed(3), 0.03), '#a27a4c', { parent: Q, p: [0, h / 2, 0], mat: 'detail' });
    b.add(ztSpitze(0.075, 0.03, 0.19), '#c9d2dc', { parent: Q, p: [0, h - 0.01, 0], mat: 'detail' });
    b.add(gmQ(0.05, 0.04, 0.045), '#8a2f28', { parent: Q, p: [0, h - 0.04, 0], mat: 'detail' });
  }
}
function fwHaufen(b, M, x, z, g, S, v) {
  [[-0.1, 0, 0.0, 1], [0.11, 0, 0.03, 0.9], [0.01, 0, 0.13, 0.8], [0.0, 0.12, 0.04, 0.85]].forEach(([dx, y, dz, k], i) => b.add(rockGeo((i + v) % 5, 0), i % 2 ? S.s : S.h, ztQ(BAU3_STATUE, { parent: M, p: [x + dx * g, (y + 0.075) * g, z + dz * g], s: 0.1 * g * k, r: [i, i * 2, 0] })));
}
function fwPilze(b, M, x, z, g, f = '#c8442e') {
  for (const [dx, dz, k] of [[0, 0, 1], [0.09, 0.03, 0.7], [-0.06, 0.07, 0.55]]) {
    b.add(cyl3(0.016, 0.022, 0.09, 5), '#efe4cc', { parent: M, p: [x + dx * g, 0.045 * g * k, z + dz * g], s: g * k, mat: 'detail' });
    b.add(lathe3('fwpilz', [[0.066, 0], [0.056, 0.035], [0, 0.062]], 8), f, { parent: M, p: [x + dx * g, 0.085 * g * k, z + dz * g], s: g * k, mat: 'detail', top: lighter(f, 0.15), topK: 0.4 });
  }
}
const FW_BLUETE = ['#e8506a', '#f2c23c', '#f6f1e6', '#7a8ff0', '#e88ac0'];
function fwBlumen(b, M, x, z, n, v, g = 0.8, streu = 0.13) {
  const f = FW_BLUETE[v % 5];
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + v;
    const r = streu * Math.sqrt((i + 0.4) / n);
    b.add(flowerGeo(i % 4 === 3 ? lighter(f, 0.3) : f), null, { parent: M, p: [x + Math.cos(a) * r, 0, z + Math.sin(a) * r * 0.7], r: [0, a, 0], s: g * (0.8 + (i % 3) * 0.16), mat: 'grass' });
  }
  b.add(tuftGeo('#5da63c', 'short'), null, { parent: M, p: [x, 0, z], r: [0, v, 0], s: 0.55, mat: 'grass' });
}
// Schild an der Wand (Wappenform), Mitte bei [x, y, z], Zeichen je Mauerstufe
const fwSchildGeo = (k) => geo3('fwschild' + k, () => {
  const P = [[-0.5, 0.56], [0, 0.5], [0.5, 0.56], [0.48, -0.06], [0.27, -0.42], [0, -0.62], [-0.27, -0.42], [-0.48, -0.06]].map(([x, y]) => [x * k, y * k, 0]);
  const T = [];
  const n = P.length;
  for (let i = 0; i < n; i++) {
    const [p, q] = [P[i], P[(i + 1) % n]];
    const [np, nq] = [fwN(p[0], p[1], 0.55), fwN(q[0], q[1], 0.55)];
    T.push([[0, 0, 0.2 * k], q, p, [0, 0, 1], nq, np]);
    T.push([p, q, [q[0], q[1], -0.12 * k], np, nq, fwN(q[0], q[1], 0)], [p, [q[0], q[1], -0.12 * k], [p[0], p[1], -0.12 * k], np, fwN(q[0], q[1], 0), fwN(p[0], p[1], 0)]);
  }
  return fwNetz(T);
});
function fwSchild(b, F, x, y, z, g, rand, feld, zeichen, r = 0) {
  b.add(fwSchildGeo(1), rand, { parent: F, p: [x, y, z], s: g, r: [0, 0, r], shine: 0.4 });
  b.add(fwSchildGeo(0.8), feld, { parent: F, p: [x, y, z + 0.1 * g], s: g, r: [0, 0, r], mat: 'detail' });
  b.add(ztRaute(0.2, 0.34, 0.05), zeichen, { parent: F, p: [x, y + 0.02 * g, z + 0.245 * g], s: g, r: [0, 0, r], mat: 'detail' });
}
// Pfeile, die in der Wand stecken geblieben sind
function fwPfeile(b, F, L) {
  for (const [x, y, z, rx, ry] of L) {
    const Q = ztLage(F, [x, y, z], [rx, ry, 0]);
    b.add(gmQ(0.018, 0.018, 0.3), '#b48a56', { parent: Q, p: [0, 0, 0.14], mat: 'detail' });
    for (const r of [0, Math.PI / 2]) b.add(gmQ(0.07, 0.006, 0.09), '#e9e2d2', { parent: Q, p: [0, 0, 0.27], r: [0, 0, r + 0.6], mat: 'detail' });
  }
}
// Laterne an einem Haken (F: +z zeigt von der Wand weg)
function fwLaterne(b, F, x, y, z, metall = '#3a3634', licht = '#ffd27a') {
  b.add(gmQ(0.03, 0.03, 0.2), metall, { parent: F, p: [x, y + 0.16, z + 0.09], mat: 'detail' });
  b.add(gmQ(0.095, 0.13, 0.095), licht, { parent: F, p: [x, y, z + 0.17], mat: 'glow' });
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(gmQ(0.018, 0.15, 0.018), metall, { parent: F, p: [x + dx * 0.05, y, z + 0.17 + dz * 0.05], mat: 'detail' });
  b.add(cyl3(0.02, 0.095, 0.07, 4), metall, { parent: F, p: [x, y + 0.105, z + 0.17], r: [0, Math.PI / 4, 0] });
  b.add(gmQ(0.12, 0.025, 0.12), metall, { parent: F, p: [x, y - 0.075, z + 0.17], mat: 'detail' });
}

// === Mauern ================================================================================================================
// Wehrgang zwischen den Brüstungen: Bohlen (3), Platten mit Eisenrost (4), heller Stein mit Goldstreifen (5), Riffelblech (6, 7)
function fwGang(b, A, st, x0, x1, y, br, v) {
  const L = x1 - x0;
  const n = Math.max(2, Math.round(L * 5));
  for (let i = 0; i < n; i++) {
    const w = L / n;
    const x = x0 + w * (i + 0.5);
    const q = (i * 5 + v * 3) % 4;
    if (st === 3) b.add(gmQ(+(w * 0.9).toFixed(3), 0.035, br), ['#a57a4a', '#96693f', '#b58a57', '#8a6038'][q], ztQ(BAU3_HOLZ, { parent: A, p: [x, y + (q % 2) * 0.008, 0], r: [0, (q - 1.5) * 0.025, 0] }));
    else if (st === 4) b.add(gmQ(+(w * 0.42).toFixed(3), 0.03, br), '#4a505a', { parent: A, p: [x, y, 0], mat: 'detail' });
    else if (st === 5) b.add(gmQ(+(w * 0.94).toFixed(3), 0.03, br), i % 2 ? '#efe6d0' : '#dccfae', { parent: A, p: [x, y, 0], mat: 'detail' });
  }
  if (st === 5) b.add(gmQ(+L.toFixed(3), 0.034, 0.05), '#2f5597', { parent: A, p: [(x0 + x1) / 2, y + 0.002, 0], mat: 'detail' });
}
// Erdsaum mit Gras und Kieseln an einem Zug
function fwFuss(b, A, x0, x1, W, v, st) {
  const L = x1 - x0;
  const m = (x0 + x1) / 2;
  for (const s of [-1, 1]) {
    const F = s > 0 ? A : ztDreh(A, Math.PI);
    b.add(fwSaum((v + (s > 0 ? 0 : 3)) % 5), FW_ERDE[0], { parent: F, p: [s * m, 0.012, W / 2 + 0.02], s: [L, 1, 0.27], mat: 'detail' });
    b.add(fwSaum((v + (s > 0 ? 1 : 4)) % 5), FW_ERDE[1], { parent: F, p: [s * m, 0.018, W / 2 + 0.02], s: [L, 1, 0.17], mat: 'detail' });
    for (let i = 0; i < 2; i++) {
      const x = s * m + (((v * 0.37 + i * 0.53 + (s > 0 ? 0.1 : 0.4)) % 1) - 0.5) * L * 0.86;
      b.add(rockGeo((v + i) % 5, 0), i ? '#a39a86' : '#8b8371', { parent: F, p: [x, 0.02, W / 2 + 0.2 + 0.07 * i], s: 0.036 + 0.014 * ((v + i) % 3), mat: 'detail' });
    }
  }
}
// Schmuck eines geraden Mauerstücks nach seiner Spielart; F0 zeigt nach außen, F1 nach innen
function fwMauer(b, M, R, va) {
  if (!fwFein() || R.kap) return;
  const S = ztStufe(R.st);
  const st = R.st;
  const v = va & 7;
  const holz = st === 1;
  const Z = ztZuege(M, R.mask);
  const W = holz ? 0.3 : S.W + 0.14;
  for (const { A, x0, x1 } of Z) fwFuss(b, A, x0, x1, W, v, st);
  const zf = (y) => (holz ? 0.13 : (S.W + 0.1 * (1 - y / S.H)) / 2);
  if (!ztGerade(R.mask)) {
    // Pfeiler: Erde ringsum, dazu Efeu, Pilze oder Blumen am Fuß
    const P = holz ? 0.17 : (S.W + 0.28) / 2;
    b.add(gmFleck(v), FW_ERDE[0], { parent: M, p: [0, 0.014, 0], s: [P + 0.24, 1, P + 0.24], r: [0, v, 0], mat: 'detail' });
    b.add(gmFleck(v + 1), FW_ERDE[1], { parent: M, p: [0, 0.021, 0], s: [P + 0.12, 1, P + 0.12], r: [0, v, 0], mat: 'detail' });
    const m = R.mask & 15;
    const frei = [[1, Math.PI / 2], [2, 0], [4, -Math.PI / 2], [8, Math.PI]].filter(([bit]) => !(m & bit)).map(([, a]) => a);
    if (!frei.length) return;
    const F = ztDreh(M, frei[v % frei.length]);
    if (holz) {
      if (v & 1) fwPilze(b, F, 0.12, 0.27, 1.1);
      else fwBlumen(b, F, -0.1, 0.3, 4, v, 0.8, 0.12);
    } else if (st <= 5) {
      if (v % 3 === 0) b.add(fwRanke(v, st === 5 ? '#e0476a' : ''), null, { parent: F, p: [0, 0, P + 0.012], s: [0.72, S.H * 1.12, 1], r: [-0.03, 0, 0], mat: 'detail' });
      else if (v % 3 === 1) fwBlumen(b, F, 0.2, P + 0.13, 5, v, 0.8, 0.14);
      else fwPilze(b, F, 0.22, P + 0.12, 1.2);
    }
    return;
  }
  if (R.dmg) return;
  const { A } = Z[0];
  const innen = va & 8;
  const F0 = innen ? ztDreh(A, Math.PI) : A;
  const F1 = innen ? A : ztDreh(A, Math.PI);
  const metall = st === 6 || st === 7;
  // an Strebepfeilern (jede dritte Kachel): außen eine Fackel über dem Pfeiler, innen Kram daneben
  if (R.pf && !holz) {
    if (st !== 5 && v % 2 === 0) ztFackel(b, F0, 0, S.H * 0.72, zf(S.H * 0.72) + 0.09, st);
    else if (!metall) fwSchild(b, F0, 0, S.H * 0.66, zf(S.H * 0.66) + 0.13, 0.34, st === 5 ? ZT_GOLD : '#c2c9d2', (ZT_WAPPEN[Math.max(3, st)] || ['#8a2730'])[0], '#f1d48a', 0);
    if (st <= 5) b.add(fwRanke(v), null, { parent: F1, p: [0.33, 0, zf(0) + 0.004], s: [0.52, S.H * 0.8, 1], r: [-0.035, 0, 0], mat: 'detail' });
    return;
  }
  // Buckelsteine lockern die Wand auf
  if (!holz && !metall && st !== 5) {
    const B = [[[-0.3, 0.46, 0.27, 0.17], [0.22, 0.86, 0.24, 0.16], [0.36, 0.36, 0.2, 0.15]], [[0.1, 0.4, 0.3, 0.17], [-0.32, 0.94, 0.22, 0.16], [0.38, 1.0, 0.18, 0.15]], [[-0.12, 0.7, 0.28, 0.18], [0.3, 0.44, 0.24, 0.16], [-0.38, 0.34, 0.18, 0.15]]];
    for (const [F, k] of [[F0, v], [F1, v + 1]]) fwBuckelwand(b, F, S, B[k % 3].filter(([, y]) => y < S.H - 0.2), zf, v);
  }
  const ranke = (F, x, w, h, bl) => b.add(fwRanke(v, bl), null, { parent: F, p: [x, 0, zf(0) + (holz ? 0 : 0.006)], s: [w, h, 1], r: [holz ? 0 : -0.036, 0, 0], mat: 'detail' });
  const zi = W / 2;
  if (metall) return fwMetallkram(b, F0, F1, S, st, v, zf);
  switch (v) {
    case 1: // Efeu außen bis zur Brüstung, innen Pilze
      ranke(F0, -0.05, 1.12, S.H * 1.12, st === 5 ? '#e0476a' : '');
      fwPilze(b, F1, 0.24, zi + 0.13, 1.2);
      break;
    case 2: // innen Fass und Kisten, außen ein Schild
      fwFass(b, F1, -0.27, zi + 0.13, 0.62);
      fwKiste(b, F1, 0.1, zi + 0.14, 0.24, 0.2);
      fwKiste(b, F1, 0.1, zi + 0.13, 0.17, 0.7, 0.225);
      if (st > 1) fwSchild(b, F0, 0.06, S.H * 0.62, zf(S.H * 0.62) + 0.035, 0.36, st === 5 ? ZT_GOLD : '#c2c9d2', (ZT_WAPPEN[Math.max(3, st)] || ['#8a2730'])[0], '#f1d48a', 0.04);
      break;
    case 3: // Riss, herausgefallene Steine, Pilze
      if (!holz) {
        fwRiss(b, F0, [[0.2, S.H - 0.06], [0.1, S.H * 0.76], [0.19, S.H * 0.6], [0.07, S.H * 0.42], [0.12, S.H * 0.3]], zf(S.H * 0.6) + 0.004);
        fwRiss(b, F0, [[0.19, S.H * 0.6], [0.31, S.H * 0.5], [0.3, S.H * 0.4]], zf(S.H * 0.5) + 0.004);
        for (const [x, z, s] of [[0.14, 0.16, 0.13], [0.3, 0.1, 0.09], [0.02, 0.09, 0.075]]) b.add(fwStein((v + (x * 50 | 0)) % 6), S.s, ztQ(BAU3_STATUE, { parent: F0, p: [x, s * 0.36, zi + z], s: [s * 1.2, s * 0.85, s], r: [0.1, x * 9, 0.06] }));
      } else {
        // zwei Bretter über einen Spalt genagelt
        for (const [y, r] of [[0.62, 0.06], [0.82, -0.05]]) b.add(gmQ(0.56, 0.12, 0.035), ZT_HOLZ_HELL, ztQ(BAU3_BALKEN, { parent: F0, p: [0.05, y, 0.15], r: [0, 0, r] }));
      }
      fwPilze(b, F1, -0.28, zi + 0.13, 1.1, '#b8753a');
      break;
    case 4: // außen Fackel, innen Speere
      if (!holz) ztFackel(b, F0, 0.24, S.H * 0.6, zf(S.H * 0.6), st);
      fwSpeere(b, F1, -0.12, zf(0.6) + 0.06, holz ? 1.05 : 1.12);
      break;
    case 5: // Blumen am Fuß, innen ein schmaler Efeu
      fwBlumen(b, F0, 0.18, zi + 0.16, 6, v + st, 0.85, 0.17);
      if (!holz) ranke(F1, 0.18, 0.66, S.H * 0.74, '');
      else fwSack(b, F1, 0.2, zi + 0.12, 0.8, 0.4);
      break;
    case 6: // innen eine Leiter, außen stecken Pfeile
      if (!holz) fwLeiter(b, F1, 0.14, zf(0) + 0.24, S.H + 0.24, -0.17);
      fwPfeile(b, F0, [[-0.24, 0.92, zf(0.9) - 0.03, -0.25, 0.3], [0.05, 0.62, zf(0.6) - 0.03, -0.4, -0.2], [0.28, 1.04, zf(1) - 0.03, -0.18, 0.1]]);
      break;
    case 7: // hängende Ranke mit Blüten, innen Steine auf Vorrat
      if (!holz) b.add(fwRanke(v, st === 5 ? '#f3a9bd' : '#f4eef8', 0, true), null, { parent: F0, p: [0.02, S.H * 0.42, zf(S.H) + 0.03], s: [1.0, S.H * 0.66, 1], mat: 'detail' });
      fwHaufen(b, F1, 0.05, zi + 0.14, 1.15, st === 1 ? ZT_MAUER[2] : S, v);
      break;
    default: // ruhiges Stück: nur Moos auf dem Gesims
      if (!holz) for (const [F, x] of [[F0, 0.22], [F1, -0.2]]) fwMoos(b, F, x, S.H + 0.08, zf(S.H) + 0.02, 0.17, 0.055, v + 1, 0.07);
      break;
  }
  return undefined;
}
// Eisen- und Stahlmauern: statt Bewuchs Rohre, Lampen, Fässer und angelehnte Platten
function fwMetallkram(b, F0, F1, S, st, v, zf) {
  const c = st === 6 ? '#6a4a38' : '#dfe8f0';
  const licht = st === 6 ? '#ffb04a' : '#9fe4ff';
  const z = zf(0.8);
  const rohr = (F, y, x0, x1) => ztStab(b, F, [x0, y, z + 0.1], [x1, y, z + 0.1], 0.035, st === 6 ? '#8a5a40' : '#a9bacb', { seg: 7, o: { mat: 'detail' } });
  if (v === 1 || v === 5) {
    // Rohrleitung mit Schellen und Handrad
    rohr(F0, 0.5, -0.504, 0.504);
    for (const x of [-0.34, 0.34]) b.add(gmQ(0.06, 0.11, 0.13), S.d, { parent: F0, p: [x, 0.5, z + 0.07], mat: 'detail' });
    b.add(torus3(0.085, 0.018, Math.PI * 2, 4, 10), st === 6 ? '#b8402a' : '#2c66ac', { parent: F0, p: [0.02, 0.5, z + 0.2], mat: 'detail' });
    b.add(gmQ(0.03, 0.03, 0.14), S.d, { parent: F0, p: [0.02, 0.5, z + 0.14], mat: 'detail' });
  } else if (v === 2 || v === 6) {
    fwFass(b, F1, -0.25, zf(0) + 0.2, 0.62);
    fwFass(b, F1, 0.05, zf(0) + 0.22, 0.56);
    b.add(gmQ(0.4, 0.5, 0.04), c, ztQ(S.t, { parent: F0, p: [0.1, 0.42, zf(0.4) + 0.1], r: [-0.16, 0, 0.05] }));
  } else if (v === 3 || v === 7) {
    // Lampe im Käfig
    b.add(gmQ(0.2, 0.3, 0.06), S.d, { parent: F0, p: [0, 0.96, z + 0.03] });
    b.add(gmQ(0.12, 0.2, 0.07), licht, { parent: F0, p: [0, 0.96, z + 0.05], mat: 'glow' });
    for (const x of [-0.045, 0.045]) b.add(gmQ(0.016, 0.24, 0.02), S.d, { parent: F0, p: [x, 0.96, z + 0.095], mat: 'detail' });
    fwKiste(b, F1, 0.1, zf(0) + 0.22, 0.26, 0.3);
  } else {
    // aufgeschraubte Flickplatte
    b.add(gmQ(0.36, 0.3, 0.03), c, ztQ(st === 6 ? BAU3_ROSTBLECH : S.t, { parent: F0, p: [-0.1, 0.78, z + 0.02], r: [0, 0, 0.07] }));
    for (const [x, y] of [[-0.24, 0.66], [0.05, 0.68], [-0.26, 0.9], [0.03, 0.92]]) b.add(gmQ(0.035, 0.035, 0.03), S.h, { parent: F0, p: [x, y, z + 0.045], mat: 'detail' });
  }
}

// === Tore ==================================================================================================================
// Trampelpfad durchs Tor: zwei Töne und Fahrspuren
function fwPfad(b, M, rx, rz, v) {
  b.add(gmFleck(v), FW_ERDE[0], { parent: M, p: [0, 0.013, 0], s: [rx, 1, rz], mat: 'detail' });
  b.add(gmFleck(v + 2), FW_ERDE[1], { parent: M, p: [0.04, 0.019, 0], s: [rx * 0.68, 1, rz * 0.8], mat: 'detail' });
}
function fwTor(b, M, R, va) {
  if (!fwFein() || !R.gross) return;
  const st = R.st;
  const v = va & 7;
  const T = ZT_TH;
  const innen = va & 8;
  const F0 = innen ? ztDreh(M, Math.PI) : M;
  const F1 = innen ? M : ztDreh(M, Math.PI);
  fwPfad(b, M, 1.0, 1.3, v);
  for (const s of [-1, 1]) b.add(gmFleck(v + s), FW_ERDE[0], { parent: M, p: [s * 1.2, 0.012, 0], s: [0.62, 1, 0.82], mat: 'detail' });
  for (const [x, z, k] of [[0.82, 0.86, 0], [-0.74, 0.98, 1], [0.7, -0.94, 2], [-0.86, -0.82, 3], [0.3, 1.12, 4]]) b.add(rockGeo((k + v) % 5, 0), k % 2 ? '#a39a86' : '#8b8371', { parent: M, p: [x, 0.02, z], s: 0.04 + 0.012 * (k % 3), mat: 'detail' });
  if (R.kap) return;
  if (st === 1) {
    // Holztor: Laterne am Balken, Heu, Fass und Sack, eine Ranke am Pfosten
    if (!R.dmg) fwLaterne(b, F0, 0.62, 1.94, 0.36);
    fwFass(b, F1, -1.18, 0.66, 0.72);
    fwSack(b, F1, -0.86, 0.72, 0.85, 0.5);
    b.add(fwRanke(v), null, { parent: F0, p: [1.24, 0, 0.43], s: [0.7, 1.35, 1], mat: 'detail' });
    fwPilze(b, F0, -1.02, 0.62, 1.2);
    fwBlumen(b, F0, 1.42, 0.62, 5, v, 0.85, 0.12);
    return;
  }
  const metall = st === 6 || st === 7;
  const Db = ztStufe(st).W + 0.14;
  // Laterne an der Kette mitten im Bogen
  const licht = st === 8 ? '#d8b4ff' : st === 7 ? '#bfeaff' : '#ffd27a';
  for (let k = 0; k < 3; k++) b.add(gmQ(k % 2 ? 0.012 : 0.032, 0.05, k % 2 ? 0.032 : 0.012), '#35322f', { parent: M, p: [0, 2.19 - k * 0.045, 0], mat: 'detail' });
  b.add(cyl3(0.02, 0.12, 0.08, 6), '#35322f', { parent: M, p: [0, 2.03, 0] });
  b.add(cyl3(0.085, 0.07, 0.15, 6), licht, { parent: M, p: [0, 1.92, 0], mat: 'glow' });
  b.add(cyl3(0.095, 0.075, 0.03, 6), '#35322f', { parent: M, p: [0, 1.835, 0], mat: 'detail' });
  if (R.dmg) return;
  if (!metall) {
    const bl = st === 5 ? '#e0476a' : st === 8 ? '#e9c8ff' : '';
    // Ranken an den äußeren Ecken: vorn links hoch hinauf, rechts nur am Fuß; über dem Bogen hängt Grün
    const s = v & 1 ? 1 : -1;
    b.add(fwRanke(v, bl), null, { parent: F0, p: [s * 1.36, 0, 0.525], s: [0.62, 2.0, 1], r: [-0.014, 0, 0], mat: 'detail' });
    b.add(fwRanke(v + 1, bl), null, { parent: F0, p: [-s * 1.38, 0, 0.525], s: [0.5, 0.95, 1], r: [-0.014, 0, 0], mat: 'detail' });
    b.add(fwRanke(v + 2, bl), null, { parent: F1, p: [s * 1.34, 0, 0.525], s: [0.6, 1.4, 1], r: [-0.014, 0, 0], mat: 'detail' });
    if (st !== 4) b.add(fwRanke(v + 3, bl || '#f4eef8', 0, true), null, { parent: F0, p: [s * 0.42, 2.12, Db / 2 + 0.05], s: [0.8, 0.5, 1], mat: 'detail' });
    for (const [x, z] of [[-1.42, 0.5], [0.98, -0.52], [1.4, 0.52]]) fwMoos(b, M, x, T.H + 0.09, z, 0.15, 0.06, v + (x * 3 | 0), 0.08);
  }
  // innen: Fässer, Kisten und Speere der Wache; außen Blumen oder Pilze am Turmfuß
  fwFass(b, F1, -1.3, 0.76, 0.72);
  fwKiste(b, F1, -0.98, 0.76, 0.28, 0.3);
  fwKiste(b, F1, -0.98, 0.74, 0.19, 0.9, 0.26);
  fwSpeere(b, F1, 1.2, 0.6, 1.2);
  if (metall) return;
  fwBlumen(b, F0, -1.08, 0.72, 6, v, 0.85, 0.15);
  fwPilze(b, F0, 1.02, 0.7, 1.2);
}

// === Türme =================================================================================================================
// Kram am Fuß eines Turms auf den Ecken zu den Nachbarkacheln (E: Ecke 0–3), Bewuchs am Schaft, Laterne neben der Tür
function fwTurm(b, M, R, va) {
  if (!fwFein() || R.ai === 3) return;
  const st = R.st;
  const v = va & 7;
  const ai = R.ai;
  const E = [[-0.74, 0.7], [0.74, 0.7], [0.74, -0.7], [-0.74, -0.7]];
  const w = (i) => E[(i + (v & 3)) & 3];
  const boden = ai === 1 ? ['#dfeef8', '#f6fbff'] : ai === 2 || ai === 6 ? ['#5a4a3a', '#3a302a'] : ai === 7 ? ['#5d5470', '#463c5a'] : FW_ERDE;
  b.add(gmFleck(v), boden[0], { parent: M, p: [0, 0.013, 0.04], s: [0.98, 1, 0.94], r: [0, v, 0], mat: 'detail' });
  b.add(gmFleck(v + 1), boden[1], { parent: M, p: [0, 0.02, 0.03], s: [0.8, 1, 0.78], r: [0, v, 0], mat: 'detail' });
  if (R.kap) return;
  if (ai > 3) return tnFein(b, M, ai, st, v, E);
  const [x0, z0] = E[0];
  const [x1, z1] = E[1];
  if (ai === 0) {
    // Pfeilturm: Fass voller Pfeile, Zielscheibe, Kiste, ab Stufe 2 Ranken und Laterne
    fwFass(b, M, x1, z1, 0.68);
    for (const [dx, dz, a, c] of [[0, 0, 0.1, 0.05], [0.05, 0.03, 0.2, -0.16], [-0.05, 0.04, 0.12, 0.2], [0.03, -0.05, -0.14, -0.1], [-0.04, -0.03, -0.1, 0.16]]) {
      const Q = ztLage(M, [x1 + dx, 0.3, z1 + dz], [a, 0, c]);
      b.add(gmQ(0.018, 0.32, 0.018), '#c39a62', { parent: Q, p: [0, 0.16, 0], mat: 'detail' });
      b.add(gmQ(0.052, 0.075, 0.008), dx > 0 ? '#c8452f' : '#efe6d2', { parent: Q, p: [0, 0.3, 0], mat: 'detail' });
      b.add(gmQ(0.008, 0.075, 0.052), dx > 0 ? '#c8452f' : '#efe6d2', { parent: Q, p: [0, 0.3, 0], mat: 'detail' });
    }
    // Zielscheibe aus Stroh auf einem Bock
    const Z = ztLage(M, [x0 - 0.04, 0, z0], [0, -0.45, 0]);
    for (const s of [-1, 1]) ztStab(b, Z, [s * 0.16, 0, 0.06], [s * 0.06, 0.62, -0.05], 0.022, ZT_HOLZ[1], { kant: true, o: { mat: 'detail' } });
    ztStab(b, Z, [0, 0, -0.24], [0, 0.6, -0.06], 0.022, ZT_HOLZ[2], { kant: true, o: { mat: 'detail' } });
    const S = ztLage(Z, [0, 0.4, 0.02], [Math.PI / 2 - 0.16, 0, 0]);
    b.add(cyl3(0.21, 0.21, 0.08, 14), '#d9b768', ztQ(BAU3_STROH, { parent: S }));
    for (const [r, c, h] of [[0.18, '#f4eedd', 0.088], [0.13, '#c23a2c', 0.094], [0.078, '#f4eedd', 0.1], [0.036, '#e0b03a', 0.106]]) b.add(cyl3(r, r, h, 12), c, { parent: S, mat: 'detail' });
    const P = ztLage(Z, [0.05, 0.43, 0.06], [-0.3, 0.2, 0]);
    b.add(gmQ(0.016, 0.016, 0.26), '#c39a62', { parent: P, p: [0, 0, 0.13], mat: 'detail' });
    b.add(gmQ(0.06, 0.006, 0.07), '#c8452f', { parent: P, p: [0, 0, 0.24], mat: 'detail' });
    if (st > 1) {
      const [x, z] = E[2];
      fwKiste(b, M, x, z, 0.3, 0.35);
      fwKiste(b, M, x - 0.03, z + 0.02, 0.2, 0.9, 0.28);
    } else fwSack(b, M, E[2][0], E[2][1], 0.95, 0.5);
    const bl = st === 5 ? '#e0476a' : st === 3 && v & 1 ? '#f4eef8' : '';
    if (st === 2) {
      for (const [a, hh, k] of [[0.72, 1.25, 0], [-0.95, 0.85, 1], [2.6, 1.3, 2]]) b.add(fwRanke((v + k) & 7, bl, 0.485), null, { parent: ztDreh(M, a), p: [0, 0.02, 0.487], s: [0.95, hh, 1], r: [-0.035, 0, 0], mat: 'detail' });
    } else if (st > 2) {
      const H = ZT_PH[0][st];
      const nei = -Math.atan2(0.1, H);
      const s = v & 1 ? 1 : -1;
      for (const [a, x, hh, b2, k] of [[0, s * 0.33, H * 0.52, 0.42, 0], [Math.PI / 2, -0.12, H * 0.6, 0.9, 1], [-Math.PI / 2, 0.14, H * 0.42, 0.8, 2], [Math.PI, 0.1, H * 0.55, 0.9, 3]]) b.add(fwRanke((v + k) & 7, bl), null, { parent: ztDreh(M, a), p: [x, 0, 0.512], s: [b2, hh, 1], r: [nei, 0, 0], mat: 'detail' });
      fwLaterne(b, M, -s * 0.33, 0.78, 0.47, '#35322f');
    }
    if (st === 1) fwBlumen(b, M, E[3][0], E[3][1], 5, v, 0.85, 0.13);
    else fwPilze(b, M, E[3][0], E[3][1], 1.3);
  } else if (ai === 1) {
    // Frostturm: Schneehaufen, Eisblöcke in einer Kiste, blaue Laterne auf einem Pfahl, Schneemann ab Stufe 2
    for (const [x, z, g, k] of [[0.3, 0.72, 0.24, 0], [-0.5, 0.6, 0.2, 1], [-0.68, -0.3, 0.22, 2], [0.62, -0.5, 0.26, 3]]) b.add(gmNarbe(k), '#f6fbff', { parent: M, p: [x, 0.07, z], s: [g, 0.1, g * 0.7], r: [0, k + v, 0], mat: 'detail', shade: 0.12 });
    fwKiste(b, M, x1, z1, 0.3, 0.3);
    for (const [dx, y, dz, r, c] of [[-0.05, 0.33, 0.03, 0.4, '#bfeaff'], [0.07, 0.32, -0.04, 1.1, '#9fdcff'], [0, 0.43, -0.01, 0.8, '#dff5ff']]) b.add(fwStein(3), c, { parent: M, p: [x1 + dx, y, z1 + dz], s: 0.13, r: [0.1, r, 0.08], shine: 0.7 });
    if (st >= 2) {
      const [x, z] = E[0];
      const Q = ztLage(M, [x, 0, z], [0, -0.4, 0]);
      for (const [y, r] of [[0.13, 0.17], [0.34, 0.125], [0.51, 0.09]]) b.add(sphere3(1, 9, 7), '#f6fbff', { parent: Q, p: [0, y, 0], s: [r, r * 0.92, r], shade: 0.16 });
      b.add(horn3(0.13, 0.022, 5), '#f08a2c', { parent: Q, p: [0, 0.515, 0.08], r: [Math.PI / 2, 0, 0], mat: 'detail' });
      for (const s of [-1, 1]) {
        b.add(gmQ(0.022, 0.024, 0.014), '#22262e', { parent: Q, p: [s * 0.034, 0.545, 0.082], mat: 'detail' });
        ztStab(b, Q, [s * 0.1, 0.37, 0], [s * 0.26, 0.47, 0.05], 0.012, '#5a3f28', { kant: true, o: { mat: 'detail' } });
      }
      b.add(torus3(0.088, 0.026, Math.PI * 2, 5, 12), '#2f62b4', { parent: Q, p: [0, 0.435, 0], r: [Math.PI / 2, 0, 0], mat: 'detail' });
      b.add(gmQ(0.05, 0.13, 0.02), '#2f62b4', { parent: Q, p: [0.06, 0.37, 0.115], r: [0.1, 0, 0.2], mat: 'detail' });
      for (const y of [0.3, 0.36]) b.add(gmQ(0.022, 0.022, 0.014), '#22262e', { parent: Q, p: [0, y, 0.122], mat: 'detail' });
      // seit 16.70 trägt er ab Form 4 eine Krone: erst aus Eis, zuletzt aus Gold
      if (st > 3) {
        if (st > 4) b.add(cyl3(0.066, 0.066, 0.035, 9), ZT_GOLD, { parent: Q, p: [0, 0.6, 0], mat: 'detail' });
        for (const [px, pz, a] of ztKreis(5, 0.058)) b.add(ztSpitze(0.04, 0.02, st > 4 ? 0.075 : 0.11), st > 4 ? '#ffe08a' : '#8fdcff', { parent: Q, p: [px, st > 4 ? 0.61 : 0.575, pz], r: [0.12, a, 0], mat: st > 4 ? 'detail' : 'glow' });
      }
    }
    if (st > 2) {
      // Kristalle an der freien Ecke
      const K = kristallPal3(...ZT_EIS);
      for (const [dx, dz, r, h, n, a] of [[0, 0, 0.085, 0.3, 0.06, 0.4], [0.12, 0.04, 0.06, 0.16, 0.42, 1.5], [-0.09, 0.08, 0.055, 0.14, 0.45, -0.8], [0.01, -0.12, 0.05, 0.12, 0.5, 3]]) kristall3(b, ztLage(M, [E[3][0] + dx, 0, E[3][1] + dz], [n, a, 0]), r, h, K, { v: (a * 10) & 3, tip: 2, lod: 1 });
    }
    const [x, z] = E[2];
    ztStab(b, M, [x, 0, z], [x, 0.98, z], 0.028, '#5b6b80', { kant: true });
    fwLaterne(b, ztLage(M, [x, 0.78, z], [0, -Math.PI * 0.75, 0]), 0, 0, 0.02, '#4a586a', '#a8ecff');
  } else {
    // Feuerturm: Kohlehaufen mit Glut, Loren-Kiste voll Kohle, Schaufel. Seit 16.70 bei Form 1 gestapelte Scheite mit
    // Hackklotz und Beil, bei Form 5 zwei goldene Feuerschalen
    if (st === 1) {
      for (const [dx, y] of [[-0.17, 0.055], [-0.03, 0.055], [0.11, 0.055], [-0.1, 0.155], [0.04, 0.155], [-0.03, 0.25]]) {
        const l = 0.17 + 0.02 * ((dx * 100) & 1);
        ztStab(b, M, [x0 + dx, y, z0 - l], [x0 + dx + 0.01, y, z0 + l * 0.8], 0.058, ZT_HOLZ[(y * 40 + dx * 30) & 3], { seg: 7 });
        b.add(cyl3(0.045, 0.045, 0.012, 7), ZT_HOLZ_HELL, { parent: M, p: [x0 + dx + 0.01, y, z0 + l * 0.8], r: [Math.PI / 2, 0, 0], mat: 'detail' });
      }
      b.add(cyl3(0.12, 0.135, 0.2, 9), ZT_HOLZ[1], ztQ(BAU3_HOLZ, { parent: M, p: [x1 - 0.02, 0.1, z1], top: ZT_HOLZ_HELL, topK: 0.9 }));
      ztStab(b, M, [x1 + 0.01, 0.24, z1 + 0.01], [x1 + 0.2, 0.44, z1 + 0.1], 0.015, '#8a6440', { kant: true, o: { mat: 'detail' } });
      b.add(gmQ(0.03, 0.12, 0.1), '#aab2bc', { parent: ztLage(M, [x1 + 0.01, 0.23, z1 + 0.005], [0, -0.45, -0.75]), mat: 'detail', shine: 0.6 });
      for (const [dx, dz, a] of [[0.2, -0.12, 0.6], [-0.2, 0.02, 2.2]]) ztStab(b, M, [x1 + dx - 0.07 * Math.cos(a), 0.035, z1 + dz - 0.07 * Math.sin(a)], [x1 + dx + 0.07 * Math.cos(a), 0.04, z1 + dz + 0.07 * Math.sin(a)], 0.032, ZT_HOLZ_HELL, { seg: 5, o: { mat: 'detail' } });
      fwFass(b, M, E[2][0], E[2][1], 0.66);
      for (const s of [-1, 1]) ztFackel(b, M, s * 0.3, 0.42, 0.46, st);
      return;
    }
    if (st === 5) {
      for (const [i, x] of [x0 + 0.06, x1 - 0.06].entries()) {
        for (const [px, pz] of ztKreis(3, 1, i * 0.5)) ztStab(b, M, [x + px * 0.13, 0, z0 + pz * 0.13], [x + px * 0.03, 0.32, z0 + pz * 0.03], 0.016, ZT_GOLD, { seg: 5, o: { shine: 0.75 } });
        b.add(lathe3('ztbeck', [[0.05, 0], [0.12, 0.05], [0.15, 0.13], [0.125, 0.13], [0.1, 0.07]], 9), ZT_GOLD, { parent: M, p: [x, 0.3, z0], shine: 0.75 });
        b.add(cyl3(0.12, 0.12, 0.02, 9), '#ff8a26', { parent: M, p: [x, 0.4, z0], mat: 'glow' });
        ztFeuerchen(b, M, [x, 0.39, z0], 0.36, i + v);
      }
      fwFass(b, M, E[2][0], E[2][1], 0.66);
      return;
    }
    for (const [dx, y, dz, g, k] of [[0, 0.07, 0, 0.17, 0], [0.16, 0.05, 0.04, 0.12, 1], [-0.14, 0.05, 0.05, 0.13, 2], [0.02, 0.17, -0.02, 0.12, 3], [0.06, 0.05, 0.16, 0.1, 4]]) b.add(rockGeo(k, 0), k % 2 ? '#3a3533' : '#2a2626', ztQ(BAU3_STATUE, { parent: M, p: [x0 + dx, y, z0 + dz], s: g, r: [k, k * 2, 0] }));
    for (const [dx, y, dz] of [[0.07, 0.13, 0.1], [-0.07, 0.15, 0.06], [0.02, 0.07, 0.2]]) b.add(rockGeo(1, 0), '#ff8a2c', { parent: M, p: [x0 + dx, y, z0 + dz], s: 0.045, mat: 'glow' });
    ztStab(b, M, [x0 + 0.26, 0.02, z0 + 0.2], [x0 + 0.06, 0.72, z0 - 0.06], 0.018, '#8a6440', { kant: true, o: { mat: 'detail' } });
    b.add(ztKante(0.15, 0.17, 0.02), '#8d959f', { parent: ztLage(M, [x0 + 0.27, 0.07, z0 + 0.215], [-0.35, 0.3, 0.28]), shine: 0.5 });
    fwKiste(b, M, x1, z1, 0.32, 0.25);
    for (const [dx, dz, k] of [[-0.07, 0.04, 0], [0.07, 0.02, 1], [0, -0.07, 2]]) b.add(rockGeo(k, 0), '#2a2626', { parent: M, p: [x1 + dx, 0.31, z1 + dz], s: 0.085, r: [k, k, 0] });
    b.add(rockGeo(2, 0), '#ff9a3c', { parent: M, p: [x1 + 0.02, 0.35, z1 + 0.05], s: 0.04, mat: 'glow' });
    fwFass(b, M, E[2][0], E[2][1], 0.66);
    if (st < 3) for (const s of [-1, 1]) ztFackel(b, M, s * 0.3, 0.42, 0.46, st);
    // Obsidian bricht neben dem Turm aus dem Boden
    if (st === 4) for (const [dx, dz, g, h, n, a] of [[0, 0, 0.1, 0.44, 0.1, 0], [0.12, 0.05, 0.075, 0.28, 0.4, 1.2], [-0.1, 0.07, 0.07, 0.24, 0.45, -0.9]]) ztZacken(b, ztLage(M, [E[3][0] + dx, 0, E[3][1] + dz], [n, a, 0]), g, h, ztObsidian(), (a * 2) & 3, 5);
  }
}

// === Boden =================================================================================================================
// Flache Vorlagen für die Wiese: Gänseblümchen, Blütenblätter (von den rosa Bäumen am Waldrand), Laub, Zweige
const fwWiese = (art, v) => geo3('fww' + art + v, () => {
  const rnd = mulberry32(500 + v * 29 + art.length * 7);
  const T = [];
  const O = [0, 1, 0.12];
  if (art === 'gaense' || art === 'butter') {
    const blatt = art === 'gaense' ? ['#fbf7ee', '#f2e8e4'] : ['#f6d04a', '#eebb30'];
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4 + rnd();
      const r = 0.1 + Math.sqrt(i / 8) * 0.34;
      const [x, z, y, g] = [Math.cos(a) * r, Math.sin(a) * r * 0.9, 0.05 + rnd() * 0.05, 0.036 + rnd() * 0.014];
      const kip = [(rnd() - 0.5) * 0.02, (rnd() - 0.5) * 0.02];
      for (let k = 0; k < 6; k++) {
        const [p, q] = [k * 1.047 + a, k * 1.047 + a + 0.86];
        T.push([[x, y, z], [x + Math.cos(q) * g, y + 0.004 + kip[0], z + Math.sin(q) * g], [x + Math.cos(p) * g, y + 0.004 + kip[1], z + Math.sin(p) * g], O, O, O, blatt[k & 1]]);
      }
      const m = g * 0.4;
      T.push([[x - m, y + 0.009, z], [x, y + 0.009, z + m], [x + m, y + 0.009, z], O, O, O, art === 'gaense' ? '#f0b52c' : '#c98a1c'], [[x - m, y + 0.009, z], [x + m, y + 0.009, z], [x, y + 0.009, z - m], O, O, O, art === 'gaense' ? '#f0b52c' : '#c98a1c']);
      T.push([[x - 0.006, 0, z], [x + 0.006, 0, z], [x, y, z], [0, 0.4, 1], [0, 0.4, 1], [0, 0.4, 1], '#4f8f3a']);
      // Rosette am Boden
      for (const b of [0.4, 2.5, 4.6]) T.push([[x, 0.012, z], [x + Math.cos(a + b + 0.3) * 0.05, 0.02, z + Math.sin(a + b + 0.3) * 0.05], [x + Math.cos(a + b - 0.3) * 0.05, 0.02, z + Math.sin(a + b - 0.3) * 0.05], O, O, O, '#4a8a36']);
    }
  } else {
    const F = art === 'bluete' ? ['#f6b6cc', '#ee93b2', '#fbd3e0'] : ['#c98a3c', '#a8632c', '#d9ae4e', '#8a5a30'];
    const n = art === 'bluete' ? 11 : 7;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + rnd();
      const r = Math.sqrt((i + 0.4) / n) * 0.46;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      const g = (art === 'bluete' ? 0.032 : 0.06) * (0.8 + rnd() * 0.5);
      const w = rnd() * 6.28;
      const p = (l, m, y) => [x + Math.cos(w) * l * g - Math.sin(w) * m * g, y, z + Math.sin(w) * l * g + Math.cos(w) * m * g];
      const [v0, v1, v2, v3] = [p(-1, 0, 0.012), p(0, 0.6, 0.024), p(1, 0, 0.014), p(0, -0.6, 0.026)];
      T.push([v0, v1, v2, O, O, O, F[i % F.length]], [v0, v2, v3, O, O, O, darker(F[i % F.length], 0.08)]);
    }
  }
  return fwNetz(T, true);
});
const tplWiese = (art, v) => bakeTemplate(`fww:${art}${v}`, (b) => b.add(fwWiese(art, v), null, { mat: 'detail' }));
// Auf dem eigenen Grundstück liegt mehr auf der Wiese als draußen: Gänseblümchen und Butterblumen in Flecken, Blütenblätter
// und Laub zum Waldrand hin, dazu niedriges Gras in den Lücken (objectJob, drei-welt.js; „Niedrig“ ohne)
function fwBoden3(b, x, y, h, g) {
  if (!GRASS3[g] || g === GROUND.PATH) return;
  // nicht rund ums Haus (dort liegt der Erdsaum)
  for (const H of game.world.houses) if (H.look && H.look.stufe && x >= H.x - 1 && x <= H.x + H.w && y >= H.y - 1 && y <= H.y + H.h) return;
  const m = fwMisch(x + 13, y - 7);
  const u = (m & 1023) / 1023;
  const an = (s, k) => placeAt(x + 0.5 + (((m >> 10) & 15) / 15 - 0.5) * 0.5, y + 0.5 + (((m >> 14) & 15) / 15 - 0.5) * 0.5, ((m >> k) & 63) / 10, s);
  const blumen = patch3(x + 57, y - 31);
  const v = (m >> 20) & 3;
  if (blumen > 0.6 && u < 0.2 + (blumen - 0.6) * 1.6) {
    b.addTemplate(tplWiese(patch3(x - 91, y + 17) > 0.6 ? 'butter' : 'gaense', v), an(0.9 + u * 0.4, 18));
    return;
  }
  if (g === GROUND.FOREST ? u < 0.16 : u < 0.035) b.addTemplate(tplWiese((m >> 22) % 3 ? 'bluete' : 'laub', v), an(1 + u, 18));
  else if (u > 0.955) b.addTemplate(tplPebble(v % 3, ZONES[ZH_ZI].id), an(0.7, 17));
  else if (u > 0.5 && g !== GROUND.FOREST) b.addTemplate(tplTuft(GRASS3[g], 'short'), an(0.42 + (u - 0.5) * 0.5, 16));
}

// === Garten ================================================================================================================
// Gießkanne, Korb mit Ernte, Blumentopf, Strohhut, Vogel, Schnecke
function fwKanne(b, M, x, z, g, r, f) {
  const Q = ztLage(M, [x, 0, z], [0, r, 0]);
  const D = (geo, c, o) => b.add(geo, c, Object.assign({ parent: Q, mat: 'detail', shine: 0.5 }, o));
  b.add(cyl3(0.1, 0.125, 0.21, 9), f, { parent: Q, p: [0, 0.105 * g, 0], s: g, shade: 0.3, shine: 0.5 });
  for (const y of [0.03, 0.15]) D(cyl3(0.128 - y * 0.12, 0.13 - y * 0.12, 0.018, 9), lighter(f, 0.18), { p: [0, y * g, 0], s: g });
  D(cyl3(0.088, 0.088, 0.012, 9), '#6fc0ea', { p: [0, 0.206 * g, 0], s: g });
  ztStab(b, Q, [0.09 * g, 0.05 * g, 0], [0.27 * g, 0.25 * g, 0], 0.018 * g, lighter(f, 0.05), { o: { mat: 'detail' } });
  D(cyl3(0.05, 0.022, 0.05, 7), lighter(f, 0.2), { p: [0.285 * g, 0.268 * g, 0], r: [0, 0, -0.85], s: g });
  D(torus3(0.09, 0.013, Math.PI, 4, 8), darker(f, 0.15), { p: [0, 0.2 * g, 0], s: [g, g * 1.15, g] });
  D(torus3(0.065, 0.013, Math.PI * 1.1, 4, 7), darker(f, 0.15), { p: [-0.11 * g, 0.12 * g, 0], r: [0, 0, Math.PI / 2], s: g });
}
function fwKorb(b, M, x, z, g, r, F) {
  const Q = ztLage(M, [x, 0, z], [0, r, 0]);
  b.add(lathe3('fwkorb', [[0.11, 0], [0.15, 0.13], [0.165, 0.15], [0.14, 0.15], [0.13, 0.12], [0, 0.12]], 9), '#b98a4e', ztQ(BAU3_STROH, { parent: Q, s: g, shade: 0.25 }));
  b.add(torus3(0.155, 0.017, Math.PI * 2, 4, 10), '#8f6536', { parent: Q, p: [0, 0.148 * g, 0], r: [Math.PI / 2, 0, 0], s: g, mat: 'detail' });
  b.add(torus3(0.145, 0.013, Math.PI, 4, 9), '#8f6536', { parent: Q, p: [0, 0.14 * g, 0], s: [g, g * 1.1, g], mat: 'detail' });
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4;
    const q = i ? 0.075 : 0;
    b.add(sphere3(0.05, 6, 5), F[i % F.length], { parent: Q, p: [Math.cos(a) * q * g, (0.155 + (i ? 0 : 0.035)) * g, Math.sin(a) * q * g], s: g, mat: 'detail', top: lighter(F[i % F.length], 0.2), topK: 0.5 });
  }
}
function fwTopf(b, M, x, z, g, v, liegt) {
  const Q = liegt ? ztLage(M, [x, 0.095 * g, z], [0, v, Math.PI / 2]).multiply(new THREE.Matrix4().makeTranslation(0, -0.08 * g, 0)) : ztLage(M, [x, 0, z], [0, v, 0]);
  b.add(lathe3('fwtopf', [[0.06, 0], [0.085, 0.13], [0.1, 0.13], [0.1, 0.17], [0.08, 0.17], [0, 0.15]], 9), '#c0693f', { parent: Q, s: g, shade: 0.3 });
  if (liegt) b.add(gmFleck(v), '#5a3d26', { parent: M, p: [x - 0.16 * g, 0.014, z + 0.03], s: [0.13 * g, 1, 0.09 * g], mat: 'detail' });
  else b.add(fwBusch(v & 3), null, { parent: Q, p: [0, 0.23 * g, 0], s: 0.1 * g, mat: 'detail' });
}
function fwHut(b, M, x, y, z, r) {
  const Q = ztLage(M, [x, y, z], [0.1, r, -0.14]);
  b.add(lathe3('fwhut', [[0.19, 0], [0.185, 0.014], [0.095, 0.026], [0.088, 0.1], [0.055, 0.125], [0, 0.128]], 11), '#e0bd66', ztQ(BAU3_STROH, { parent: Q }));
  b.add(cyl3(0.094, 0.098, 0.03, 11), '#b03a34', { parent: Q, p: [0, 0.045, 0], mat: 'detail' });
}
function fwVogel(b, M, x, y, z, r, f, brust) {
  const Q = ztLage(M, [x, y, z], [0, r, 0]);
  const D = (geo, c, o) => b.add(geo, c, Object.assign({ parent: Q, mat: 'detail' }, o));
  D(sphere3(0.06, 8, 6), f, { p: [0, 0.07, 0], s: [0.85, 0.85, 1.2], top: darker(f, 0.1), topK: 0.5 });
  D(sphere3(0.045, 7, 6), brust, { p: [0, 0.062, 0.034] });
  D(sphere3(0.043, 8, 6), f, { p: [0, 0.133, 0.035] });
  D(ztSpitze(0.018, 0.016, 0.04), '#e8a33a', { p: [0, 0.13, 0.075], r: [Math.PI / 2, 0, 0] });
  for (const s of [-1, 1]) {
    D(tinyBox(0.01, 0.012, 0.012), '#1d1a1a', { p: [s * 0.034, 0.142, 0.056] });
    D(gmQ(0.014, 0.045, 0.09), darker(f, 0.22), { p: [s * 0.05, 0.078, -0.022], r: [0.25, s * 0.15, 0] });
  }
  D(gmQ(0.045, 0.012, 0.09), darker(f, 0.25), { p: [0, 0.075, -0.09], r: [0.35, 0, 0] });
}
function fwSchnecke(b, M, x, y, z, r) {
  const Q = ztLage(M, [x, y, z], [0, r, 0]);
  b.add(sphere3(0.034, 6, 5), '#e3c79c', { parent: Q, p: [0, 0.014, 0.012], s: [0.7, 0.45, 2], mat: 'detail' });
  b.add(sphere3(0.042, 8, 6), '#c67f48', { parent: Q, p: [0, 0.052, -0.012], s: [0.75, 1, 1], mat: 'detail', top: '#e6b27c', topK: 0.5 });
  for (const s of [-1, 1]) b.add(gmQ(0.006, 0.035, 0.006), '#c9a878', { parent: Q, p: [s * 0.012, 0.04, 0.07], r: [0.3, 0, -s * 0.3], mat: 'detail' });
}
// Kleinkram je Beet (M wie in zwBeet3, Mitte des Kastens bei z = 0,25). va: 0–5 Art, +8 südlich steht schon das nächste Beet
function fwBeet(b, M, art, va) {
  if (!fwFein()) return;
  const k = va & 7;
  const vorn = !(va & 8);
  const rand = art === 'stein' ? 0.28 : art === 'edel' ? 0.3 : 0.29;
  const z = art ? 0.93 : 0.88;
  const schaufel = (x) => {
    const Q = ztLage(M, [x, 0.2, 0.42], [0.35, 0.3, 0.2]);
    b.add(ztKeil(0.09, 0.12, 0.012), '#b9c3ce', { parent: Q, p: [0, 0, 0], mat: 'detail', shine: 1 });
    b.add(cyl3(0.016, 0.02, 0.13, 6), '#b8432e', { parent: Q, p: [0, 0.13, 0], mat: 'detail' });
  };
  if (!art) {
    // nachgesetzte Bohle mit Nägeln, Moos am Pfosten, Erde auf dem Rand
    const x = [0.12, -0.3, 1.02, 0.3, -0.05, 0.2][k];
    b.add(gmQ(0.46, 0.125, 0.02), ['#c9a06a', '#8f6a45', '#bb8d58'][k % 3], ztQ(BAU3_BRETTER, { parent: M, p: [x, k % 2 ? 0.075 : 0.22, k % 2 ? 0.725 : 0.72], r: [0, 0, (k - 2.5) * 0.012] }));
    for (const s of [-1, 1]) b.add(gmQ(0.022, 0.022, 0.014), '#e6e2d6', { parent: M, p: [x + s * 0.19, k % 2 ? 0.08 : 0.225, 0.738], mat: 'detail' });
    fwMoos(b, M, k % 2 ? -1.4 : 1.4, 0.4, k % 3 ? 0.67 : -0.17, 0.075, 0.075, k, 0.03);
  }
  if (k === 0) {
    if (vorn) fwKanne(b, M, 1.0, z + 0.03, 1.05, 0.5, '#6f8fa6');
    fwVogel(b, M, 1.4, rand + 0.005, 0.2, 0.7, '#8a6248', '#e2653a');
  } else if (k === 1) {
    if (vorn) fwKorb(b, M, -0.42, z + 0.04, 1.05, 0.4, ['#d8412f', '#e8b23a', '#7fae3c']);
    if (!art) fwHut(b, M, 1.4, 0.47, 0.67, 0.6);
    schaufel(1.2);
  } else if (k === 2) {
    if (vorn) {
      fwTopf(b, M, 0.78, z, 1.05, 1, false);
      fwTopf(b, M, 1.0, z + 0.05, 0.85, 2, false);
      fwTopf(b, M, 0.52, z + 0.05, 0.9, 0.4, true);
    }
    fwSchnecke(b, M, -0.3, rand + 0.004, 0.68, 1.3);
  } else if (k === 3) {
    if (vorn) {
      fwSack(b, M, 1.05, z + 0.05, 0.78, 0.3, '#d3bb8c');
      fwPilze(b, M, -0.75, z - 0.02, 0.9);
    }
    fwVogel(b, M, -1.4, rand + 0.005, 0.3, 1.2, '#4f7fb8', '#f0d9a0');
    schaufel(-1.2);
  } else if (k === 4) {
    if (vorn) {
      fwKiste(b, M, 0.9, z + 0.06, 0.26, 0.2);
      for (const [dx, dz] of [[-0.06, -0.05], [0.07, 0.02], [-0.02, 0.08]]) b.add(fwBusch(2), null, { parent: M, p: [0.9 + dx, 0.285, z + 0.06 + dz], s: 0.055, mat: 'detail' });
    }
    if (!art) fwHut(b, M, -1.4, 0.47, -0.17, -0.5);
    fwSchnecke(b, M, 0.55, rand + 0.004, 0.68, -1.1);
  } else {
    if (vorn) {
      fwKanne(b, M, -0.55, z + 0.05, 1.0, -0.6, '#b8743c');
      fwBlumen(b, M, 0.95, z - 0.02, 3, 2, 0.75, 0.13);
    }
    fwVogel(b, M, 0.7, rand + 0.005, -0.17, 0.3, '#5d5a62', '#d9d2c4');
    schaufel(1.2);
  }
}

// Kochstelle (Figur aus kochen.js): gemauerter Herd mit Backsteinbogen und Kamin, Kessel mit Suppe, Brett mit Gemüse, Brennholz
function fwHerd3(b) {
  const A = (geo, c, o) => b.add(geo, c, Object.assign({ bone: 0, noShadow: true }, o));
  const klein = (geo, c, o) => A(geo, c, Object.assign({ mat: 'face' }, o));
  const rig = rigOf([[[0, 0, 0], -1]]);
  const rnd = mulberry32(41);
  const F = ['#948c7d', '#857d6f', '#a29a8a', '#7b7467', '#8d8171'];
  b.add(gmQ(1.2, 0.56, 0.72), '#5d564b', { bone: 0, p: [0, 0.28, 0] });
  // Feldsteine: vorn links und rechts vom Feuerloch, an den Seiten
  for (const s of [-1, 1]) {
    [[0.2, 0.17, 0.11], [0.19, 0.17, 0.3], [0.21, 0.15, 0.475]].forEach(([w, h, y], i) => {
      const q = i % 2 ? 0.02 : -0.02;
      A(fwStein((i + (s > 0 ? 3 : 0)) % 6), F[(i * 2 + (s > 0 ? 1 : 0)) % 5], { p: [s * (0.52 + q * 0.5), y, 0.36], s: [w, h, 0.16], r: [0, 0, (rnd() - 0.5) * 0.08] });
      A(fwStein((i + 2) % 6), F[(i + 2) % 5], { p: [s * (0.355 - q * 0.6), y + 0.01, 0.365], s: [0.13, h * 0.95, 0.15], r: [0, 0, (rnd() - 0.5) * 0.1] });
      A(fwStein((i + 4) % 6), F[(i + 3) % 5], { p: [s * 0.6, y, 0.13 - q], s: [0.14, h, 0.27] });
      A(fwStein((i + 1) % 6), F[(i + 1) % 5], { p: [s * 0.6, y, -0.17 + q], s: [0.14, h, 0.29] });
    });
  }
  // Feuerloch mit Backsteinbogen, Glut und Scheiten
  A(gmQ(0.5, 0.42, 0.05), '#1c1210', { p: [0, 0.22, 0.36] });
  for (let i = 0; i < 7; i++) {
    const w = (i / 6) * Math.PI;
    A(fwStein(i % 6), i % 2 ? '#b0593c' : '#99482f', { p: [Math.cos(w) * 0.27, 0.25 + Math.sin(w) * 0.23, 0.385], s: [0.105, 0.13, 0.13], r: [0, 0, w - Math.PI / 2] });
  }
  for (const [x, r] of [[-0.08, 0.5], [0.09, -0.4], [0, 0.05]]) klein(cyl3(0.032, 0.036, 0.3, 6), '#5a3822', { p: [x, 0.07, 0.42], r: [0.2, 0, Math.PI / 2 + r * 0.6] });
  for (const [x, g] of [[-0.12, 0.05], [0.02, 0.065], [0.13, 0.045]]) A(sphere3(1, 6, 4), g > 0.06 ? '#ffb347' : '#ff6f24', { p: [x, 0.05, 0.4], s: [g * 1.3, g * 0.7, g], mat: 'glow' });
  // Platte aus drei Stücken, Ruß über dem Loch
  for (const [x, w, k] of [[-0.44, 0.47, 0], [0.02, 0.45, 1], [0.46, 0.43, 2]]) A(fwStein(k + 1), ['#8f887a', '#a19987', '#867e70'][k], { p: [x, 0.61 + k * 0.004, 0.02], s: [w, 0.12, 0.9] });
  klein(gmFleck(1), '#4a443c', { p: [0, 0.545, 0.468], r: [Math.PI / 2, 0, 0], s: [0.24, 1, 0.045] });
  // Kamin aus Backsteinen
  b.add(gmQ(0.27, 0.92, 0.27), '#7a3d2b', { bone: 0, p: [0.42, 1.1, -0.24] });
  for (let j = 0; j < 7; j++) for (let s = 0; s < 4; s++) {
    if (rnd() < 0.14) continue;
    const w = (s * Math.PI) / 2;
    const q = (j % 2 ? 0.03 : -0.03) * (s % 2 ? 1 : -1);
    A(fwStein((j + s) % 6), ['#b0593c', '#9d4c33', '#c06c49', '#a85339'][(j * 3 + s) % 4], { p: [0.42 + Math.sin(w) * 0.135 + Math.cos(w) * q, 0.73 + j * 0.115, -0.24 + Math.cos(w) * 0.135 - Math.sin(w) * q], r: [0, w, 0], s: [0.27, 0.1, 0.06] });
  }
  A(ztKante(0.4, 0.08, 0.4), '#8f887a', { p: [0.42, 1.58, -0.24] });
  klein(gmQ(0.2, 0.02, 0.2), '#241c19', { p: [0.42, 1.625, -0.24] });
  // Kessel mit Suppe, Kelle, Dreibein-Ring
  A(sphere3(0.27, 12, 9), '#35333b', { p: [-0.2, 0.87, 0.06], s: [1, 0.74, 1], shine: 0.7 });
  A(torus3(0.25, 0.032, Math.PI * 2, 5, 14), '#4b4954', { p: [-0.2, 1.05, 0.06], r: [Math.PI / 2, 0, 0], shine: 0.7 });
  klein(cyl3(0.235, 0.235, 0.02, 14), '#d08a3e', { p: [-0.2, 1.074, 0.06] });
  for (const [x, z, f, g] of [[-0.09, 0.05, '#e8642a', 0.034], [0.06, 0.1, '#f2dfb0', 0.03], [0.1, -0.06, '#7fae3c', 0.03], [-0.04, -0.1, '#e8642a', 0.028], [-0.14, -0.04, '#7fae3c', 0.024]]) klein(sphere3(1, 6, 4), f, { p: [-0.2 + x, 1.084, 0.06 + z], s: [g, g * 0.5, g] });
  for (const s of [-1, 1]) A(torus3(0.055, 0.016, Math.PI * 2, 4, 8), '#4b4954', { p: [-0.2 + s * 0.28, 0.96, 0.06], r: [0, Math.PI / 2, 0] });
  A(limb3(0.42, 0.018, 0.024, 5), '#9c6f3f', { p: [-0.1, 1.27, 0.03], r: [0, 0, -0.45] });
  // Brett mit Möhre, Zwiebel und Messer
  A(gmQ(0.36, 0.035, 0.26), '#c9995c', { p: [0.32, 0.69, 0.24], r: [0, 0.2, 0] });
  klein(horn3(0.17, 0.034, 6), '#ec7426', { p: [0.24, 0.735, 0.2], r: [0, 0.4, -Math.PI / 2] });
  klein(sphere3(0.05, 7, 5), '#c9566a', { p: [0.42, 0.745, 0.19] });
  klein(gmQ(0.15, 0.012, 0.032), '#d5dde6', { p: [0.3, 0.715, 0.31], r: [0, 0.25, 0], shine: 1 });
  klein(gmQ(0.08, 0.02, 0.028), '#5a3822', { p: [0.41, 0.717, 0.285], r: [0, 0.25, 0] });
  // Pfanne und Knoblauchzopf am Kamin
  A(cyl3(0.1, 0.09, 0.03, 10), '#3c3a43', { p: [0.42, 1.2, -0.07], r: [Math.PI / 2, 0, 0], shine: 0.6 });
  A(gmQ(0.028, 0.17, 0.02), '#3c3a43', { p: [0.42, 1.36, -0.075] });
  for (let i = 0; i < 4; i++) klein(sphere3(0.034, 6, 5), i % 2 ? '#f2e9d8' : '#e4d5bd', { p: [0.255, 1.36 - i * 0.055, -0.16 + (i % 2) * 0.03], s: [0.9, 1.1, 0.9] });
  // Brennholz neben dem Feuerloch
  for (const [x, y] of [[-0.62, 0.055], [-0.5, 0.055], [-0.56, 0.15]]) {
    A(cyl3(0.055, 0.055, 0.3, 7), '#7a5232', { p: [x, y, 0.56], r: [Math.PI / 2, 0, 0] });
    klein(cyl3(0.043, 0.043, 0.008, 7), '#e3bd83', { p: [x, y, 0.713], r: [Math.PI / 2, 0, 0] });
  }
  return { rig, height: 1.7, family: 'kochstelle', blob: 0.8, scale: 1 };
}

// === Haus ==================================================================================================================
// Dachziegel: Keil 1 × 1 × 1, hinten flach, vorn (+z) angehoben, untere Ecken gerundet (12 Dreiecke, ohne Unterseite)
const fwZiegel = (v) => geo3('fwzi' + v, () => {
  const rnd = mulberry32(19 + v * 41);
  const j = () => (rnd() - 0.5) * 0.07;
  const H = [[-0.5, 0.02, -0.5], [0.5, 0.02, -0.5]];
  const V = [[-0.5 + j(), 0.75, 0.28 + j()], [-0.3, 0.98, 0.47 + j()], [0.02, 1, 0.52 + j()], [0.3, 0.98, 0.47 + j()], [0.5 + j(), 0.75, 0.28 + j()]];
  const U = V.map(([x, , z]) => [x, 0, z]);
  const O = [0, 1, 0.05];
  const T = [[H[0], V[2], H[1], O, O, O], [H[0], V[1], V[2], O, O, O], [H[0], V[0], V[1], O, O, O], [H[1], V[2], V[3], O, O, O], [H[1], V[3], V[4], O, O, O]];
  for (let i = 0; i < 4; i++) {
    const n = fwN((V[i][0] + V[i + 1][0]) * 0.8, 0.1, 1);
    T.push([V[i], U[i], U[i + 1], n, n, n], [V[i], U[i + 1], V[i + 1], n, n, n]);
  }
  T.push([H[0], U[0], V[0], [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]], [H[1], V[4], U[4], [1, 0, 0], [1, 0, 0], [1, 0, 0]]);
  return fwNetz(T);
});
// Firstziegel: halbe Röhre entlang x, Länge 1, vorn etwas weiter als hinten, damit sie sich schuppen
const fwFirstziegel = () => geo3('fwfirst', () => {
  const T = [];
  const W = [-1.35, -0.72, 0, 0.72, 1.35];
  const p = (x, a, r) => [x, Math.cos(a) * r, Math.sin(a) * r];
  for (let i = 0; i < 4; i++) {
    const [a, c] = [W[i], W[i + 1]];
    const [na, nc] = [[0, Math.cos(a), Math.sin(a)], [0, Math.cos(c), Math.sin(c)]];
    const [q, r, s, t] = [p(-0.5, a, 0.86), p(0.5, a, 1), p(0.5, c, 1), p(-0.5, c, 0.86)];
    T.push([q, s, r, na, nc, na], [q, t, s, na, nc, nc]);
    const E = [1, 0, 0];
    T.push([r, s, p(0.5, 0, 0.55), E, E, E]);
  }
  return fwNetz(T);
});
// Busch aus einzelnen gefalteten Blättern um einen dunklen Kern (Halbmesser 1)
const fwBusch = (v) => geo3('fwbusch' + v, () => {
  const rnd = mulberry32(901 + v * 17);
  const T = [];
  const kern = new THREE.IcosahedronGeometry(0.8, 1);
  const q = kern.index ? kern.toNonIndexed() : kern;
  const P = q.attributes.position;
  for (let i = 0; i < P.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => [P.getX(i + k), P.getY(i + k), P.getZ(i + k)]);
    T.push([a, b, c, fwN(...a), fwN(...b), fwN(...c), '#2f5f29']);
  }
  const n = 74;
  for (let i = 0; i < n; i++) {
    const y = 1 - ((i + 0.5) / n) * 1.72;
    const w = i * 2.39996;
    const s = Math.sqrt(Math.max(0, 1 - y * y));
    const N = [Math.cos(w) * s, y, Math.sin(w) * s];
    const g = 0.36 + rnd() * 0.12;
    // zwei Richtungen in der Fläche: Blattlänge zeigt nach unten außen
    const a = rnd() * 1.4 - 0.7;
    let L = fwN(N[0] * N[1] + Math.cos(w + 1.57) * a, -s, N[2] * N[1] + Math.sin(w + 1.57) * a);
    const Q = fwN(N[1] * L[2] - N[2] * L[1], N[2] * L[0] - N[0] * L[2], N[0] * L[1] - N[1] * L[0]);
    const pt = (l, m, h) => [0, 1, 2].map((k) => N[k] * (0.82 + h) + L[k] * l * g + Q[k] * m * g);
    const [fuss, li, sp, re] = [pt(-0.45, 0, 0.12), pt(0, -0.42, 0.08), pt(0.6, 0, 0.13), pt(0, 0.42, 0.08)];
    const nl = fwN(N[0] - Q[0] * 0.4, N[1] + 0.25 - Q[1] * 0.4, N[2] - Q[2] * 0.4);
    const nr = fwN(N[0] + Q[0] * 0.4, N[1] + 0.25 + Q[1] * 0.4, N[2] + Q[2] * 0.4);
    const f = FW_LAUB[Math.floor(rnd() * 4)];
    const hell = y > 0.35 ? lighter(f, 0.1) : f;
    T.push([fuss, li, sp, nl, nl, nl, hell], [fuss, sp, re, nr, nr, nr, darker(hell, 0.08)]);
  }
  return fwNetz(T, true);
});
// schlafende Katze, Kopf nach +x
function fwKatze(b, Q, f) {
  const d = darker(f, 0.22);
  b.add(sphere3(1, 10, 7), f, { parent: Q, p: [0, 0.075, 0], s: [0.19, 0.085, 0.115], shade: 0.25 });
  b.add(sphere3(1, 9, 7), f, { parent: Q, p: [0.17, 0.085, 0.05], s: [0.075, 0.066, 0.07] });
  for (const s of [-1, 1]) b.add(ztStumpf(0.045, 0.03, 0.006, 0.006, 0.06), f, { parent: Q, p: [0.165, 0.13, 0.05 + s * 0.038], r: [s * 0.2, 0, 0], mat: 'detail' });
  for (const x of [-0.09, -0.01, 0.07]) b.add(gmQ(0.03, 0.012, 0.13), d, { parent: Q, p: [x, 0.156 - Math.abs(x) * 0.12, 0], mat: 'detail' });
  b.add(tube3([[-0.17, 0.04, 0], [-0.2, 0.035, 0.1], [-0.08, 0.03, 0.16], [0.06, 0.03, 0.15]], 0.028, 0.018, 8, 5), d, { parent: Q, mat: 'detail' });
  b.add(gmQ(0.012, 0.012, 0.02), '#3a2420', { parent: Q, p: [0.245, 0.09, 0.06], mat: 'detail' });
}
// Wetterfahne mit Hahn: Stange, Windrose, Pfeil
const fwHahnGeo = () => geo3('fwhahn', () => {
  const P = [[-0.13, 0.03], [-0.25, 0.1], [-0.27, 0.22], [-0.2, 0.29], [-0.12, 0.25], [-0.07, 0.14], [0.03, 0.13], [0.07, 0.22], [0.06, 0.31], [0.1, 0.35], [0.13, 0.31], [0.17, 0.34], [0.18, 0.28], [0.25, 0.25], [0.18, 0.21], [0.17, 0.1], [0.1, 0.0], [0.03, -0.05], [-0.06, -0.04]];
  const T = [];
  const n = P.length;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const [a, c] = [P[i], P[(i + 1) % n]];
    const N = [0, 0, s];
    const m = [0.03, 0.09, 0.02 * s];
    if (s > 0) T.push([m, [a[0], a[1], 0.012], [c[0], c[1], 0.012], N, N, N], [[a[0], a[1], 0.012], [a[0], a[1], -0.012], [c[0], c[1], 0.012], ...Array(3).fill(fwN(a[0], a[1] - 0.08, 0))]);
    T.push(s > 0 ? [m, [c[0], c[1], 0.012], [a[0], a[1], 0.012], N, N, N] : [m, [a[0], a[1], -0.012], [c[0], c[1], -0.012], N, N, N]);
  }
  return fwNetz(T);
});
function fwWetterhahn(b, Q, gold, quer) {
  const eisen = '#3a3a42';
  b.add(cyl3(0.018, 0.024, 0.62, 6), eisen, { parent: Q, p: [0, 0.31, 0] });
  for (const r of [0, Math.PI / 2]) b.add(gmQ(0.36, 0.022, 0.022), eisen, { parent: Q, p: [0, 0.28, 0], r: [0, r, 0], mat: 'detail' });
  const K = ztLage(Q, [0, 0.6, 0], [0, quer + 0.3, 0]);
  b.add(gmQ(0.6, 0.03, 0.03), eisen, { parent: K, mat: 'detail' });
  b.add(ztSpitze(0.12, 0.03, 0.14), eisen, { parent: K, p: [0.29, 0, 0], r: [0, 0, -Math.PI / 2], mat: 'detail' });
  b.add(fwHahnGeo(), gold, { parent: K, p: [0, 0.06, 0], s: [1.35, 1.35, 2.2], mat: 'detail', top: lighter(gold, 0.25), topK: 0.5 });
}
function fwBank(b, M, x, z, w, f) {
  for (const s of [-1, 1]) {
    b.add(gmQ(0.06, 0.24, 0.24), darker(f, 0.3), { parent: M, p: [x + s * (w / 2 - 0.08), 0.12, z] });
    b.add(gmQ(0.05, 0.34, 0.045), darker(f, 0.3), { parent: M, p: [x + s * (w / 2 - 0.08), 0.42, z - 0.11], r: [-0.14, 0, 0] });
  }
  for (const k of [-1, 1]) b.add(gmQ(w, 0.04, 0.115), k > 0 ? f : darker(f, 0.08), ztQ(BAU3_HOLZ, { parent: M, p: [x, 0.26, z + k * 0.062] }));
  for (const y of [0.4, 0.52]) b.add(gmQ(w, 0.085, 0.035), f, ztQ(BAU3_HOLZ, { parent: M, p: [x, y, z - 0.115 - (y - 0.4) * 0.12], r: [-0.14, 0, 0] }));
}
// Rechen und Spaten an der Wand
function fwGeraet(b, M, x, z) {
  for (const [dx, r, art] of [[0, 0.1, 0], [0.17, -0.07, 1]]) {
    const Q = ztLage(M, [x + dx, 0, z], [-0.14, 0, r]);
    b.add(gmQ(0.032, 1.02, 0.032), art ? '#a27a4c' : '#b48a56', { parent: Q, p: [0, 0.56, 0], mat: 'detail' });
    if (art) b.add(ztKante(0.15, 0.22, 0.025), '#8d959f', { parent: Q, p: [0, 0.1, 0], shine: 0.5 });
    else {
      b.add(gmQ(0.28, 0.04, 0.035), '#6d747e', { parent: Q, p: [0, 1.06, 0], mat: 'detail' });
      for (let k = 0; k < 6; k++) b.add(gmQ(0.018, 0.018, 0.09), '#6d747e', { parent: Q, p: [(k - 2.5) * 0.05, 1.06, 0.05], mat: 'detail' });
    }
  }
}
function fwHaus(b, S, h, st) {
  if (!fwFein()) return;
  const L = h.look;
  const C = haus3C(L);
  const W = h.w;
  const D = h.h;
  const M = placeAt(h.x + W / 2, h.y + D / 2);
  const wh = 1.75 * (L.tall || 1);
  const n = C.nr || st;
  const v = (h.x * 7 + h.y * 3) & 7;
  const rnd = mulberry32(77 + st * 13);
  const fz = D / 2 - 0.25;
  const d0 = h.enter.door - W / 2;
  const d1 = d0 + 2;
  const dm = d0 + 1;
  fwDach(S, M, h, L, C, W, D, wh, n, st, rnd);
  // --- Boden: Erdsaum rundum, Trampelpfad vor der Tür ---
  const saum = (A, l, z) => {
    const m = Math.max(1, Math.round(l));
    for (let i = 0; i < m; i++) {
      const p = [-l / 2 + (l * (i + 0.5)) / m, 0.008, z];
      b.add(fwSaum((i + v) % 5), FW_ERDE[0], { parent: A, p, s: [l / m, 1, 0.52], mat: 'detail' });
      b.add(fwSaum((i + v + 2) % 5), FW_ERDE[1], { parent: A, p: [p[0], 0.02, z], s: [l / m, 1, 0.36], mat: 'detail' });
    }
  };
  for (const [a, l, z] of [[0, W, D / 2 - 0.2], [Math.PI, W, D / 2 - 0.2], [Math.PI / 2, D, W / 2 - 0.2], [-Math.PI / 2, D, W / 2 - 0.2]]) saum(ztDreh(M, a), l, z);
  b.add(gmFleck(v), FW_ERDE[0], { parent: M, p: [dm, 0.014, D / 2 + 0.5], s: [1.15, 1, 0.85], mat: 'detail' });
  b.add(gmFleck(v + 2), FW_ERDE[1], { parent: M, p: [dm + 0.05, 0.027, D / 2 + 0.36], s: [0.85, 1, 0.55], mat: 'detail' });
  // Fußmatte
  const zm = D / 2 + (st >= 5 ? 0.62 : st >= 4 ? 0.5 : 0.36);
  b.add(gmQ(0.78, 0.022, 0.36), n >= 8 ? '#7a2c4a' : '#9a6a3c', { parent: M, p: [dm, 0.042, zm], mat: 'detail' });
  for (const s of [-1, 1]) b.add(gmQ(0.05, 0.026, 0.36), n >= 8 ? ZT_GOLD : '#d9b67c', { parent: M, p: [dm + s * 0.3, 0.044, zm], mat: 'detail' });
  // --- Vorderseite ---
  const re = W / 2 - 0.35 - d1 > 0.62; // dort liegt bis Stufe 4 das Brennholz (zwHaus3)
  const platzL = d0 + W / 2;
  const platzR = W / 2 - d1;
  if (st < 6) {
    // Regentonne unter dem Fallrohr an der linken Ecke, Efeu an der rechten
    const x = -W / 2 + 0.34;
    fwFass(b, M, x, D / 2 + 0.1, 0.82);
    b.add(cyl3(0.125, 0.125, 0.02, 9), '#5fa8d8', { parent: M, p: [x, 0.43, D / 2 + 0.1], mat: 'detail' });
    ztStab(S, M, [x - 0.02, wh - 0.05, fz + 0.09], [x - 0.02, 0.62, fz + 0.09], 0.03, n >= 3 ? '#7a828e' : '#8a6440', { o: { mat: 'detail' } });
    ztStab(S, M, [x - 0.02, 0.64, fz + 0.09], [x, 0.5, D / 2 + 0.02], 0.03, n >= 3 ? '#7a828e' : '#8a6440', { o: { mat: 'detail' } });
  }
  if (n <= 5 || n === 8) S.add(fwRanke(v, n === 8 ? '#e0476a' : n === 5 ? '#f4eef8' : '', 0), null, { parent: M, p: [W / 2 - 0.42, 0.02, fz + 0.012 + (n === 1 ? 0.05 : 0)], s: [0.95, wh * 0.98, 1], mat: 'detail' });
  if (n <= 4 && platzL > 1.5) fwGeraet(S, M, d0 - 0.5, fz + 0.2);
  if (st > 1 && platzR > 1.75 && st < 6) fwBank(b, M, d1 + 0.78, D / 2 + 0.12, 0.92, '#a5753f');
  if (st <= 3) {
    // Kürbisse und eine Gemüsekiste neben der Tür
    const x = re ? -W / 2 + 0.82 : W / 2 - 0.75;
    for (const [dx, dz, g] of [[0, 0.16, 0.12], [0.2, 0.22, 0.09]]) {
      for (let k = 0; k < 5; k++) b.add(sphere3(1, 6, 5), k % 2 ? '#e88a2c' : '#d97820', { parent: M, p: [x + dx + Math.sin(k * 1.257) * g * 0.42, g * 0.8, D / 2 + dz + Math.cos(k * 1.257) * g * 0.42], s: [g * 0.68, g * 0.8, g * 0.68], mat: k ? 'detail' : 'lit' });
      b.add(gmQ(0.025, 0.07, 0.025), '#5f7a34', { parent: M, p: [x + dx, g * 1.7, D / 2 + dz], r: [0.2, 0, 0.2], mat: 'detail' });
    }
  }
  // Büsche an den Ecken, Beete mit Blumen vor den Fenstern, ab Stufe 7 Formbäumchen neben der Tür
  const busch = (x, z, g, k) => b.add(fwBusch(k & 3), null, { parent: M, p: [x, g * 0.7, z], s: [g, g * 0.92, g], r: [0, k * 1.9, 0], mat: 'detail' });
  if (st >= 2) {
    const E = [[W / 2 + 0.12, D / 2 - 0.5, 0.3], [-W / 2 - 0.1, D / 2 - 0.75, 0.26], [W / 2 + 0.1, D / 2 - 1.05, 0.22], [W / 2 + 0.12, -D / 2 + 0.6, 0.28], [-W / 2 - 0.12, -D / 2 + 0.8, 0.3]];
    E.slice(0, st >= 6 ? 5 : 3).forEach(([x, z, g], k) => { if (st < 6 || k > 1) busch(x, z, g, k + v); });
  }
  const beet = (x0, x1) => {
    if (x1 - x0 < 0.5) return;
    const l = x1 - x0;
    b.add(gmQ(+l.toFixed(2), 0.05, 0.34), '#5a4028', { parent: M, p: [(x0 + x1) / 2, 0.025, D / 2 + 0.06], mat: 'detail' });
    const m = Math.max(2, Math.round(l / 0.17));
    for (let i = 0; i <= m; i++) b.add(fwStein((i + v) % 6, true), n >= 8 ? (i % 2 ? '#efe6d2' : '#d9cfb8') : i % 2 ? '#a8a296' : '#8d877a', { parent: M, p: [x0 + (l * i) / m, 0.045, D / 2 + 0.24], s: [0.13, 0.1, 0.1], r: [0, i * 1.3, 0], mat: 'detail' });
    const k = Math.max(1, Math.round(l / 0.62));
    for (let i = 0; i < k; i++) {
      const x = x0 + (l * (i + 0.5)) / k;
      if (i % 3 === 1) busch(x, D / 2 + 0.04, 0.15, i + v);
      else fwBlumen(b, M, x, D / 2 + 0.05, 4, i + v, 0.8, 0.14);
    }
  };
  if (st === 4) beet(-W / 2 + 0.72, d0 - 0.72);
  else if (st === 5) beet(-W / 2 + 0.72, d0 - 0.72);
  else if (st >= 6) {
    beet(-W / 2 + 1.25, d0 - 0.78);
    beet(d1 + 0.78, W / 2 - 1.25);
  }
  if (st >= 7) for (const s of [-1, 1]) {
    // Kübel mit Kugelbäumchen vor den Säulen
    const x = dm + s * 1.42;
    const z = D / 2 + 0.72;
    b.add(ztStumpf(0.24, 0.24, 0.32, 0.32, 0.26), n >= 8 ? '#f4eee0' : '#7f8da0', { parent: M, p: [x, 0, z] });
    b.add(ztKante(0.36, 0.06, 0.36), n >= 8 ? ZT_GOLD : '#dbe4ec', { parent: M, p: [x, 0.27, z] });
    b.add(cyl3(0.022, 0.028, 0.34, 6), '#6b4a2e', { parent: M, p: [x, 0.45, z], mat: 'detail' });
    for (const [y, g] of [[0.72, 0.21], [1.04, 0.135]]) b.add(fwBusch(s > 0 ? 1 : 2), null, { parent: M, p: [x, y, z], s: g, mat: 'detail' });
  }
}
// Dach: einzelne Ziegel an der Traufe und lose Stellen, Firstziegel, Bleche mit Stegen, Moos, Schornsteinkopf, Hahn und Katze
function fwDach(S, M, h, L, C, W, D, wh, n, st, rnd) {
  const form = L.roof || 'pagode';
  const farbe = h.roof;
  const front = form === 'giebel';
  const span = front ? W : D;
  const len = front ? D : W;
  const rise = form === 'pagode' ? 1.3 : form === 'walm' ? 1.1 : form === 'flach' ? 0.5 : Math.min(1.25, 0.45 + span * 0.24);
  // Schornsteinkopf: gemauerter Kranz mit zwei Töpfen (house3Chimney)
  if (L.chimney != null) {
    const [x, y, z] = fwSchlot(h);
    fwSchlotkopf(S, C, M, x, y, z, n);
  }
  if (form !== 'giebel' && form !== 'sattel') return;
  const dick = C.dick || 0.11;
  const a = Math.atan2(rise, (span - 0.7) / 2);
  const half = (span - 0.7) / 2 + 0.42;
  const Ls = half / Math.cos(a);
  const lx = len + 0.6;
  const RM = M.clone().multiply(placeAt(0, 0, front ? -Math.PI / 2 : 0, 1, wh));
  const T = [farbe, lighter(farbe, 0.13), darker(farbe, 0.14), mixColor(farbe, '#a89078', 0.2), lighter(farbe, 0.05)];
  // frei: Stellen, an denen Gauben oder das Obergeschoss sitzen
  const blech = n === 5 || n === 6 || n === 7 || n === 9;
  const oberW = st >= 7 ? W * 0.27 + 0.5 : 0;
  const oberD = st >= 7 ? D * 0.25 + 0.55 : 0;
  for (const s of [-1, 1]) {
    const Q = ztLage(s > 0 ? RM : ztDreh(RM, Math.PI), [0, rise, 0], [a, 0, 0]);
    const o = dick + 0.006;
    const setz = (u, d, w, t, hoch, k, r) => S.add(fwZiegel(k % 5), T[k % 5], { parent: Q, p: [u, o, d], s: [w, hoch, t], r: [0, r, 0], mat: 'detail' });
    if (n === 1) {
      for (let i = 0; i < 4; i++) fwDachmoos(S, Q, (rnd() - 0.5) * lx * 0.8, o + 0.03, Ls * (0.4 + rnd() * 0.45), 0.13 + rnd() * 0.07, i);
      continue;
    }
    if (blech) {
      // Schneefang an der Traufe (zwei Stangen auf Haltern), dazu ab und zu ein aufgesetzter Flicken mit Nieten
      const m = Math.max(4, Math.round(lx / 0.72));
      const z = Ls - 0.27;
      const g = n === 9 ? '#fff0b4' : n === 5 ? '#b4683c' : '#3a404a';
      for (let i = 0; i <= m; i++) S.add(gmQ(0.04, 0.17, 0.05), darker(g, 0.12), { parent: Q, p: [-lx / 2 + 0.16 + ((lx - 0.32) * i) / m, o + 0.08, z], mat: 'detail' });
      for (const q of [0.09, 0.155]) S.add(gmQ(+(lx - 0.26).toFixed(2), 0.032, 0.034), q > 0.1 ? lighter(g, 0.12) : g, { parent: Q, p: [0, o + q, z + 0.01], mat: 'detail' });
      if (n === 6) for (let i = 0; i < 4; i++) {
        const [u, d, r] = [(rnd() - 0.5) * lx * 0.8, Ls * (0.55 + rnd() * 0.3), (rnd() - 0.5) * 0.3];
        const P = ztLage(Q, [u, o + 0.02, d], [0, r, 0]);
        S.add(gmQ(0.42, 0.03, 0.34), i % 2 ? '#8a5a40' : '#6d727a', { parent: P, mat: 'detail' });
        for (const [x, z] of ztEcken(0.13)) S.add(gmQ(0.035, 0.03, 0.035), '#aeb4bc', { parent: P, p: [x * 1.25, 0.02, z], mat: 'detail' });
      }
    } else {
      // zwei Reihen einzelne Ziegel an der Traufe, jede etwas anders
      const w = n === 2 ? 0.27 : 0.24;
      const m = Math.round(lx / w);
      for (const [d, q] of [[Ls - 0.1, 0], [Ls - 0.34, 0.5]]) for (let i = 0; i < m - (q ? 1 : 0); i++) {
        if (rnd() < (q ? 0.3 : 0.03)) continue;
        setz(-lx / 2 + (lx * (i + 0.5 + q)) / m, d + (rnd() - 0.5) * 0.05, (lx / m) * (0.9 + rnd() * 0.08), 0.36, 0.05 + rnd() * 0.035, Math.floor(rnd() * 5), (rnd() - 0.5) * 0.1);
      }
      // lose und nachgelegte Ziegel in kleinen Gruppen
      const g = Math.round(lx * Ls * 0.42);
      for (let i = 0; i < g; i++) {
        const [u, d] = [(rnd() - 0.5) * (lx - 0.6), 0.35 + rnd() * (Ls - 0.9)];
        if (st >= 7 && Math.abs(u) < oberD && d * Math.cos(a) < oberW) continue;
        const k = 1 + Math.floor(rnd() * 3);
        for (let j = 0; j < k; j++) setz(u + j * 0.25, d + (j % 2) * 0.2, 0.235, 0.32, 0.045 + rnd() * 0.05, Math.floor(rnd() * 5), (rnd() - 0.5) * 0.16);
      }
      if (n <= 4) for (let i = 0; i < 3; i++) fwDachmoos(S, Q, (rnd() - 0.5) * lx * 0.85, o + 0.02, Ls * (0.45 + rnd() * 0.42), 0.11 + rnd() * 0.07, i);
    }
  }
  // Firstziegel, jeder leicht verdreht
  const yf = rise + dick + 0.02;
  if (n > 1) {
    const m = Math.round(lx / 0.34);
    const c = C.first || darker(farbe, 0.4);
    for (let i = 0; i < m; i++) {
      const u = -lx / 2 + (lx * (i + 0.5)) / m;
      if (st >= 7 && Math.abs(u + D * 0.05 * (front ? -1 : 0)) < oberD - 0.12) continue;
      S.add(fwFirstziegel(), [c, lighter(c, 0.12), darker(c, 0.1)][Math.floor(rnd() * 3)], { parent: RM, p: [u, yf - 0.03, 0], s: [(lx / m) * 1.06, 0.13, 0.15], r: [0, (rnd() - 0.5) * 0.07, 0.03 + (rnd() - 0.5) * 0.04], mat: blech ? 'lit' : 'detail', shine: blech ? 0.6 : 0 });
    }
  }
  // Wetterfahne vorn auf dem First (ab Stufe 9 sitzt dort die Fahne), Katze auf der rechten Dachseite
  if (st >= 2 && st <= 8) fwWetterhahn(S, ztLage(RM, [front ? lx / 2 - 0.42 : -lx / 2 + 0.42, yf + 0.03, 0]), n >= 5 ? ZT_GOLD : '#c98a3a', front ? Math.PI / 2 : 0);
  if (st >= 2 && st !== 9) {
    const Q = ztLage(front ? RM : ztDreh(RM, Math.PI), [0, rise, 0], [a, 0, 0]);
    fwKatze(S, ztLage(Q, [front ? len * 0.27 : -len * 0.2, dick + 0.015, 0.42], [0, 0.35, 0]), ['#e0933c', '#8d8f98', '#f2ead8', '#4a4048'][st & 3]);
  }
}
// Spitze des Schornsteins ab der Hausmitte (Lage wie in house3Chimney)
function fwSchlot(h) {
  const L = h.look;
  const front = L.roof === 'giebel';
  const span = front ? h.w : h.h;
  const form = L.roof || 'pagode';
  const rise = form === 'pagode' ? 1.3 : form === 'walm' ? 1.1 : form === 'flach' ? 0.5 : Math.min(1.25, 0.45 + span * 0.24);
  return [front ? -h.w * 0.2 : L.chimney * h.w * 0.75, 1.75 * (L.tall || 1) - 0.1 + rise + 0.55, front ? L.chimney * h.h * 0.7 : -h.h * 0.18];
}
function fwSchlotkopf(S, C, M, x, y, z, n) {
  const c = n >= 8 ? (n === 10 ? '#4a3a86' : '#efe6d2') : n >= 6 ? '#5c5d64' : '#9a5a44';
  // Ziegel rings um den Kopf, zwei Tontöpfe, Ruß
  for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) {
    const A = ztDreh(ztLage(M, [x, y - 0.12 - r * 0.115, z]), (k * Math.PI) / 2);
    for (const q of [-1, 1]) S.add(fwStein((k + r + q + 6) % 6), [c, darker(c, 0.12), lighter(c, 0.1)][(k * 2 + r + q + 3) % 3], { parent: A, p: [q * 0.1 + (r ? 0.05 : -0.05), 0, 0.185], s: [0.19, 0.1, 0.07], mat: 'detail' });
  }
  for (const [dx, dz, g] of [[-0.075, 0.03, 1], [0.085, -0.03, 0.82]]) {
    S.add(lathe3('fwtopf', [[0.075, 0], [0.06, 0.13], [0.078, 0.16], [0.078, 0.2], [0.05, 0.2], [0.05, 0.14], [0, 0.14]], 9), n >= 8 ? ZT_GOLD : '#b8684a', { parent: M, p: [x + dx, y + 0.03, z + dz], s: g });
  }
}

// Rauch aus dem Schornstein, je Bild (drei-fx.js); steht man im Haus, ist das Dach samt Schornstein ausgeblendet
function fwRauch3(h) {
  const w = game.world;
  if (!w || !w.houses || !fwFein()) return;
  const p = game.player;
  const drin = p && !p.dead ? houseAt(p.x, p.y) : null;
  for (const H of w.houses) {
    if (!H.look || !H.look.stufe || H.look.chimney == null || H === drin) continue;
    const [sx, sy, sz] = fwSchlot(H);
    const x = H.x + H.w / 2 + sx;
    const z = H.y + H.h / 2 + sz;
    if (typeof v3InView === 'function' && !v3InView(x * TILE, z * TILE, 160)) continue;
    for (let i = 0; i < 6; i++) {
      const t = game.time * 0.17 + i / 6;
      const k = t % 1;
      const n = Math.floor(t) * 7 + i * 3;
      const o = fx3Take(h, 'smoke');
      const s = 0.34 + k * 0.95 + (n % 3) * 0.07;
      o.position.set(x + Math.sin(t * 5 + i) * 0.06 + k * (0.5 + (n % 4) * 0.09), sy + 0.3 + k * 1.9, z - 0.04 - k * 0.12);
      o.scale.set(s, s, 1);
      o.material.color.set(i % 2 ? '#f2eee8' : '#d3cec8');
      o.material.opacity = 0.8 * Math.min(1, k * 7) * (1 - k) ** 1.3;
    }
  }
}
if (typeof FX3_HOOKS !== 'undefined') FX3_HOOKS.push({ parts: [], fn: fwRauch3 });
