'use strict';
// Zuhause, Teil 22: der Bauernhof (seit 16.68)
//   Bauteil zhhof, 5 × 4 Kacheln, roof 'L<Stufe 1–10>F<Füllung 0–3>' (zaHofBild, zuhause-hofwerk.js)
//   Hühnerstall auf Stelzen mit Rampe · Bienenkästen (ab 3) · Scheune mit Kuh (ab 5) · Zaun mit Torbogen · Hoftisch, auf dem Eier,
//   Honig und Milch liegen, je nachdem wie voll das Lager ist
// Fünf Ausbauformen (je zwei Stufen, hoForm): 1 Knüppelholz und Stroh, 2 Bretter und Schindeln, 3 Scheune, 4 rot und weiß mit Ziegeln,
// 5 Steinsockel, Schiefer und Gold. Die Tiere (zuhause-hoftiere.js) laufen frei; hier steht alles, was sich nicht bewegt.
// Mitte des Hofs bei 0, vorn ist +z (dort das Tor), x −2 … 2, z −1,5 … 1,5; im Spiel alles HO_G-mal so groß
const HO_G = 1.25;
const HOF_BAU = {
  stall: { x: -1.2, z: -0.72 },
  scheune: { x: 0.92, z: -0.72 },
  tisch: { x: -0.92, z: 1.12 },
  baum: { x: -0.2, z: -1.12 },
  // Bienenkästen am linken Zaun: [x, z, Farbe, ab Stufe]
  beuten: [[-1.7, 0.5, '#e6b83e', 3], [-1.7, 0.92, '#6f9ccc', 4], [-1.71, 0.09, '#d8735a', 7]],
  trog: { x: 1.3, z: 1.16 }
};
const hoForm = (st) => 1 + Math.floor((Math.max(1, Math.min(10, st)) - 1) / 2);
const hoRoof = (roof) => { const m = /^L(\d+)F(\d)$/.exec(roof || ''); return m ? [Math.max(1, Math.min(10, +m[1])), Math.min(3, +m[2])] : [1, 2]; };
// je Form: Wand (zwei Töne), Rahmen, Dach, Muster des Dachs, Zaun, Beschlag
const HO_FARBE = [null,
  { wand: ['#b98a56', '#a97a48'], rahmen: '#7c5834', dach: ['#d9b25c', '#c99f4c'], art: 'stroh', zaun: '#9c7448', metall: '#5e5a56' },
  { wand: ['#b48250', '#a37243'], rahmen: '#6e4c2c', dach: ['#8d6a49', '#7d5b3d', '#9a7755'], art: 'schindel', zaun: '#ab8050', metall: '#5e5a56' },
  { wand: ['#a8703f', '#986236'], rahmen: '#5f4128', dach: ['#94603f', '#845233', '#a26c49'], art: 'schindel', zaun: '#b48a58', metall: '#565a63' },
  { wand: ['#ad3f2e', '#9c3627'], rahmen: '#f2eada', dach: ['#6d5344', '#614838', '#7a5e4d'], art: 'ziegel', zaun: '#f0e8d8', metall: '#565a63' },
  { wand: ['#b23a2c', '#a03226'], rahmen: '#fbf4e4', dach: ['#4f5a70', '#445066', '#5c6880'], art: 'ziegel', zaun: '#f8f1e2', metall: '#dcb75c' }];
const hoF = (L, k) => L[Math.abs(k) % L.length];

// === Grundformen ===========================================================================================================
// Dachfläche vom Fuß [y, z] zur oberen Kante [y, z], längs x von x0 bis x1: n Reihen aus k Stücken, die sich überlappen
function hoDachflaeche(b, Q, u, o, x0, x1, n, k, C, art, v = 0) {
  const len = Math.hypot(o[0] - u[0], o[1] - u[1]);
  const nei = Math.atan2(o[0] - u[0], Math.abs(o[1] - u[1]));
  const s = u[1] > o[1] ? 1 : -1; // vorn oder hinten
  const w = (x1 - x0) / k;
  const F = ztLage(Q, [0, 0, 0], [0, s > 0 ? 0 : Math.PI, 0]);
  const dick = art === 'stroh' ? 0.075 : 0.034;
  // Schalung darunter: sonst sieht man zwischen den Stücken hindurch
  b.add(gmQ(+(x1 - x0).toFixed(3), 0.03, +(len + 0.01).toFixed(3)), darker(C[0], 0.35), { parent: F, p: [0, (u[0] + o[0]) / 2 - 0.012, s * (u[1] + o[1]) / 2], r: [nei, 0, 0] });
  for (let j = 0; j < n; j++) {
    const t = (j + 0.5) / n;
    const y = u[0] + (o[0] - u[0]) * t;
    const z = Math.abs(u[1]) + (Math.abs(o[1]) - Math.abs(u[1])) * t;
    for (let i = 0; i < k; i++) {
      const q = zuHash(i * 7 + j * 31 + v, 3);
      const p = zuHash(i * 5 + j * 17 + v, 9);
      const X = x0 + (i + 0.5 + (art !== 'stroh' && j % 2 ? 0.28 : 0)) * w;
      const br = art === 'stroh' ? w * 1.12 : Math.min(w * 0.97, (x1 - X) * 2);
      if (br < 0.03) continue;
      b.add(gmQ(+br.toFixed(2), dick, +(len / n + (art === 'stroh' ? 0.06 : 0.035)).toFixed(3)), hoF(C, i * 3 + j * 2 + (q > 0.5 ? 1 : 0)), {
        parent: F, p: [X * (s > 0 ? 1 : -1), y + dick * 0.5 + 0.008 + p * 0.008, z + 0.012 + (art === 'stroh' ? (q - 0.5) * 0.04 : (q - 0.5) * 0.012)], r: [nei + (art === 'stroh' ? 0.09 : 0.07), 0, (p - 0.5) * 0.035],
        mat: 'bau', shine: art === 'stroh' ? BAU3_STROH : art === 'ziegel' ? BAU3_BALKEN : BAU3_HOLZ, top: lighter(C[0], 0.12), topK: 0.25
      });
    }
  }
}
// Satteldach mit First längs x: L Länge, w halbe Tiefe samt Überstand, y Traufe, h Höhe
function hoSattel(b, Q, L, w, y, h, F, art, n, k, v = 0) {
  for (const s of [1, -1]) hoDachflaeche(b, Q, [y, s * w], [y + h, 0], -L / 2, L / 2, n, k, F, art, v + s);
  if (art === 'stroh') {
    // Strohfirst mit gekreuzten Reitern
    b.add(cyl3(0.062, 0.062, +(L + 0.03).toFixed(3), 7), '#e2bf6c', ztQ(BAU3_STROH, { parent: Q, p: [0, y + h + 0.035, 0], r: [0, 0, Math.PI / 2] }));
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) ztStab(b, Q, [-L / 2 + (i + 0.5) * (L / 4) + s * 0.012, y + h + 0.13, -s * 0.055], [-L / 2 + (i + 0.5) * (L / 4) + s * 0.012, y + h - 0.03, s * 0.13], 0.012, '#8a6238', { seg: 5, o: { mat: 'detail' } });
  } else for (const s of [-1, 1]) b.add(gmQ(+(L + 0.04).toFixed(3), 0.022, 0.1), darker(F[0], 0.18), ztQ(BAU3_BALKEN, { parent: Q, p: [0, y + h + 0.026, s * 0.038], r: [s * 0.7, 0, 0] }));
}
// Bretterwand (Blick nach +z): n Bretter von x0 bis x1, Unterkante y0, Oberkante oben(x)
function hoBretter(b, Q, x0, x1, z, y0, oben, n, F, v = 0, d = 0.03) {
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * w;
    const y1 = typeof oben === 'function' ? oben(x) : oben;
    const q = zuHash(i * 3 + v, 5);
    b.add(gmQ(+(w * 0.95).toFixed(3), +(y1 - y0 + q * 0.012).toFixed(2), d), hoF(F, i + (q > 0.6 ? 1 : 0)), ztQ(BAU3_HOLZ, { parent: Q, p: [x, (y0 + y1) / 2, z + q * 0.007], r: [0, 0, (q - 0.5) * 0.012] }));
  }
}
// dunkle Öffnung mit Rundbogen, Rahmen aus Keilstücken
function hoBogen(b, Q, x, y, z, w, h, rahmen, innen = '#1c130d') {
  b.add(gmQ(w, h, 0.02), innen, { parent: Q, p: [x, y + h / 2, z] });
  b.add(cyl3(w / 2, w / 2, 0.02, 12), innen, { parent: Q, p: [x, y + h, z], r: [Math.PI / 2, 0, 0] });
  for (const s of [-1, 1]) b.add(gmQ(0.032, +(h + 0.01).toFixed(3), 0.035), rahmen, { parent: Q, p: [x + s * (w / 2 + 0.01), y + h / 2, z + 0.012] });
  for (let i = 0; i < 5; i++) { const a = ((i + 0.5) / 5) * Math.PI; b.add(gmQ(+(w * 0.36).toFixed(3), 0.034, 0.036), rahmen, { parent: Q, p: [x + Math.cos(a) * (w / 2 + 0.01), y + h + Math.sin(a) * (w / 2 + 0.01), z + 0.012], r: [0, 0, a - Math.PI / 2] }); }
}
// kleines Fenster mit Sprossen, dahinter Licht
function hoFenster(b, Q, x, y, z, w, h, rahmen, kasten) {
  b.add(gmQ(w, h, 0.02), '#f6d98c', { parent: Q, p: [x, y, z], mat: 'glow' });
  for (const s of [-1, 1]) {
    b.add(gmQ(0.026, +(h + 0.05).toFixed(3), 0.032), rahmen, { parent: Q, p: [x + s * (w / 2 + 0.008), y, z + 0.01] });
    b.add(gmQ(+(w + 0.07).toFixed(3), 0.026, 0.034), rahmen, { parent: Q, p: [x, y + s * (h / 2 + 0.008), z + 0.01] });
  }
  b.add(gmQ(0.014, h, 0.026), rahmen, { parent: Q, p: [x, y, z + 0.004], mat: 'detail' });
  b.add(gmQ(w, 0.014, 0.026), rahmen, { parent: Q, p: [x, y + h * 0.08, z + 0.004], mat: 'detail' });
  if (!kasten) return;
  b.add(gmQ(+(w + 0.08).toFixed(3), 0.055, 0.07), '#7d5836', ztQ(BAU3_HOLZ, { parent: Q, p: [x, y - h / 2 - 0.04, z + 0.045] }));
  for (let i = 0; i < 5; i++) {
    const X = x + (i - 2) * w * 0.24;
    b.add(sphere3(0.026, 6, 5), i % 2 ? '#5c9a3e' : '#4b8534', { parent: Q, p: [X, y - h / 2 - 0.002, z + 0.05], mat: 'detail' });
    b.add(sphere3(0.017, 6, 4), ['#e8506a', '#f6f1e6', '#f2c23c'][i % 3], { parent: Q, p: [X + 0.006, y - h / 2 + 0.022, z + 0.062], mat: 'detail' });
  }
}
// Strohhalme auf dem Boden
function hoHalme(b, M, x, z, n, R, v) {
  for (let i = 0; i < n; i++) {
    const a = zuHash(i + v * 13, 1) * 6.28;
    const r = R * Math.sqrt(zuHash(i + v * 13, 2));
    b.add(gmQ(0.09, 0.006, 0.01), i % 3 ? '#dcbb64' : '#c9a44e', { parent: M, p: [x + Math.cos(a) * r, 0.03, z + Math.sin(a) * r], r: [0, a * 2.3, 0], mat: 'detail' });
  }
}
// Strohballen, mit Schnur gebunden
function hoBallen(b, M, x, y, z, r, g = 1) {
  const Q = ztLage(M, [x, y, z], [0, r, 0]);
  b.add(ztKante(0.36, 0.2, 0.2), '#dfb95f', ztQ(BAU3_STROH, { parent: Q, p: [0, 0.1 * g, 0], s: g, shade: 0.22, top: '#ecca78', topK: 0.4 }));
  for (const s of [-1, 1]) b.add(gmQ(0.014, 0.206, 0.206), '#8a5a34', { parent: Q, p: [s * 0.09 * g, 0.1 * g, 0], s: g, mat: 'detail' });
  for (let i = 0; i < 5; i++) b.add(gmQ(0.07, 0.007, 0.009), '#f0d48a', { parent: Q, p: [(i % 2 ? 1 : -1) * 0.19 * g, (0.04 + i * 0.035) * g, (zuHash(i, 4) - 0.5) * 0.16], r: [i, i * 1.3, 0.4], mat: 'detail' });
}
// Heuschober um eine Stange, daneben die Gabel
function hoSchober(b, M, x, z, g) {
  const Q = ztLage(M, [x, 0, z], [0, 0.4, 0]);
  gmStamm(b, Q, [0, 0, 0], [0.02, 1.02 * g, 0.01], 0.03, '#8d6338', 2);
  b.add(lathe3('hoschober', [[0.4, 0], [0.46, 0.1], [0.45, 0.28], [0.36, 0.52], [0.2, 0.74], [0.06, 0.86], [0, 0.86]], 13), '#dcb45a', ztQ(BAU3_STROH, { parent: Q, s: g, shade: 0.3, top: '#edcd7e', topK: 0.45 }));
  // abstehende Halme rundum
  for (let i = 0; i < 26; i++) {
    const h = 0.05 + zuHash(i, 11) * 0.62;
    const r = (h < 0.3 ? 0.45 : 0.45 - (h - 0.3) * 0.58) * g;
    const a = i * 2.399;
    b.add(gmQ(0.012, 0.13, 0.012), i % 3 ? '#e9c873' : '#c89f48', { parent: Q, p: [Math.cos(a) * r, h * g, Math.sin(a) * r], r: [0.9 * Math.sin(a), 0, -0.9 * Math.cos(a)], mat: 'detail' });
  }
  hoHalme(b, M, x, z + 0.1, 12, 0.6 * g, 3);
}
function hoGabel(b, M, a, c) {
  zwStab(b, M, a, c, 0.016, '#b1834e');
  const d = new THREE.Vector3(a[0] - c[0], a[1] - c[1], a[2] - c[2]).normalize();
  const Q = M.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...a), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d), new THREE.Vector3(1, 1, 1)));
  b.add(gmQ(0.13, 0.018, 0.018), '#6c727c', { parent: Q, p: [0, 0, 0], mat: 'detail' });
  for (const k of [-1, 0, 1]) b.add(gmQ(0.013, 0.14, 0.013), '#8b929d', { parent: Q, p: [k * 0.055, -0.07, 0], mat: 'detail' });
}

