'use strict';
// ============================================================================================================
// Schlangen in 3D (seit 16.82): Vipern, Klapperschlangen, Kobras, Pythons, Tiefseeschlange
//
// Der Leib ist ein Stück vom Nacken bis zur Schwanzspitze, mit Bauchschienen, Zeichnung und Schuppen (drei-haut.js). Seine
// Gelenke hängen alle an der Wurzel; jede Stelle kriecht genau durch die Spur, die der Hals vorher gezogen hat. So
// schlängelt sich die Schlange über den Boden, statt quer darüber zu rutschen. Hält sie an, zieht sich der Leib in Schleifen
// zusammen, zum Angriff legt sich der Hals ins S und schnellt vor. Der Kopf bleibt dabei ruhig auf das Ziel gerichtet.
// Bis 16.81: Röhre aus sieben Gliedern, Kopf und Hals aus Kugeln, die Haube eine flache Scheibe.
//
// Plan C (mkrReg3): lang, dick (größter Halbmesser), hals (Länge, die sich aufrichtet), leib (Dicke je Stelle), kopf
// (Kopfform MKR_KOPF3), zeichen (Muster), Farben, haube, rassel, zusatz(Q). Modellmaß = Meter in der Welt mal C.k.
// ============================================================================================================
const MKR_TAU = Math.PI * 2;
// Tabelle [x, a, b, …] an der Stelle x, Spalte i, weich durch die Stützpunkte
function mkrTab3(T, x, i) {
  const n = T.length;
  if (x <= T[0][0]) return T[0][i];
  if (x >= T[n - 1][0]) return T[n - 1][i];
  let k = 0;
  while (k < n - 2 && x > T[k + 1][0]) k++;
  const a = T[k], b = T[k + 1], h = b[0] - a[0], t = (x - a[0]) / h, d = (b[i] - a[i]) / h;
  const l = k > 0 ? (a[i] - T[k - 1][i]) / (a[0] - T[k - 1][0]) : d, r = k < n - 2 ? (T[k + 2][i] - b[i]) / (T[k + 2][0] - b[0]) : d;
  const m0 = l * d <= 0 ? 0 : (2 * l * d) / (l + d), m1 = r * d <= 0 ? 0 : (2 * r * d) / (r + d), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[i] + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * b[i] + (t3 - t2) * h * m1;
}
// Dicke des Leibs vom Nacken (0) bis zur Schwanzspitze (1), Anteil des größten Halbmessers
const MKR_LEIB3 = {
  viper: [[0, 0.5], [0.05, 0.54], [0.14, 0.76], [0.3, 1], [0.56, 1], [0.74, 0.8], [0.86, 0.46], [0.94, 0.26], [1, 0.07]],
  kobra: [[0, 0.7], [0.05, 0.68], [0.16, 0.76], [0.36, 0.98], [0.58, 1], [0.76, 0.72], [0.9, 0.36], [1, 0.05]],
  python: [[0, 0.46], [0.05, 0.5], [0.13, 0.7], [0.32, 0.98], [0.6, 1], [0.78, 0.72], [0.91, 0.36], [1, 0.06]],
  aal: [[0, 0.8], [0.06, 0.84], [0.18, 0.97], [0.36, 1], [0.6, 0.86], [0.8, 0.56], [0.93, 0.28], [1, 0.1]]
};
// Gelenke: 0 … nv der Hals (dicht), dahinter der Leib am Boden; Knochen j + 1. Danach Kopf, Kiefer, Zunge, Giftzähne, Haube
function mkrKette3(C) {
  const nv = 6, nh = C.glieder || 11, s = [];
  for (let i = 0; i <= nv; i++) s.push((C.hals * i) / nv);
  for (let i = 1; i < nh; i++) s.push(C.hals + ((C.lang - C.hals) * i) / nh);
  const n = s.length, T = MKR_LEIB3[C.leib || 'viper'];
  const K = { s, n, g: nv, L: C.lang, kopf: n + 1, kiefer: n + 2, zunge: n + 3, zahn: n + 4, haube: C.haube ? n + 5 : 0 };
  K.r = (x) => C.dick * mkrTab3(T, Math.max(0, Math.min(1, x / C.lang)), 1);
  // Mitte des Leibs über dem Boden, wenn der Bauch aufliegt, und auf dem Rücken liegend (samt der Umrisslinie darunter)
  K.y = s.map((x) => K.r(x) * 0.66 + 0.022);
  K.yr = s.map((x) => K.r(x) * 0.88 + 0.022);
  K.l = s.map((x, i) => (i < n - 1 ? s[i + 1] : C.lang) - x);
  K.gew = (x) => {
    if (x < 0) { const t = hautStufe3(0, -0.4 * C.kopfL, x); return [[K.kopf, t], [1, 1 - t]]; }
    let j = 0;
    while (j < n - 1 && x > s[j + 1]) j++;
    if (j >= n - 1) return [[n, 1]];
    const t = (x - s[j]) / (s[j + 1] - s[j]);
    return [[j + 1, 1 - t], [j + 2, t]];
  };
  return K;
}
const MKR_Y3 = 0.2; // Höhe der Mittellinie in der Ruhelage (gerade nach hinten, Kopf bei z = 0)
// Punkt auf dem Leib: x Länge ab dem Nacken, a Winkel (0 Rücken, ±π Bauch), hub Abstand zur Haut → { p, n, r }
function mkrAuf3(K, C, x, a, hub = 0) {
  const r = K.r(x), sa = Math.sin(a), ca = Math.cos(a), w = r * (C.breit || 1), f = C.first || 0;
  const X = ca >= 0 ? w * sa * (1 - 0.3 * f * ca) : w * Math.sign(sa) * Math.pow(Math.abs(sa), 0.8);
  const Y = ca >= 0 ? r * 0.9 * (ca + 0.12 * f * ca * ca) : -r * 0.66 * Math.pow(-ca, 0.62);
  const n = bgwNorm3([sa / w, ca / (r * (ca >= 0 ? 0.9 : 0.66)), 0]);
  return { p: [X + n[0] * hub, MKR_Y3 + Y + n[1] * hub, -x], n, r };
}
// --- Zeichnungen: Farbe c an der Stelle x (Länge), u (0 … 1), w (|Winkel|), a (Winkel), ra, rb Rauschen; F Farben --------
const MKR_ZEICHEN3 = {
  // dunkle Querflecken auf dem Rücken, kleine dazwischen an den Flanken (Hornviper, Klippenviper)
  flecken(c, F, x, w, a, ra, rb) {
    const L = 0.27, q = x / L, z = Math.abs(q - Math.floor(q) - 0.5), z2 = Math.abs(q + 0.5 - Math.floor(q + 0.5) - 0.5);
    const d = Math.hypot(z / 0.3, (w - 0.05) / 0.92) + 0.35 * ra + 0.15 * rb;
    c.lerp(F.rand, 0.55 * hautStufe3(1.34, 1.12, d));
    c.lerp(F.dunkel, 0.95 * hautStufe3(1.1, 0.86, d));
    c.lerp(F.muster, 0.55 * hautStufe3(0.75, 0.3, d));
    c.lerp(F.dunkel, 0.7 * hautStufe3(1.05, 0.7, Math.hypot(z2 / 0.24, (w - 1.32) / 0.3) + 0.3 * ra));
  },
  // Rauten mit dunklem und hellem Rand, zur Rassel hin Ringe (Klapperschlange)
  rauten(c, F, x, w, a, ra, rb, u) {
    const L = 0.3, q = x / L, z = Math.abs(q - Math.floor(q) - 0.5) * 2, d = z * 0.92 + w / 1.12 + 0.12 * ra, e = 1 - hautStufe3(0.82, 0.87, u);
    c.lerp(F.rand, 0.9 * e * hautStufe3(1.16, 1.06, d));
    c.lerp(F.dunkel, 0.95 * e * hautStufe3(0.98, 0.9, d));
    c.lerp(F.muster, 0.8 * e * hautStufe3(0.68, 0.56, d));
    const z2 = Math.abs(q + 0.5 - Math.floor(q + 0.5) - 0.5) * 2;
    c.lerp(F.dunkel, 0.6 * e * hautStufe3(1, 0.6, Math.hypot(z2 / 0.5, (w - 1.5) / 0.3)));
    // Schwanzringe
    if (e < 1) { const r = (x / 0.115) % 1; c.lerp(r < 0.5 ? F.dunkel : F.rand, (1 - e) * 0.95); }
  },
  // schmale helle Winkelbinden auf dunklem Leib (Kobras)
  binden(c, F, x, w, a, ra, rb) {
    const q = x / 0.25 - 0.32 * w, z = Math.abs(q - Math.floor(q) - 0.5);
    c.lerp(F.dunkel, 0.7 * hautStufe3(0.3, 0.42, z));
    c.lerp(F.rand, 0.75 * hautStufe3(0.13, 0.06, z + 0.03 * ra) * (0.75 + 0.5 * rb));
  },
  // große, unregelmäßige Sattelflecken mit schwarzem Rand und heller Mitte (Pythons)
  sattel(c, F, x, w, a, ra, rb) {
    const L = 0.46, q = x / L + 0.12 * Math.sin(x * 5.3) + 0.12 * Math.sign(a) * Math.sin(x * 7.7), z = Math.abs(q - Math.floor(q) - 0.5);
    const d = Math.hypot(z / 0.33, w / 1.22) + 0.42 * ra + 0.14 * rb;
    c.lerp(F.rand, 0.8 * hautStufe3(1.24, 1.1, d));
    c.lerp(F.dunkel, 0.96 * hautStufe3(1.06, 0.94, d));
    c.lerp(F.muster, 0.85 * hautStufe3(0.78, 0.62, d));
    c.lerp(F.rand, 0.5 * hautStufe3(0.3, 0.12, d));
    const q2 = q + 0.5, z2 = Math.abs(q2 - Math.floor(q2) - 0.5), d2 = Math.hypot(z2 / 0.2, (w - 1.55) / 0.42) + 0.3 * ra;
    c.lerp(F.dunkel, 0.85 * hautStufe3(1, 0.8, d2)).lerp(F.rand, 0.7 * hautStufe3(0.5, 0.3, d2));
  },
  // dunkler Rücken, blasse Seitenlinie, helle Punktreihen (Tiefsee)
  tief(c, F, x, w, a, ra, rb) {
    c.lerp(F.dunkel, 0.75 * hautStufe3(1.0, 0.2, w + 0.3 * ra));
    c.lerp(F.muster, 0.6 * hautStufe3(0.16, 0.05, Math.abs(w - 1.42 + 0.06 * Math.sin(x * 9))));
    c.lerp(F.dunkel, 0.4 * hautStufe3(0.12, 0.3, rb) * hautStufe3(2.0, 1.4, w));
  }
};
function mkrFarben3(C) {
  const F = {};
  for (const k of ['grund', 'grundTop', 'dunkel', 'muster', 'rand', 'bauch']) F[k] = new THREE.Color(C[k]);
  F.fuge = new THREE.Color(darker(C.bauch, 0.42));
  return F;
}
function mkrLeibGeo3(id, C, K, form) {
  const fern = GEO3_LOD < 1, m = form ? 6 : fern ? 12 : 20, st = [];
  // vorn dichter: dort sieht man die Bauchschienen
  const dh = form ? 0.12 : fern ? 0.047 : 0.0235, dl = form ? 0.2 : (fern ? 0.066 : 0.036) * Math.max(1, C.lang / 3);
  for (let x = -0.3 * C.kopfL; x < C.hals * 1.05; x += dh) st.push(x);
  for (let x = C.hals * 1.05; x < C.lang - 0.02; x += dl * (x > 0.85 * C.lang ? 0.75 : 1)) st.push(x);
  st.push(C.lang);
  const F = mkrFarben3(C), Z = MKR_ZEICHEN3[C.zeichen], c = new THREE.Color(), pos = [], cl = [], si = [], sw = [], ha = [], sh = [], idx = [];
  // Moospolster auf dem Rücken (C.moos): Dicke 0 … 1 an einer Stelle
  const mo = C.moos && [new THREE.Color(C.moos[0]), new THREE.Color(C.moos[1])], moos = (x, a, w) => (mo && !form ? hautStufe3(0.55, 0.66, gdrRausch3(x * 4.2 + 11, a * 1.5 + 20, 7) * 0.66 + 0.34 * gdrRausch3(x * 15, a * 6, 9)) * hautStufe3(1.5, 0.9, w) * hautStufe3(0.25, 0.5, x) : 0);
  st.forEach((x, j) => {
    const G = K.gew(x), u = Math.max(0, x / C.lang);
    for (let i = 0; i < m; i++) {
      const f = (i / m) * MKR_TAU, a = f > Math.PI ? f - MKR_TAU : f, w = Math.abs(a), ba = hautStufe3(2.0, 2.16, w);
      // Bauchschienen: jeder zweite Ring etwas eingezogen
      const mq = moos(x, a, w), P = mkrAuf3(K, C, Math.max(0, x), a, (form || fern ? 0 : -0.035 * K.r(Math.max(0, x)) * ba * (j % 2)) + mq * (0.013 + 0.012 * bkoZufall3(i * 7 + j * 13)));
      pos.push(P.p[0], P.p[1], -x);
      aelPushW3(si, sw, G);
      if (form) { cl.push(0, 0, 0); ha.push(0, 0, 0, 255); sh.push(0); continue; }
      const ra = gdrRausch3(P.p[0] * 9 + 7, a * 1.6 + 40, x * 7) - 0.5, rb = gdrRausch3(a * 5 + 70, 3, x * 24) - 0.5;
      c.copy(F.grund).lerp(F.grundTop, 0.35 * hautStufe3(0.5, 1.7, w) + 0.35 * rb + 0.15);
      if (Z) Z(c, F, x, w, a, ra, rb, u);
      c.lerp(F.bauch, 0.94 * ba);
      c.lerp(F.fuge, ba * (fern ? 0.12 : j % 2 ? 0.55 : 0)).lerp(F.fuge, 0.35 * (hautStufe3(1.82, 1.98, w) - hautStufe3(2.06, 2.2, w)));
      c.multiplyScalar((1 - 0.26 * hautStufe3(1.25, 1.95, w) * (1 - ba)) * (0.96 + 0.1 * ra));
      if (mq > 0) c.lerp(mo[0], 0.95 * hautStufe3(0, 0.35, mq)).lerp(mo[1], 0.8 * mq * bkoZufall3(i * 11 + j * 5));
      cl.push(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b));
      ha.push(Math.round(255 * (0.95 * (1 - ba) + 0.05) * hautStufe3(1.02, 0.9, u) * (1 - 0.8 * mq)), 0, 0, 255);
      sh.push(Math.round(255 * (C.glanz == null ? 0.3 : C.glanz)));
    }
  });
  const nR = st.length;
  for (let j = 0; j < nR - 1; j++) for (let i = 0; i < m; i++) { const p = j * m + i, q = j * m + ((i + 1) % m); idx.push(p, q, q + m, p, q + m, p + m); }
  // Schwanzspitze schließen, sonst franst dort die Umrisslinie aus
  const sp = pos.length / 3, le = (nR - 1) * m;
  pos.push(0, MKR_Y3, -C.lang - 1.6 * K.r(C.lang));
  for (let q = 0; q < 3; q++) cl.push(cl[le * 3 + q]);
  aelPushW3(si, sw, K.gew(C.lang));
  ha.push(0, 0, 0, 255);
  sh.push(0);
  for (let i = 0; i < m; i++) idx.push(le + i, le + ((i + 1) % m), sp);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  g.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(ha), 4, true));
  g.setAttribute('shine', new THREE.BufferAttribute(new Uint8Array(sh), 1, true));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// --- Kopf -------------------------------------------------------------------------------------------------------