// === Zaun ==================================================================================================================
// Felder zwischen den Pfosten: [ax, az, bx, bz, Seite h/v/l/r]; vorn bleibt die Lücke für das Tor
const HO_TOR = 0.36;
function hoFelder() {
  const L = [];
  const reihe = (ax, az, bx, bz, n, s) => { for (let i = 0; i < n; i++) L.push([ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n, ax + ((bx - ax) * (i + 1)) / n, az + ((bz - az) * (i + 1)) / n, s]); };
  reihe(-1.92, 1.42, -HO_TOR, 1.42, 3, 'v');
  reihe(HO_TOR, 1.42, 1.92, 1.42, 3, 'v');
  reihe(-1.92, -1.42, 1.92, -1.42, 6, 'h');
  reihe(-1.92, -1.42, -1.92, 1.42, 5, 'l');
  reihe(1.92, -1.42, 1.92, 1.42, 5, 'r');
  return L;
}
function hoZaun(b, M, t, L = hoFelder()) {
  const C = HO_FARBE[t];
  const pf = new Map();
  L.forEach(([ax, az, cx, cz]) => { for (const p of [[ax, az], [cx, cz]]) pf.set(p.map((q) => q.toFixed(2)).join(), p); });
  for (const [x, z] of pf.values()) {
    const i = Math.round((x + 2) * 9 + (z + 2) * 31);
    const q = zuHash(i, 41);
    const p = zuHash(i, 43);
    if (t === 1) gmStamm(b, M, [x, 0, z], [x + (q - 0.5) * 0.05, 0.34 + p * 0.07, z + (p - 0.5) * 0.04], 0.032, hoF(['#9c7448', '#8c6539', '#a88054'], i), 2);
    else {
      const w = t >= 4 ? 0.085 : 0.072;
      b.add(gmQ(w, 0.38, w), t >= 4 ? C.zaun : hoF([C.zaun, darker(C.zaun, 0.08)], i), t >= 4 ? { parent: M, p: [x, 0.19, z], shade: 0.18 } : ztQ(BAU3_HOLZ, { parent: M, p: [x, 0.19, z], r: [0, q * 0.2, (q - 0.5) * 0.03] }));
      if (t >= 3) b.add(ztStumpf(w + 0.03, w + 0.03, 0.02, 0.02, 0.045), t === 5 ? ZT_GOLD : darker(C.zaun, t >= 4 ? 0.12 : 0.2), { parent: M, p: [x, 0.38, z], shine: t === 5 ? 0.9 : 0 });
      else b.add(gmQ(w + 0.012, 0.012, w + 0.012), '#dcb98a', { parent: M, p: [x, 0.384, z], r: [0, q * 0.2, 0], mat: 'detail' });
    }
  }
  L.forEach(([ax, az, cx, cz]) => {
    const k = Math.round((ax + 2) * 5 + (az + 2) * 17);
    const len = Math.hypot(cx - ax, cz - az);
    const a = Math.atan2(-(cz - az), cx - ax);
    const Q = ztLage(M, [(ax + cx) / 2, 0, (az + cz) / 2], [0, a, 0]);
    const q = zuHash(k, 47);
    if (t === 1) {
      for (const [y, d] of [[0.13, 0.02], [0.27, -0.015]]) ztStab(b, Q, [-len / 2 - 0.05, y + (q - 0.5) * 0.05, d], [len / 2 + 0.05, y - (q - 0.5) * 0.05, d], 0.021, hoF(['#b1875a', '#9f774a', '#8c6539'], k + (y > 0.2 ? 1 : 0)), { seg: 6 });
      return;
    }
    const f = t >= 4 ? [C.zaun, darker(C.zaun, 0.05)] : [C.zaun, darker(C.zaun, 0.1), lighter(C.zaun, 0.06)];
    for (const y of [0.13, 0.29]) {
      const o = { parent: Q, p: [0, y, 0.03], r: [0, 0, t >= 4 ? 0 : (q - 0.5) * 0.035 * (y > 0.2 ? 1 : -1)] };
      b.add(gmQ(+(len + 0.02).toFixed(2), 0.062, 0.022), hoF(f, k + (y > 0.2 ? 1 : 0)), t >= 4 ? o : ztQ(BAU3_HOLZ, o));
    }
    if (t === 3) for (const s of [-1, 1]) b.add(gmQ(+(Math.hypot(len * 0.8, 0.15)).toFixed(2), 0.03, 0.014), darker(C.zaun, 0.14), { parent: Q, p: [0, 0.21, 0.018], r: [0, 0, s * Math.atan2(0.15, len * 0.8)], mat: 'detail' });
    // Staketen mit spitzem Kopf
    if (t >= 4) for (let j = 0; j < 4; j++) {
      const x = -len / 2 + (len * (j + 1)) / 5;
      b.add(gmQ(0.05, 0.3, 0.016), hoF(f, j + k), { parent: Q, p: [x, 0.19, 0.046], mat: 'detail' });
      b.add(gmQ(0.035, 0.035, 0.0155), hoF(f, j + k), { parent: Q, p: [x, 0.34, 0.046], r: [0, 0, Math.PI / 4], mat: 'detail' });
    }
  });
}
// Tor: Pfosten, offene Flügel, ab Form 2 ein Bogen mit Schild (ein Huhn), ab Form 5 gemauerte Pfeiler mit Laternen
function hoTor(b, M, t, st) {
  const C = HO_FARBE[t];
  const z = 1.42;
  for (const s of [-1, 1]) {
    // Flügel stehen nach innen offen
    const Q = ztLage(M, [s * (HO_TOR - 0.01), 0, z - 0.03], [0, s > 0 ? Math.PI - 1.25 : 1.25, 0]);
    for (const y of [0.13, 0.27]) b.add(gmQ(0.3, 0.045, 0.02), t >= 4 ? C.zaun : C.zaun, t >= 4 ? { parent: Q, p: [0.16, y, 0] } : ztQ(BAU3_HOLZ, { parent: Q, p: [0.16, y, 0] }));
    for (const x of [0.03, 0.16, 0.29]) b.add(gmQ(0.032, 0.25, 0.018), darker(C.zaun, 0.1), { parent: Q, p: [x, 0.2, 0.012], mat: 'detail' });
  }
  if (t === 1) return;
  const H = 0.98;
  for (const s of [-1, 1]) {
    const x = s * (HO_TOR + 0.02);
    if (t === 5) {
      for (let k = 0; k < 4; k++) b.add(fwStein(k + (s > 0 ? 3 : 0), 1), ['#b3aa98', '#9f9684'][k & 1], ztQ(BAU3_STATUE, { parent: M, p: [x, 0.07 + k * 0.125, z], s: [0.185, 0.13, 0.185], r: [0, k * 1.57, 0] }));
      b.add(gmQ(0.22, 0.04, 0.22), '#cbc2ae', { parent: M, p: [x, 0.55, z] });
    }
    const y0 = t === 5 ? 0.55 : 0;
    if (t >= 4) b.add(gmQ(0.085, +(H - y0).toFixed(3), 0.085), C.zaun, { parent: M, p: [x, (H + y0) / 2, z], shade: 0.15 });
    else gmStamm(b, M, [x, 0, z], [x + s * 0.01, H, z], 0.042, C.rahmen, 2);
    ztStab(b, M, [x, H - 0.24, z], [x - s * 0.17, H - 0.03, z], 0.02, t >= 4 ? C.zaun : C.rahmen, { kant: t >= 4, o: t >= 4 ? { mat: 'detail' } : undefined });
    if (t >= 3) gmLaterne(b, ztLage(M, [x + s * 0.13, H - 0.17, z + 0.02]).multiply(new THREE.Matrix4().makeScale(0.62, 0.62, 0.62)), 0, 0, 0);
    if (t >= 3) b.add(gmQ(0.13, 0.02, 0.02), '#33302e', { parent: M, p: [x + s * 0.075, H - 0.05, z + 0.02], mat: 'detail' });
  }
  if (t >= 4) b.add(gmQ(1.06, 0.075, 0.1), C.zaun, { parent: M, p: [0, H + 0.03, z] });
  else gmStamm(b, M, [-0.56, H + 0.03, z], [0.57, H + 0.045, z - 0.005], 0.045, C.rahmen, 3);
  // Schild an zwei Ketten
  const S = ztLage(M, [0, H - 0.17, z + 0.03], [-0.12, 0, 0.02]);
  for (const s of [-1, 1]) b.add(gmQ(0.01, 0.12, 0.01), '#4a4a50', { parent: M, p: [s * 0.13, H - 0.04, z + 0.035], mat: 'detail' });
  b.add(ztKante(0.4, 0.2, 0.03), t >= 4 ? '#8c2f24' : '#c79a60', t >= 4 ? { parent: S } : ztQ(BAU3_HOLZ, { parent: S }));
  b.add(gmQ(0.43, 0.024, 0.045), t === 5 ? ZT_GOLD : C.rahmen, { parent: S, p: [0, 0.1, 0], shine: t === 5 ? 0.9 : 0 });
  b.add(fwHahnGeo(), t >= 4 ? '#ffe9b0' : '#6a3f22', { parent: S, p: [0.0, -0.095, 0.022], s: [0.52, 0.5, 0.5], mat: 'detail' });
  // Stufe 10: ein goldenes Ei im Nest auf dem Torbogen
  if (st >= 10) {
    b.add(lathe3('honest', [[0.06, 0], [0.13, 0.03], [0.14, 0.07], [0.1, 0.06], [0, 0.03]], 11), '#b98f4a', ztQ(BAU3_STROH, { parent: M, p: [0, H + 0.065, z] }));
    b.add(lathe3('hoei', HO_EI, 14), '#ffcf3e', { parent: M, p: [0, H + 0.095, z], s: 2.1, shine: 1, top: '#fff2b8', topK: 0.6 });
  }
}
// Ei: Fuß bei 0, 0,1 hoch
const HO_EI = [[0, 0], [0.022, 0.004], [0.036, 0.02], [0.039, 0.038], [0.034, 0.062], [0.021, 0.085], [0.008, 0.097], [0, 0.1]];