// Zeilen [z (0 Nacken … 1 Schnauze), halbe Breite, Scheitel, Mundlinie, Unterkante des Kiefers], Breite und Höhe im Maß kopfB
const MKR_KOPF3 = {
  // breites Dreieck mit Giftdrüsen, schmale Schnauze, flacher Scheitel, scharfe Kante vom Auge zur Nase
  viper: { rows: [[-0.09, 0.3, 0.34, -0.08, -0.36], [-0.03, 0.6, 0.5, -0.12, -0.5], [0.06, 0.84, 0.6, -0.15, -0.55], [0.2, 1, 0.67, -0.18, -0.56], [0.36, 0.97, 0.7, -0.19, -0.53], [0.54, 0.78, 0.7, -0.18, -0.46], [0.7, 0.6, 0.6, -0.16, -0.4], [0.86, 0.48, 0.5, -0.13, -0.33], [0.95, 0.38, 0.38, -0.1, -0.26], [1, 0.2, 0.18, -0.06, -0.16]], auge: [0.61, 0.5, 0.17], braue: 1, kante: 1, grube: 1 },
  // länglich, runder Scheitel mit großen Schilden, stumpfe Schnauze
  kobra: { rows: [[-0.09, 0.5, 0.42, -0.08, -0.44], [-0.02, 0.72, 0.6, -0.12, -0.58], [0.1, 0.82, 0.68, -0.15, -0.6], [0.28, 0.9, 0.74, -0.18, -0.58], [0.45, 0.86, 0.77, -0.19, -0.54], [0.62, 0.74, 0.72, -0.18, -0.48], [0.78, 0.61, 0.62, -0.16, -0.42], [0.92, 0.45, 0.47, -0.12, -0.33], [1, 0.22, 0.22, -0.06, -0.19]], auge: [0.63, 0.5, 0.15], braue: 0.7, kante: 0.45, schild: 1 },
  // lang und schmal, kräftige Kiefer, Gruben in den Lippen
  python: { rows: [[-0.09, 0.32, 0.34, -0.08, -0.36], [-0.03, 0.56, 0.48, -0.12, -0.48], [0.07, 0.74, 0.56, -0.15, -0.52], [0.23, 0.92, 0.63, -0.18, -0.53], [0.4, 0.9, 0.66, -0.19, -0.5], [0.56, 0.74, 0.65, -0.18, -0.46], [0.72, 0.59, 0.58, -0.16, -0.41], [0.88, 0.49, 0.47, -0.13, -0.35], [0.96, 0.38, 0.35, -0.1, -0.27], [1, 0.2, 0.18, -0.05, -0.16]], auge: [0.65, 0.46, 0.13], braue: 0.55, kante: 0.7, lippen: 1 },
  // Tiefsee: hoher Schädel, riesiges Maul, vorstehender Unterkiefer
  aal: { rows: [[-0.09, 0.62, 0.62, -0.1, -0.6], [0, 0.82, 0.82, -0.14, -0.78], [0.14, 0.88, 0.94, -0.2, -0.84], [0.3, 0.9, 1, -0.24, -0.84], [0.46, 0.82, 0.95, -0.24, -0.78], [0.62, 0.69, 0.8, -0.22, -0.7], [0.78, 0.55, 0.6, -0.16, -0.6], [0.92, 0.42, 0.4, -0.08, -0.5], [1, 0.2, 0.18, -0.03, -0.38]], auge: [0.6, 0.47, 0.2], braue: 0.5, kante: 0.3 }
};
// Netz aus Ringen: pt(v, k) k-ter Punkt im Ring v, col(c, v, k), gew(v, k), ha(v, k); beide Enden geschlossen
function mkrRinge3(key, n, m, pt, col, gew, ha, glanz) {
  return geo3('mkr:ringe:' + key + ':' + n + ',' + m, () => {
    const pos = [], cl = [], si = [], sw = [], H = [], sh = [], idx = [], c = new THREE.Color(), add = (p, v, k) => { pos.push(p[0], p[1], p[2]); col(c, v, k); cl.push(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b)); aelPushW3(si, sw, gew(v, k)); const h = ha(v, k), gl = h.length ? h[1] : 0; H.push(Math.round(255 * (h.length ? h[0] : h)), Math.round(255 * gl), 0, 255); sh.push(Math.round(255 * glanz)); };
    for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) add(pt(j / n, i / m), j / n, i / m);
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + ((i + 1) % m); idx.push(a, a + m, b + m, a, b + m, b); }
    for (const v of [0, 1]) {
      let q = [0, 0, 0];
      for (let i = 0; i < m; i++) { const p = pt(v, i / m); q = [q[0] + p[0] / m, q[1] + p[1] / m, q[2] + p[2] / m]; }
      const z = pos.length / 3, o = v * n * m;
      add(q, v, 0.25);
      for (let i = 0; i < m; i++) { const a = o + i, b = o + ((i + 1) % m); if (v) idx.push(a, z, b); else idx.push(b, z, a); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    g.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    g.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(H), 4, true));
    g.setAttribute('shine', new THREE.BufferAttribute(new Uint8Array(sh), 1, true));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}