// === Hühnerstall ===========================================================================================================
function hoStall(b, M, t, st) {
  const C = HO_FARBE[t];
  const Q = ztLage(M, [HOF_BAU.stall.x, 0, HOF_BAU.stall.z], [0, 0.05, 0]);
  const [W, D, y0, h, rise] = [0.92, 0.6, 0.27, t >= 3 ? 0.46 : 0.42, t === 1 ? 0.34 : 0.3];
  const y1 = y0 + h;
  // Stelzen mit Streben
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    if (t >= 5) b.add(fwStein((sx + sz + 4) % 5, 0), '#7d7466', ztQ(BAU3_STATUE, { parent: Q, p: [sx * 0.4, 0.03, sz * 0.24], s: [0.13, 0.08, 0.13] }));
    if (t <= 2) gmStamm(b, Q, [sx * 0.42, 0, sz * 0.26], [sx * 0.39, y0, sz * 0.24], 0.036, C.rahmen);
    else b.add(gmQ(0.07, y0, 0.07), t >= 4 ? darker(C.wand[1], 0.35) : C.rahmen, ztQ(BAU3_HOLZ, { parent: Q, p: [sx * 0.4, y0 / 2, sz * 0.24] }));
  }
  for (const s of [-1, 1]) ztStab(b, Q, [s * 0.4, 0.06, 0.25], [s * 0.18, y0 - 0.01, 0.25], 0.015, C.rahmen === '#f2eada' ? '#7d5a3a' : darker(C.wand[1], 0.3), { seg: 5 });
  b.add(gmQ(W + 0.1, 0.045, D + 0.08), t >= 4 ? '#8a6742' : C.rahmen, ztQ(BAU3_HOLZ, { parent: Q, p: [0, y0 + 0.005, 0] }));
  // Körper, Bretter vorn und an den Giebeln
  b.add(gmQ(W - 0.03, h, D - 0.03), darker(C.wand[1], 0.3), { parent: Q, p: [0, y0 + 0.02 + h / 2, 0] });
  b.add(prismGeo(), darker(C.wand[1], 0.25), { parent: Q, p: [0, y1 + 0.01, 0], s: [W - 0.03, rise, D - 0.02] });
  hoBretter(b, Q, -W / 2, W / 2, D / 2, y0 + 0.02, y1 + 0.02, 9, C.wand, 1);
  for (const s of [-1, 1]) {
    const G = ztLage(Q, [s * W / 2, 0, 0], [0, s * Math.PI / 2, 0]);
    hoBretter(b, G, -D / 2, D / 2, 0, y0 + 0.02, (x) => y1 + rise * (1 - Math.abs(x) / (D / 2)) * 0.96, 6, C.wand, 5 + s);
    // Belüftungsloch im Giebel
    b.add(cyl3(0.05, 0.05, 0.02, 10), '#1c130d', { parent: G, p: [0, y1 + 0.07, 0.018], r: [Math.PI / 2, 0, 0], mat: 'detail' });
    b.add(torus3(0.053, 0.011, Math.PI * 2, 4, 12), C.rahmen, { parent: G, p: [0, y1 + 0.07, 0.024], mat: 'detail' });
  }
  // Eckpfosten
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(gmQ(0.055, h + 0.02, 0.055), C.rahmen, t >= 4 ? { parent: Q, p: [sx * W / 2, y0 + 0.02 + h / 2, sz * D / 2] } : ztQ(BAU3_HOLZ, { parent: Q, p: [sx * W / 2, y0 + 0.02 + h / 2, sz * D / 2] }));
  b.add(gmQ(W + 0.02, 0.04, 0.05), C.rahmen, { parent: Q, p: [0, y1 + 0.02, D / 2 + 0.01] });
  // Schlupfloch, Schieber, Rampe mit Sprossen
  const lx = -0.2;
  hoBogen(b, Q, lx, y0 + 0.03, D / 2 + 0.022, 0.19, 0.16, C.rahmen);
  b.add(gmQ(0.2, 0.1, 0.016), lighter(C.wand[0], 0.12), ztQ(BAU3_HOLZ, { parent: Q, p: [lx, y1 - 0.055, D / 2 + 0.045] }));
  b.add(gmQ(0.008, 0.09, 0.008), ZT_SEIL, { parent: Q, p: [lx, y1 + 0.02, D / 2 + 0.05], mat: 'detail' });
  const R = [[lx, y0 + 0.025, D / 2 + 0.02], [lx - 0.02, 0.03, D / 2 + 0.62]];
  const rl = Math.hypot(R[1][1] - R[0][1], R[1][2] - R[0][2]);
  const ra = Math.atan2(R[0][1] - R[1][1], R[1][2] - R[0][2]);
  const RQ = ztLage(Q, [lx - 0.01, (R[0][1] + R[1][1]) / 2, (R[0][2] + R[1][2]) / 2], [ra, -0.03, 0]);
  for (const s of [-1, 1]) b.add(gmQ(0.105, 0.022, +rl.toFixed(3)), hoF(['#b98d59', '#a97c49'], s + 1), ztQ(BAU3_HOLZ, { parent: RQ, p: [s * 0.055, 0, 0] }));
  for (let k = 0; k < 6; k++) b.add(gmQ(0.22, 0.02, 0.022), '#7d5836', { parent: RQ, p: [0, 0.02, -rl / 2 + (k + 0.6) * (rl / 6)], r: [0, (zuHash(k, 8) - 0.5) * 0.12, 0], mat: 'detail' });
  // Fenster
  hoFenster(b, Q, 0.2, y0 + 0.27, D / 2 + 0.02, 0.2, 0.16, C.rahmen, t >= 2);
  // Legenest an der rechten Seite: schräger Deckel, im Stroh liegen Eier
  const N = ztLage(Q, [W / 2 + 0.02, y0 + 0.02, 0.02], [0, Math.PI / 2, 0]);
  b.add(gmQ(0.42, 0.19, 0.2), C.wand[1], ztQ(BAU3_HOLZ, { parent: N, p: [0, 0.095, 0.1] }));
  b.add(gmQ(0.38, 0.03, 0.17), '#d9b45c', ztQ(BAU3_STROH, { parent: N, p: [0, 0.19, 0.1] }));
  for (const [x, z, r] of [[-0.11, 0.1, 0.4], [-0.02, 0.12, -0.5], [-0.07, 0.06, 1.2], [0.1, 0.1, 0.2]]) b.add(lathe3('hoei', HO_EI, 10), x > 0 ? '#f7efe0' : '#e3b487', { parent: N, p: [x, 0.222, z], r: [Math.PI / 2, r, 0], s: 0.95, mat: 'detail' });
  b.add(gmQ(0.46, 0.022, 0.24), C.dach[0], { parent: N, p: [0, 0.335, 0.045], r: [-0.95, 0, 0], mat: 'bau', shine: t === 1 ? BAU3_STROH : BAU3_HOLZ });
  ztStab(b, N, [0.17, 0.19, 0.16], [0.17, 0.32, 0.1], 0.009, '#8a6238', { seg: 4, o: { mat: 'detail' } });
  // Dach
  hoSattel(b, Q, W + 0.22, D / 2 + 0.13, y1 - 0.02, rise + 0.085, C.dach, C.art, t === 1 ? 3 : 4, t === 1 ? 6 : 9, 2);
  for (const s of [-1, 1]) for (const d of [-1, 1]) {
    // Windbretter am Giebel
    const a = Math.atan2(rise + 0.085, D / 2 + 0.13);
    b.add(gmQ(0.028, 0.06, +(Math.hypot(rise + 0.085, D / 2 + 0.13)).toFixed(3)), C.rahmen, { parent: Q, p: [s * (W / 2 + 0.115), y1 - 0.02 + (rise + 0.085) / 2 + 0.01, d * (D / 2 + 0.13) / 2], r: [d * a, 0, 0] });
  }
  if (t >= 4) fwWetterhahn(b, ztLage(Q, [0.3, y1 + rise + 0.05, 0], [0, 0, 0]).multiply(new THREE.Matrix4().makeScale(0.42, 0.42, 0.42)), t === 5 ? ZT_GOLD : '#5c6470', 0);
}

// === Scheune ===============================================================================================================
// Mansarddach mit First nach vorn: Profil [halbe Breite, Höhe] von der Traufe bis zum First
function hoScheune(b, M, t, st) {
  const C = HO_FARBE[t];
  const Q = ztLage(M, [HOF_BAU.scheune.x, 0, HOF_BAU.scheune.z], [0, -0.03, 0]);
  const g = st >= 9 ? 1 : st >= 7 ? 0.97 : 0.92;
  const [W, D] = [1.42 * g, 1.12];
  const y0 = 0.08;
  const h = 0.62 * g; // Oberkante Wand
  const P = [[W / 2 + 0.09, h - 0.05], [W * 0.335, h + 0.4 * g], [0, h + 0.6 * g]];
  const zv = D / 2;
  const stein = t === 5 ? ['#b8ae9b', '#a49a87', '#c6bdab'] : ['#9a917f', '#8a8170', '#a69d8a'];
  // Sockel
  b.add(gmQ(W + 0.02, y0 + 0.04, D + 0.02), '#7b7364', ztQ(BAU3_RUND, { parent: Q, p: [0, (y0 + 0.04) / 2, 0] }));
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) b.add(fwStein((k + s + 5) % 6, 1), hoF(stein, k + s + 1), ztQ(BAU3_STATUE, { parent: Q, p: [s * (W / 2 - 0.09 - k * 0.15), 0.06, zv + 0.012], s: [0.15, t === 5 ? 0.17 : 0.12, 0.06] }));
  // Wände innen dunkel, außen Bretter
  b.add(gmQ(W - 0.05, h - y0, D - 0.06), darker(C.wand[1], 0.42), { parent: Q, p: [0, y0 + (h - y0) / 2, -0.01] });
  const oben = (x) => { const a = Math.abs(x); const [A, B, E] = [[W / 2, h], P[1], P[2]]; return a > B[0] ? A[1] + ((B[1] - A[1]) * (A[0] - a)) / (A[0] - B[0]) : B[1] + ((E[1] - B[1]) * (B[0] - a)) / B[0]; };
  for (const s of [-1, 1]) {
    // Giebel: vorn mit Lücke für das Tor
    const G = ztLage(Q, [0, 0, s * (zv - 0.01)], [0, s > 0 ? 0 : Math.PI, 0]);
    if (s < 0) { hoBretter(b, G, -W / 2, W / 2, 0, y0, (x) => oben(x) - 0.01, 8, C.wand, 30, 0.04); continue; }
    const n = 13;
    const w = W / n;
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + (i + 0.5) * w;
      const u = Math.abs(x) < 0.33 ? 0.56 * g : y0;
      const q = zuHash(i, 61);
      b.add(gmQ(+(w * 0.95).toFixed(3), +(oben(x) - u).toFixed(2), 0.034), hoF(C.wand, i + (q > 0.6 ? 1 : 0)), ztQ(BAU3_HOLZ, { parent: G, p: [x, (oben(x) + u) / 2 - 0.005, q * 0.006] }));
    }
  }
  for (const s of [-1, 1]) hoBretter(b, ztLage(Q, [s * (W / 2 - 0.012), 0, 0], [0, s * Math.PI / 2, 0]), -D / 2, D / 2, 0, y0, h, 9, C.wand, 40 + s, 0.034);
  // weiße Leisten: Ecken, Querbalken, Windbretter längs des Dachs
  const O = (p, w, hh, d, r = 0, o) => b.add(gmQ(+w.toFixed(3), +hh.toFixed(3), d), C.rahmen, Object.assign(t >= 4 ? {} : { mat: 'bau', shine: BAU3_HOLZ }, { parent: Q, p, r: [0, 0, r] }, o));
  for (const s of [-1, 1]) {
    O([s * (W / 2 - 0.02), y0 + (h - y0) / 2, zv + 0.014], 0.065, h - y0, 0.035);
    for (const [A, B, d] of [[P[0], P[1], 0.05], [P[1], P[2], 0.05]]) {
      const l = Math.hypot(A[0] - B[0], A[1] - B[1]) + 0.03;
      const a = Math.atan2(B[1] - A[1], B[0] - A[0]);
      O([s * (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 0.005, zv + 0.075], l, 0.062, d, s > 0 ? a : -a);
      O([s * (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 0.005, -zv - 0.075], l, 0.062, d, s > 0 ? a : -a);
    }
  }
  O([0, h + 0.005, zv + 0.016], W * 0.99, 0.05, 0.036);
  // Dachflächen: hoDachflaeche rechnet längs x, deshalb um 90 Grad gedreht
  const R = ztLage(Q, [0, 0, 0], [0, Math.PI / 2, 0]);
  const L = D + 0.2;
  for (const s of [1, -1]) {
    hoDachflaeche(b, R, [P[0][1], s * P[0][0]], [P[1][1], s * P[1][0]], -L / 2, L / 2, 4, 8, C.dach, C.art, 60 + s);
    hoDachflaeche(b, R, [P[1][1] - 0.01, s * (P[1][0] + 0.03)], [P[2][1], 0], -L / 2, L / 2, 3, 8, C.dach, C.art, 70 + s);
  }
  for (const s of [-1, 1]) b.add(gmQ(0.13, 0.034, +(L + 0.03).toFixed(3)), t === 5 ? ZT_GOLD : darker(C.dach[0], 0.2), { parent: Q, p: [s * 0.05, P[2][1] + 0.044, 0], r: [0, 0, -s * 0.62], shine: t === 5 ? 0.8 : 0 });
  // Tor: dunkler Raum mit Stroh und Laternenlicht, ein Flügel zu, einer offen
  const TH = 0.55 * g;
  b.add(gmQ(0.62, TH - y0 + 0.02, 0.02), '#19110b', { parent: Q, p: [0, (TH + y0) / 2, zv - 0.03] });
  hoBallen(b, Q, 0.12, 0.09, zv - 0.0, 0.2, 0.72);
  b.add(sphere3(0.035, 7, 5), '#ffc566', { parent: Q, p: [0.13, TH - 0.07, zv - 0.005], mat: 'glow' });
  for (const s of [-1, 1]) O([s * 0.335, (TH + y0) / 2, zv + 0.02], 0.05, TH - y0 + 0.05, 0.045);
  O([0, TH + 0.02, zv + 0.02], 0.72, 0.055, 0.045);
  const fluegel = (F) => {
    hoBretter(b, F, 0, 0.3, 0, y0 + 0.01, TH - 0.01, 4, [lighter(C.wand[0], 0.06), C.wand[0]], 80, 0.022);
    const m = (y0 + TH) / 2;
    const hh = TH - y0 - 0.02;
    for (const s of [-1, 1]) b.add(gmQ(0.3, 0.04, 0.016), C.rahmen, { parent: F, p: [0.15, m + s * (hh / 2 - 0.03), 0.018], mat: 'detail' });
    for (const s of [-1, 1]) b.add(gmQ(0.035, +hh.toFixed(2), 0.0155), C.rahmen, { parent: F, p: [0.15 + s * 0.13, m, 0.018], mat: 'detail' });
    b.add(gmQ(+Math.hypot(0.26, hh - 0.08).toFixed(3), 0.035, 0.015), C.rahmen, { parent: F, p: [0.15, m, 0.018], r: [0, 0, Math.atan2(hh - 0.08, 0.26)], mat: 'detail' });
    b.add(gmQ(+Math.hypot(0.26, hh - 0.08).toFixed(3), 0.035, 0.0145), C.rahmen, { parent: F, p: [0.15, m, 0.018], r: [0, 0, -Math.atan2(hh - 0.08, 0.26)], mat: 'detail' });
  };
  fluegel(ztLage(Q, [-0.31, 0, zv + 0.03], [0, -0.22, 0]));
  fluegel(ztLage(Q, [0.31, 0, zv + 0.035], [0, -0.95, 0]));
  // Heuboden: Luke mit Balken, Rolle und einem Ballen am Seil
  const ly = h + 0.15 * g;
  hoBogen(b, Q, 0, ly, zv + 0.02, 0.24, 0.13, C.rahmen);
  b.add(gmQ(0.2, 0.05, 0.05), '#e0bb62', ztQ(BAU3_STROH, { parent: Q, p: [0, ly + 0.03, zv + 0.035] }));
  for (let i = 0; i < 7; i++) b.add(gmQ(0.011, 0.09, 0.011), i % 2 ? '#f0d48a' : '#cda552', { parent: Q, p: [-0.085 + i * 0.028, ly + 0.015, zv + 0.06], r: [0.9, 0, (i - 3) * 0.2], mat: 'detail' });
  b.add(gmQ(0.05, 0.05, 0.36), t >= 4 ? '#7d5836' : C.rahmen, ztQ(BAU3_BALKEN, { parent: Q, p: [0, P[2][1] - 0.09, zv + 0.13] }));
  b.add(cyl3(0.035, 0.035, 0.03, 9), '#4a4a50', { parent: Q, p: [0, P[2][1] - 0.14, zv + 0.27], r: [0, 0, Math.PI / 2], mat: 'detail' });
  b.add(gmQ(0.01, 0.2, 0.01), ZT_SEIL, { parent: Q, p: [0.02, P[2][1] - 0.24, zv + 0.27], mat: 'detail' });
  // Laterne neben dem Tor
  fwLaterne(b, ztLage(Q, [-0.53, 0.44 * g, zv + 0.02]).multiply(new THREE.Matrix4().makeScale(0.68, 0.68, 0.68)), 0, 0, 0, '#3a3a42');
  if (t >= 4) fwWetterhahn(b, ztLage(Q, [0, P[2][1] + 0.02, -0.18], [0, 0, 0]).multiply(new THREE.Matrix4().makeScale(0.62, 0.62, 0.62)), t === 5 ? ZT_GOLD : '#6a717c', 0.5);
  if (t === 5) {
    // Silo daneben: Dauben, Eisenringe, Kuppel
    const S = ztLage(M, [1.72, 0, -1.02]);
    b.add(cyl3(0.2, 0.2, 1.12, 14), '#cfc6b4', ztQ(BAU3_RUND, { parent: S, p: [0, 0.56, 0], shade: 0.2 }));
    for (const y of [0.12, 0.38, 0.64, 0.9, 1.1]) b.add(cyl3(0.207, 0.207, 0.028, 14), y > 1 ? ZT_GOLD : '#6c737f', { parent: S, p: [0, y, 0], shine: 0.7 });
    b.add(lathe3('hokuppel', [[0.225, 0], [0.215, 0.06], [0.16, 0.15], [0.08, 0.205], [0, 0.22]], 14), C.dach[0], { parent: S, p: [0, 1.12, 0], top: lighter(C.dach[0], 0.2), topK: 0.5 });
    b.add(sphere3(0.028, 7, 5), ZT_GOLD, { parent: S, p: [0, 1.36, 0], shine: 1 });
    for (let k = 0; k < 6; k++) b.add(gmQ(0.09, 0.014, 0.02), '#5c636f', { parent: S, p: [-0.12, 0.18 + k * 0.16, 0.175], r: [0, -0.6, 0], mat: 'detail' });
  }
}

// === Obst, Bienen, Tisch und Kleinkram =====================================================================================
function hoBaum(b, M, st) {
  const { x, z } = HOF_BAU.baum;
  const g = 0.5 + 0.035 * st;
  const Q = ztLage(M, [x, 0, z], [0, 0.6, 0.02]);
  const S = new THREE.Matrix4().multiplyMatrices(Q, new THREE.Matrix4().makeScale(g, g, g));
  ztStab(b, S, [0, 0, 0], [0.05, 0.75, 0.02], 0.1, '#7a5636', { r2: 0.07, seg: 8 });
  for (const [dx, dz, y] of [[0.36, 0.1, 1.15], [-0.32, 0.12, 1.1], [0.02, -0.3, 1.2], [0.05, 0.3, 1.0]]) ztStab(b, S, [0.05, 0.66, 0.02], [dx, y, dz], 0.05, '#7a5636', { r2: 0.028, seg: 5 });
  for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.4; ztStab(b, S, [Math.cos(a) * 0.05, 0.12, Math.sin(a) * 0.05], [Math.cos(a) * 0.2, 0.0, Math.sin(a) * 0.2], 0.04, '#6d4c30', { r2: 0.015, seg: 5 }); }
  const L = [[0, 1.45, 0, 0.4, 1], [0.4, 1.25, 0.12, 0.33, 0], [-0.38, 1.22, 0.1, 0.34, 0], [0.04, 1.2, 0.38, 0.34, 2], [0.06, 1.25, -0.34, 0.34, 0], [-0.14, 1.62, 0.1, 0.25, 1]];
  L.forEach(([a, y, c, r, f], i) => b.add(fwBusch(i & 3), null, { parent: S, p: [a, y, c], r: [0, i * 1.9, 0], s: [r, r * 0.86, r] }));
  // Äpfel
  const n = st >= 9 ? 16 : st >= 5 ? 12 : st >= 3 ? 8 : 4;
  for (let i = 0; i < n; i++) {
    const [a, y, c, r] = L[i % L.length];
    const w = 0.4 + (i * 1.13) % 2.4;
    b.add(sphere3(0.05, 7, 5), i % 4 === 3 ? '#e8b03a' : '#cf3a2c', { parent: S, p: [a + Math.cos(w) * r * 0.86, y - r * 0.2 + ((i * 7) % 5) * 0.05, c + Math.sin(w) * r * 0.92], mat: 'detail', top: '#f0705a', topK: 0.5 });
  }
  for (const [a, c] of [[0.36, 0.3], [-0.24, 0.42], [0.12, 0.52]]) b.add(sphere3(0.034, 6, 5), '#cf3a2c', { parent: Q, p: [a * 0.8, 0.034, c * 0.8], mat: 'detail' });
}
// Bienenkasten: zwei bis drei Zargen auf Füßen, Flugbrett, Blechdach mit Stein, ringsum Blumen
function hoBeute(b, M, x, z, f, i, st) {
  const Q = ztLage(M, [x, 0, z], [0, 0.42 + i * 0.12, 0]).multiply(new THREE.Matrix4().makeScale(0.8, 0.8, 0.8));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(gmQ(0.035, 0.11, 0.035), '#7d5836', { parent: Q, p: [sx * 0.11, 0.055, sz * 0.1] });
  const n = st >= 8 ? 3 : 2;
  for (let k = 0; k < n; k++) {
    const c = k === n - 1 ? lighter(f, 0.16) : f;
    b.add(ztKante(0.3, 0.125, 0.27), k % 2 ? darker(c, 0.05) : c, ztQ(BAU3_HOLZ, { parent: Q, p: [0, 0.175 + k * 0.132, 0], r: [0, (k - 1) * 0.04, 0] }));
    // Griffmulden
    b.add(gmQ(0.09, 0.022, 0.012), darker(f, 0.35), { parent: Q, p: [0, 0.195 + k * 0.132, 0.134], mat: 'detail' });
  }
  const y = 0.115 + n * 0.132;
  b.add(gmQ(0.2, 0.02, 0.012), '#1c130d', { parent: Q, p: [0, 0.128, 0.137], mat: 'detail' });
  b.add(gmQ(0.24, 0.018, 0.1), '#b98d59', ztQ(BAU3_HOLZ, { parent: Q, p: [0, 0.108, 0.17], r: [0.16, 0, 0] }));
  b.add(ztKante(0.33, 0.035, 0.31), '#8b95a1', { parent: Q, p: [0, y + 0.012, 0], r: [0.07, 0, 0], shine: 0.6 });
  for (const s of [-1, 0, 1]) b.add(gmQ(0.014, 0.01, 0.3), '#a9b2bd', { parent: Q, p: [s * 0.1, y + 0.033, 0], r: [0.07, 0, 0], mat: 'detail' });
  b.add(rockGeo(i + 1, 0), '#9d9686', { parent: Q, p: [0.05, y + 0.05, -0.03], s: [0.05, 0.034, 0.044], mat: 'detail' });
  fwBlumen(b, M, x + 0.17, z + 0.17, 5, i + 1, 0.56, 0.09);
  fwBlumen(b, M, x - 0.13, z + 0.18, 3, i + 3, 0.5, 0.06);
}
// Glas mit Honig, Kanne mit Milch
function hoGlas(b, M, x, y, z, g = 1) {
  b.add(cyl3(0.034, 0.032, 0.06, 9), '#e9a21e', { parent: M, p: [x, y + 0.03 * g, z], s: g, shine: 0.8, top: '#ffd05a', topK: 0.5 });
  b.add(cyl3(0.036, 0.036, 0.02, 9), '#d9574a', { parent: M, p: [x, y + 0.069 * g, z], s: g, mat: 'detail' });
  b.add(gmQ(0.036, 0.028, 0.006), '#fbf3dc', { parent: M, p: [x, y + 0.03 * g, z + 0.033 * g], s: g, mat: 'detail' });
}
function hoKanne(b, M, x, y, z, g = 1, r = 0) {
  const Q = ztLage(M, [x, y, z], [0, r, 0]);
  b.add(lathe3('hokanne', [[0.062, 0], [0.07, 0.012], [0.07, 0.15], [0.064, 0.172], [0.041, 0.2], [0.041, 0.222]], 11), '#8d97a5', { parent: Q, s: g, shine: 0.9, shade: 0.32, top: '#c9d2dd', topK: 0.35 });
  b.add(lathe3('hodeckel', [[0.041, 0], [0.056, 0.006], [0.056, 0.022], [0.03, 0.034], [0, 0.036]], 11), '#68717e', { parent: Q, p: [0, 0.216 * g, 0], s: g, shine: 0.9 });
  b.add(gmQ(0.05, 0.016, 0.016), '#4d545f', { parent: Q, p: [0, 0.262 * g, 0], s: g, mat: 'detail' });
  for (const h of [0.03, 0.142]) b.add(cyl3(0.0735, 0.0735, 0.011, 11), '#5f6875', { parent: Q, p: [0, h * g, 0], s: g, mat: 'detail' });
  for (const s of [-1, 1]) b.add(torus3(0.028, 0.007, Math.PI, 4, 6), '#4d545f', { parent: Q, p: [s * 0.062 * g, 0.172 * g, 0], r: [0, 0, -s * Math.PI / 2], s: g, mat: 'detail' });
}
// Hoftisch mit gestreiftem Dach: was gerade im Lager liegt (f 0–3)
function hoTisch(b, M, t, st, f) {
  const C = HO_FARBE[t];
  const Q = ztLage(M, [HOF_BAU.tisch.x, 0, HOF_BAU.tisch.z], [0, 0.04, 0]);
  const holz = t >= 4 ? '#c79a62' : '#b48652';
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(gmQ(0.036, 0.25, 0.036), darker(holz, 0.25), ztQ(BAU3_HOLZ, { parent: Q, p: [sx * 0.29, 0.125, sz * 0.09] }));
  for (let k = 0; k < 3; k++) b.add(gmQ(0.68, 0.028, 0.082), hoF([holz, darker(holz, 0.07), lighter(holz, 0.06)], k), ztQ(BAU3_HOLZ, { parent: Q, p: [0, 0.264, -0.085 + k * 0.085] }));
  b.add(gmQ(0.62, 0.02, 0.18), darker(holz, 0.15), ztQ(BAU3_HOLZ, { parent: Q, p: [0, 0.09, 0] }));
  if (t >= 2) {
    // Dach aus Stoffbahnen
    for (const s of [-1, 1]) b.add(gmQ(0.028, 0.66, 0.028), darker(holz, 0.2), { parent: Q, p: [s * 0.31, 0.33, -0.12] });
    for (let k = 0; k < 7; k++) {
      const x = -0.33 + k * 0.11;
      const f1 = k % 2 ? '#f5ecd8' : t >= 5 ? '#3f6ab0' : t >= 4 ? '#c23b30' : '#cf7a34';
      b.add(gmQ(0.11, 0.016, 0.28), f1, { parent: Q, p: [x, 0.66, -0.02], r: [0.42, 0, 0] });
      b.add(gmQ(0.1, 0.045, 0.012), f1, { parent: Q, p: [x, 0.585, 0.112], mat: 'detail' });
    }
  }
  const y = 0.28;
  // Korb mit Eiern
  const eier = [0, 3, 6, 10][f];
  b.add(lathe3('hokorb', [[0.075, 0], [0.105, 0.05], [0.112, 0.066], [0.095, 0.066], [0.085, 0.04], [0, 0.034]], 11), '#b98a4e', ztQ(BAU3_STROH, { parent: Q, p: [-0.19, y, 0.0], shade: 0.2 }));
  for (let i = 0; i < eier; i++) {
    const a = i * 2.4;
    const r = i === 0 ? 0 : i < 7 ? 0.055 : 0.03;
    b.add(lathe3('hoei', HO_EI, 10), hoF(['#f6ecdc', '#e2b184', '#f1dcc0'], i), { parent: Q, p: [-0.19 + Math.cos(a) * r, y + 0.034 + (i >= 7 ? 0.04 : 0), Math.sin(a) * r], r: [0.5, a, 0.2], s: 0.66, mat: 'detail' });
  }
  if (st >= 3) for (let i = 0; i < [0, 1, 2, 4][f]; i++) hoGlas(b, Q, 0.0 + (i % 2) * 0.078, y + (i > 1 ? 0.0 : 0), 0.045 - (i >> 1) * 0.085, 1);
  if (st >= 5) for (let i = 0; i < [0, 1, 2, 3][f]; i++) {
    // Milchflaschen
    const x = 0.17 + i * 0.062;
    b.add(lathe3('hoflasche', [[0.025, 0], [0.027, 0.01], [0.027, 0.075], [0.013, 0.105], [0.013, 0.13], [0, 0.13]], 9), '#fbfaf5', { parent: Q, p: [x, y, (i % 2 ? 0.02 : -0.03)], shine: 0.7 });
    b.add(cyl3(0.016, 0.016, 0.014, 7), '#4a86c8', { parent: Q, p: [x, y + 0.133, (i % 2 ? 0.02 : -0.03)], mat: 'detail' });
  }
  // Kreidetafel lehnt am Tischbein
  const T = ztLage(Q, [0.44, 0.0, 0.1], [-0.2, -0.25, 0.03]);
  b.add(gmQ(0.17, 0.22, 0.018), '#8a6238', { parent: T, p: [0, 0.13, 0] });
  b.add(gmQ(0.14, 0.185, 0.012), '#2e3a34', { parent: T, p: [0, 0.13, 0.008], mat: 'detail' });
  b.add(lathe3('hoei', HO_EI, 8), '#f4f1e6', { parent: T, p: [-0.03, 0.12, 0.013], s: [0.6, 0.75, 0.08], mat: 'detail' });
  for (const [w, h] of [[0.045, 0.155], [0.035, 0.135], [0.09, 0.085], [0.07, 0.065]]) b.add(gmQ(w, 0.007, 0.003), '#e9e6da', { parent: T, p: [w < 0.06 ? 0.035 : 0, h, 0.0155], mat: 'detail' });
}
// Trog mit Wasser (Kuh und Hühner trinken daraus)
function hoTrog(b, M, t) {
  const Q = ztLage(M, [HOF_BAU.trog.x, 0, HOF_BAU.trog.z], [0, 0.03, 0]);
  const f = t >= 5 ? '#b3aa98' : '#9a6f42';
  const o = t >= 5 ? ztQ(BAU3_STATUE, {}) : ztQ(BAU3_HOLZ, {});
  const B = (w, h, d, p, r = [0, 0, 0], c = f) => b.add(gmQ(w, h, d), c, Object.assign({}, o, { parent: Q, p, r }));
  for (const s of [-1, 1]) {
    B(0.72, 0.15, 0.035, [0, 0.13, s * 0.105], [s * 0.2, 0, 0], s > 0 ? f : darker(f, 0.12));
    B(0.035, 0.16, 0.24, [s * 0.36, 0.13, 0], [0, 0, 0], darker(f, 0.08));
    B(0.05, 0.12, 0.26, [s * 0.24, 0.05, 0], [0, 0, 0], darker(f, 0.25));
  }
  b.add(gmQ(0.69, 0.02, 0.2), '#4f9fd0', { parent: Q, p: [0, 0.165, 0], shine: 1, top: '#a7dcf6', topK: 0.5 });
  for (const [x, z, w] of [[-0.18, 0.03, 0.14], [0.12, -0.03, 0.18], [0.2, 0.04, 0.08]]) b.add(gmQ(w, 0.004, 0.012), '#dff3fc', { parent: Q, p: [x, 0.177, z], mat: 'detail' });
}
function hoKarren(b, M, x, z, r, st) {
  const Q = ztLage(M, [x, 0, z], [0, r, 0]);
  b.add(cyl3(0.11, 0.11, 0.04, 12), '#7d5836', ztQ(BAU3_HOLZ, { parent: Q, p: [0, 0.11, 0.3], r: [0, 0, Math.PI / 2] }));
  b.add(torus3(0.11, 0.014, Math.PI * 2, 4, 14), '#5c616b', { parent: Q, p: [0, 0.11, 0.3], r: [0, Math.PI / 2, 0], mat: 'detail' });
  for (const s of [-1, 1]) {
    ztStab(b, Q, [s * 0.05, 0.11, 0.3], [s * 0.17, 0.25, -0.42], 0.018, '#a27a4c', { seg: 6 });
    b.add(gmQ(0.03, 0.2, 0.03), '#7d5836', { parent: Q, p: [s * 0.13, 0.1, -0.14], r: [0.15, 0, 0] });
    b.add(gmQ(0.024, 0.13, 0.4), '#b48652', ztQ(BAU3_HOLZ, { parent: Q, p: [s * 0.155, 0.27, 0.02], r: [0, 0, -s * 0.22] }));
  }
  b.add(gmQ(0.28, 0.024, 0.4), '#a3763f', ztQ(BAU3_HOLZ, { parent: Q, p: [0, 0.2, 0.02] }));
  b.add(gmQ(0.3, 0.14, 0.024), '#a97c49', ztQ(BAU3_HOLZ, { parent: Q, p: [0, 0.27, 0.225], r: [0.25, 0, 0] }));
  // Heu darauf
  b.add(sphere3(0.17, 10, 7), '#dcb45a', ztQ(BAU3_STROH, { parent: Q, p: [0, 0.31, 0.0], s: [0.95, 0.72, 1.18], top: '#edcd7e', topK: 0.5 }));
  for (let i = 0; i < 9; i++) { const a = i * 2.4; b.add(gmQ(0.01, 0.11, 0.01), i % 2 ? '#f0d48a' : '#cda552', { parent: Q, p: [Math.cos(a) * 0.12, 0.38, Math.sin(a) * 0.14], r: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9], mat: 'detail' }); }
}
function hoSonnenblume(b, M, x, z, h, r) {
  const Q = ztLage(M, [x, 0, z], [0.04, r, 0.03]);
  ztStab(b, Q, [0, 0, 0], [0.01, h, 0.02], 0.014, '#5d8c37', { seg: 5, o: { mat: 'detail' } });
  for (const [y, s] of [[0.3, 1], [0.46, -1], [0.62, 1]]) b.add(sphere3(1, 7, 4), '#6aa03e', { parent: Q, p: [s * 0.055, h * y, 0.01], s: [0.062, 0.012, 0.036], r: [0, 0, s * 0.35], mat: 'detail' });
  const K = ztLage(Q, [0.01, h + 0.01, 0.03], [-0.5, 0, 0]);
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; b.add(sphere3(1, 6, 3), i % 2 ? '#f4c230' : '#e9a91e', { parent: K, p: [Math.cos(a) * 0.062, Math.sin(a) * 0.062, 0], s: [0.034, 0.016, 0.008], r: [0, 0, a], mat: 'detail' }); }
  b.add(sphere3(0.042, 9, 6), '#6a4322', { parent: K, p: [0, 0, 0.008], s: [1, 1, 0.45], mat: 'detail', top: '#8a5a30', topK: 0.4 });
}
function hoKuerbis(b, M, x, z, g, f = '#e07b28') {
  const Q = ztLage(M, [x, 0, z], [0, x * 5, 0.05]);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; b.add(sphere3(0.07, 8, 6), i % 2 ? f : darker(f, 0.07), { parent: Q, p: [Math.cos(a) * 0.045 * g, 0.062 * g, Math.sin(a) * 0.045 * g], s: [g, g * 0.92, g], shade: 0.25, mat: 'detail' }); }
  ztStab(b, Q, [0, 0.11 * g, 0], [0.02 * g, 0.165 * g, 0.012], 0.013 * g, '#5e7a34', { seg: 5, o: { mat: 'detail' } });
}
// Wimpelkette von a nach c, durchhängend
function hoWimpel(b, M, a, c, n) {
  const P = (k) => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k - Math.sin(k * Math.PI) * 0.12, a[2] + (c[2] - a[2]) * k];
  const F = ['#d8483a', '#f2c23c', '#4a86c8', '#f6f1e6', '#5c9a3e'];
  for (let i = 0; i < n; i++) {
    const [p, q] = [P(i / n), P((i + 1) / n)];
    zwStab(b, M, p, q, 0.006, '#e6dcc4', { mat: 'detail' });
    const m = P((i + 0.5) / n);
    b.add(ztStumpf(0.004, 0.008, 0.075, 0.008, 0.095), hoF(F, i), { parent: M, p: [m[0], m[1] - 0.095, m[2]], r: [0, Math.atan2(-(c[2] - a[2]), c[0] - a[0]), 0], mat: 'detail' });
  }
}