// Auge: glatte Kuppel mit Iris in sauberen Kreisen, darauf die Pupille (schlitz: Breite zu Höhe) und ein Lichtpunkt.
// p Mitte, n Blickrichtung, r Halbmesser
function mkrKuppel3(key, ph, ringe, seg, form, farbe) {
  return geo3('mkr:kuppel:' + key + ringe + ',' + seg, () => {
    const pos = [], cl = [], idx = [], c = new THREE.Color();
    for (let j = 0; j <= ringe; j++) for (let i = 0; i < seg; i++) {
      const f = (ph * j) / ringe, a = (i / seg) * MKR_TAU, p = form(Math.sin(f) * Math.cos(a), Math.sin(f) * Math.sin(a), Math.cos(f));
      pos.push(p[0], p[1], p[2]);
      c.set(farbe(f, a));
      cl.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < ringe; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + ((i + 1) % seg); idx.push(a, a + seg, b + seg, a, b + seg, b); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}
function mkrAuge3(A, col, p, n, r, bone, schlitz = 0.3, o = {}) {
  const fern = GEO3_LOD < 1, Z = new THREE.Vector3(...n).normalize(), Y = new THREE.Vector3(0, 1, 0).addScaledVector(Z, -Z.y).normalize(), X = new THREE.Vector3().crossVectors(Y, Z);
  const m = new THREE.Matrix4().makeBasis(X, Y, Z).scale(new THREE.Vector3(r, r, r)).setPosition(p[0], p[1], p[2]), hb = { bone, haut: 0, noShadow: true, m };
  const hell = lighter(col, 0.35), rand = darker(col, 0.5);
  A(mkrKuppel3('iris' + col, 1.75, fern ? 4 : 8, fern ? 8 : 16, (x, y, z) => [x, y, z], (f, a) => (f < 0.3 ? hell : f < 0.62 ? col : f < 0.85 ? rand : '#120c08')), null, Object.assign({ mat: 'glow' }, hb, o));
  A(mkrKuppel3('pupille' + schlitz, 0.72, fern ? 2 : 4, fern ? 6 : 12, (x, y, z) => { const k = 1.03 / Math.hypot(x * schlitz, y, z); return [x * schlitz * k, y * k, z * k]; }, () => '#0a0705'), null, Object.assign({ mat: 'face' }, hb, o));
  if (!fern) A(ball(5), '#ffffff', { bone, haut: 0, noShadow: true, mat: 'glow', p: [p[0] + r * (0.93 * Z.x + 0.34 * Y.x - 0.2 * X.x), p[1] + r * (0.93 * Z.y + 0.34 * Y.y - 0.2 * X.y), p[2] + r * (0.93 * Z.z + 0.34 * Y.z - 0.2 * X.z)], s: r * 0.17 });
}
const mkrGlocke3 = (x) => Math.exp(-x * x);
// Kopf einer Schlange. at: Nacken (dort sitzt der Kopfknochen), B, L halbe Breite und Länge, o.kn = { kopf, kiefer, zunge,
// zahn } Knochennummern, F Farben. Rückgabe ort(v, t, sx): Punkt auf der Haut (v 0 Nacken … 1 Schnauze, t 0 Scheitel … 1 Lippe)
function mkrKopf3(A, id, C, at, o) {
  const fern = GEO3_LOD < 1, K = MKR_KOPF3[C.kopf], T = K.rows, B = C.kopfB, L = C.kopfL, kn = o.kn, F = mkrFarben3(C), n = fern ? 13 : 26, V0 = T[0][0];
  const q = (v, i) => mkrTab3(T, v, i) * B, zz = (v) => at[2] + L * v, P90 = Math.PI / 2, [ze, te, re] = K.auge, br = K.braue || 0, ka = K.kante || 0;
  // Umfang: 0 … AUSSEN außen von Lippe zu Lippe, der Rest der Gaumen (M durch 3 teilbar, sonst fehlt eine Lippenecke)
  const M = fern ? 21 : 36, AUSSEN = 2 / 3;
  // Relief: Brauenwulst, Augenhöhle, Kante vom Auge zur Nase mit Mulde darunter, Giftdrüse, Lippe
  const relief = (v, e) => B * (0.13 * br * mkrGlocke3((v - ze - 0.01) / 0.12) * mkrGlocke3((e - te + 0.19) / 0.085) - 0.09 * mkrGlocke3((v - ze) / 0.075) * mkrGlocke3((e - te) / 0.11)
    + ka * hautStufe3(ze - 0.02, ze + 0.08, v) * hautStufe3(1, 0.9, v) * (0.075 * mkrGlocke3((e - te + 0.13) / 0.075) - 0.06 * mkrGlocke3((e - te - 0.13) / 0.12)) + 0.05 * mkrGlocke3((v - 0.24) / 0.16) * mkrGlocke3((e - 0.72) / 0.2) + 0.035 * hautStufe3(0.78, 0.92, e) * hautStufe3(0.1, 0.3, v) - 0.02 * mkrGlocke3(e / 0.12) * hautStufe3(0.9, 0.5, v));
  const auf = (v, x) => {
    const w = q(v, 1), t = q(v, 2), b = q(v, 3), e = Math.min(1, Math.abs(x)), s = Math.sin(e * P90), c = Math.cos(e * P90), d = relief(v, e), sx = Math.sign(x);
    return [at[0] + sx * (w * Math.pow(s, 0.8) * (1 - 0.07 * Math.pow(e, 6)) + d * s), at[1] + b + (t - b) * Math.pow(c, 0.72) + d * c, zz(v)];
  };
  const vv = (s) => V0 + (1 - V0) * s;
  const oben = (s, k) => {
    const v = vv(s);
    if (k <= AUSSEN) return auf(v, (k / AUSSEN) * 2 - 1);
    const x = 1 - ((k - AUSSEN) / (1 - AUSSEN)) * 2, w = q(v, 1), t = q(v, 2), b = q(v, 3);
    return [at[0] + x * w * 0.84, at[1] + b + (0.03 + 0.16 * (1 - x * x)) * (t - b) * hautStufe3(1, 0.8, s), zz(v)];
  };
  const unten = (s, k) => {
    const u = V0 * 0.4 + (0.985 - V0 * 0.4) * s, w = q(u, 1) * 0.94, b = q(u, 3) + (0.012 + 0.03 * hautStufe3(0.75, 1, s)) * B, d = q(u, 4), z = zz(u) + (C.kinn || 0) * L * Math.max(0, u);
    if (k <= AUSSEN) { const x = 1 - (k / AUSSEN) * 2, e = Math.abs(x), si = Math.sin(e * P90), c = Math.cos(e * P90); return [at[0] + Math.sign(x) * w * Math.pow(si, 0.72), at[1] + b + (d - b) * Math.pow(c, 0.8), z]; }
    const x = ((k - AUSSEN) / (1 - AUSSEN)) * 2 - 1;
    return [at[0] + x * w * 0.88, at[1] + b - (0.02 + 0.2 * (1 - x * x)) * (b - d) * hautStufe3(1, 0.8, s), z];
  };
  const rot = new THREE.Color(C.rachen || '#a04a4c'), rotD = new THREE.Color(darker(C.rachen || '#a04a4c', 0.5)), saum = new THREE.Color(darker(C.dunkel, 0.35));
  const einfarbig = C.zeichen === 'binden' || C.zeichen === 'tief';
  A(mkrRinge3(id + ':kopf', n, M, oben, (c, s, k) => {
    const v = vv(s);
    if (k > AUSSEN) { c.copy(rot).lerp(rotD, 0.8 * (1 - s)).lerp(saum, hautStufe3(0.93, 0.99, s)); return; }
    const e = Math.abs((k / AUSSEN) * 2 - 1), ra = gdrRausch3(v * 9 + 3, k * 11, 5) - 0.5;
    c.copy(F.grund).lerp(F.grundTop, 0.3 + 0.5 * ra);
    // Zeichnung auf dem Scheitel: dunkler Pfeil; dunkles Band vom Auge zum Kieferwinkel mit hellem Saum
    if (!einfarbig) {
      c.lerp(F.dunkel, 0.72 * hautStufe3(1.15, 0.65, Math.abs(e - (0.46 - 0.42 * v)) / 0.1) * hautStufe3(0.96, 0.7, v));
      const band = Math.abs(e - (te + 0.05 + 0.3 * (ze - v))) / 0.12;
      c.lerp(F.rand, 0.7 * hautStufe3(1.9, 1.5, band) * hautStufe3(ze + 0.02, ze - 0.05, v)).lerp(F.dunkel, 0.92 * hautStufe3(1.15, 0.85, band) * hautStufe3(ze + 0.08, ze, v));
    } else c.lerp(F.dunkel, 0.45 * hautStufe3(0.6, 0.1, e) * hautStufe3(0.95, 0.5, v)).lerp(F.dunkel, 0.6 * mkrGlocke3((v - ze + 0.1) / 0.1) * mkrGlocke3((e - te - 0.12) / 0.14));
    // Lippenschilde, dunkle Fuge am Maul
    const li = hautStufe3(0.76, 0.88, e) * hautStufe3(-0.02, 0.1, v), nr = (v / 0.1) % 1;
    c.lerp(F.bauch, 0.8 * li).multiplyScalar(1 - 0.4 * li * hautStufe3(0.24, 0.06, Math.min(nr, 1 - nr)));
    c.lerp(saum, 0.75 * hautStufe3(0.955, 1, e)).multiplyScalar((0.94 + 0.16 * ra) * (1 - 0.4 * mkrGlocke3((v - ze) / 0.1) * mkrGlocke3((e - te) / 0.13)));
  }, () => [[kn.kopf, 1]], (s, k) => (k > AUSSEN ? 0 : K.schild ? 0.25 : 0.7), 0.34), null, { ao: 0, mat: o.mat, noShadow: true });
  if (!fern) A(mkrRinge3(id + ':kopfschatten', 5, 9, oben, (c) => c.set('#000000'), () => [[kn.kopf, 1]], () => 0, 0), '#000000', { mat: 'shadow', ao: 0 });
  A(mkrRinge3(id + ':kiefer', fern ? 7 : 14, fern ? 15 : 24, unten, (c, s, k) => {
    if (k > AUSSEN) { c.copy(rot).lerp(rotD, 0.8 * (1 - s)).lerp(F.bauch, hautStufe3(0.93, 0.99, s)); return; }
    const e = Math.abs((k / AUSSEN) * 2 - 1), nr = (s / 0.115) % 1;
    c.copy(F.bauch).lerp(F.grund, 0.3 * hautStufe3(0.55, 1, e)).multiplyScalar(1 - 0.35 * hautStufe3(0.7, 0.9, e) * hautStufe3(0.22, 0.06, Math.min(nr, 1 - nr)));
    c.lerp(saum, 0.5 * hautStufe3(0.95, 1, e));
  }, () => [[kn.kiefer, 1]], (s, k) => (k > AUSSEN ? 0 : 0.35), 0.25), null, { ao: 0, mat: o.mat, noShadow: true });
  const ort = (v, t, sx) => auf(v, sx * t), hb = { bone: kn.kopf, haut: 0, noShadow: true };
  // Rachen: deckt den Spalt im Kieferwinkel, wenn das Maul offen steht
  A(ball(fern ? 6 : 10), darker(C.rachen || '#a04a4c', 0.55), Object.assign({}, hb, { p: [at[0], at[1] - 0.17 * B, at[2] + 0.17 * L], s: [q(0.17, 1) * 0.8, 0.26 * B, 0.17 * L], mat: 'face' }));
  for (const sx of [-1, 1]) {
    const e = ort(ze, te, sx), r = re * B, n1 = bgwNorm3([sx * 0.88, 0.3, 0.36]);
    mkrAuge3(A, C.eye, [e[0] - n1[0] * r * 0.42, e[1] - n1[1] * r * 0.42, e[2] - n1[2] * r * 0.42], n1, r * 1.12, kn.kopf, 0.3);
    if (C.brauenhorn) { const b = ort(ze - 0.02, te - 0.2, sx); gmoHorn3(A, id + ':bhorn' + sx, [[b[0], b[1] - 0.05 * B, b[2]], [b[0] + sx * 0.09 * B, b[1] + 0.22 * B, b[2] + 0.01 * B], [b[0] + sx * 0.22 * B, b[1] + 0.46 * B, b[2] - 0.1 * B]], 0.13 * B, { horn: C.dunkel, hornTip: C.rand }, { bone: kn.kopf, seg: 8, rad: 6, noShadow: true }); }
    if (!fern) {
      const na = ort(0.945, 0.52, sx);
      A(ball(6), '#0e0806', Object.assign({}, hb, { p: na, s: [0.04 * B, 0.045 * B, 0.06 * B], mat: 'face' }));
      if (K.grube) { const g = ort(0.8, 0.68, sx); A(ball(7), '#1a100c', Object.assign({}, hb, { p: g, s: [0.045 * B, 0.075 * B, 0.09 * B], mat: 'face' })); }
      if (K.lippen) for (let i = 0; i < 4; i++) { const g = ort(0.95 - i * 0.07, 0.87, sx); A(ball(6), '#1a100c', Object.assign({}, hb, { p: g, s: [0.03 * B, 0.04 * B, 0.042 * B], mat: 'face' })); }
    }
  }
  // Zähne: vorn zwei lange Giftzähne (klappen mit dem Maul aus), sonst Reihen kleiner Zähne
  const zahn = (bone, p, d, l, r) => pointAt3(A, geo3('mkr:zahn' + (fern ? 'f' : ''), () => { const g = new THREE.ConeGeometry(1, 1, fern ? 4 : 6, fern ? 1 : 3); g.translate(0, 0.5, 0); const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) - 0.9 * P.getY(i) * P.getY(i)); g.computeVertexNormals(); return g; }), '#f2ead6', p, d, { bone, s: [r, l, r], mat: 'face', haut: 0, noShadow: true, shine: 0.6 });
  if (kn.zahn) for (const sx of [-1, 1]) zahn(kn.zahn, [at[0] + sx * q(0.84, 1) * 0.52, at[1] + q(0.84, 3) + 0.14 * B, at[2] + 0.84 * L], [0, -1, 0], 0.5 * B, 0.07 * B);
  if (C.zaehne) for (const sx of [-1, 1]) for (let i = 0; i < (fern ? 2 : C.zaehne); i++) {
    const v = 0.96 - (fern ? 0.18 : 0.1) * i, l = B * (i === 1 ? 0.62 : 0.34 + 0.12 * ((i * 7) % 3)) * (1 - 0.06 * i);
    zahn(kn.kopf, [at[0] + sx * q(v, 1) * 0.8, at[1] + q(v, 3) + 0.03 * B, at[2] + v * L], [sx * 0.12, -1, 0], l * 0.8, 0.05 * B);
    zahn(kn.kiefer, [at[0] + sx * q(v, 1) * 0.84, at[1] + q(v, 3) - 0.04 * B, zz(v) + (C.kinn || 0) * L * v], [sx * 0.2, 1, 0.12], l, 0.052 * B);
  }
  // gespaltene Zunge
  if (kn.zunge) {
    const y = at[1] + q(0.9, 3) - 0.02 * B, z0 = at[2] + 0.9 * L, zu = (pts, r, i) => bkoZug3(A, id + ':zunge' + i, pts, (v) => r * (1 - 0.5 * v), 4, 5, { col: () => C.zunge || '#7a1c2c', gew: () => [[kn.zunge, 1]], haut: 0, noShadow: true, mat: 'face', platt: 0.45, zu: 1 });
    zu([[at[0], y, z0 - 0.12 * L], [at[0], y, z0 + 0.12 * L], [at[0], y, z0 + 0.34 * L]], 0.055 * B, 0);
    for (const sx of [-1, 1]) zu([[at[0], y, z0 + 0.31 * L], [at[0] + sx * 0.08 * B, y + 0.02 * B, z0 + 0.48 * L], [at[0] + sx * 0.24 * B, y + 0.01 * B, z0 + 0.62 * L]], 0.036 * B, sx);
  }
  return ort;
}
// Haube der Kobras: Die Halsrippen spreizen die Haut seitlich auf. Flacher, linsenförmiger Mantel um den Hals mit eigenen
// Knochen neben den Halsgelenken, die nur in der Breite gestaucht werden (mkrAnim3). Vorn breite Bauchschienen mit dunklen
// Binden, hinten die Zeichnung als leicht erhabene Bänder
function mkrHaube3(b, A, id, C, K) {
  const H = C.haube, x1 = H.lang, ns = K.g, breit = mkrHaubenForm3(H);
  const gew = (v) => { const x = x1 * v; let j = 0; while (j < ns - 1 && x > K.s[j + 1]) j++; const t = Math.max(0, Math.min(1, (x - K.s[j]) / (K.s[j + 1] - K.s[j]))); return [[K.haube + j, 1 - t], [K.haube + Math.min(ns - 1, j + 1), t]]; };
  mkrHaubenNetz3(A, id, C, {
    lang: x1, breit, gew, beiPunkt: (p) => gew(-p.z / x1),
    pt: (e, v, ruecken, hub = 0) => {
      // am Nacken (N) liegt die Haube wie ein Kragen um den Hals, damit dort nichts vom Leib durchschaut
      const x = x1 * v, r = K.r(x), N = hautStufe3(0.34, 0.06, v), w = Math.max(r * (0.9 + 0.18 * N), breit(v)), g = Math.abs(e), k = Math.pow(Math.max(0, 1 - Math.pow(g, 2.2 - 0.2 * N)), 0.6 - 0.1 * N), biege = -0.16 * w * g * g * (1 - N);
      return [e * w, MKR_Y3 + biege + (ruecken ? ((0.98 + 0.08 * N) * r - 0.2 * r * (1 - N) * hautStufe3(0, 0.45, g)) * k + hub : -(0.72 * r - 0.3 * r * hautStufe3(0.15, 0.6, g)) * k - hub), -x];
    }
  });
}
const mkrHaubenForm3 = (H) => (v) => H.b * Math.pow(Math.sin(Math.PI * Math.pow(Math.max(0, Math.min(1, v)), 0.6)), 0.85);
// Netz und Zeichnung einer Haube. M: lang (Länge am Hals), breit(v) halbe Breite, pt(e, v, ruecken, hub) Punkt (e −1 … 1 quer,
// v 0 Kopf … 1 unten, ruecken: Rückseite), gew(v, e) Gewichte, beiPunkt(p) Gewichte an einem Punkt der Zeichnung
function mkrHaubenNetz3(A, id, C, M) {
  const fern = GEO3_LOD < 1, H = C.haube, F = mkrFarben3(C), vo = new THREE.Color(H.vorn), hi = new THREE.Color(H.hinten || C.grund), m = fern ? 18 : 32, { pt, gew, breit, lang } = M;
  const rund = (s, k) => { const a = k * MKR_TAU; return pt(Math.sin(a), s, Math.cos(a) >= 0); };
  A(mkrRinge3(id + ':haube', fern ? 14 : 26, m, (s, k) => rund(1 - s, k), (c, s, k) => {
    const v = 1 - s, a = k * MKR_TAU, e = Math.abs(Math.sin(a)), x = v * lang, ra = gdrRausch3(x * 14, a * 3, 4) - 0.5;
    if (Math.cos(a) >= 0) c.copy(hi).lerp(F.dunkel, 0.5 * hautStufe3(0.5, 1, e) + 0.2 * ra).lerp(F.grundTop, 0.25 * hautStufe3(0.5, 0.1, e));
    else {
      c.copy(vo).multiplyScalar(1 - 0.24 * (Math.round(s * 26) % 2) * (fern ? 0 : 1) * hautStufe3(0.95, 0.6, e));
      c.lerp(F.dunkel, 0.85 * hautStufe3(0.1, 0.055, Math.abs(v - 0.5)) + 0.7 * hautStufe3(0.055, 0.03, Math.abs(v - 0.74))).lerp(F.dunkel, 0.55 * hautStufe3(0.7, 1, e));
    }
    if (H.rand) c.lerp(new THREE.Color(H.rand), 0.85 * hautStufe3(0.8, 0.97, e));
  }, (s, k) => gew(1 - s, Math.sin(k * MKR_TAU)), (s, k) => (Math.cos(k * MKR_TAU) >= 0 ? 0.6 : 0.12), 0.26), null, { ao: 0, noShadow: true });
  if (!fern) A(mkrRinge3(id + ':haubenschatten', 6, 8, (s, k) => rund(1 - s, k), (c) => c.set('#000000'), (s, k) => gew(1 - s, Math.sin(k * MKR_TAU)), () => 0, 0), '#000000', { mat: 'shadow', ao: 0 });
  if (H.art === 'ohne') return;
  // Zeichnung im Nacken: zwei Augen mit Steg (Brille), Mondsichel oder ein Auge
  const band = (n, pts, r) => bkoZug3(A, id + ':zeichen' + n, pts.map(([X, Y]) => { const v = (H.mitte || 0.38) + (Y * H.b) / lang, w = Math.max(0.03, breit(v)); return pt(Math.max(-0.94, Math.min(0.94, (X * H.b) / w)), v, true, 0.004); }), r, 18, 5, { col: () => H.zeichen, gew: (v, p) => M.beiPunkt(p), haut: 0, platt: 0.5, noShadow: true, mat: H.glut ? 'glow' : 'face', zu: 1 });
  const kreis = (cx, cy, rx, ry, von, bis, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const w = von + ((bis - von) * i) / n; return [cx + rx * Math.cos(w), cy + ry * Math.sin(w)]; }), D = 0.05 * H.b;
  if (H.art === 'auge') {
    // Schlitzauge mit Lidstrichen
    const X = (t) => -0.62 + 1.24 * t, bogen = (h) => Array.from({ length: 11 }, (_, i) => [X(i / 10), 0.02 - h * Math.sin((Math.PI * i) / 10)]);
    band('o', bogen(0.3), (v) => D * (0.35 + 1.1 * Math.sin(Math.PI * v)));
    band('u', bogen(-0.24), (v) => D * (0.35 + 0.9 * Math.sin(Math.PI * v)));
    band('p', [[0, -0.23], [0, 0.02], [0, 0.22]], (v) => D * 1.9 * Math.sin(Math.PI * (0.06 + 0.88 * v)));
    for (const sx of [-1, 1]) band('l' + sx, [[sx * 0.3, 0.32], [sx * 0.42, 0.5]], (v) => D * (1 - 0.6 * v));
  } else if (H.art === 'mond') band(0, kreis(0, 0.02, 0.44, 0.44, 0.35, Math.PI - 0.35, 14), (v) => D * (0.25 + 1.5 * Math.sin(Math.PI * v)));
  else {
    for (const sx of [-1, 1]) {
      band('r' + sx, kreis(sx * 0.47, -0.02, 0.2, 0.22, 0, MKR_TAU, 12), () => D);
      band('k' + sx, [[sx * 0.47, -0.1], [sx * 0.47, 0.06]], (v) => D * 1.5 * Math.sin(Math.PI * (0.15 + 0.7 * v)));
    }
    band('s', kreis(0, -0.12, 0.42, 0.3, Math.PI + 0.35, MKR_TAU - 0.35, 12), () => D);
  }
}
// Rassel aus verhakten Hornringen, letzter Knochen
function mkrRassel3(A, C, K) {
  const n = GEO3_LOD < 1 ? 4 : 8, r = K.r(C.lang * 0.95) * 1.5;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), k = r * (1 - 0.5 * t), x = C.lang - 0.012 + i * ((GEO3_LOD < 1 ? 0.066 : 0.031) * (1 - 0.25 * t));
    A(ball(GEO3_LOD < 1 ? 6 : 9), i % 2 ? darker(C.rassel, 0.22) : C.rassel, { bone: K.n, p: [0, MKR_Y3, -x], s: [k, k * 0.72, 0.027 * (GEO3_LOD < 1 ? 2 : 1)], shine: 0.5, haut: 0, noShadow: i > 0 });
  }
}
function mkrSchlange3(b, id, C) {
  const A = adder(b, null), K = mkrKette3(C), rig = [{ pos: [0, 0, 0], parent: -1 }];
  for (let j = 0; j < K.n; j++) rig.push({ pos: [0, MKR_Y3, -K.s[j]], parent: 0 });
  const at = [0, MKR_Y3, 0], KO = MKR_KOPF3[C.kopf], my = mkrTab3(KO.rows, 0.14, 3) * C.kopfB;
  rig.push({ pos: at, parent: 0 });
  rig.push({ pos: [0, MKR_Y3 + my, 0.14 * C.kopfL], parent: K.kopf });
  rig.push({ pos: [0, MKR_Y3 + mkrTab3(KO.rows, 0.9, 3) * C.kopfB, 0.86 * C.kopfL], parent: K.kopf });
  rig.push({ pos: [0, MKR_Y3 + mkrTab3(KO.rows, 0.84, 3) * C.kopfB + 0.14 * C.kopfB, 0.84 * C.kopfL], parent: K.kopf });
  if (C.haube) for (let j = 0; j < K.g; j++) rig.push({ pos: [0, MKR_Y3, -K.s[j]], parent: 0 });
  bkoHaut3(b, { C: Object.assign({ hautArt: 'schuppen', hautMass: 6, hautKraft: 0.7, hautDunkel: 0.5, hautGlanz: 0.26 }, C), hautStd: 0 });
  A(geo3('mkr:leib:' + id + ':' + GEO3_LOD, () => mkrLeibGeo3(id, C, K, 0)), null, { ao: 0, noShadow: true });
  if (GEO3_LOD >= 1) A(geo3('mkr:leibschatten:' + id, () => mkrLeibGeo3(id, C, K, 1)), '#000000', { mat: 'shadow', ao: 0 });
  const Q = { b, A, id, C, K, fern: GEO3_LOD < 1 };
  Q.ort = mkrKopf3(A, id, C, at, { kn: { kopf: K.kopf, kiefer: K.kiefer, zunge: K.zunge, zahn: C.zaehne ? 0 : K.zahn } });
  if (C.haube) mkrHaube3(b, A, id, C, K);
  if (C.rassel) mkrRassel3(A, C, K);
  if (C.zusatz) C.zusatz(Q);
  return { rig, kette: K, height: C.hoch, noFlair: true };
}