// === Der Hof ===============================================================================================================
// Boden: Im Gelände sind Hof und Weg echte Erdwege (hoErdeFelder, zgZiel in zuhause-grund.js), so fallen die Schatten richtig und
// 2D hat ihn auch. Reihen von hinten nach vorn, x: Erde, dazwischen Gras
const HO_ERDE = ['.....', 'xxxx.', 'xxx..', '..x..'];
// Kacheln [Spalte, Reihe, Erde?] auf der Grundfläche, gedreht um r Vierteldrehungen (Ecke links hinten ist 0, 0)
function hoErdeFelder(r) {
  const out = [];
  HO_ERDE.forEach((Z, j) => [...Z].forEach((c, i) => {
    const [a, d] = zuUm(i - 2, j - 1.5, r & 3);
    out.push([a + (r & 1 ? 1.5 : 2), d + (r & 1 ? 2 : 1.5), c === 'x']);
  }));
  return out.map(([a, d, e]) => [Math.round(a), Math.round(d), e]);
}
// Für Bilder und das Stück in der Hand liegen die Flecken als flache Formen dabei
function hoErde3(b, M, st) {
  const t = hoForm(st);
  b.add(gmFleck(2), '#6c9446', { parent: M, p: [1.12, 0.012, 0.66], s: [0.82, 1, 0.72], mat: 'detail' });
  for (const [v, x, z, rx, rz, y, f] of [[0, -0.42, 0.42, 1.0, 0.78, 0.022, '#94985a'], [1, -0.42, 0.42, 0.88, 0.66, 0.034, '#b79a66'], [2, 0.02, 1.12, 0.42, 0.5, 0.04, '#b2945f'], [3, -1.0, -0.02, 0.42, 0.34, 0.046, '#ae9060'],
    ...(t >= 3 ? [[1, 0.9, 0.06, 0.55, 0.34, 0.046, '#ae9060'], [0, 0.42, 0.5, 0.5, 0.4, 0.04, '#b79a66']] : [])]) b.add(gmFleck(v), f, { parent: M, p: [x, y, z], s: [rx, 1, rz], mat: 'detail' });
}
// da(x, z): nur was dort liegt (2D malt den Boden in Streifen)
function hoBoden(b, M, t, da = () => true) {
  for (let k = 0; k < 24; k++) {
    const [x, z] = [0.42 + zuHash(k, 71) * 1.44, 0.16 + zuHash(k, 73) * 1.16];
    if ((Math.abs(x - 1.3) < 0.42 && z > 0.98) || !da(x, z)) continue;
    gmBuschel(b, M, x, 0, z, 0.09 + zuHash(k, 75) * 0.05, k % 3 ? '#74a346' : '#8ab758');
  }
  for (const [x, z, k] of [[-1.98, 0.7, 0], [-1.95, -0.9, 1], [1.98, 0.4, 0], [1.96, -0.6, 1], [-0.6, 1.5, 0], [0.75, 1.5, 1], [-1.5, 1.5, 0], [1.6, 1.5, 0], [0.42, -1.46, 1], [-0.75, -1.46, 0]]) if (da(x, z)) gmBuschel(b, M, x, 0, z, 0.16, k ? '#7fb04a' : '#6a9a3e');
  // Kiesel und Stroh, in dem die Hühner scharren
  for (let k = 0; k < 9; k++) { const a = k * 2.39; const q = 0.018 + zuHash(k, 77) * 0.016; if (da(-0.4 + Math.cos(a) * 0.8, 0.42 + Math.sin(a) * 0.55)) b.add(rockGeo(k % 5, 0), k % 2 ? '#a59b86' : '#8f8672', { parent: M, p: [-0.4 + Math.cos(a) * 0.8, q * 0.5, 0.42 + Math.sin(a) * 0.55], s: [q, q * 0.7, q], r: [0, a, 0], mat: 'detail' }); }
  if (da(-1.0, 0.05)) hoHalme(b, M, -1.0, 0.05, 14, 0.42, 7);
  if (da(-0.45, 0.5)) hoHalme(b, M, -0.45, 0.5, 14, 0.55, 8);
  if (t >= 3 && da(0.9, 0.02)) hoHalme(b, M, 0.9, 0.02, 12, 0.45, 9);
  // Körner
  if (da(-0.42, 0.46)) for (let k = 0; k < 12; k++) b.add(gmQ(0.014, 0.008, 0.014), k % 3 ? '#f0cf68' : '#e0a83a', { parent: M, p: [-0.42 + (zuHash(k, 79) - 0.5) * 0.5, 0.028, 0.46 + (zuHash(k, 81) - 0.5) * 0.36], r: [0, k, 0], mat: 'detail' });
}
const hoM = (M) => zwM(M).clone().multiply(new THREE.Matrix4().makeScale(HO_G, HO_G, HO_G));
// Teile des Hofs: { id, k Bauart (gleiche Bauart, gleiches 2D-Bild), box Grundfläche [x0, z0, x1, z1], bau(b, M) }. 3D baut alle in ein
// Modell, 2D malt jedes für sich, damit die Tiere dahinter und davor laufen (zuhause-hof2d.js)
function hoTeile(st, f) {
  const t = hoForm(st);
  const L = [];
  const teil = (id, k, box, bau, o) => { L.push(Object.assign({ id, k: String(k), box, bau }, o)); };
  teil('boden', t >= 3 ? 1 : 0, [-2, -1.6, 2, 1.6], (b, M, da) => hoBoden(b, M, t, da), { flach: 1 });
  const F = hoFelder();
  for (const [s, box] of [['h', [-1.96, -1.46, 1.96, -1.38]], ['l', [-1.96, -1.42, -1.88, 1.42]], ['r', [1.88, -1.42, 1.96, 1.42]], ['v', [-1.96, 1.38, 1.96, 1.46]]]) {
    const felder = F.filter((e) => e[4] === s);
    teil('zaun' + s, t, box, (b, M, W) => hoZaun(b, M, t, W || felder), { felder });
  }
  teil('tor', t + (st >= 10 ? 'g' : ''), [-0.42, 1.36, 0.42, 1.47], (b, M) => hoTor(b, M, t, st));
  teil('stall', t, [-1.72, -1.08, -0.68, -0.38], (b, M) => hoStall(b, M, t, st), { hoch: 1.05 });
  teil('baum', st, [-0.3, -1.22, -0.1, -1.0], (b, M) => hoBaum(b, M, st), { hoch: 1.3, breit: 0.8 });
  teil('tisch', st + 'f' + f, [-1.38, 0.9, -0.46, 1.32], (b, M) => hoTisch(b, M, t, st, f));
  if (t < 3) {
    const g = st >= 2 ? 1.06 : 0.82;
    teil('schober', g, [1.02 - 0.46 * g, -0.74 - 0.46 * g, 1.02 + 0.46 * g, -0.74 + 0.46 * g], (b, M) => { hoSchober(b, M, 1.02, -0.74, g); hoGabel(b, M, [1.5, 0.02, -0.26], [1.36, 0.72, -0.5]); }, { hoch: 0.8 });
    if (st >= 2) {
      teil('ballen', 0, [0.24, -1.1, 0.64, -0.46], (b, M) => { hoBallen(b, M, 0.42, 0, -0.94, 0.3); hoBallen(b, M, 0.46, 0, -0.62, -0.25); hoBallen(b, M, 0.44, 0.2, -0.8, 1.2); });
      teil('karren', 0, [1.1, 0.12, 1.62, 0.78], (b, M) => hoKarren(b, M, 1.36, 0.44, 2.5, st));
    }
  } else {
    teil('scheune', st, [0.14, -1.28, 1.7, -0.14], (b, M) => { hoScheune(b, M, t, st); hoGabel(b, M, [0.1, 0.02, -0.02], [0.2, 0.66, -0.16]); }, { hoch: 1.3 });
    teil('ballen', 1, [1.54, -0.28, 1.88, 0.06], (b, M) => { hoBallen(b, M, 1.72, 0, -0.1, 1.5); hoBallen(b, M, 1.7, 0.2, -0.12, 1.35); });
  }
  for (const [i, [x, z, c, ab]] of HOF_BAU.beuten.entries()) if (st >= ab) teil('beute' + i, st >= 8 ? 3 : 2, [x - 0.16, z - 0.14, x + 0.26, z + 0.2], (b, M) => hoBeute(b, M, x, z, c, i, st));
  if (st >= 4) teil('trog', t >= 5 ? 1 : 0, [0.92, 1.02, 1.68, 1.3], (b, M) => hoTrog(b, M, t));
  if (st >= 6) {
    teil('kannen', 0, [0.17, -0.08, 0.44, 0.23], (b, M) => { hoKanne(b, M, 0.36, 0, 0.02, 1, 0.3); hoKanne(b, M, 0.25, 0, 0.15, 0.92, 1.1); });
    teil('karren', 1, [0.26, 0.98, 1.08, 1.34], (b, M) => hoKarren(b, M, 0.68, 1.16, 1.5, st));
  }
  if (st >= 8) teil('blumen', 0, [-1.86, 1.2, -1.38, 1.37], (b, M) => { for (const [x, z, h, r] of [[-1.8, 1.27, 0.84, 0.25], [-1.62, 1.32, 0.68, -0.1], [-1.45, 1.29, 0.76, 0.1]]) hoSonnenblume(b, M, x, z, h, r); });
  if (st >= 9) {
    teil('kuerbis', 0, [0.08, -0.3, 0.42, 0.0], (b, M) => { hoKuerbis(b, M, 0.3, -0.2, 1.05); hoKuerbis(b, M, 0.17, -0.1, 0.72, '#e8923a'); });
    teil('korb', 0, [-0.45, -0.75, -0.2, -0.5], (b, M) => fwKorb(b, M, -0.32, -0.62, 0.72, 0.5, ['#cf3a2c', '#e0553f', '#e8b03a']));
  }
  if (st >= 10) {
    teil('wimpela', 0, [-0.72, -0.6, 0.34, -0.12], (b, M) => hoWimpel(b, M, [-0.72, 1.02, -0.6], [0.34, 1.16, -0.24], 9), { luft: 1 });
    teil('wimpelb', 0, [-1.94, -0.42, -1.68, 0.72], (b, M) => hoWimpel(b, M, [-1.68, 1.02, -0.42], [-1.94, 0.52, 0.72], 7), { luft: 1 });
  }
  return L;
}
const hoHof3 = (b, M, st, f) => { for (const T of hoTeile(st, f)) T.bau(b, M); };
if (typeof PROP3 !== 'undefined') PROP3.zhhof = (b, M, pr) => hoHof3(b, hoM(M), ...hoRoof(pr && pr.roof));