// --- Zubehör einzelner Arten ------------------------------------------------------------------------------------
// Flossensaum: Blatt auf dem Rücken von x0 bis x1 (Länge), hoch(u) Höhe, mit Strahlen; o.fuss(x) Höhe des Ansatzes
function mkrSaum3(Q, name, x0, x1, hoch, o) {
  const { A, C, K, id, fern } = Q, n = o.n || 40, c0 = new THREE.Color(o.col), c1 = new THREE.Color(o.rand), cd = new THREE.Color(darker(o.col, 0.45)), c = new THREE.Color(), sg = o.unten ? -1 : 1;
  const g = bsSheet3('mkr:' + id + ':saum' + name, n, fern ? 2 : 4, (u, v) => {
    const x = x0 + (x1 - x0) * u, r = K.r(x), h = hoch(u) * (fern || !o.zacken ? 1 : 1 - o.zacken * (Math.round(u * n) % 2)), leg = o.legen == null ? 0.35 : o.legen;
    return [0.02 * Math.sin(u * 40) * v, MKR_Y3 + sg * ((sg > 0 ? 0.86 : 0.6) * r + h * v), -(x + leg * h * v)];
  }, (u) => K.gew(x0 + (x1 - x0) * u), (u, v) => c.copy(cd).lerp(c0, hautStufe3(0, 0.4, v)).lerp(c1, 0.85 * hautStufe3(0.55, 1, v)).multiplyScalar(fern ? 1 : 1 - 0.28 * (Math.round(u * n) % 2)), 0.004, (u, v) => [0, 0, 0.6 * v]);
  bsSheetAdd3(Q.b, A, g, false);
}
// Leuchtpunkte in Reihen auf der Flanke
function mkrLicht3(Q, list) {
  const { A, C, K, fern } = Q;
  for (const [x, a, r] of list) for (const sx of [-1, 1]) {
    const P = mkrAuf3(K, C, x, sx * a, 0.002), w = K.gew(x), bn = w[0][1] >= 0.5 ? w[0][0] : w[1][0];
    pointAt3(A, ball(fern ? 5 : 8), C.licht, P.p, P.n, { bone: bn, s: [r, r * 0.45, r], mat: 'glow', haut: 0, noShadow: true });
  }
}
function mkrTiefsee3(Q) {
  const { C, K, fern } = Q, L = C.lang;
  mkrSaum3(Q, 'r', 0.1, L * 0.62, (u) => 0.13 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * u)), 0.5) * (1 - 0.35 * u) + 0.012, { col: C.flosse[0], rand: C.flosse[1], n: 44, zacken: 0.28 });
  mkrSaum3(Q, 's', L * 0.76, L, (u) => 0.15 * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.3) * 0.86), 0.8) + 0.008, { col: C.flosse[0], rand: C.flosse[1], n: 20, zacken: 0.18 });
  mkrSaum3(Q, 'u', L * 0.76, L, (u) => 0.13 * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.3) * 0.86), 0.8) + 0.008, { col: C.flosse[0], rand: C.flosse[1], n: 20, zacken: 0.18, unten: 1 });
  const P = [];
  for (let i = 0, n = fern ? 9 : 17; i < n; i++) { const t = i / (n - 1); P.push([0.12 + t * (L * 0.8 - 0.12), 1.42 + 0.06 * Math.sin(i * 1.7), 0.021 * (1 - 0.45 * t) * (i % 3 === 0 ? 1.35 : 0.85)]); }
  mkrLicht3(Q, P);
}
// --- Bewegung ---------------------------------------------------------------------------------------------------
// Posenwerte: rise (Hals aufrichten), s (Hals ins S legen), seit (S zur Seite), stoss (gestreckt vorschnellen), vor (das
// ganze Vorderteil), eng (Leib in enge Schleifen), hood (Haube), rassel (Schwanz hoch und rasseln), headUp, kopfG, kopfZ,
// jaw, glow, look, fall (liegt am Boden)
const MKR_DEF3 = { rise: 0.32, s: 0.15, seit: 0, stoss: 0, vor: 0, eng: 0, hood: 0.45, rassel: 0, headUp: 0, kopfG: 0, kopfZ: 0, jaw: 0, glow: 0, look: 1, fall: 0 };
const MKR_F3 = bsTafel3({ rise: 5, s: 8, seit: 6, stoss: 11, vor: 9, eng: 2.6, hood: 6, rassel: 7, headUp: 8, kopfG: 7, kopfZ: 6, jaw: 12, glow: 3, look: 4, fall: 5 });
const MKR_HIEB3 = {
  // hoch ausholen, geradeaus zubeißen
  biss: {
    A: { rise: 1.02, s: 1.15, vor: -0.5, headUp: 0.15, jaw: 0.35, hood: 1.1, eng: 1, rassel: 1, seit: 0.2 },
    B: { rise: 0.55, s: -0.1, stoss: 1, vor: 0.6, headUp: 0.05, jaw: 1, hood: 0.7, eng: 0.5 },
    C: { stoss: 0.5, jaw: 0.08, vor: 0.2, s: 0.3, kopfG: 0.25 }
  },
  // flach von der Seite
  schnapp: {
    A: { rise: 0.62, s: 0.9, seit: 1, vor: -0.35, kopfG: -0.35, jaw: 0.3, hood: 0.9, eng: 1, rassel: 1 },
    B: { rise: 0.3, s: 0, seit: -0.35, stoss: 1, vor: 0.5, kopfG: 0.1, jaw: 1, hood: 0.7, eng: 0.5 },
    C: { stoss: 0.45, seit: -0.7, jaw: 0.08, kopfZ: 0.5, vor: 0.15 }
  },
  // zubeißen und mit dem Kopf rollen (Pythons, Tiefseeschlange)
  wuerge: {
    A: { rise: 0.9, s: 1.1, vor: -0.5, headUp: 0.2, jaw: 0.6, eng: 1 },
    B: { rise: 0.4, s: 0, stoss: 1, vor: 0.7, jaw: 1, eng: 0.4 },
    C: { stoss: 0.7, jaw: 0.15, kopfZ: 1.3, vor: 0.35, seit: 0.5 }
  },
  // aufrichten, Haube weit, Gift speien
  spei: {
    A: { rise: 1.14, s: 0.62, vor: -0.3, headUp: 0.75, jaw: 0.3, hood: 1.25, eng: 1 },
    B: { rise: 1.0, s: -0.35, stoss: 0.12, vor: 0.15, headUp: -0.3, jaw: 1, hood: 1.25, eng: 1 },
    C: { jaw: 0.3, headUp: -0.1, hood: 1.1 }
  }
};
const _mkX = new Float32Array(24), _mkY = new Float32Array(24), _mkZ = new Float32Array(24), _mkG = new Float32Array(24), _mkN = new Float32Array(24);
// Drehung aus Gier, Neigung (hoch +) und Rollen
function mkrDreh3(b, gier, neig, roll) {
  const y = gier / 2, x = -neig / 2, z = roll / 2, cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x), cz = Math.cos(z), sz = Math.sin(z);
  const ax = cy * sx, ay = sy * cx, az = -sy * sx, aw = cy * cx;
  b.quaternion.set(ax * cz + ay * sz, ay * cz - ax * sz, az * cz + aw * sz, aw * cz - az * sz);
}
// Spur am Boden (Welt): Punkte, über die der Kontaktpunkt am Hals gekrochen ist, der neueste am Ende
class MkrSpur3 {
  constructor() { this.x = new Float32Array(160); this.z = new Float32Array(160); this.n = 0; }
  leer() { this.n = 0; }
  dazu(x, z) {
    if (this.n >= 160) { this.x.copyWithin(0, 60); this.z.copyWithin(0, 60); this.n -= 60; }
    this.x[this.n] = x;
    this.z[this.n++] = z;
  }
  // Punkte im Abstand D[0], D[1] … (steigend) hinter (x0, z0) nach X, Z ab Platz i0; über das Ende hinaus gerade weiter
  folge(x0, z0, D, m, X, Z, i0) {
    let i = this.n - 1, px = x0, pz = z0, weg = 0, dx = 0, dz = 0;
    for (let k = 0; k < m; k++) {
      let rest = D[k] - weg;
      while (i >= 0) {
        const ex = this.x[i] - px, ez = this.z[i] - pz, l = Math.hypot(ex, ez);
        if (l > 1e-5) { dx = ex / l; dz = ez / l; }
        if (l >= rest) break;
        rest -= l; px = this.x[i]; pz = this.z[i]; i--;
      }
      px += dx * rest; pz += dz * rest; weg = D[k];
      X[i0 + k] = px; Z[i0 + k] = pz;
    }
  }
}
// Leib am Boden: Gelenke K.g … n − 1 und Schwanzspitze (Platz n) im Modellmaß. Im Kriechen auf der Spur, im Liegen lösen sich
// die Glieder nach und nach in Schleifen (O: weite, lange Ausschlag und Wellenlänge der Schleifen). Auch für Nagas
const MKR_BIEG3 = 1.5, MKR_DREH3 = 17;
function mkrLeibAmBoden3(a, S, c, K, px, pz, O) {
  const h = a.heading, sc = a.group.scale.x || 1, dt = c.dt, g = K.g, n = K.n, m = n - g;
  let W = S.kr;
  if (!W) W = S.kr = { spur: new MkrSpur3(), psi: new Float32Array(24), len: new Float32Array(24), D: new Float32Array(24), X: new Float64Array(26), Z: new Float64Array(26), zug: new Float32Array(24), basis: h, folgt: false, geht: false, x: px, z: pz, neu: true, weg: Math.random() * 3, m: 0, v: 0, hand: Math.random() < 0.5 ? -1 : 1 };
  const d = Math.hypot(px - W.x, pz - W.z);
  if (d > 2.4) W.neu = true;
  // Die Blickrichtung zählt nur von −π bis π: Springt sie um eine ganze Drehung, geht der Leib mit
  if (Math.abs(W.psi[0] - h) > 4.4) { const u = Math.round((W.psi[0] - h) / MKR_TAU) * MKR_TAU; for (let k = 0; k < m; k++) W.psi[k] -= u; W.basis -= u; }
  const tempo = dt > 0 && !W.neu ? d / dt : 0;
  if (dt > 0) W.v += (tempo - W.v) * (1 - Math.exp(-dt * 9));
  const geht = !c.corpse && !c.frozen && !W.neu && W.v > (W.geht ? 0.16 : 0.34) * sc;
  if (dt > 0) W.m += ((geht ? 1 : 0) - W.m) * (1 - Math.exp(-dt * (geht ? 6 : 4)));
  W.weg += d / sc;
  W.x = px;
  W.z = pz;
  // Kontaktpunkt: dort hebt sich der Hals vom Boden; er pendelt beim Kriechen quer zum Weg
  const quer = O.welle * W.m * Math.sin((W.weg * MKR_TAU) / O.lambda), ch = Math.cos(h), sh = Math.sin(h);
  const wx = px + (ch * quer + sh * O.vorn) * sc, wz = pz + (-sh * quer + ch * O.vorn) * sc;
  for (let k = 0; k < m; k++) W.D[k] = ((k + 1 < m ? K.s[g + k + 1] : K.L) - K.s[g]) * sc;
  if (W.neu) {
    // frisch im Bild: liegt schon in Schleifen
    W.neu = false;
    W.basis = h;
    for (let k = 0; k < m; k++) { W.psi[k] = h + mkrSchleife3(W, K, O, k, c.zt, 1); W.len[k] = K.l[g + k]; }
    W.spur.leer();
  }
  if (geht) {
    if (!W.geht) {
      // losgekrochen: die Spur beginnt mit der Lage, in der der Leib gerade liegt
      W.zug.fill(0);
      const X = [wx], Z = [wz];
      for (let k = 0; k < m; k++) { X.push(X[k] - Math.sin(W.psi[k]) * W.len[k] * sc); Z.push(Z[k] - Math.cos(W.psi[k]) * W.len[k] * sc); }
      W.spur.leer();
      for (let k = m; k >= 1; k--) W.spur.dazu(X[k], Z[k]);
    }
    const S2 = W.spur, l = S2.n - 1;
    if (l < 0 || Math.hypot(S2.x[l] - wx, S2.z[l] - wz) > 0.05 * sc) S2.dazu(wx, wz);
    _mkX[0] = wx; _mkZ[0] = wz;
    S2.folge(wx, wz, W.D, m, _mkX, _mkZ, 1);
    // Jedes Glied hängt am vorigen wie ein Seil (W.X, W.Z: seine Lage im letzten Bild) und schwenkt dabei auf die Spur ein. Kehrt
    // sie scharf um, läuft die Spur in sich zurück und hat dort keine Richtung: Das Seil legt sich von selbst in eine Schleife,
    // und was weiter hinten liegt, bleibt liegen, bis es an der Reihe ist. zug: wie weit es zuletzt eingeschwenkt ist – es kommt
    // erst nach und nach in Fahrt
    const dm = MKR_DREH3 * dt, an = 2.4 * dt, auf = 1 + 30 * dt, wl = 1 - Math.exp(-dt * 24);
    let X = wx, Z = wz;
    for (let k = 0; k < m; k++) {
      const l = K.l[g + k], ex = X - _mkX[k + 1], ez = Z - _mkZ[k + 1], d = Math.hypot(ex, ez) / (sc * l), r = Math.atan2(X - W.X[k + 1], Z - W.Z[k + 1]);
      const g1 = Math.min(dm, auf * Math.abs(W.zug[k]) + an), q = bwKlemm(bwWinkel(Math.atan2(ex, ez) - r) * bwStufe(0.35, 0.8, d), -g1, g1), p = r + q;
      W.zug[k] = q;
      W.psi[k] = k ? W.psi[k - 1] + bwKlemm(bwWinkel(p - W.psi[k - 1]), -MKR_BIEG3, MKR_BIEG3) : W.psi[0] + bwWinkel(p - W.psi[0]);
      W.len[k] += (bwKlemm(d, 0.8, 1.02) * l - W.len[k]) * wl;
      X -= Math.sin(W.psi[k]) * W.len[k] * sc;
      Z -= Math.cos(W.psi[k]) * W.len[k] * sc;
    }
    W.basis = W.psi[0] + bwWinkel(h - W.psi[0]);
  } else {
    if (W.geht) W.basis = W.psi[0] + bwWinkel(h - W.psi[0]);
    // Dreht sie sich im Liegen weiter weg, rückt der Leib nach, vorn zuerst
    const ab = bwWinkel(h - W.basis);
    if (Math.abs(ab) > 0.65) W.folgt = true;
    else if (Math.abs(ab) < 0.1) W.folgt = false;
    if (W.folgt && dt > 0) W.basis += ab * (1 - Math.exp(-dt * 3.2));
    for (let k = 0; k < m; k++) {
      const t = k / m, f = dt > 0 ? 1 - Math.exp(-dt * (O.rate || 1) * (4.6 - 2.6 * t)) : 0;
      W.psi[k] += (W.basis + mkrSchleife3(W, K, O, k, c.zt, 1) - W.psi[k]) * f;
      W.len[k] += (K.l[g + k] - W.len[k]) * f;
    }
  }
  W.geht = geht;
  // Modellmaß: vom Kontaktpunkt nach hinten
  _mkX[g] = quer; _mkZ[g] = O.vorn;
  W.X[0] = wx; W.Z[0] = wz;
  for (let k = 0; k < m; k++) {
    const p = W.psi[k] - h, l = W.len[k];
    W.X[k + 1] = W.X[k] - Math.sin(W.psi[k]) * l * sc;
    W.Z[k + 1] = W.Z[k] - Math.cos(W.psi[k]) * l * sc;
    _mkG[g + k] = p;
    _mkX[g + k + 1] = _mkX[g + k] - Math.sin(p) * l;
    _mkZ[g + k + 1] = _mkZ[g + k] - Math.cos(p) * l;
  }
  return W;
}
// Gierwinkel des Glieds k in der Ruhelage: Schleifen wie ein Bachlauf, langsam wandernd
function mkrSchleife3(W, K, O, k, t, st) {
  const g = K.g, x = K.s[g + k] - K.s[g] + 0.5 * K.l[g + k], L = K.L - K.s[g], u = x / L;
  const am = O.weit * (0.45 + 0.55 * hautStufe3(0, 0.3, u)) * (1 - 0.25 * u);
  return st * (am * W.hand * Math.sin((MKR_TAU * x) / O.lang + 0.5) + 0.05 * Math.sin(t * 0.7 - k * 0.6)) + (O.kringel || 0) * W.hand * u * u;
}
// Blick gegen den Leib: Liegt das Ziel hinter ihr, wechselt der Hals irgendwann die Seite. Dann schwingt der Kopf herum, statt
// in einem Bild umzuschlagen
function mkrBlick3(S, w, grenze, dt) {
  let z = bwKlemm(bwWinkel(w), -grenze, grenze);
  if (S.zw != null) {
    // knapp hinter dem Rücken bleibt er auf seiner Seite
    if (z * S.zw < 0 && Math.abs(z) > grenze - 0.05 && Math.abs(bwWinkel(w)) > 2.75) z = -z;
    if (Math.abs(z - S.zw) > 1.2) S.zo = (S.zo || 0) + S.zw - z;
  }
  S.zw = z;
  if (S.zo) { S.zo *= Math.exp(-dt * 9); if (Math.abs(S.zo) < 0.002) S.zo = 0; }
  return z + (S.zo || 0);
}
// Hülle für das Ausblenden am Bildrand: der Leib liegt hinter der Figur, wo sie herkam
function mkrHuelle3(a, K, y, r) {
  for (const k in a.meshes) { const q = a.meshes[k].geometry; if (q.mkr !== K.L && q.boundingSphere) { q.mkr = K.L; q.boundingSphere.center.set(0, y, 0); q.boundingSphere.radius = r; } }
}
function mkrAnim3(a, e, dt, corpse) {
  const def = a.model.def3, DEF = def.dfl || (def.dfl = Object.assign({}, MKR_DEF3, def.base)), c = bsPrelude3(a, e, dt, corpse, def, DEF);
  const { S, now, zt, atem } = c, B = a.bones, P = S.P, T = S.T, K = a.model.kette, g = K.g, n = K.n, C = def.C;
  const w1 = bwWehen(zt * 1.3, 1), w2 = bwWehen(zt * 0.95, 4), w3 = bwWehen(zt * 0.8, 9);
  if (corpse) {
    const u = now - e.start, f = e.flip ? 1 : -1;
    if (u < 0.3) Object.assign(T, { rise: 1.15, s: -0.5, headUp: 1.2, jaw: 1, hood: 1.1, kopfZ: 0.6 * f, look: 0, glow: 0.6, eng: 0.6, stoss: 0 });
    else Object.assign(T, { rise: 0, s: 0, stoss: 0, fall: 1, jaw: 0.45, hood: 0.5, headUp: 0, kopfG: 0.5 * f, look: 0, glow: -1, eng: 0.3 });
  } else if (e.stun > 0 || c.stagger) Object.assign(T, { rise: 0.45, s: 0.4, kopfZ: 0.5 * Math.sin(now * 2.6), kopfG: 0.5 * Math.sin(now * 1.9), jaw: 0.25, hood: 0.3, look: 0.1, headUp: -0.3, seit: 0.5 * Math.sin(now * 2.2) });
  else if (c.roar < 1.95) {
    // Drohen: hoch aufrichten, fauchen, Haube weit, Rassel
    const r = c.roar, k = 1 - bwStufe(1.4, 1.95, r);
    Object.assign(T, { rise: 0.6 + 0.5 * k, s: 0.75, headUp: 0.35 * k, jaw: 0.75 * k, hood: 0.5 + 0.8 * k, rassel: 1, eng: 1, kopfG: 0.16 * Math.sin(r * 5) * k });
    c.beben = 0.7 * k * bwStufe(0.2, 0.5, r);
  } else if (c.moving) Object.assign(T, { rise: (c.foe ? def.laufHoch || 0.42 : 0.2) + 0.05 * w1, s: 0.1, hood: c.foe ? 0.5 : 0.22, headUp: 0.05, vor: e.dash ? 0.5 : 0 });
  else if (c.foe) Object.assign(T, { rise: 0.86 + 0.09 * w1, s: 0.72 + 0.16 * w2, seit: 0.3 * w3, eng: 1, hood: 1, rassel: 1, jaw: 0.1 * Math.max(0, w2), vor: 0.12 * w3 });
  else {
    // Ruhe: Kopf tief, ab und zu hebt sie ihn und schaut sich um
    const ph = (zt * 0.11) % 1, k = bwStufe(0.52, 0.62, ph) * (1 - bwStufe(0.88, 0.98, ph));
    Object.assign(T, { rise: DEF.rise + 0.05 * w1 + 0.42 * k, s: DEF.s + 0.3 * k, seit: 0.3 * w2, headUp: 0.1 * w3, hood: DEF.hood + 0.3 * k });
  }
  if (c.wind > 0 || c.hit > 0) {
    bsHieb3(T, MKR_HIEB3[S.kind], c, S);
    T.seit += 0.4 * Math.max(c.wind, c.hit) * S.va;
  }
  bsFolge3(S, T, MKR_F3, c);
  bsLook3(a, e, c, P.look);
  const ort = bsOrt3(a, e, c), px = ort.x.x, pz = ort.z.x, fall = Math.max(0, Math.min(1, P.fall)), eng = Math.max(0, Math.min(1.1, P.eng));
  // --- Leib am Boden ---
  const O = S.krO || (S.krO = {});
  O.welle = C.welle; O.lambda = C.lambda; O.vorn = C.vorn + 0.16 * P.vor;
  O.weit = bwMisch(C.ruh[0], C.eng[0], eng) * (1 - 0.35 * fall); O.lang = bwMisch(C.ruh[1], C.eng[1], eng); O.rate = c.foe ? 1.35 : corpse ? 0.8 : 1; O.kringel = C.kringel || 0;
  const W = mkrLeibAmBoden3(a, S, c, K, px, pz, O), h = a.heading, gm = W.m;
  // im Sterben windet sie sich
  if (corpse) { const u = now - e.start, q = Math.exp(-u * 2.6) * bwStufe(0, 0.16, u) + 0.16 * Math.exp(-((u - 1.15) * (u - 1.15)) / 0.02); for (let k = 0; k < n - g; k++) W.psi[k] += c.dt * 7 * q * Math.sin(now * 17 - k * 0.95); }
  for (let j = g; j < n; j++) { _mkN[j] = 0; _mkY[j] = bwMisch(K.y[j], K.yr[j], fall * hautStufe3(1, 0.4, (K.s[j] - K.s[g]) / K.L)); }
  // Rassel: das Schwanzende hebt sich und schwirrt
  const ra = C.rassel ? Math.max(0, P.rassel) * (1 - 0.8 * gm) : 0;
  if (ra > 0.01) {
    for (let j = n - 3; j < n; j++) {
      _mkN[j] = -ra * (j === n - 3 ? 0.55 : j === n - 2 ? 1.05 : 1.25);
      const p = _mkG[j], l = W.len[j - g], cn = Math.cos(_mkN[j]);
      if (j < n - 1) { _mkX[j + 1] = _mkX[j] - Math.sin(p) * l * cn; _mkZ[j + 1] = _mkZ[j] - Math.cos(p) * l * cn; _mkY[j + 1] = _mkY[j] - Math.sin(_mkN[j]) * l; }
    }
    _mkG[n - 1] += 0.16 * ra * Math.sin(c.t * 88);
  }
  // --- Hals: von der Kontaktstelle nach oben, in der Ebene des Blicks ---
  const kopfY = S.lookY * 0.9 + 0.7 * P.kopfG + (corpse ? 0 : 0.05 * bwWehen(zt * 0.9, 21)) + 0.0, gb = _mkG[g], ziel = gb + mkrBlick3(S, kopfY - gb, 2.4, c.dt);
  const rise = Math.max(0, P.rise), st = bwKlemm(P.stoss, 0, 1.15), zit = c.beben * 0.02;
  for (let i = g - 1; i >= 0; i--) {
    const u = (g - i - 0.5) / g;
    let th = def.steh(u) * rise + P.s * (1.0 * Math.exp(-(((u - 0.36) / 0.24) ** 2)) - 1.35 * Math.exp(-(((u - 0.92) / 0.24) ** 2)));
    th += st * ((0.42 - 0.34 * u) - th);
    th = Math.max(-1.2, th * (1 - fall));
    const gi = gb + (ziel - gb) * hautStufe3(0, 1, (u + 0.12) / 1.05) * (1 - 0.15 * st) + (1 - st) * P.seit * 0.75 * Math.sin(MKR_TAU * u) + fall * 0.5 * (e.flip ? 1 : -1) * Math.sin(3 * u);
    const l = K.l[i] * (1 + 0.1 * st), cn = Math.cos(th);
    _mkN[i] = th;
    _mkG[i] = gi;
    _mkX[i] = _mkX[i + 1] + Math.sin(gi) * cn * l + zit * Math.sin(c.t * 47 + i);
    _mkZ[i] = _mkZ[i + 1] + Math.cos(gi) * cn * l;
    _mkY[i] = Math.max(bwMisch(K.y[i], K.yr[i], fall), _mkY[i + 1] + Math.sin(th) * l);
  }
  // Kopf: bleibt waagerecht und auf das Ziel gerichtet; beim Zubeißen klappt auch der Oberkiefer hoch
  const jaw = Math.max(0, P.jaw), kn = 0.6 * P.headUp - 0.5 * S.lookX + 0.42 * jaw * (1 - fall) - 0.06 - 0.16 * st + zit * 2 * Math.sin(c.t * 51), kz = P.kopfZ + fall * 1.15 * (e.flip ? 1 : -1);
  const kg = ziel + fall * 0.35 * (e.flip ? 1 : -1);
  const kb = B[K.kopf];
  kb.position.set(_mkX[0], _mkY[0], _mkZ[0]);
  mkrDreh3(kb, kg, kn * (1 - fall), kz);
  B[K.kiefer].rotation.x = (def.jawOpen || 0.95) * jaw + 0.004 * (1 + atem) + 0.05 * c.beben * Math.sin(c.t * 43);
  const za = Math.min(1, jaw * 1.7);
  B[K.zahn].rotation.x = 1.3 * (1 - za);
  B[K.zahn].scale.set(1, 0.3 + 0.7 * za, 0.3 + 0.7 * za);
  // Zunge: zweimal rasch aus und ein, in Ruhe öfter
  S.zT = (S.zT == null ? 0.5 + Math.random() * 2 : S.zT) - c.dt;
  if (S.zT < -0.5) S.zT = (c.foe ? 1.6 : 0.8) + Math.random() * 2.4;
  const zz = corpse ? 0.8 * bwStufe(0.5, 0.95, fall) : S.zT < 0 && c.wind === 0 && c.hit === 0 && jaw < 0.3 ? Math.max(0, Math.sin((-S.zT / 0.5) * MKR_TAU)) : 0, zu = S.zuA = (S.zuA || 0) + (zz - (S.zuA || 0)) * (1 - Math.exp(-c.dt * 34));
  B[K.zunge].scale.set(1, 1, 0.04 + 0.96 * zu);
  B[K.zunge].rotation.x = zu * (corpse ? 0.3 : 0.3 * Math.sin(c.t * 38));
  // --- Knochen setzen: jedes Gelenk halb zwischen den beiden Gliedern ---
  const flach = 0.02 * atem;
  for (let j = 0; j < n; j++) {
    const b = B[j + 1], gv = j ? _mkG[j - 1] : kg, nv = j ? _mkN[j - 1] : kn * (1 - fall), gy = j ? gv + 0.5 * (_mkG[j] - gv) : bwMisch(gv, _mkG[0], 0.55), ni = j ? 0.5 * (nv + _mkN[j]) : bwMisch(nv, _mkN[0], 0.55);
    const ro = fall * (e.flip ? 1 : -1) * 2.5 * hautStufe3(0.85, 0.25, K.s[j] / K.L) * hautStufe3(-0.1, 0.2, K.s[j] / K.L);
    b.position.set(_mkX[j], _mkY[j], _mkZ[j]);
    mkrDreh3(b, gy, ni, ro);
    const q = Math.exp(-(((K.s[j] / K.L - 0.42) / 0.2) ** 2));
    b.scale.set(1 + flach * q, 1 + 1.4 * flach * q, 1);
    if (K.haube && j < K.g) {
      const hb = B[K.haube + j];
      hb.position.copy(b.position);
      hb.quaternion.copy(b.quaternion);
      hb.scale.set(bwKlemm(0.2 + 0.8 * P.hood + 0.02 * atem, 0.16, 1.16), 1, 1);
    }
  }
  mkrHuelle3(a, K, 0.4, K.L);
  bsPlace3(a, e, c, def, 0, P.glow, px, pz);
  return S;
}
// Haltung des aufgerichteten Halses: Neigung je Stelle u (0 am Boden … 1 am Kopf)
const MKR_STEH3 = {
  viper: (u) => 1.35 * hautStufe3(0, 0.3, u) * (1 - 0.72 * hautStufe3(0.55, 1, u)),
  kobra: (u) => 1.52 * hautStufe3(-0.05, 0.26, u) * (1 - 0.45 * hautStufe3(0.72, 1.02, u)),
  python: (u) => 1.1 * hautStufe3(0, 0.34, u) * (1 - 0.85 * hautStufe3(0.45, 1, u))
};
const MKR_TOD3 = { at: 0.3, dur: 0.6 };
function mkrReg3(id, C, D) {
  C.id = id;
  C.bau = mkrSchlange3;
  C.def = Object.assign({ kind: 'schlange', lauf: mkrAnim3, mob: 1, tod: MKR_TOD3, bruell: 0.5, blob: 0.55, melee: ['biss', 'schnapp', 'biss'], steh: MKR_STEH3[C.steh || C.leib], C }, D);
  GMO3[id] = C;
}
const MKR_VIPER3 = { leib: 'viper', kopf: 'viper', lang: 2.5, dick: 0.125, hals: 0.72, kopfB: 0.13, kopfL: 0.34, breit: 1.12, first: 0.55, vorn: -0.12, welle: 0.12, lambda: 0.98, ruh: [1.15, 1.15], eng: [1.75, 0.98], hoch: 0.86, h: 0.86 };
mkrReg3('sandviper', Object.assign({}, MKR_VIPER3, {
  zeichen: 'flecken', grund: '#c79a58', grundTop: '#e6c78c', dunkel: '#7a5228', muster: '#9c6f3a', rand: '#f0dca8', bauch: '#f3e4bf', eye: '#ffc53a', brauenhorn: 1, glanz: 0.14
}));
mkrReg3('klapperschlange', Object.assign({}, MKR_VIPER3, {
  lang: 2.85, dick: 0.138, hals: 0.8, kopfB: 0.142, kopfL: 0.36, zeichen: 'rauten', grund: '#a37c4c', grundTop: '#c7a470', dunkel: '#3c2616', muster: '#7c5530', rand: '#ecd8a8', bauch: '#ecdcb2', eye: '#ffae34', rassel: '#d9c08a', glanz: 0.16, hoch: 0.94, h: 0.94, kringel: -1.2
}));
const MKR_KOBRA3 = { leib: 'kobra', kopf: 'kobra', lang: 3.1, dick: 0.115, hals: 1.02, kopfB: 0.112, kopfL: 0.3, first: 0.15, vorn: -0.1, welle: 0.13, lambda: 1.12, ruh: [1.1, 1.3], eng: [1.7, 1.08], hoch: 1.12, h: 1.22 };
mkrReg3('kobra', Object.assign({}, MKR_KOBRA3, {
  zeichen: 'binden', grund: '#43502c', grundTop: '#66763e', dunkel: '#1c2412', muster: '#38451f', rand: '#d8c878', bauch: '#d9c884', eye: '#ff4a2a', haube: { lang: 0.72, b: 0.27, vorn: '#dcc97e', hinten: '#4a5630', zeichen: '#e6d48c' }
}), { melee: ['spei', 'biss', 'schnapp'], base: { rise: 0.55, hood: 0.7 }, laufHoch: 0.6 });
const MKR_PYTHON3 = Object.assign({}, MKR_VIPER3, {
  leib: 'python', kopf: 'python', lang: 4.7, dick: 0.205, hals: 0.98, glieder: 13, kopfB: 0.165, kopfL: 0.46, breit: 1.06, first: 0.3, vorn: -0.16, welle: 0.17, lambda: 1.65, ruh: [1.25, 1.75], eng: [1.7, 1.5], hoch: 0.98, h: 0.98, hautMass: 4.2, zeichen: 'sattel'
}), MKR_PYTHON_D3 = { melee: ['wuerge', 'biss', 'wuerge'], base: { rise: 0.24 }, laufHoch: 0.32 }, MKR_KOBRA_D3 = { melee: ['spei', 'biss', 'schnapp'], base: { rise: 0.55, hood: 0.7 }, laufHoch: 0.6 };
mkrReg3('riesenpython', Object.assign({}, MKR_PYTHON3, {
  grund: '#61733a', grundTop: '#8b9a52', dunkel: '#1f2a14', muster: '#3f5226', rand: '#c9cc88', bauch: '#d6d3a0', eye: '#ffcf3a'
}), MKR_PYTHON_D3);
// Klippenviper: graubraun wie der Fels, blasse Augen
mkrReg3('klippenviper', Object.assign({}, MKR_VIPER3, {
  zeichen: 'flecken', grund: '#857363', grundTop: '#a99b8c', dunkel: '#3f342c', muster: '#6a5648', rand: '#c9bfae', bauch: '#c6bcab', eye: '#c8b8ff', brauenhorn: 1, glanz: 0.12, zunge: '#4a3a5a', rachen: '#7a5a6a'
}));
// Nachtrassler: fast schwarz mit violettem Schimmer, Rassel aus fahlem Horn
mkrReg3('nachtrassler', Object.assign({}, GMO3.klapperschlange, {
  grund: '#5d4a4e', grundTop: '#7b6872', dunkel: '#1f161c', muster: '#3d2d36', rand: '#b5a2ae', bauch: '#9c8a8e', eye: '#c8b8ff', rassel: '#c9bca6', zunge: '#4a3a5a', rachen: '#6a4a5e'
}));
// Schattenkobra: schwarz mit violetter Haube, die Brille glimmt
mkrReg3('schattenkobra', Object.assign({}, MKR_KOBRA3, {
  zeichen: 'binden', grund: '#2c2b33', grundTop: '#45424f', dunkel: '#121016', muster: '#241f2c', rand: '#6d5f8e', bauch: '#6f6580', eye: '#d8ccff', zunge: '#5a4a8a', rachen: '#5a3a5e', haube: { lang: 0.76, b: 0.29, vorn: '#7d6fa4', hinten: '#38334a', zeichen: '#b9a4ff', art: 'auge', glut: 1 }
}), MKR_KOBRA_D3);
mkrReg3('moorpython', Object.assign({}, MKR_PYTHON3, {
  grund: '#3c4a28', grundTop: '#5f6a3c', dunkel: '#141c10', muster: '#28351c', rand: '#8f9462', bauch: '#8d8c66', eye: '#7ae0a8', zunge: '#2c4a3a', rachen: '#6a4a44', moos: ['#2a3d18', '#677a38']
}), MKR_PYTHON_D3);
mkrReg3('mondkobra', Object.assign({}, MKR_KOBRA3, {
  zeichen: 'binden', grund: '#36405f', grundTop: '#55638c', dunkel: '#161c30', muster: '#252d48', rand: '#a9bfe6', bauch: '#b9c9ea', eye: '#bfe8ff', zunge: '#3a4a7a', rachen: '#6a5a7e', glanz: 0.5, haube: { lang: 0.78, b: 0.31, vorn: '#b7c8ec', hinten: '#3b4870', zeichen: '#d8f0ff', art: 'mond', glut: 1 }
}), MKR_KOBRA_D3);
// Tiefseeschlange: Flossensaum vom Nacken bis zum Ruderschwanz, Leuchtpunkte an den Flanken, lange Fangzähne
mkrReg3('i_tiefseeschlange', Object.assign({}, MKR_VIPER3, {
  leib: 'aal', kopf: 'aal', steh: 'kobra', lang: 3.7, dick: 0.165, hals: 1.0, glieder: 12, kopfB: 0.17, kopfL: 0.42, breit: 0.86, first: 0.5, vorn: -0.14, welle: 0.17, lambda: 1.35, ruh: [1.2, 1.5], eng: [1.7, 1.25], hoch: 1.07, h: 1.07, hautMass: 5, kinn: 0.07, zaehne: 5,
  zeichen: 'tief', grund: '#1f5475', grundTop: '#3a7f9c', dunkel: '#0c2438', muster: '#8ff0e8', rand: '#8ff0e8', bauch: '#7fb8c0', eye: '#e8ff9a', zunge: '#2a5a6a', rachen: '#3a5a7a', glanz: 0.6, flosse: ['#2f86a0', '#8ff0e8'], licht: '#a8fff4', zusatz: mkrTiefsee3
}), { melee: ['wuerge', 'biss', 'schnapp'], base: { rise: 0.5 }, laufHoch: 0.55 });
