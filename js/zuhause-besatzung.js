'use strict';
// =====================================================================
// Zuhause, Teil 16: die Besatzung der Türme, von Hand gebaut (seit 16.62)
//
// Bis 16.61 kamen die Figuren aus dem Baukasten der Spielfiguren (humanoid3) – glatte Puppengesichter mit großen Augen,
// jede gleich gebaut, nur anders angezogen. Jetzt hat jede einen eigenen Körper aus gefalteten Tüchern, Fell, Leder, Blech
// und Eis, mit Flicken, Beulen, Nähten und Ruß:
// - Eismagierin: Fellkapuze, Augen, die im Schatten leuchten, Zöpfe mit Ringen, Eis, das aus Kapuze und Schultern wächst
// - Schützen: Waldläufer mit Kapuze und Halstuch → Armbruster mit Eisenhut und Schild → Burgwache mit Visier →
//   Festungswache im Wolfspelz → Königsgarde mit geflügeltem Helm
// - Feuerhüter: Bart mit Glutspitzen, Schweißbrille, eiserne Maske, auf dem Rücken eine Kiepe voll glühender Kohlen
// Bauteile: bzFlaeche (Fläche aus einem Gitter, je Feld bemalt), bzStrang (Strähne, Riemen, Stab), bzZotteln (Fell).
// Skelett wie bei den Spielfiguren (BH, joints3), Haltungen in zuhause-turmwache.js. Hände haben einen festen Rahmen:
// Handgelenk im Ursprung, Finger nach +z, die Stange in der Faust entlang y (bzHandRichtung stellt sie).
// =====================================================================

// === Grundformen ===========================================================================================================
const BZ = { leder: '#7a5030', lederD: '#54361f', lederH: '#a06c40', eisen: '#8d96a2', eisenD: '#59616d', stahl: '#b9c3ce', gold: '#e6b548', goldH: '#ffe08a', holz: '#7d5a3a', knochen: '#e9dfc6' };
const bzC = (f) => (f && f.isColor ? f : new THREE.Color(f));
const bzMix = (a, b, k) => bzC(a).clone().lerp(bzC(b), Math.max(0, Math.min(1, k)));
const bzHell = (a, k) => bzC(a).clone().multiplyScalar(k);
const bzZufall = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const bzGlatt = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Fläche aus nu × nv Feldern. P(u, v) → Punkt; u läuft quer (rechtsherum, von außen gesehen), v von oben nach unten.
// o.f: Farbe oder (u, v, i, j) → Farbe je Feld · o.kante: 0 weich … 1 kantig · o.innen: Farbe der Innenseite (offene Tücher)
// o.zu: rund geschlossen, dann dreht sich die Fläche von selbst nach außen · o.um: Umlauf umdrehen · o.ton: ± Farbunruhe je Feld
function bzFlaeche(nu, nv, P, o = {}) {
  const G = [];
  for (let j = 0; j <= nv; j++) {
    const Z = [];
    for (let i = 0; i <= nu; i++) Z.push(o.zu && i === nu ? Z[0] : P(i / nu, j / nv, i, j));
    G.push(Z);
  }
  const T = [];
  let vz = 0;
  const glatt = new Map();
  const key = (p) => Math.round(p[0] * 2000) + ',' + Math.round(p[1] * 2000) + ',' + Math.round(p[2] * 2000);
  for (let j = 0; j < nv; j++) {
    let mx = 0, my = 0, mz = 0;
    if (o.zu) for (let i = 0; i < nu; i++) { mx += (G[j][i][0] + G[j + 1][i][0]) / 2 / nu; my += (G[j][i][1] + G[j + 1][i][1]) / 2 / nu; mz += (G[j][i][2] + G[j + 1][i][2]) / 2 / nu; }
    for (let i = 0; i < nu; i++) {
      const [a, b, c, d] = [G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]];
      // Normale des Feldes aus den Diagonalen
      const e = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const f = [b[0] - d[0], b[1] - d[1], b[2] - d[2]];
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-9) continue;
      T.push({ a, b, c, d, n: [n[0] / l, n[1] / l, n[2] / l], w: l, i, j });
      if (o.zu) vz += n[0] * ((a[0] + c[0]) / 2 - mx) + n[1] * ((a[1] + c[1]) / 2 - my) + n[2] * ((a[2] + c[2]) / 2 - mz);
    }
  }
  const um = o.zu ? vz < 0 : !!o.um;
  for (const t of T) {
    if (um) t.n = [-t.n[0], -t.n[1], -t.n[2]];
    for (const p of [t.a, t.b, t.c, t.d]) {
      const k = key(p);
      const q = glatt.get(k);
      const w = Math.sqrt(t.w);
      if (q) { q[0] += t.n[0] * w; q[1] += t.n[1] * w; q[2] += t.n[2] * w; } else glatt.set(k, [t.n[0] * w, t.n[1] * w, t.n[2] * w]);
    }
  }
  for (const q of glatt.values()) { const l = Math.hypot(q[0], q[1], q[2]) || 1; q[0] /= l; q[1] /= l; q[2] /= l; }
  const kante = o.kante == null ? 0.35 : o.kante;
  const pos = [];
  const nor = [];
  const col = [];
  const schreib = (p, n, s, c) => {
    const g = glatt.get(key(p));
    const x = g[0] * (1 - kante) + n[0] * kante;
    const y = g[1] * (1 - kante) + n[1] * kante;
    const z = g[2] * (1 - kante) + n[2] * kante;
    const l = (Math.hypot(x, y, z) || 1) * s;
    pos.push(p[0], p[1], p[2]);
    nor.push(x / l, y / l, z / l);
    col.push(c.r, c.g, c.b);
  };
  const gleich = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) < 1e-6;
  const ton = o.ton == null ? 0.05 : o.ton;
  const seite = (s, farbe) => {
    for (const t of T) {
      const f = typeof farbe === 'function' ? farbe((t.i + 0.5) / nu, (t.j + 0.5) / nv, t.i, t.j) : farbe;
      const k = ton ? 1 + (bzZufall(t.i * 7.3 + t.j * 13.1 + nu) - 0.5) * 2 * ton : 1;
      const dreh = (s > 0) !== um;
      // zwei Farben je Feld [unten, oben] ergeben eine Zickzack-Borte: in jedem zweiten Feld kippt die Diagonale
      const D = Array.isArray(f) && t.i % 2 ? [[t.d, t.c, t.b, 0], [t.a, t.d, t.b, 1]] : [[t.a, t.d, t.c, 0], [t.a, t.c, t.b, 1]];
      for (const [p, q, r, w] of dreh ? D : D.map(([x, y, z, k2]) => [x, z, y, k2])) {
        if (gleich(p, q) || gleich(q, r) || gleich(p, r)) continue;
        const c = bzHell(Array.isArray(f) ? f[w] : f, k);
        schreib(p, t.n, s, c);
        schreib(q, t.n, s, c);
        schreib(r, t.n, s, c);
      }
    }
  };
  seite(1, o.f || '#ffffff');
  if (o.innen) seite(-1, o.innen);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  // Hülle für den Umriss: nur die Außenseite, an gemeinsamen Ecken verschweißt (sonst reißt die Linie an jeder Kante auf)
  g.userData.umriss = () => {
    const nr = new Map();
    const P2 = [];
    const N2 = [];
    const I2 = [];
    const e = (p) => {
      const k = key(p);
      let i = nr.get(k);
      if (i == null) {
        nr.set(k, (i = P2.length / 3));
        P2.push(p[0], p[1], p[2]);
        N2.push(...glatt.get(k));
      }
      return i;
    };
    for (const t of T) for (const [p, q, r] of um ? [[t.a, t.c, t.d], [t.a, t.b, t.c]] : [[t.a, t.d, t.c], [t.a, t.c, t.b]]) {
      const [x, y, z] = [e(p), e(q), e(r)];
      if (x !== y && y !== z && x !== z) I2.push(x, y, z);
    }
    const h = new THREE.BufferGeometry();
    h.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3));
    h.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3));
    h.setIndex(I2);
    return h;
  };
  return g;
}
// Umriss-Hülle für fertige Formen (Zylinder, Ringe …): gleiche Ecken verschweißen
const BZ_HUELLEN = new WeakMap();
function bzUmriss(geo) {
  if (geo.userData && geo.userData.umriss) return geo.userData.umriss();
  let h = BZ_HUELLEN.get(geo);
  if (h) return h;
  const P = geo.attributes.position;
  const N = geo.attributes.normal;
  const nr = new Map();
  const wo = [];
  const P2 = [];
  const N2 = [];
  for (let i = 0; i < P.count; i++) {
    const k = Math.round(P.getX(i) * 2000) + ',' + Math.round(P.getY(i) * 2000) + ',' + Math.round(P.getZ(i) * 2000);
    let j = nr.get(k);
    if (j == null) {
      nr.set(k, (j = P2.length / 3));
      P2.push(P.getX(i), P.getY(i), P.getZ(i));
      N2.push(0, 0, 0);
    }
    wo.push(j);
    N2[j * 3] += N.getX(i);
    N2[j * 3 + 1] += N.getY(i);
    N2[j * 3 + 2] += N.getZ(i);
  }
  for (let j = 0; j < N2.length; j += 3) { const l = Math.hypot(N2[j], N2[j + 1], N2[j + 2]) || 1; N2[j] /= l; N2[j + 1] /= l; N2[j + 2] /= l; }
  const I2 = [];
  const n = geo.index ? geo.index.count : P.count;
  const ix = (i) => wo[geo.index ? geo.index.getX(i) : i];
  for (let i = 0; i + 2 < n; i += 3) { const [x, y, z] = [ix(i), ix(i + 1), ix(i + 2)]; if (x !== y && y !== z && x !== z) I2.push(x, y, z); }
  h = new THREE.BufferGeometry();
  h.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3));
  h.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3));
  h.setIndex(I2);
  BZ_HUELLEN.set(geo, h);
  return h;
}
// Strang entlang einer Linie (Strähne, Riemen, Stab, Horn): Q Punkte, b und d halbe Breite und Dicke (Zahl oder t → Zahl),
// aus: Richtung, in die die flache Seite zeigt (Vektor oder t → Vektor). o.n Seiten, o.m Schritte, o.eck: Kanten statt Rundung
function bzStrang(Q, b, d, aus, o = {}) {
  const n = o.n || 4;
  const m = o.m || Math.max(2, (Q.length - 1) * 2);
  const C = new THREE.CatmullRomCurve3(Q.map((q) => new THREE.Vector3(q[0], q[1], q[2])), false, 'catmullrom', 0.5);
  const val = (f, t) => (typeof f === 'function' ? f(t) : f);
  const R = [];
  for (let j = 0; j <= m; j++) {
    const t = j / m;
    const c = Q.length > 2 ? C.getPoint(t) : new THREE.Vector3(...Q[0]).lerp(new THREE.Vector3(...Q[1]), t);
    const T = Q.length > 2 ? C.getTangent(t) : new THREE.Vector3(...Q[1]).sub(new THREE.Vector3(...Q[0])).normalize();
    const A = new THREE.Vector3(...val(aus || [0, 0, 1], t));
    const S = new THREE.Vector3().crossVectors(T, A);
    if (S.lengthSq() < 1e-6) S.crossVectors(T, new THREE.Vector3(0.3, 1, 0.2));
    S.normalize();
    R.push({ c, S, N: new THREE.Vector3().crossVectors(S, T), b: val(b, t), d: val(d, t) });
  }
  const off = o.eck === 0 ? 0 : 0.5;
  const W = n === 4 && off ? Math.SQRT2 : 1;
  // Enden schließen: eine Zeile, die im Mittelpunkt zusammenläuft
  return bzFlaeche(n, m + 2, (u, v, i, j) => {
    const r = R[Math.max(0, Math.min(m, j - 1))];
    const k = j === 0 || j === m + 2 ? 0 : 1;
    const w = ((i + off) / n) * Math.PI * 2;
    const x = Math.cos(w) * r.b * W * k;
    const y = Math.sin(w) * r.d * W * k;
    return [r.c.x + r.S.x * x + r.N.x * y, r.c.y + r.S.y * x + r.N.y * y, r.c.z + r.S.z * x + r.N.z * y];
  }, { zu: true, kante: o.kante == null ? 0.3 : o.kante, ton: o.ton || 0, f: typeof o.f === 'function' ? (u, v, i, j) => o.f(Math.max(0, Math.min(1, (j - 0.5) / m)), i) : o.f || '#ffffff' });
}
// Fell, Bart, Haar: je Zottel drei Spitzen, die mittlere am längsten, mit Grat (zwei Flächen fangen das Licht verschieden).
// L: [Punkt, Richtung, außen, Länge, halbe Breite, Farbe unten, Farbe Spitze]; o.glatt: eine einzige lange Spitze (Strähne)
function bzZotteln(L, o = {}) {
  const pos = [];
  const nor = [];
  const col = [];
  const D = new THREE.Vector3();
  const N = new THREE.Vector3();
  const S = new THREE.Vector3();
  for (const [p, d, a, l, b, f1, f2] of L) {
    D.set(...d).normalize();
    N.set(...a).addScaledVector(D, -(a[0] * D.x + a[1] * D.y + a[2] * D.z)).normalize();
    S.crossVectors(D, N);
    const c1 = bzC(f1);
    const c2 = bzC(f2);
    const cm = c1.clone().lerp(c2, 0.5);
    const pt = (s, h, q) => [p[0] + S.x * s * b + D.x * h * l + N.x * q, p[1] + S.y * s * b + D.y * h * l + N.y * q, p[2] + S.z * s * b + D.z * h * l + N.z * q];
    const nl = [-S.x * 0.6 + N.x * 0.8, -S.y * 0.6 + N.y * 0.8, -S.z * 0.6 + N.z * 0.8];
    const nr = [S.x * 0.6 + N.x * 0.8, S.y * 0.6 + N.y * 0.8, S.z * 0.6 + N.z * 0.8];
    const ng = [N.x, N.y, N.z];
    const tri = (P, Q, C) => {
      // Umlauf so, dass die Fläche in Richtung ihrer Normalen zeigt
      const e = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]];
      const f = [P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]];
      const n = (e[1] * f[2] - e[2] * f[1]) * Q[0][0] + (e[2] * f[0] - e[0] * f[2]) * Q[0][1] + (e[0] * f[1] - e[1] * f[0]) * Q[0][2];
      for (const i of n < 0 ? [0, 2, 1] : [0, 1, 2]) { pos.push(...P[i]); nor.push(...Q[i]); col.push(C[i].r, C[i].g, C[i].b); }
    };
    const w = b * (o.flach ? 0.25 : 0.55);
    for (const [m, br, h, x, q] of o.glatt ? [[0, 1, 1, o.dreh || 0, 1]] : [[-0.62, 0.42, 0.72, -1.02, 0.7], [0.62, 0.42, 0.78, 0.98, 0.7], [0, 0.6, 1, 0.12, 1]]) {
      const u0 = pt(m - br, 0, 0);
      const u2 = pt(m + br, 0, 0);
      const g0 = pt(m + (x - m) * 0.42, h * 0.42, w * q);
      const s0 = pt(x, h, (o.spitze || 0) * l);
      tri([u0, g0, s0], [nl, ng, nl], [c1, cm, c2]);
      tri([g0, u2, s0], [ng, nr, nr], [cm, c1, c2]);
      tri([u0, u2, g0], [ng, ng, ng], [c1, c1, cm]);
      if (o.hinten) { const nh = [-N.x, -N.y, -N.z]; tri([u0, u2, s0], [nh, nh, nh], [c1, c1, c2]); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
// Körper aus Ringen [y, halbe Breite, halbe Tiefe, Versatz z, Eckigkeit]: Punkt auf der Fläche bei Winkel a (0 = vorn, rechts +)
function bzRinge(R) {
  const S = R.slice().sort((a, b) => b[0] - a[0]);
  return (y, a, k = 1, dazu = 0) => {
    let i = 0;
    while (i < S.length - 2 && y < S[i + 1][0]) i++;
    const [A, B] = [S[i], S[i + 1]];
    const t0 = Math.max(0, Math.min(1, (A[0] - y) / (A[0] - B[0] || 1)));
    const t = t0 * t0 * (3 - 2 * t0) * 0.5 + t0 * 0.5;
    const L = (q) => (A[q] || 0) + ((B[q] || 0) - (A[q] || 0)) * t;
    const e = 2 / (L(4) || 2);
    const s = Math.sin(a);
    const c = Math.cos(a);
    const x = Math.sign(s) * Math.pow(Math.abs(s), e) * (L(1) + dazu);
    const z = Math.sign(c) * Math.pow(Math.abs(c), e) * (L(2) + dazu);
    return [x * k, y, z * k + L(3)];
  };
}
// Hülle über einem solchen Körper von y0 bis y1, rundum
const bzHuelle = (F, y0, y1, nu, nv, o = {}) => bzFlaeche(nu, nv, (u, v) => F(y0 + (y1 - y0) * v, u * Math.PI * 2 - Math.PI, 1, typeof o.dazu === 'function' ? o.dazu(u, v) : o.dazu || 0), Object.assign({ zu: true }, o));

// === Skelett ===============================================================================================================
function bzGeruest(m) {
  const hipY = m.legLen + 0.06;
  const G = Object.assign({ hipY, chestY: hipY + 0.26, shY: hipY + 0.37, neckY: hipY + 0.44 }, m);
  G.hc = [0, G.neckY + G.hr * 0.84 + (G.neckUp || 0), 0.02 + (G.kopfZ || 0)];
  const { shX, shY, hipX, armLen, legLen, chestY, neckY } = G;
  const bones = [
    [[0, 0, 0], -1], [[0, hipY, 0], 0], [[0, chestY, 0], 1], [[0, neckY, 0], 2],
    [[shX, shY, 0], 2], [[-shX, shY, 0], 2], [[shX, shY - armLen, 0], 4], [[-shX, shY - armLen, 0], 5],
    [[hipX, hipY, 0], 1], [[-hipX, hipY, 0], 1], [[0, shY + 0.02, -0.18], 2], [[0, hipY + 0.04, -0.2], 1],
    [[0.12, shY - 0.02, -0.18], 2], [[-0.12, shY - 0.02, -0.18], 2]
  ];
  // eigene Zusatzknochen (Zöpfe, Federbusch …): { Nummer: [Ort, Elternknochen] }
  for (const [i, q] of Object.entries(m.zusatz ? m.zusatz(G) : {})) bones[i] = q;
  G.J = joints3(bones, { shX, shY, armLen, hipX, hipY, legLen });
  capeKnick3(G.J, bones, { shX, shY, hipY });
  G.J.robe = !!G.robe;
  G.rig = rigOf(bones);
  return G;
}
// Ecken weich auf Unterarm, Schienbein, Taille und Umhangknick verteilen (starre Teile hängen direkt an G.J.fore usw.)
function bzGewichte(b, G) {
  const J = G.J;
  const sk = { [BH.armL]: jointSkin3(J, 0, true), [BH.armR]: jointSkin3(J, 1, true), [BH.legL]: jointSkin3(J, 0, false), [BH.legR]: jointSkin3(J, 1, false), [BH.chest]: waistSkin3(J), [BH.cape]: capeSkin3(J) };
  for (const k in b.lists) for (const it of b.lists[k]) if (!it.tpl && !it.skin && sk[it.bone]) it.skin = sk[it.bone];
}
// Linienfarbe eines Teils: sein mittlerer Ton (dunkel wird er erst in outlineMat). Schwarze Linien um helles Haar, Fell und
// Eis sahen von weitem wie Gekritzel aus.
const BZ_TON = new WeakMap();
function bzTon(geo, farbe) {
  if (farbe) return farbe;
  let c = BZ_TON.get(geo);
  if (!c) {
    const a = geo.attributes.color;
    c = new THREE.Color(0, 0, 0);
    if (a) for (let i = 0; i < a.count; i++) { c.r += a.getX(i) / a.count; c.g += a.getY(i) / a.count; c.b += a.getZ(i) / a.count; }
    BZ_TON.set(geo, c);
  }
  return c;
}
// Zeichner für einen Knochen. o.p/r/s wie immer; mat 'face': ohne Umriss (kleine Teile), 'glow': leuchtet, 'umriss': nur Linie
const bzAn = (b, bone, basis) => (geo, farbe, o = {}) => {
  const q = Object.assign({ bone, ao: 0.16, noShadow: true }, basis ? { parent: basis } : null, o);
  if (q.mat === 'umriss') return b.add(bzUmriss(geo), bzTon(geo, farbe), Object.assign(q, { ao: 0 }));
  const linie = !q.mat || q.mat === 'lit';
  if (q.mat !== 'glow') q.mat = 'lit';
  b.add(geo, farbe, q);
  if (linie) b.add(bzUmriss(geo), bzTon(geo, farbe), { bone: q.bone, parent: q.parent, p: q.p, r: q.r, s: q.s, m: q.m, mat: 'umriss', ao: 0 });
  // o.misch [Knochen, Anteil]: das Teil geht nur teilweise mit einem zweiten Knochen mit (Schulterstücke mit dem Arm)
  if (o.misch) for (const k of linie ? [q.mat, 'umriss'] : [q.mat]) b.lists[k][b.lists[k].length - 1].skin = (v, si, sw, i) => skinMix3(si, sw, i, q.bone, o.misch[0], o.misch[1]);
};
const bzOrt = (p, r = [0, 0, 0], s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...(Array.isArray(s) ? s : [s, s, s])));

// Faust um eine Stange in Richtung (x, y, z) im Raum der Figur schließen; die Knöchel zeigen dorthin, wohin der Unterarm zeigt
const _bzQ = typeof THREE !== 'undefined' ? new THREE.Quaternion() : null;
const _bzR = typeof THREE !== 'undefined' ? new THREE.Quaternion() : null;
const _bzX = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _bzY = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _bzZ = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _bzM = typeof THREE !== 'undefined' ? new THREE.Matrix4() : null;
function bzArmLage3(a, side) {
  const B = a.bones;
  return _bzQ.copy(B[BH.hips].quaternion).multiply(B[BH.chest].quaternion).multiply(B[side ? BH.armR : BH.armL].quaternion);
}
function bzGriff3(a, side, x, y, z) {
  const B = a.bones;
  bzArmLage3(a, side);
  _bzZ.set(0, -1, 0).applyQuaternion(B[a.model.joints.fore[side]].quaternion).applyQuaternion(_bzQ);
  _bzY.set(x, y, z).normalize();
  _bzZ.addScaledVector(_bzY, -_bzZ.dot(_bzY));
  if (_bzZ.lengthSq() < 1e-4) _bzZ.set(0, 0, 1).addScaledVector(_bzY, -_bzY.z);
  _bzZ.normalize();
  _bzX.crossVectors(_bzY, _bzZ);
  B[side ? BH.handR : BH.handL].quaternion.copy(_bzQ.invert()).multiply(_bzR.setFromRotationMatrix(_bzM.makeBasis(_bzX, _bzY, _bzZ)));
}
// Offene Hand: Finger nach f, Handrücken nach u (beides im Raum der Figur); k mischt zur vorigen Haltung
function bzZeig3(a, side, fx, fy, fz, ux, uy, uz, k = 1) {
  const H = a.bones[side ? BH.handR : BH.handL];
  bzArmLage3(a, side);
  _bzZ.set(fx, fy, fz).normalize();
  _bzY.set(ux, uy, uz).addScaledVector(_bzZ, -(ux * _bzZ.x + uy * _bzZ.y + uz * _bzZ.z)).normalize();
  _bzX.crossVectors(_bzY, _bzZ);
  _bzQ.invert().multiply(_bzR.setFromRotationMatrix(_bzM.makeBasis(_bzX, _bzY, _bzZ)));
  if (k >= 1) H.quaternion.copy(_bzQ);
  else H.quaternion.slerp(_bzQ, k);
}

// === Körperteile ===========================================================================================================
// Hand: Handgelenk im Ursprung, Finger nach +z, Handrücken nach +y (offen) bzw. nach außen (Faust um eine Stange entlang y).
// s: +1 linke Hand, −1 rechte. o.f Farbe, o.spitze Farbe der Fingerspitzen, o.g Größe
function bzHand(b, bone, at, s, art, o) {
  const M = bzOrt(at, [0, 0, 0], o.g || 1);
  const H = bzAn(b, bone, M);
  const f = o.f;
  const fd = bzHell(f, 0.8);
  const sp = o.spitze || f;
  if (art === 'faust') {
    // Handrücken außen, Finger legen sich vorn um die Stange nach innen, Daumen von hinten darüber
    H(bzFlaeche(6, 4, (u, v) => {
      const a = u * Math.PI * 2;
      const k = Math.sin(Math.PI * (0.12 + 0.76 * v));
      return [s * 0.026 + Math.cos(a) * 0.034 * k, 0.05 - v * 0.1, 0.03 + Math.sin(a) * 0.05 * k];
    }, { zu: true, kante: 0.5, f }), null);
    for (let i = 0; i < 4; i++) {
      const y = 0.036 - i * 0.0245;
      const r = 0.0135 - (i === 3 ? 0.002 : 0);
      H(bzStrang([[s * 0.042, y, 0.062], [s * 0.022, y, 0.094], [-s * 0.016, y - 0.002, 0.092], [-s * 0.03, y - 0.004, 0.058]], r, r, [0, 1, 0], { n: 4, m: 4, f: (t) => (t > 0.7 ? sp : i % 2 ? f : bzHell(f, 0.93)), kante: 0.4 }), null, { mat: i ? 'face' : 'lit' });
    }
    H(bzStrang([[s * 0.012, 0.03, 0.008], [-s * 0.026, 0.046, 0.03], [-s * 0.024, 0.05, 0.072]], (t) => 0.0165 - 0.004 * t, 0.015, [0, 1, 0], { n: 4, m: 3, f: (t) => (t > 0.75 ? sp : f), kante: 0.4 }), null);
  } else {
    // offen: Finger gespreizt und leicht gekrümmt
    H(bzFlaeche(6, 4, (u, v) => {
      const a = u * Math.PI * 2;
      const k = Math.sin(Math.PI * (0.16 + 0.7 * v));
      return [Math.cos(a) * 0.044 * k, Math.sin(a) * 0.022 * k, -0.012 + v * 0.088];
    }, { zu: true, kante: 0.5, f }), null);
    [[-0.032, 0.86, -0.34], [-0.011, 1.0, -0.1], [0.012, 0.96, 0.12], [0.033, 0.78, 0.38]].forEach(([x, l, w], i) => {
      const L = 0.088 * l;
      const X = s * x;
      const W = s * w;
      H(bzStrang([[X, 0.002, 0.056], [X + Math.sin(W) * L * 0.5, 0.012, 0.056 + L * 0.5], [X + Math.sin(W) * L, -0.004, 0.056 + L]], (t) => 0.0125 - 0.0045 * t, (t) => 0.012 - 0.004 * t, [0, 1, 0], { n: 4, m: 4, f: (t) => bzMix(f, sp, bzGlatt(0.25, 0.95, t)), kante: 0.4 }), null, { mat: i % 3 ? 'face' : 'lit' });
    });
    H(bzStrang([[-s * 0.03, -0.002, 0.018], [-s * 0.066, 0.004, 0.044], [-s * 0.078, 0.0, 0.076]], (t) => 0.0145 - 0.005 * t, 0.013, [0, 1, 0], { n: 4, m: 3, f: (t) => bzMix(f, sp, bzGlatt(0.3, 0.95, t)), kante: 0.4 }), null);
  }
  // Handgelenk
  H(bzStrang([[0, 0, -0.03], [0, 0, 0.012]], 0.028, 0.026, [0, 1, 0], { n: 6, m: 1, f: fd }), null);
}
// Stiefel mit Sohle, Absatz, Kappe, Schaft, Riemen und Schnalle. o.f Leder, o.h Höhe des Schafts, o.stulpe Farbe
function bzStiefel(b, G, s, o) {
  const bein = s > 0 ? BH.legL : BH.legR;
  const x = s * G.hipX;
  const A = bzAn(b, bein);
  const f = o.f;
  const fd = bzHell(f, 0.55);
  const k = o.g || 1;
  // Fußabdruck: Ferse schmal, Ballen breit, Spitze leicht nach außen
  const fuss = (z, w) => 0.052 * k * w * (z < -0.03 ? 0.82 : z > 0.13 ? 0.8 : 1);
  const X = (z) => x + s * Math.max(0, z) * 0.12;
  A(bzFlaeche(10, 5, (u, v) => {
    const a = u * Math.PI * 2;
    const z = (0.062 + Math.cos(a) * 0.138) * k;
    const h = v < 0.1 ? 0 : 1;
    const y = [0.028, 0.028, 0.012, 0.0, 0.0, 0.0][Math.round(v * 5)] + 0.012 * bzGlatt(0.11, 0.2, z);
    return [X(z) + Math.sin(a) * fuss(z, 1.16) * h, y, z * h + (1 - h) * 0.06];
  }, { zu: true, kante: 0.6, f: fd }), null, { mat: 'lit' });
  A(bzFlaeche(10, 6, (u, v) => {
    const a = u * Math.PI * 2;
    const r = Math.cos((v * Math.PI) / 2);
    const z = (0.058 + Math.cos(a) * 0.126 * Math.pow(1 - v * 0.92, 0.5)) * k - v * 0.055;
    const y = 0.024 + Math.sin((v * Math.PI) / 2) * (0.075 + 0.04 * bzGlatt(0.1, -0.04, z)) + 0.01 * bzGlatt(0.11, 0.2, z);
    return [X(z) + Math.sin(a) * fuss(z, 1.06) * (0.35 + 0.65 * Math.pow(r, 0.7)), y, z];
  }, { zu: true, kante: 0.45, f: (u, v) => (v < 0.24 && Math.abs(u - 0.5) > 0.36 ? (o.kappe || bzHell(f, 0.78)) : f) }), null);
  const h = o.h || 0.2;
  A(bzFlaeche(9, 6, (u, v) => {
    const a = u * Math.PI * 2;
    const y = 0.07 + h * (1 - v);
    const r = (0.054 + 0.016 * Math.sin(Math.PI * Math.min(1, (1 - v) * 1.1)) + 0.012 * bzGlatt(0.8, 1, 1 - v)) * k * (1 + 0.05 * Math.sin(a * 3 + v * 9) * (v > 0.4 ? 1 : 0.3));
    return [x + Math.sin(a) * r, y, -0.004 + Math.cos(a) * r * 1.06];
  }, { zu: true, f: (u, v) => (v > 0.5 && v < 0.67 ? bzHell(f, 0.86) : f) }), null);
  // Stulpe: umgeschlagener Rand
  if (o.stulpe) A(bzFlaeche(9, 3, (u, v) => {
    const a = u * Math.PI * 2;
    const r = (0.074 + 0.012 * Math.sin(v * Math.PI)) * k;
    return [x + Math.sin(a) * r, 0.075 + h - v * 0.05 - 0.01 * Math.sin(a * 2 + s), -0.004 + Math.cos(a) * r * 1.06];
  }, { zu: true, f: o.stulpe, innen: bzHell(o.stulpe, 0.5) }), null);
  for (const [y, w] of o.riemen || [[0.105, 0.35]]) {
    const r = 0.063 * k;
    A(bzStrang(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return [x + Math.sin(a) * r, y + Math.cos(a) * 0.02 * w, 0.004 + Math.cos(a) * r * (y < 0.13 ? 1.32 : 1.08)]; }), 0.009, 0.004, (t) => [Math.sin(t * 6.283), 0, Math.cos(t * 6.283)], { n: 4, m: 8, f: bzHell(f, 0.62) }), null, { mat: 'face' });
    A(gmQ(0.02, 0.022, 0.012), o.metall || BZ.eisen, { p: [x + s * r * 0.96, y, 0.012], r: [0, s * 1.5, 0], shine: 1, mat: 'face' });
  }
}
// Bein: Hose mit Falten über dem Knie. o.f Farbe, o.weit Weite
function bzBein(b, G, s, o) {
  const x = s * G.hipX;
  const w = o.weit || 1;
  const L = G.hipY - 0.1;
  bzAn(b, s > 0 ? BH.legL : BH.legR)(bzFlaeche(9, 9, (u, v) => {
    const a = u * Math.PI * 2;
    const t = v;
    const r = (0.088 - 0.03 * bzGlatt(0.1, 0.62, t) + 0.012 * bzGlatt(0.5, 0.75, t) - 0.018 * bzGlatt(0.75, 1, t)) * w * (1 + 0.05 * Math.sin(a * 2 + t * 13 + s));
    return [x * (1 + 0.02 * t) + Math.sin(a) * r, G.hipY + 0.03 - t * L, Math.cos(a) * r * 1.05 + 0.012 * Math.sin(Math.PI * t)];
  }, { zu: true, f: o.f, ton: 0.07 }), null);
}
// Ärmel in Ruhelage von der Schulter nach unten. R: [t, Halbmesser, Versatz z]; f Farbe je Feld (v entlang des Arms)
function bzAermel(b, G, s, R, o) {
  const x = s * G.shX;
  const val = (t, q) => {
    let i = 0;
    while (i < R.length - 2 && t > R[i + 1][0]) i++;
    const k = bzGlatt(R[i][0], R[i + 1][0], t);
    return (R[i][q] || 0) + ((R[i + 1][q] || 0) - (R[i][q] || 0)) * k;
  };
  const t0 = R[0][0];
  const t1 = R[R.length - 1][0];
  bzAn(b, s > 0 ? BH.armL : BH.armR)(bzFlaeche(o.nu || 9, o.nv || 10, (u, v) => {
    const a = u * Math.PI * 2;
    const t = t0 + (t1 - t0) * v;
    const falte = 1 + (o.falten == null ? 0.045 : o.falten) * Math.sin(a * 3 + t * 21 + s * 2) * bzGlatt(0.1, 0.4, t);
    const r = val(t, 1) * falte * (v === 0 ? 0.35 : 1);
    // unten hängt das Tuch nach hinten durch (bei angewinkeltem Arm ist das unten)
    const hang = (o.hang || 0) * bzGlatt(0.7, 1, v) * Math.max(0, -Math.cos(a));
    return [x + Math.sin(a) * r, G.shY + (v === 0 ? 0.045 : 0.03) - t * G.armLen - hang, Math.cos(a) * r + val(t, 2)];
  }, Object.assign({ zu: true }, o)), null, o.o || {});
}
// Fell rund um eine geschlossene oder offene Linie: Punkt(t), außen(t), nach unten gekämmt
function bzFell(P, n, o) {
  const L = [];
  for (let r = 0; r < (o.reihen || 2); r++) for (let i = 0; i < n; i++) {
    const t = (i + (r % 2) * 0.5 + (bzZufall(i * 3.1 + r * 7) - 0.5) * 0.35) / n;
    const [p, a, d] = P(t, r);
    const z = bzZufall(i * 5.7 + r * 11.3);
    const l = o.l * (0.8 + 0.5 * z) * (r ? 0.86 : 1);
    L.push([p, d, a, l, o.b * (0.85 + 0.35 * bzZufall(i * 2.3 + r)), z > 0.72 ? bzHell(o.f1, 0.9) : o.f1, z > 0.55 ? o.f2 : bzMix(o.f1, o.f2, 0.7)]);
  }
  return bzZotteln(L, { flach: o.flach });
}
// Zopf: übereinanderliegende Knoten entlang einer Linie, unten ein Ring und eine Quaste
function bzZopf(A, Q, r, farbe, o = {}) {
  const C = new THREE.CatmullRomCurve3(Q.map((q) => new THREE.Vector3(...q)));
  const n = o.n || 8;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.4) / n * 0.86;
    const p = C.getPoint(t);
    const T = C.getTangent(t);
    const k = r * (1 - 0.34 * (i / n));
    for (const s of [-1, 1]) {
      const m = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), T), new THREE.Vector3(k, k, k));
      A(bzStrang([[s * 0.95, 0.75, -0.1], [s * 0.55, 0.05, 0.62], [-s * 0.32, -0.75, 0.35]], (q) => 0.52 - 0.2 * Math.abs(q - 0.4), 0.42, [0, 0, 1], { n: 4, m: 3, kante: 0.35, f: (q) => bzMix(farbe, bzHell(farbe, 1.25), (i + (s > 0)) % 2 ? 0.8 : 0.15) }), null, { m, mat: 'face' });
    }
  }
  // eine ruhige Linie um den ganzen Zopf statt einer um jeden Knoten
  A(bzStrang([0, 0.29, 0.58, 0.86].map((t) => C.getPoint(t).toArray()), (t) => r * (1.02 - 0.32 * t), (t) => r * (0.92 - 0.3 * t), [0, 0, 1], { n: 6, m: 6, f: farbe }), null, { mat: 'umriss' });
  const e = C.getPoint(0.87);
  const T = C.getTangent(0.9);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), T);
  const m = (y, k) => new THREE.Matrix4().compose(e.clone().addScaledVector(T, -y), q, new THREE.Vector3(k, k, k));
  A(cyl3(1, 1, 1.1, 7), o.ring || BZ.eisen, { m: m(0, r * 0.62), shine: 1 });
  A(bzZotteln([[[0, 0, 0.1], [0.12, -1, 0.1], [0, 0, 1], 2.6, 0.62, farbe, bzHell(farbe, 1.2)], [[0, 0, -0.1], [-0.2, -1, -0.05], [0, 0, -1], 2.3, 0.6, bzHell(farbe, 0.85), farbe], [[0.2, 0, 0], [0.4, -1, 0], [1, 0, 0], 2.1, 0.5, farbe, farbe]]), null, { m: m(-r * 0.3, r), mat: 'face' });
}
// Eis: Büschel aus sechskantigen Splittern. L: [Fuß, Richtung, Länge, Dicke]; unten milchig, oben klar
const bzSplitter = (l, r, f1, f2, n = 5) => bzFlaeche(n, 4, (u, v, i, j) => {
  const a = u * Math.PI * 2 + 0.4;
  const [y, k] = [[1, 0], [0.74, 0.66], [0.12, 1], [0, 0.72], [-0.02, 0]][j];
  return [Math.sin(a) * r * k * (1 + 0.12 * Math.sin(a * 2)), y * l, Math.cos(a) * r * k];
}, { zu: true, kante: 0.85, ton: 0.08, f: (u, v, i, j) => (j === 0 ? f2 : j === 1 ? bzMix(f1, f2, i % 2 ? 0.7 : 0.25) : bzHell(f1, 0.85)) });
// Kristall mit zwei Spitzen, um den Ursprung
const bzKristall = (l, r, f1, f2, n = 6) => bzFlaeche(n, 5, (u, v, i, j) => {
  const a = u * Math.PI * 2 + 0.4;
  const [y, k] = [[1, 0], [0.52, 0.78], [0.1, 1], [-0.22, 0.86], [-0.66, 0], [-0.66, 0]][j];
  return [Math.sin(a) * r * k, y * l, Math.cos(a) * r * k];
}, { zu: true, kante: 0.9, ton: 0.05, f: (u, v, i, j) => (j === 0 ? (i % 2 ? '#ffffff' : f2) : j === 1 ? (i % 2 ? f2 : bzMix(f1, f2, 0.5)) : i % 2 ? f1 : bzMix(f1, f2, 0.35)) });
function bzEis(A, L, f1 = '#6cc4f2', f2 = '#effcff', o = {}) {
  for (const [p, d, l, r] of L) {
    A(bzSplitter(l, r, f1, f2), null, Object.assign({ m: new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize()), new THREE.Vector3(1, 1, 1)), shine: 1, ao: 0 }, o));
  }
}
// Schneestern aus dünnen Stäben, flach in der Ebene des Rahmens
function bzStern(A, M, r, farbe, o = {}) {
  for (let k = 0; k < 3; k++) {
    const w = (k * Math.PI) / 3;
    A(gmQ(r * 2, r * 0.17, r * 0.14), farbe, Object.assign({ m: M.clone().multiply(bzOrt([0, 0, 0], [0, 0, w])) }, o));
    if (o.zart) continue;
    for (const s of [-1, 1]) for (const q of [-1, 1]) A(gmQ(r * 0.42, r * 0.13, r * 0.12), farbe, Object.assign({ m: M.clone().multiply(bzOrt([Math.cos(w) * s * r * 0.66, Math.sin(w) * s * r * 0.66, 0], [0, 0, w + (s > 0 ? 0 : Math.PI) + q * 2.2])).multiply(bzOrt([r * 0.2, 0, 0])) }, o));
  }
}

// === Kopf ==================================================================================================================
// Gesicht als Gitter, gemeißelt statt rund: Zeilen von der Stirn bis unters Kinn [Höhe, halbe Breite, Tiefe je Spalte von
// der Mitte nach außen], Einheit Kopfhalbmesser. Bemalt je Feld (Augenhöhlen, Lippen, Wangen, Kriegsbemalung)
const BZ_GX = [0, 0.13, 0.32, 0.6, 0.85, 1];
const BZ_GZ = [
  [0.7, 0.66, 0.6, 0.6, 0.56, 0.4, 0.12, -0.25],
  [0.42, 0.85, 0.88, 0.87, 0.82, 0.63, 0.32, -0.1],
  [0.17, 0.92, 0.98, 1.0, 0.98, 0.78, 0.42, -0.04],
  [0.07, 0.91, 0.94, 0.86, 0.78, 0.7, 0.42, -0.04],
  [-0.1, 0.9, 1.03, 0.88, 0.8, 0.72, 0.44, -0.04],
  [-0.26, 0.87, 1.17, 0.98, 0.86, 0.78, 0.46, -0.04],
  [-0.38, 0.83, 1.25, 1.03, 0.85, 0.73, 0.42, -0.06],
  [-0.45, 0.79, 1.05, 0.98, 0.84, 0.68, 0.38, -0.08],
  [-0.53, 0.75, 1.0, 0.97, 0.84, 0.63, 0.34, -0.1],
  [-0.6, 0.71, 0.96, 0.93, 0.82, 0.58, 0.3, -0.12],
  [-0.69, 0.66, 0.98, 0.94, 0.8, 0.54, 0.26, -0.14],
  [-0.86, 0.54, 0.95, 0.92, 0.77, 0.48, 0.2, -0.16],
  [-1.0, 0.36, 0.66, 0.64, 0.54, 0.32, 0.08, -0.2]
];
// o: haut, lippe, wange, schatten (Augenhöhlen), band (Farbe der Bemalung quer über die Augen), nase (Länge), nb (Breite),
// kiefer (Breite unten), dunkel (Zeile → Faktor, z. B. Schatten der Kapuze)
function bzGesicht(K, o) {
  const n = BZ_GX.length - 1;
  const haut = bzC(o.haut);
  const sch = bzC(o.schatten || bzMix(haut, '#5a2a2a', 0.38));
  const wange = o.wange ? bzC(o.wange) : bzMix(haut, '#c8553c', 0.2);
  K(bzFlaeche(2 * n, BZ_GZ.length - 1, (u, v, i, j) => {
    const k = i - n;
    const q = Math.abs(k);
    const r = BZ_GZ[j];
    const w = r[1] * (j > 6 ? 1 + ((o.kiefer || 1) - 1) * Math.min(1, (j - 6) / 3) : 1);
    let z = r[2 + q];
    if (j >= 4 && j <= 8 && q < 2) z = 0.86 + (z - 0.86) * (o.nase || 1);
    const x = Math.sign(k) * BZ_GX[q] * w * (q === 1 && j >= 5 && j <= 7 ? o.nb || 1 : 1);
    return [x, r[0] - (q === 0 && j === 6 ? 0.03 * (o.nase || 1) : 0), z];
  }, {
    kante: o.kante == null ? 0.4 : o.kante, ton: 0, f: (u, v, i, j) => {
      const q = i < n ? n - 1 - i : i - n;
      let c = haut;
      if (o.ansatz && j === 0) c = bzC(o.ansatz);
      else if (o.band && j >= 2 && j <= 4) c = bzC(j === 4 && q % 2 ? bzMix(o.band, haut, 0.5) : o.band);
      else if ((j === 2 || j === 3) && (q === 1 || q === 2)) c = sch;
      else if (j === 6 && q === 0) c = bzHell(haut, 0.78);
      else if (j === 7 && q < 1) c = bzHell(haut, 0.88);
      else if ((j === 4 || j === 5) && (q === 2 || q === 3)) c = bzMix(haut, wange, 0.7);
      return o.dunkel ? bzHell(c, o.dunkel(j / 12)) : c;
    }
  }), null, { ao: 0.3 });
  // Mund: zwei Lippen und dazwischen eine dunkle Linie, zu den Winkeln dünner; ernst: die Winkel hängen
  if (o.mundlos) return;
  const e = o.ernst || 0.02;
  const lippe = bzC(o.lippe || bzMix(haut, '#a03c34', 0.4));
  for (const [w, y, z, d, f] of [[0.19, -0.565, 0.955, 0.036, bzHell(lippe, 0.86)], [0.15, -0.65, 0.95, 0.045, lippe], [0.21, -0.605, 0.965, 0.018, bzMix(haut, '#2a0c10', 0.8)]]) {
    K(bzStrang([[-w, y - e, z - 0.1], [-w * 0.35, y, z], [w * 0.35, y, z], [w, y - e, z - 0.1]], (t) => d * Math.sin(Math.PI * (0.1 + 0.8 * t)), 0.022, [0, 0, 1], { n: 4, m: 4, f }), null, { mat: 'face', ao: 0 });
  }
}
// Auge eines Menschen: schmales Weiß, kleine Iris, kräftiges Oberlid; w: Neigung, blick: Versatz der Iris
function bzAuge(K, s, o) {
  const M = [s * 0.36, -0.015, 0.8];
  K(gmQ(0.25, 0.115, 0.05), o.weiss || '#efe6da', { p: M, r: [0, s * 0.3, s * (o.w || 0)], mat: 'face', ao: 0 });
  K(gmQ(0.105, 0.11, 0.03), o.iris, { p: [s * 0.34 + (o.blick || 0), -0.012, 0.832], r: [0, s * 0.25, 0], mat: 'face', ao: 0 });
  K(gmQ(0.05, 0.055, 0.02), '#120c0a', { p: [s * 0.34 + (o.blick || 0), -0.008, 0.85], r: [0, s * 0.25, 0], mat: 'face', ao: 0 });
  K(gmQ(0.29, 0.06, 0.09), o.lid || '#2a1a14', { p: [s * 0.36, 0.055, 0.825], r: [0.15, s * 0.3, s * (o.w || 0)], mat: 'face', ao: 0 });
}
// Braue: kurzer, buschiger Strang
const bzBraue = (K, s, f, o = {}) => K(bzStrang([[s * 0.1, 0.14 + (o.zorn ? -0.05 : 0), 1.02], [s * 0.34, 0.2 + (o.h || 0), 0.98], [s * 0.62, 0.13 + (o.h || 0) * 0.5, 0.8]], (t) => (o.d || 0.075) * (1 - 0.5 * t), 0.05, [0, 0, 1], { n: 4, m: 3, f }), null, { mat: 'face', ao: 0 });
// Leuchtende Augen: schmale Schlitze, innen fast weiß
function bzGlutAuge(K, s, f, o = {}) {
  const x = o.x || 0.36;
  const z = o.z || 0.86;
  K(bzStrang([[s * (x - 0.17), -0.05 + (o.w || 0) * -0.5, z + 0.05], [s * x, -0.005, z + 0.03], [s * (x + 0.19), 0.05 + (o.w || 0) * 0.5, z - 0.09]], (t) => (o.h || 0.062) * Math.sin(Math.PI * (0.12 + 0.8 * t)), 0.03, [0, 0, 1], { n: 4, m: 4, f: (t) => bzMix('#ffffff', f, Math.abs(t - 0.45) * 1.7) }), null, { mat: 'glow' });
}
// Kapuze: Bogen über den Kopf, vorn offen, hinten mit einer weichen Spitze. o: f, innen, tief (wie weit sie vorsteht), spitz
const BZ_KAPUZE = [[0.98, 0.95, 1.08, 0.08, 0.66, 0.1], [0.76, 1.1, 1.22, 0.08, 0.72, 0.13], [0.34, 1.2, 1.31, 0.06, 0.84, 0.13], [-0.16, 1.22, 1.31, 0.04, 0.96, 0.12], [-0.66, 1.08, 1.17, 0.02, 1.04, 0.16], [-1.04, 0.78, 0.84, -0.04, 1.12, 0.22], [-1.28, 0.42, 0.44, -0.14, 1.2, 0.18], [-1.42, 0.02, 0.02, -0.2, 1.3, 0]];
const bzKapuzenPunkt = (j, a, o = {}) => {
  const [z, rx, ry, cy, , sp] = BZ_KAPUZE[j];
  const g = o.g || 1;
  const f = 1 + 0.03 * Math.sin(a * 5 + j * 1.7);
  return [Math.cos(a) * rx * f * g, cy + Math.sin(a) * ry * f * g + sp * (o.spitz || 1) * Math.exp(-((a - 1.57) ** 2) * 9), z * (z > 0 ? o.tief || 1 : 1)];
};
function bzKapuze(K, o) {
  K(bzFlaeche(16, BZ_KAPUZE.length - 1, (u, v, i, j) => {
    const w = BZ_KAPUZE[j][4];
    return bzKapuzenPunkt(j, -w + u * (Math.PI + 2 * w), o);
  }, { kante: 0.3, ton: 0.06, f: o.muster || o.f, innen: o.innen || bzHell(o.f, 0.28) }), null, { ao: 0.12 });
}
// Fellrand der Kapuze: dicker Wulst, darauf kurze Zotteln, die durcheinander liegen
function bzKapuzenFell(K, o) {
  const w = BZ_KAPUZE[0][4] + 0.1;
  const P = (t, k) => { const a = -w + t * (Math.PI + 2 * w); const p = bzKapuzenPunkt(0, a, o); return [p[0] * k, p[1] * k, p[2], Math.cos(a), Math.sin(a)]; };
  K(bzStrang(Array.from({ length: 11 }, (_, i) => P(i / 10, 1.02).slice(0, 3)), 0.135, 0.15, [0, 0, 1], { n: 6, m: 18, f: (t, i) => (i % 2 ? o.f1 : bzMix(o.f1, o.f2, 0.5)), ton: 0.04 }), null, { ao: 0.2 });
  K(bzFell((t, r) => {
    const [x, y, z, c, s] = P(t, [1.08, 1.02, 0.95][r]);
    const q = (bzZufall(t * 91 + r * 17) - 0.5) * 1.1;
    const n = [[c * 0.9, s * 0.9, 0.35], [c * 0.35, s * 0.35, 1], [-c * 0.55, -s * 0.55, 0.85]][r];
    const d = [[c * 0.6 - s * q, s * 0.6 + c * q, -0.75], [c * 0.75 - s * q, s * 0.75 + c * q, 0.3], [-c * 0.35 - s * q, -s * 0.35 + c * q, 0.55]][r];
    return [[x + n[0] * 0.09, y + n[1] * 0.09, z + n[2] * 0.1], n, d];
  }, o.n || 15, { l: o.l || 0.18, b: o.b || 0.17, f1: o.f1, f2: o.f2, reihen: 3 }), null, { ao: 0.25, mat: 'face' });
}

// === Frostturm: die Eismagierin ============================================================================================
// Farben je Stufe: robe (Unterkleid), mantel (Überwurf), saum (Borten), fell/fell2, kapuze, haar, metall, holz (Stab), haut
const BZ_FROST = [null,
  { robe: '#a9bccb', mantel: '#7b6a58', saum: '#cdb48a', fell: '#c9b79c', fell2: '#efe3cd', kapuze: '#6d5b4a', haar: '#d8c29a', metall: '#b98a4e', holz: '#7b5c40', haut: '#dfc3b2', band: '#5d9cc4', glut: '#8fdcff' },
  { robe: '#c2d6e4', mantel: '#3f77a8', saum: '#e4eef5', fell: '#dbe7ef', fell2: '#ffffff', kapuze: '#376c9b', haar: '#eadfc6', metall: '#a9b6c2', holz: '#74604f', haut: '#dcc6bc', band: '#3f86ba', glut: '#7fd6ff' },
  { robe: '#dbe9f3', mantel: '#2a549a', saum: '#c9d6e2', fell: '#e6eff6', fell2: '#ffffff', kapuze: '#254b8c', haar: '#dfe9f2', metall: '#d3dde7', holz: '#6a625e', haut: '#cfc3c6', band: '#2c5fae', glut: '#6fd0ff' },
  { robe: '#8fb8d8', mantel: '#1b2f5e', saum: '#9fd0ee', fell: '#b9cbdc', fell2: '#f2f9ff', kapuze: '#182a54', haar: '#cfe6f6', metall: '#c3d3e2', holz: '#8fa9bd', haut: '#bccbd8', band: '#17336e', glut: '#62ccff' },
  { robe: '#cfe6f6', mantel: '#eef4fa', saum: '#e6b94c', fell: '#f4f9ff', fell2: '#ffffff', kapuze: '#e9f1f9', haar: '#bfe4fb', metall: '#f0c455', holz: '#dbeaf6', haut: '#c9dcea', band: '#2f7fd0', glut: '#7fdcff' }
];
function bzMagierin(b, st) {
  const C = BZ_FROST[st];
  const G = bzGeruest({ legLen: 0.54, armLen: 0.42, shX: 0.2, hipX: 0.08, hr: 0.172, neckUp: 0.02, robe: true, zusatz: (q) => ({ [BH.wingL]: [[0.1, q.shY + 0.13, 0.11], BH.chest], [BH.wingR]: [[-0.1, q.shY + 0.13, 0.11], BH.chest] }) });
  const { hipY, shY, hc, hr } = G;
  const A = bzAn(b, BH.chest);
  const K = bzAn(b, BH.head, bzOrt(hc, [0, 0, 0], hr));
  const eis = ['', '#7ccaf2', '#6cc4f4', '#5cbcf4', '#4db2f0', '#8fd8ff'][st];
  const eisH = '#effcff';
  // --- Unterkleid: Bahnen mit Falten, unten Raureif und ein ausgefranster Saum
  const kleid = bzRinge([[shY + 0.06, 0.07, 0.07], [shY - 0.02, 0.165, 0.1], [shY - 0.11, 0.158, 0.13, 0.018], [hipY + 0.15, 0.122, 0.102], [hipY + 0.02, 0.17, 0.15, -0.01], [0.3, 0.232, 0.21, -0.012], [0.0, 0.292, 0.272, -0.02]]);
  A(bzHuelle(kleid, shY + 0.06, 0.03, 22, 13, {
    dazu: (u, v) => 0.018 * Math.sin(u * Math.PI * 22) * bzGlatt(0.45, 0.95, v), kante: 0.35, ton: 0.02,
    f: (u, v, i, j) => {
      const c = i % 2 ? C.robe : bzHell(C.robe, 0.9);
      const reif = bzMix(C.robe, '#ffffff', 0.85);
      return j >= 12 ? reif : j === 11 ? bzMix(c, reif, 0.55) : j === 9 ? bzMix(C.robe, C.mantel, i % 2 ? 0.62 : 0.5) : c;
    }
  }), null);
  // Eiszapfen am Saum (ab Stufe 2)
  if (st >= 2) for (let k = 0; k < 11; k++) {
    const a = (k / 11) * Math.PI * 2 + 0.2;
    const p = kleid(0.05, a);
    bzEis(A, [[p, [Math.sin(a) * 0.22, -1, Math.cos(a) * 0.22], 0.045 + 0.03 * bzZufall(k + st), 0.013]], eis, eisH, { mat: 'face' });
  }
  // --- Überwurf: vorn offen, je Bahn ein eigener Zipfel, Borte an den Kanten
  const lang = [0, 0.3, 0.24, 0.2, 0.17, 0.12][st];
  const wurf = bzRinge([[shY + 0.075, 0.075, 0.075], [shY, 0.182, 0.115], [shY - 0.1, 0.178, 0.148, 0.02], [hipY + 0.15, 0.14, 0.12], [hipY + 0.02, 0.198, 0.178, -0.012], [0.3, 0.272, 0.25, -0.02], [0.05, 0.325, 0.305, -0.03]]);
  A(bzFlaeche(20, 11, (u, v, i) => {
    const spalt = 0.16 + 0.5 * bzGlatt(0.42, 1, v);
    const a = -Math.PI * 0 + spalt + u * (Math.PI * 2 - 2 * spalt);
    const y = shY + 0.075 - v * (shY + 0.075 - lang - (i % 2 ? 0.055 : 0) * bzGlatt(0.75, 1, v));
    return wurf(y, a, 1, 0.012 * Math.sin(u * 40) * bzGlatt(0.4, 0.9, v));
  }, {
    um: false, kante: 0.35, ton: 0.035, innen: bzHell(C.mantel, 0.5),
    f: (u, v, i, j) => {
      const c = i % 3 === 1 ? bzHell(C.mantel, 0.88) : C.mantel;
      return i === 0 || i === 19 || j === 10 ? (i % 2 ? C.saum : bzHell(C.saum, 0.92)) : j === 8 && st >= 3 ? bzMix(C.mantel, C.saum, 0.3) : c;
    }
  }), null, { shade: 0.2 });
  // Flicken (Stufe 1), sonst gestickte Schneesterne auf den Vorderbahnen
  if (st === 1) {
    for (const [a, y, f] of [[0.95, 0.42, '#96836a'], [-1.2, 0.5, '#5f7f96']]) A(gmQ(0.085, 0.075, 0.008), f, { p: wurf(y, a, 1, 0.014), r: [-0.14, a, 0.2], mat: 'face' });
  } else for (const s of [-1, 1]) {
    const a = s * 0.98;
    bzStern(A, bzOrt(wurf(0.36, a, 1, 0.02), [-0.16, a, 0.2]), 0.034, C.saum, { mat: 'face', ao: 0 });
  }
  // --- Gürtel: breites Leder, Schnalle, Beutel, Fläschchen, Schnüre mit Eisperlen
  const g0 = hipY + 0.135;
  A(bzHuelle(wurf, g0 + 0.035, g0 - 0.03, 14, 2, { dazu: 0.012, kante: 0.6, f: (u, v, i) => (st >= 4 ? (i % 2 ? C.metall : bzHell(C.metall, 0.72)) : i % 2 ? BZ.leder : BZ.lederD) }), null, { shine: st >= 4 ? 1 : 0.2 });
  A(bzSplitter(0.05, 0.028, eis, eisH, 6), null, { p: [0, g0 - 0.022, 0.155], shine: 1 });
  A(torus3(0.034, 0.009, Math.PI * 2, 4, 8), C.metall, { p: [0, g0, 0.15], shine: 1, mat: 'face' });
  const beutel = (a, y, f) => {
    const M = bzOrt(wurf(y, a, 1, 0.045), [0, a, 0]);
    A(bzFlaeche(7, 4, (u, v) => { const w = u * 6.283; const r = [0.012, 0.034, 0.05, 0.043, 0.004][Math.round(v * 4)]; return [Math.sin(w) * r, 0.05 - v * 0.1, Math.cos(w) * r * 0.75]; }, { zu: true, f }), null, { parent: M });
    A(cyl3(0.02, 0.026, 0.014, 7), C.metall, { parent: M, p: [0, 0.03, 0], mat: 'face' });
  };
  beutel(1.35, hipY + 0.035, BZ.leder);
  beutel(1.85, hipY + 0.03, '#5d6f7d');
  const F = bzOrt(wurf(hipY + 0.05, -1.25, 1, 0.035), [0, -1.25, 0]);
  A(cyl3(0.021, 0.024, 0.055, 7), C.glut, { parent: F, mat: 'glow' });
  A(cyl3(0.011, 0.014, 0.03, 6), BZ.lederD, { parent: F, p: [0, 0.04, 0], mat: 'face' });
  for (const [a, l] of [[-0.42, 0.2], [0.4, 0.17]]) {
    const p = wurf(g0 - 0.02, a, 1, 0.02);
    const q = wurf(g0 - 0.02 - l, a * 1.25, 1, 0.032);
    A(bzStrang([p, q], 0.006, 0.006, [0, 0, 1], { n: 4, m: 1, f: BZ.lederD }), null, { mat: 'face' });
    bzEis(A, [[q, [0, -1, 0.05], 0.05, 0.016]], eis, eisH);
    A(ball(0), C.metall, { p: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 + 0.004], s: 0.014, mat: 'face', shine: 1 });
  }
  // Stiefelspitzen unter dem Saum
  for (const s of [-1, 1]) A(bzFlaeche(7, 3, (u, v) => { const w = u * 6.283; const r = Math.cos((v * Math.PI) / 2); return [s * 0.09 + Math.sin(w) * 0.05 * r, 0.004 + v * 0.055, 0.225 + Math.cos(w) * 0.085 * r]; }, { zu: true, f: BZ.lederD }), null, { bone: s > 0 ? BH.legL : BH.legR });

  // --- Ärmel: weit bis zum Ellbogen mit Fell, darunter gewickelte Unterarme
  for (const s of [-1, 1]) {
    bzAermel(b, G, s, [[0.36, 0.036], [0.52, 0.044], [0.7, 0.041], [0.94, 0.031]], { nv: 8, falten: 0, kante: 0.55, f: (u, v, i, j) => (j % 2 ? '#e9e2d2' : '#cfc5b0'), ton: 0.04, o: { mat: 'face' } });
    bzAermel(b, G, s, [[-0.02, 0.064], [0.16, 0.07], [0.4, 0.06, -0.004], [0.62, 0.071, -0.012]], { nv: 8, falten: 0.06, hang: 0.03, ton: 0.03, f: (u, v, i, j) => (j >= 7 ? C.saum : j === 5 && st >= 2 ? (i % 2 ? [C.saum, C.mantel] : [C.mantel, C.saum]) : C.mantel), innen: bzHell(C.fell, 0.62) });
    const x = s * G.shX;
    bzAn(b, s > 0 ? BH.armL : BH.armR)(bzFell((t) => { const a = t * 6.283; const y = shY + 0.03 - 0.6 * G.armLen; return [[x + Math.sin(a) * 0.066, y, Math.cos(a) * 0.068 - 0.013], [Math.sin(a), 0, Math.cos(a)], [Math.sin(a) * 0.5, -1, Math.cos(a) * 0.5]]; }, 9, { l: 0.07, b: 0.036, f1: C.fell, f2: C.fell2, reihen: 1 }), null, { mat: 'face' });
    // Armschiene aus Metall ab Stufe 3
    if (st >= 3) bzAermel(b, G, s, [[0.7, 0.047], [0.8, 0.05], [0.9, 0.043]], { nv: 2, falten: 0, kante: 0.7, f: (u, v, i) => (i % 3 ? C.metall : bzHell(C.metall, 0.75)), o: { shine: 1, mat: 'face' } });
    bzHand(b, s > 0 ? BH.handL : BH.handR, [x, shY - G.armLen, 0], s, s > 0 ? 'faust' : 'offen', { f: C.haut, spitze: bzMix(C.haut, '#4aa6e8', 0.75), g: 1.02 });
  }
  // --- Fellkragen über den Schultern
  A(bzFlaeche(14, 3, (u, v) => { const a = u * 6.283; return [Math.sin(a) * (0.085 + v * 0.13), shY + 0.095 - v * v * 0.1 - 0.012 * v, Math.cos(a) * (0.085 + v * 0.062) + 0.006]; }, { zu: true, f: C.fell }), null);
  A(bzFell((t, r) => {
    const a = t * 6.283;
    const v = [1, 0.62, 0.25][r];
    return [[Math.sin(a) * (0.085 + v * 0.125), shY + 0.1 - v * v * 0.09, Math.cos(a) * (0.085 + v * 0.058) + 0.006], [Math.sin(a) * 0.7, 0.7, Math.cos(a) * 0.7], [Math.sin(a), -0.75, Math.cos(a) * 0.8]];
  }, 13, { l: 0.105, b: 0.046, f1: C.fell, f2: C.fell2, reihen: 3 }), null, { mat: 'face' });

  // --- Kopf: Kapuze mit Fell, Gesicht im Schatten, leuchtende Augen, Zöpfe
  bzKapuze(K, { f: C.kapuze, innen: '#16202e', muster: (u, v, i, j) => { const c = i % 4 === 2 ? bzHell(C.kapuze, 0.88) : C.kapuze; return j === 0 && st >= 2 ? C.saum : c; } });
  bzKapuzenFell(K, { f1: C.fell, f2: C.fell2 });
  bzGesicht(K, { haut: C.haut, lippe: ['', '#a8605a', '#8a5f78', '#6a5f92', '#3f5c94', '#4a86c4'][st], band: C.band, wange: bzMix(C.haut, '#c86a6a', st < 3 ? 0.4 : 0.12), ansatz: bzHell(C.haar, 0.7), kiefer: 0.86, nase: 0.82, nb: 0.85, dunkel: (v) => 0.5 + 0.5 * bzGlatt(0.02, 0.6, v) });
  for (const s of [-1, 1]) {
    bzGlutAuge(K, s, C.glut, { w: 0.12, h: 0.07 });
    // Strähnen im Gesicht
    K(bzZotteln([[[s * 0.08, 0.84, 0.72], [s * 0.72, -0.8, 0.3], [s * 0.2, 0.4, 1], 0.95, 0.19, bzHell(C.haar, 0.78), C.haar], [[s * 0.36, 0.74, 0.62], [s * 0.42, -1, 0.14], [s * 0.6, 0.2, 1], 1.2, 0.17, bzHell(C.haar, 0.7), C.haar], [[s * 0.24, 0.86, 0.66], [s * 0.9, -1, 0.1], [s * 0.4, 0.4, 1], 0.62, 0.15, bzHell(C.haar, 0.86), bzHell(C.haar, 1.05)]], { glatt: true, hinten: true }), null, { mat: 'face' });
    // Zopf aus der Kapuze nach vorn über den Kragen (eigener Knochen, schwingt mit)
    const z = bzAn(b, s > 0 ? BH.wingL : BH.wingR);
    bzZopf(z, [[s * 0.1, shY + 0.13, 0.115], [s * 0.125, shY + 0.02, 0.19], [s * 0.115, shY - 0.12, 0.205], [s * 0.12, shY - 0.29, 0.2]], 0.036, bzC(C.haar), { n: 7, ring: C.metall });
  }

  // --- Eis je Stufe: Splitter an der Kapuze, Schulterzacken, Geweih, Strahlenkranz
  const zacke = (a, l, r, vor = 0) => {
    const p = bzKapuzenPunkt(2, a);
    return [[p[0] * 0.93, p[1] * 0.93, p[2] + vor], [Math.cos(a) * 0.55, Math.sin(a) + 0.35, -0.1 - vor * 0.3], l, r];
  };
  if (st === 2) bzEis(K, [zacke(1.2, 0.42, 0.13), zacke(1.6, 0.62, 0.15), zacke(2.0, 0.36, 0.12)], eis, eisH);
  if (st === 3) bzEis(K, [zacke(0.75, 0.4, 0.13), zacke(1.12, 0.62, 0.14), zacke(1.57, 0.92, 0.17), zacke(2.02, 0.62, 0.14), zacke(2.39, 0.4, 0.13)], eis, eisH);
  if (st === 4) {
    // Geweih aus Eis
    for (const s of [-1, 1]) {
      const Q = [[s * 0.62, 1.02, 0.2], [s * 1.05, 1.5, 0.05], [s * 1.25, 2.05, 0.1], [s * 1.12, 2.62, 0.3]];
      K(bzStrang(Q, (t) => 0.12 * (1 - 0.86 * t), (t) => 0.12 * (1 - 0.86 * t), [0, 0, 1], { n: 5, m: 7, kante: 0.75, f: (t) => bzMix(eis, eisH, t * 1.1) }), null, { shine: 1 });
      bzEis(K, [[[s * 0.98, 1.42, 0.07], [s * 0.2, 0.85, 0.7], 0.5, 0.075], [[s * 1.18, 1.82, 0.07], [s * 1, 0.55, 0.15], 0.5, 0.07], [[s * 1.23, 2.15, 0.12], [s * -0.15, 0.9, 0.6], 0.42, 0.06]], eis, eisH);
    }
    bzEis(K, [zacke(1.3, 0.5, 0.13), zacke(1.57, 0.72, 0.15), zacke(1.84, 0.5, 0.13)], eis, eisH);
  }
  if (st >= 5) {
    // goldener Reif und schwebende Eislanzen als Strahlenkranz
    K(bzFlaeche(16, 2, (u, v) => { const a = -0.15 + u * 3.44; const p = bzKapuzenPunkt(1, a, { g: 1.03 }); return [p[0], p[1], 0.74 - v * 0.2 + 0.05 * Math.sin(a) * (v ? 0 : 1)]; }, { f: (u, v, i) => (i % 2 ? C.metall : BZ.goldH), innen: bzHell(C.metall, 0.6), kante: 0.6 }), null, { shine: 1 });
    for (let k = 0; k < 9; k++) {
      const a = 0.28 + (k / 8) * (Math.PI - 0.56);
      const l = k % 2 ? 0.55 : k === 4 ? 1.15 : 0.85;
      bzEis(K, [[[Math.cos(a) * 1.72, 0.2 + Math.sin(a) * 1.78, -0.55], [Math.cos(a), Math.sin(a), -0.05], l, 0.12]], '#9fe2ff', '#ffffff');
    }
    K(bzSplitter(0.34, 0.12, eis, '#ffffff', 6), null, { p: [0, 1.12, 0.92], r: [0.2, 0, 0], mat: 'glow' });
  } else if (st >= 3) K(bzSplitter(0.26, 0.09, eis, '#ffffff', 6), null, { p: [0, 1.14, 0.94], r: [0.25, 0, 0], mat: 'glow' });
  if (st >= 3) for (const s of [-1, 1]) {
    // Eis wächst aus den Schultern
    const L = [[[s * 0.2, shY + 0.03, -0.01], [s * 0.62, 1, -0.12], 0.13 + st * 0.014, 0.03], [[s * 0.225, shY + 0.01, 0.045], [s * 0.95, 0.75, 0.25], 0.09 + st * 0.012, 0.026], [[s * 0.225, shY + 0.01, -0.06], [s * 1, 0.6, -0.4], 0.085 + st * 0.01, 0.024]];
    if (st >= 4) L.push([[s * 0.165, shY + 0.05, -0.05], [s * 0.3, 1, -0.3], 0.12, 0.026], [[s * 0.23, shY - 0.02, -0.005], [s * 1, 0.15, 0], 0.09, 0.024]);
    bzEis(A, L, eis, eisH);
  }

  // --- Umhang (ab Stufe 2): schwer, unten zerfranst, innen hell
  if (st >= 2) {
    const u0 = 0.17 - st * 0.012;
    bzAn(b, BH.cape)(bzFlaeche(12, 9, (u, v, i) => {
      const a = Math.PI + (u - 0.5) * (2.1 + 0.25 * v);
      const y = shY + 0.05 - v * (shY + 0.05 - u0 - (i % 2 ? 0.07 : 0) * bzGlatt(0.8, 1, v));
      const p = wurf(y, a, 1, 0.03 + 0.035 * v + 0.014 * Math.sin(u * 26) * bzGlatt(0.2, 0.8, v));
      return [p[0], p[1], p[2] - 0.02 - 0.05 * v];
    }, { innen: bzMix(C.mantel, C.saum, 0.42), f: (u, v, i, j) => (j === 8 ? bzMix(C.mantel, C.saum, 0.75) : j === 7 ? bzMix(C.mantel, C.saum, 0.22) : i === 0 || i === 11 ? C.saum : bzHell(C.mantel, i % 2 ? 0.8 : 0.93)), um: false }), null);
    // großes Zeichen auf dem Rücken
    const p = wurf(0.55, Math.PI, 1, 0.075);
    bzStern(bzAn(b, BH.cape), bzOrt([p[0], p[1], p[2] - 0.052], [0.17, 0, 0]), 0.085, C.saum, { mat: 'face', ao: 0 });
  }

  // --- Stab: knorrig, mit Seil und Federn, oben greifen Äste (später Eiskrallen) um einen schwebenden Kristall
  const H = bzAn(b, BH.handL, bzOrt([G.shX, shY - G.armLen, 0]));
  const zx = -0.004;
  const zz = 0.07;
  const lg = 0.7 + st * 0.012;
  H(bzStrang([[zx + 0.01, -0.62, zz], [zx - 0.012, -0.36, zz + 0.008], [zx + 0.004, -0.06, zz], [zx + 0.002, 0.08, zz], [zx + 0.02, 0.32, zz - 0.012], [zx - 0.014, 0.52, zz + 0.012], [zx + 0.006, lg - 0.08, zz]], (t) => 0.0185 + 0.004 * Math.sin(t * 23) + 0.008 * bzGlatt(0.75, 1, t), (t) => 0.0185 + 0.004 * Math.cos(t * 19) + 0.008 * bzGlatt(0.75, 1, t), [0, 0, 1], { n: 6, m: 14, kante: 0.5, f: (t, i) => (st >= 4 ? bzMix(C.holz, i % 2 ? '#ffffff' : eis, 0.25) : bzHell(C.holz, i % 2 ? 1.08 : 0.84)) }), null, { shine: st >= 4 ? 0.8 : 0 });
  for (const [w, l] of [[0.2, 0.2], [2.3, 0.23], [4.4, 0.17]]) {
    const c = Math.cos(w);
    const s = Math.sin(w);
    const q = (r, y) => [zx + c * r, lg - 0.1 + y, zz + s * r];
    H(bzStrang([q(0.008, 0), q(0.075, 0.06), q(0.085, l * 0.72), q(0.028, l + 0.05)], (t) => 0.0165 * (1 - 0.72 * t), (t) => 0.0165 * (1 - 0.72 * t), [0, 0, 1], { n: 5, m: 6, kante: 0.5, f: (t) => (st >= 3 ? bzMix(C.holz, eis, t) : bzHell(C.holz, 0.95)) }), null, { shine: st >= 3 ? 0.8 : 0 });
  }
  H(bzKristall(0.11 + st * 0.008, 0.037 + st * 0.002, C.glut, '#e9fbff'), null, { p: [zx, lg + 0.02, zz], mat: 'glow' });
  // Wicklung, Schnur mit Feder und Eiszapfen
  for (const y of [0.13, 0.15, 0.17, lg - 0.12, lg - 0.1]) H(torus3(0.023, 0.007, Math.PI * 2, 3, 7), y > 0.3 && st >= 3 ? C.metall : '#d9c9a4', { p: [zx + 0.004, y, zz], r: [Math.PI / 2 + 0.12, 0, 0], mat: 'face', shine: y > 0.3 ? 1 : 0 });
  bzEis(H, [[[zx + 0.03, lg - 0.09, zz], [0.15, -1, 0], 0.075, 0.013], [[zx - 0.026, lg - 0.1, zz + 0.01], [-0.1, -1, 0], 0.055, 0.011], [[zx + 0.004, lg - 0.1, zz + 0.03], [0, -1, 0.1], 0.09, 0.012]], eis, eisH);
  H(bzZotteln([[[zx + 0.02, 0.13, zz + 0.012], [0.35, -1, 0.15], [0.5, 0, 1], 0.15, 0.021, '#e8eef4', st >= 3 ? '#5a8fc0' : '#8a7a68'], [[zx - 0.012, 0.13, zz + 0.016], [-0.12, -1, 0.2], [-0.3, 0, 1], 0.125, 0.019, '#d9e2ea', '#4a6f94']], { glatt: true, hinten: true }), null, { mat: 'face' });

  // --- über der offenen Hand schweben Eissplitter
  const R = bzAn(b, BH.handR, bzOrt([-G.shX, shY - G.armLen, 0]));
  for (const [x, y, z, l, w] of [[0, -0.09, 0.06, 0.07, 0.2], [0.05, -0.075, 0.03, 0.04, -0.5], [-0.05, -0.07, 0.085, 0.045, 0.7], [0.02, -0.06, 0.12, 0.035, 1.2]].slice(0, 2 + Math.min(2, st))) R(bzKristall(l, l * 0.3, C.glut, '#ffffff', 5), null, { p: [x, y, z], r: [w, w * 2, w * 0.7], mat: 'glow' });
  bzGewichte(b, G);
  return { rig: G.rig, joints: G.J, shX: G.shX, shY: G.shY, hipY, hc, hr, height: 1.6, zusatz: 'zopf' };
}

// === Körper der Männer (Schützen und Feuerhüter) ===========================================================================
// Rumpf, Beine, Stiefel, Ärmel und Hände; o: k (Breite), rumpf(u, v, i, j) → Farbe, stepp (Polster: Wölbung je Feld), hose,
// stiefel, aermel (Ringe), aermelF, hand, handG
function bzRumpfRinge(G, k = 1, bauch = 0) {
  const { shY, hipY, chestY } = G;
  return bzRinge([[shY + 0.075, 0.075, 0.078], [shY + 0.03, 0.17 * k, 0.1], [shY - 0.05, 0.208 * k, 0.137, 0.012], [chestY, 0.203 * k, 0.15 + bauch * 0.4, 0.016 + bauch * 0.3], [hipY + 0.15, 0.168 * k + bauch * 0.25, 0.128 + bauch, 0.004 + bauch * 0.5], [hipY + 0.05, 0.17 * k + bauch * 0.2, 0.134 + bauch * 0.9, bauch * 0.4], [hipY - 0.06, 0.18 * k, 0.15 + bauch * 0.4]]);
}
function bzKoerper(b, G, o) {
  const k = o.k || 1;
  const F = bzRumpfRinge(G, k, o.bauch || 0);
  const A = bzAn(b, BH.chest);
  A(bzHuelle(F, G.shY + 0.075, G.hipY - 0.06, 18, 11, { kante: o.kante == null ? 0.45 : o.kante, ton: 0.03, f: o.rumpf, dazu: (u, v) => (o.stepp ? o.stepp * Math.abs(Math.sin(u * Math.PI * 18) * Math.sin(v * Math.PI * 11)) : 0) }), null, { shine: o.glanz || 0 });
  A(cyl3(0.062 * k, 0.072 * k, 0.1, 8), o.hals || o.haut || '#c98f68', { p: [0, G.shY + 0.1, 0.008], mat: 'face' });
  for (const s of [-1, 1]) {
    bzBein(b, G, s, { f: o.hose, weit: o.weit || 1 });
    bzStiefel(b, G, s, Object.assign({ f: BZ.leder }, o.stiefel));
    bzAermel(b, G, s, o.aermel || [[-0.03, 0.07 * k], [0.14, 0.079 * k], [0.4, 0.063 * k, -0.004], [0.52, 0.06 * k, -0.006], [0.72, 0.055 * k], [0.93, 0.04 * k]], { nv: 11, falten: o.falten, f: o.aermelF || o.hemd, ton: 0.04 });
    bzHand(b, s > 0 ? BH.handL : BH.handR, [s * G.shX, G.shY - G.armLen, 0], s, 'faust', { f: o.hand, spitze: o.handSpitze, g: o.handG || 1.06 });
  }
  return F;
}
// Kettenhemd: kleine Dreiecke statt Karos, so wirkt es gewebt und nicht wie ein Schachbrett
const bzMaschen = (f) => (u, v, i, j) => (j % 2 ? [bzHell(f, 0.84), bzHell(f, 1.04)] : [bzHell(f, 0.92), bzHell(f, 1.1)]);
// Rock (Waffenrock, Kettenschürze, Lederlappen) von y0 bis y1, mit Schlitzen:
// teile = [[Winkel, halbe Breite, kürzer um, Felder, Abstand zusätzlich] …]
function bzRock(b, F0, G, y0, y1, teile, o) {
  const F = bzRinge([[y0 + 0.02, F0(y0, Math.PI / 2)[0], F0(y0, 0)[2]], [y0 - 0.06, 0.196 * (o.k || 1), 0.168 + (o.bauch || 0) * 0.6], [y1, (0.215 + (o.aus || 0.02)) * (o.k || 1), 0.19 + (o.aus || 0.02) + (o.bauch || 0) * 0.4]]);
  for (const [a, w, l = 0, nu = 5, d = 0] of teile) {
    bzAn(b, BH.hips)(bzFlaeche(nu, o.nv || 6, (u, v, i) => {
      const y = y0 - v * (y0 - y1 - l) + (o.zack ? (i % 2 ? o.zack : 0) * bzGlatt(0.7, 1, v) : 0);
      return F(y, a + (u * 2 - 1) * w * (1 + 0.05 * v), 1, (o.dazu || 0.006) + d + 0.01 * Math.sin(u * 9 + a * 5) * v);
    }, { kante: 0.4, ton: 0.03, innen: o.innen || bzHell(typeof o.f === 'function' ? '#444444' : o.f, 0.5), f: typeof o.f === 'function' ? (u, v, i, j) => o.f(u, v, i, j, a) : o.f }), null, { shine: o.glanz || 0, shade: o.shade || 0.15 });
  }
  return F;
}
// Gürtel mit Schnalle
function bzGuertel(b, F, y, h, f, metall, vorn, dazu = 0.012) {
  const A = bzAn(b, BH.chest);
  A(bzHuelle(F, y + h, y - h, 16, 2, { dazu, kante: 0.6, f: (u, v, i, j) => (j ? bzHell(f, 0.85) : f) }), null);
  A(gmQ(h * 2.5, h * 2.6, 0.016), metall, { p: [0, y, vorn], shine: 1 });
  A(gmQ(h * 1.4, h * 1.4, 0.02), bzHell(f, 0.55), { p: [0, y, vorn + 0.002], mat: 'face' });
  A(gmQ(h * 0.35, h * 1.8, 0.024), bzHell(metall, 0.8), { p: [h * 0.3, y, vorn + 0.003], mat: 'face', shine: 1 });
}
// Schulterstück aus überlappenden Schienen; o: f, rand, n Schienen, g Größe, niete
function bzSchulter(b, G, s, o) {
  const arm = s > 0 ? BH.armL : BH.armR;
  const A = bzAn(b, BH.chest);
  const x = s * G.shX;
  const n = o.n || 3;
  for (let k = n - 1; k >= 0; k--) {
    const R = (0.102 - k * 0.006) * (o.g || 1);
    const y0 = G.shY + 0.012 - k * 0.046 * (o.g || 1);
    const w = k ? 1.75 : Math.PI;
    const P = (u, v) => {
      const a = (u * 2 - 1) * w;
      const p = (k ? 0.72 : 0.02) + v * (k ? 0.72 : 1.38);
      const q = R * Math.sin(p) * (1 + 0.1 * bzGlatt(0.8, 1, v));
      return [x + s * (Math.cos(a) * q * 1.02 + 0.008), y0 + Math.cos(p) * R * 0.92 - (Math.cos(a) < 0 ? 0.012 : 0), Math.sin(a) * q * 1.1];
    };
    A(bzFlaeche(k ? 8 : 12, k ? 3 : 4, P, { zu: k === 0, um: s < 0 ? false : true, kante: 0.45, ton: 0.05, innen: k ? bzHell(o.f, 0.35) : null, f: (u, v, i, j) => (j === (k ? 2 : 3) ? o.rand || bzHell(o.f, 0.7) : k % 2 ? bzHell(o.f, 0.9) : o.f) }), null, { shine: o.matt ? 0.2 : 1, misch: [arm, 0.3 + k * 0.14] });
  }
  if (o.niete) for (const a of [-1.1, -0.4, 0.4, 1.1]) A(ball(0), o.niete, { p: [x + s * (Math.cos(a) * 0.101 * (o.g || 1) + 0.008), G.shY + 0.012, Math.sin(a) * 0.109 * (o.g || 1)], s: 0.009, mat: 'face', shine: 1, misch: [arm, 0.3] });
}
// Beinschiene mit Kniebuckel, vorn am Schienbein
function bzSchiene(b, G, s, o) {
  const A = bzAn(b, s > 0 ? BH.legL : BH.legR);
  const x = s * G.hipX;
  A(bzFlaeche(7, 5, (u, v) => {
    const a = (u * 2 - 1) * 1.75;
    const y = G.J.kneeY - 0.035 - v * (G.J.kneeY - 0.12);
    const r = 0.068 + 0.014 * Math.sin(Math.PI * Math.min(1, v * 1.25 + 0.1)) - 0.008 * v;
    return [x + Math.sin(a) * r, y, Math.cos(a) * r * 1.08 + 0.004 + (Math.abs(a) < 0.3 ? 0.008 : 0)];
  }, { kante: 0.55, ton: 0.05, innen: bzHell(o.f, 0.35), f: (u, v, i, j) => (j === 0 || j === 4 ? o.rand || bzHell(o.f, 0.75) : i === 3 ? bzHell(o.f, 1.12) : o.f) }), null, { shine: 1 });
  A(bzFlaeche(8, 3, (u, v) => { const a = u * 6.283; const r = Math.sin((v * Math.PI) / 2); return [x + Math.sin(a) * r * 0.058, G.J.kneeY + 0.008 + Math.cos(a) * r * 0.052, 0.052 + 0.045 * Math.cos((v * Math.PI) / 2)]; }, { zu: true, kante: 0.5, f: (u, v, i, j) => (j === 2 ? o.rand || bzHell(o.f, 0.75) : o.f) }), null, { shine: 1 });
}
// Kratzer und Beulen: dünne Linien [von, nach]
const bzKratzer = (A, L, f, d = 0.004) => { for (const [p, q] of L) A(bzStrang([p, q], d, d * 0.5, [0, 0, 1], { n: 4, m: 1, f }), null, { mat: 'face', ao: 0 }); };
// Köcher mit Bolzen auf dem Rücken, schräg
function bzKoecher(b, G, o) {
  const M = bzOrt([o.x || -0.07, G.shY - 0.13, -0.205], [0.12, 0, o.w || 0.34]);
  const A = bzAn(b, BH.chest, M);
  A(bzFlaeche(8, 6, (u, v) => { const a = u * 6.283; const r = [0.0, 0.052, 0.05, 0.046, 0.043, 0.04, 0.0][Math.round(v * 6)]; return [Math.sin(a) * r * 1.15, [0.15, 0.15, 0.1, 0, -0.1, -0.17, -0.18][Math.round(v * 6)], Math.cos(a) * r * 0.8]; }, { zu: true, f: (u, v, i, j) => (j === 0 ? '#1c120c' : j === 1 || j === 4 ? o.rand : o.f) }), null);
  [[-0.03, 0.012, 0.1], [0.0, -0.014, 0.13], [0.03, 0.01, 0.09], [0.012, 0.022, 0.11]].forEach(([x, z, h], i) => {
    A(gmQ(0.009, 0.12, 0.009), '#b58a58', { p: [x, 0.14 + h / 2, z], mat: 'face' });
    for (const w of [0, 1.57]) A(gmQ(0.034, 0.05, 0.004), i % 2 ? o.feder : o.feder2 || '#efe8da', { p: [x, 0.155 + h, z], r: [0, w + 0.5, 0], mat: w ? 'face' : 'lit' });
  });
}
// Umhang am Rücken: o: f, innen, y1 (unten), zack, breit, muster(u, v, i, j)
function bzUmhang(b, G, F, o) {
  bzAn(b, BH.cape)(bzFlaeche(o.nu || 12, 9, (u, v, i) => {
    const a = Math.PI + (u - 0.5) * (o.breit || 2.1) * (1 + 0.12 * v);
    const y0 = G.shY + 0.055;
    const y = y0 - v * (y0 - o.y1 - (i % 2 ? o.zack || 0 : 0) * bzGlatt(0.78, 1, v) - (o.wirr ? o.wirr * bzZufall(i * 3.7) * bzGlatt(0.7, 1, v) : 0));
    const p = F(Math.max(G.hipY - 0.02, y), a, 1, 0.035 + 0.05 * v + 0.016 * Math.sin(u * 24) * bzGlatt(0.15, 0.8, v));
    return [p[0] * (1 + 0.16 * v), y, p[2] - 0.02 - 0.06 * v];
  }, { innen: o.innen || bzHell(o.f, 0.55), kante: 0.35, ton: 0.04, f: o.muster || o.f }), null);
}

// === Pfeilturm: die Schützen ===============================================================================================
function bzSchuetze(b, st) {
  const G = bzGeruest({ legLen: 0.5, armLen: 0.43, shX: [0, 0.222, 0.232, 0.24, 0.25, 0.25][st], hipX: 0.1, hr: 0.166, neckUp: 0.01, zusatz: (q) => ({ [BH.tail]: [[0, q.neckY + 0.33, -0.05], BH.head] }) });
  const { hipY, shY, hc, hr } = G;
  const A = bzAn(b, BH.chest);
  const K = bzAn(b, BH.head, bzOrt(hc, [0, 0, 0], hr));
  let F;
  // Bart aus Zotteln: Zeilen unter der Nase und am Kinn
  const bart = (f, l, breit = 1) => {
    const L = [];
    for (const [y, z, w, n, k] of [[-0.62, 0.86, 0.62, 5, 0.75], [-0.82, 0.86, 0.5, 5, 1], [-0.95, 0.72, 0.4, 4, 1.05]]) for (let i = 0; i < n; i++) {
      const q = (i / (n - 1)) * 2 - 1;
      L.push([[q * w * breit, y + 0.16 * q * q, z - 0.42 * q * q], [q * 0.34, -1, 0.28 - 0.3 * Math.abs(q)], [q * 0.8, 0.1, 1], l * k * (1 - 0.3 * q * q), 0.17, bzHell(f, 0.78 + 0.2 * bzZufall(i * 3 + y * 7)), bzHell(f, 1.12)]);
    }
    K(bzZotteln(L, { hinten: true }), null, { mat: 'face' });
    K(bzStrang([[-0.62, -0.3, 0.45], [-0.5, -0.78, 0.62], [0, -0.96, 0.84], [0.5, -0.78, 0.62], [0.62, -0.3, 0.45]], (t) => 0.12 + 0.06 * Math.sin(Math.PI * t), 0.1, [0, 0, 1], { n: 5, m: 9, f: bzHell(f, 0.8) }), null);
  };
  const schnauz = (f, l = 0.55, haeng = 0.25) => { for (const s of [-1, 1]) K(bzStrang([[s * 0.02, -0.47, 1.05], [s * 0.24, -0.5, 0.98], [s * l, -0.5 - haeng, 0.78], [s * (l + 0.06), -0.62 - haeng * 1.5, 0.74]], (t) => 0.085 * Math.sin(Math.PI * (0.22 + 0.72 * t)) + 0.012, 0.07, [0, 0, 1], { n: 5, m: 6, f: (t, i) => bzHell(f, i % 2 ? 1.08 : 0.86) }), null); };
  const augen = (iris, o = {}) => { for (const s of [-1, 1]) { bzAuge(K, s, Object.assign({ iris }, o)); if (o.braue) bzBraue(K, s, o.braue, { zorn: true, d: o.bd || 0.08 }); } };

  if (st === 1) {
    // Waldläufer: Lederwams über grobem Hemd, geflickter Umhang mit Kapuze, rotes Halstuch bis über die Nase
    const hemd = '#c8b48c';
    const wams = '#7d5a38';
    const tuch = '#58683a';
    F = bzKoerper(b, G, {
      haut: '#d09a70', hose: '#5d4c3a', stiefel: { f: '#6b4526', h: 0.23, stulpe: '#8d6238', riemen: [[0.11, 0.3], [0.17, -0.3]] }, hand: '#d09a70', handSpitze: '#d8a47a',
      rumpf: (u, v, i, j) => (Math.abs(u - 0.5) < 0.09 && j > 0 ? (j % 2 ? hemd : bzHell(hemd, 0.86)) : i % 4 === 1 ? bzHell(wams, 0.86) : wams), aermelF: (u, v, i, j) => (j >= 7 ? (j % 2 ? '#8d6238' : '#6f4a2a') : i % 3 ? hemd : bzHell(hemd, 0.88))
    });
    // Schnürung vorn, Flicken
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) A(bzStrang([[s * 0.05, shY - 0.07 - k * 0.055, 0.158 - k * 0.004], [-s * 0.05, shY - 0.105 - k * 0.055, 0.158 - k * 0.004]], 0.0055, 0.005, [0, 0, 1], { n: 4, m: 1, f: '#e6d6b0' }), null, { mat: 'face' });
    A(gmQ(0.07, 0.06, 0.008), '#a3793f', { p: [0.13, hipY + 0.2, 0.118], r: [0, 0.75, 0.15], mat: 'face' });
    bzRock(b, F, G, hipY + 0.05, hipY - 0.17, [[0.55, 0.5, 0.0, 4], [-0.55, 0.5, 0.03, 4], [1.75, 0.6, 0.02, 4], [-1.75, 0.6, 0, 4], [Math.PI, 0.75, 0.02, 5]], { f: (u, v, i, j, a) => (j === 5 ? bzHell(wams, 0.72) : bzHell(wams, a > 0 ? 0.95 : 0.85)), zack: 0.02, innen: bzHell(wams, 0.45) });
    bzGuertel(b, F, hipY + 0.07, 0.024, '#4f331d', '#b98a4e', 0.158);
    bzKoecher(b, G, { f: '#6b4526', rand: '#93683c', feder: '#c03a28', feder2: '#e9e0cc' });
    A(bzStrang([[-0.16, shY + 0.06, 0.03], [-0.05, shY - 0.04, 0.152], [0.1, hipY + 0.2, 0.152], [0.165, hipY + 0.09, 0.08]], 0.017, 0.007, [0, 0.3, 1], { n: 4, m: 6, f: '#54361f' }), null);
    // Messer am Gürtel
    const D = bzAn(b, BH.hips, bzOrt([0.185, hipY - 0.03, 0.05], [0.25, 0.4, 0.12]));
    D(gmQ(0.03, 0.14, 0.02), '#4f331d', { p: [0, -0.05, 0] });
    D(gmQ(0.022, 0.07, 0.022), '#c6a878', { p: [0, 0.055, 0] });
    D(gmQ(0.05, 0.012, 0.026), BZ.eisen, { p: [0, 0.02, 0], mat: 'face', shine: 1 });
    // Gesicht: nur Augen über dem Halstuch
    bzGesicht(K, { haut: '#d09a70', mundlos: true, nase: 0.95, dunkel: (v) => 0.62 + 0.38 * bzGlatt(0.05, 0.4, v) });
    augen('#4c6a34', { braue: '#4a3220' });
    K(bzFlaeche(10, 4, (u, v) => {
      const k = u * 2 - 1;
      const w = [0.96, 1.0, 0.92, 0.72, 0.4][Math.round(v * 4)];
      const z = [1.02, 1.3, 1.16, 1.06, 0.82][Math.round(v * 4)];
      return [Math.sin(k * 1.5) * w, [-0.16, -0.34, -0.6, -0.86, -1.12][Math.round(v * 4)] - 0.03 * Math.abs(k) + 0.07 * k * k, Math.cos(k * 1.5) * z - 0.06 * Math.abs(k)];
    }, { kante: 0.4, f: (u, v, i, j) => bzHell('#b8322a', j === 0 ? 1.1 : i % 3 === 1 ? 0.84 : 0.97), innen: '#5c1814' }), null);
    // Tuch um den Hals, Knoten hinten seitlich
    A(bzStrang(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * 6.283; return [Math.sin(a) * 0.105, shY + 0.085 + 0.012 * Math.sin(a * 2), 0.012 + Math.cos(a) * 0.105]; }), 0.038, 0.03, [0, 1, 0], { n: 5, m: 14, f: (t, i) => bzHell('#b8322a', i % 2 ? 1 : 0.82) }), null);
    // Kapuze und Umhang mit Flicken und ausgefranstem Saum
    bzKapuze(K, { f: tuch, innen: '#2c3420', spitz: 1.7, tief: 0.96, muster: (u, v, i, j) => (j === 0 ? bzHell(tuch, 1.18) : i % 5 === 2 ? bzHell(tuch, 0.86) : tuch) });
    A(bzFlaeche(16, 4, (u, v, i) => { const a = u * 6.283; const p = F(shY + 0.05 - v * 0.12, a, 1, 0.012 + 0.03 * v); return [p[0] * (1 + 0.12 * v), shY + 0.115 - v * 0.17 - (i % 2 ? 0.03 : 0) * bzGlatt(0.6, 1, v), p[2] * (v < 0.1 ? 0.95 : 1.02)]; }, { zu: true, f: (u, v, i, j) => bzHell(tuch, j === 3 ? 0.8 : i % 3 ? 1 : 0.9) }), null);
    bzUmhang(b, G, F, { f: tuch, innen: '#3b4526', y1: 0.26, wirr: 0.12, muster: (u, v, i, j) => ((i === 3 && j > 3 && j < 6) || (i === 8 && j > 5 && j < 8) ? '#7c7244' : i % 3 === 1 ? bzHell(tuch, 0.84) : bzHell(tuch, 0.96)) });
    // Feder in der Kapuze
    K(bzStrang([[0.92, 0.72, 0.1], [1.2, 1.2, -0.25], [1.18, 1.75, -0.75]], (t) => 0.13 * Math.sin(Math.PI * (0.1 + 0.85 * t)), 0.02, [1, 0, 0.4], { n: 4, m: 6, f: (t) => (t > 0.72 ? '#2a2420' : t > 0.6 ? '#f2ead8' : '#b8322a') }), null);
  } else if (st === 2) {
    // Armbruster: Eisenhut über der Kettenhaube, gestepptes Wams halb rot, halb hell, auf dem Rücken der große Schild
    const c1 = '#a8352c';
    const c2 = '#e6d8b8';
    F = bzKoerper(b, G, {
      k: 1.05, haut: '#d8a07a', hose: '#6c5a44', stiefel: { f: '#5b3b22', h: 0.22, riemen: [[0.105, 0.3], [0.2, 0.2]] }, hand: '#7a5030', handSpitze: '#8d6238', stepp: 0.012, kante: 0.5,
      rumpf: (u, v, i, j) => { const f = u < 0.5 ? c1 : c2; return [bzHell(f, 0.9), f]; }, aermel: [[-0.03, 0.074], [0.14, 0.086], [0.4, 0.071, -0.004], [0.55, 0.067, -0.006], [0.75, 0.06], [0.93, 0.046]], aermelF: (u, v, i, j) => bzHell(j < 9 ? c2 : '#7a5030', j % 2 ? 0.86 : 1)
    });
    bzRock(b, F, G, hipY + 0.05, hipY - 0.2, [[0.75, 0.7, 0, 6], [-0.75, 0.7, 0, 6], [2.35, 0.78, 0, 6], [-2.35, 0.78, 0, 6]], { k: 1.05, f: (u, v, i, j, a) => { const f = a > 0 ? c2 : c1; return j === 5 ? bzHell(f, 0.72) : [bzHell(f, 0.88), f]; } });
    bzGuertel(b, F, hipY + 0.07, 0.024, '#54361f', BZ.stahl, 0.166);
    // Bolzentasche an der Seite
    const T = bzAn(b, BH.hips, bzOrt([-0.2, hipY - 0.03, 0.06], [0, -0.9, 0.1]));
    T(gmQ(0.1, 0.13, 0.06), '#6b4526', { p: [0, 0, 0] });
    T(gmQ(0.108, 0.05, 0.068), '#8d6238', { p: [0, 0.055, 0] });
    for (const x of [-0.03, 0, 0.03]) { T(gmQ(0.008, 0.07, 0.008), '#b58a58', { p: [x, 0.1, 0], mat: 'face' }); T(gmQ(0.024, 0.032, 0.004), x ? '#efe8da' : c1, { p: [x, 0.135, 0], mat: 'face' }); }
    // Kettenhaube mit Kragen
    const ring = bzMaschen('#828994');
    A(bzFlaeche(16, 5, (u, v) => { const a = u * 6.283; const p = F(shY + 0.05 - v * 0.12, a, 1, 0.014 + 0.018 * v); return [p[0], shY + 0.13 - v * 0.19, p[2]]; }, { zu: true, kante: 0.6, f: ring }), null, { shine: 0.6 });
    K(bzFlaeche(14, 8, (u, v) => { const w = 1.15; const a = -w + u * (Math.PI + 2 * w); const z = 0.62 - v * 1.6; const q = Math.sqrt(Math.max(0.02, 1 - Math.pow(Math.max(0, -z) / 1.05, 2))); return [Math.cos(a) * 1.03 * q, Math.sin(a) * 1.02 * q - 0.02, z]; }, { kante: 0.6, f: ring, innen: '#3c4148' }), null, { shine: 0.6 });
    bzGesicht(K, { haut: '#d8a07a', wange: '#d08060', nase: 1.12, nb: 1.35, ernst: 0.05, dunkel: (v) => 0.7 + 0.3 * bzGlatt(0.1, 0.42, v) });
    augen('#5a4024', { braue: '#8a5a2c', bd: 0.1 });
    schnauz('#a8682c', 0.6, 0.3);
    // Eisenhut: verbeulte Glocke mit breiter Krempe, Grat und Nieten
    const E = [[0.02, 1.22], [0.42, 1.17], [0.78, 0.95], [0.97, 0.62], [1.04, 0.36], [1.3, 0.24], [1.62, 0.1], [1.64, 0.05], [1.05, 0.22]];
    const H = (u, v) => { const [q, y] = E[Math.round(v * 8)]; const a = u * 6.283; const d = 1 - 0.13 * Math.exp(-((a - 0.9) ** 2) * 5 - (y - 0.85) ** 2 * 22) + 0.035 * Math.sin(a * 2 + 1) * (q > 1.1 ? 1 : 0.3); return [Math.sin(a) * q * d, y + 0.02 * Math.sin(a * 3) * (q > 1.1 ? 1 : 0) + 0.07 * Math.exp(-((Math.sin(a) * q) ** 2) * 30) * (q < 1 ? 1 : 0) - (q > 1.2 ? 0.05 * Math.cos(a) : 0), Math.cos(a) * q * 1.06 * d]; };
    K(bzFlaeche(16, 8, H, { zu: true, kante: 0.4, ton: 0.05, f: (u, v, i, j) => (j === 7 ? '#5b6068' : j === 4 ? '#6f7681' : bzZufall(i * 5.1 + j * 2.3) > 0.88 ? '#8a7664' : '#98a1ac') }), null, { shine: 1 });
    for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.3; K(ball(0), '#d5dbe2', { p: [Math.sin(a) * 1.0, 0.44, Math.cos(a) * 1.06], s: 0.055, mat: 'face', shine: 1 }); }
    bzKratzer(K, [[[-0.55, 0.92, 0.72], [-0.3, 0.98, 0.82]], [[-0.62, 0.8, 0.78], [-0.42, 0.88, 0.86]]], '#d9dfe6', 0.02);
    // Kinnriemen
    K(bzStrang([[-0.93, 0.05, 0.4], [-0.72, -0.62, 0.66], [0, -1.02, 0.84], [0.72, -0.62, 0.66], [0.93, 0.05, 0.4]], 0.05, 0.025, [0, 0, 1], { n: 4, m: 8, f: '#54361f' }), null, { mat: 'face' });
    // Pavese auf dem Rücken: gewölbter Holzschild, bemalt, mit Rippe und Eisenrand
    const S = bzAn(b, BH.chest, bzOrt([0.01, shY - 0.17, -0.235], [0.1, Math.PI, 0.07]));
    const W = (x, y) => [x, y, 0.05 * Math.cos(x * 6.2) + 0.022 * Math.exp(-x * x * 900)];
    const B = 0.235;
    const rand = (y) => B * (y > 0.24 ? 1 - ((y - 0.24) / 0.11) ** 2 * 0.35 : 1);
    S(bzFlaeche(8, 8, (u, v) => { const y = 0.33 - v * 0.68; return W((u * 2 - 1) * rand(y), y); }, { kante: 0.4, ton: 0.05, innen: '#6b4a2c', f: (u, v, i, j) => (i === 0 || i === 7 || j === 0 || j === 7 ? '#7c838e' : (i + j) % 8 < 4 ? c1 : c2) }), null);
    S(ball(1), '#aeb6c1', { p: [0, 0.0, 0.07], s: [0.05, 0.05, 0.03], shine: 1 });
    bzKratzer(S, [[W(-0.12, 0.15), W(-0.06, 0.02)], [W(0.1, -0.1), W(0.15, -0.22)], [W(0.12, 0.2), W(0.16, 0.12)]].map(([p, q]) => [[p[0], p[1], p[2] + 0.004], [q[0], q[1], q[2] + 0.004]]), '#4a3322', 0.005);
    // ein Pfeil steckt noch drin
    S(bzStrang([[0.1, 0.1, 0.05], [0.14, 0.17, 0.17]], 0.006, 0.006, [1, 0, 0], { n: 4, m: 1, f: '#b58a58' }), null, { mat: 'face' });
    S(gmQ(0.034, 0.05, 0.004), '#e9e0cc', { p: [0.138, 0.165, 0.16], r: [1.0, 0, 0.2] });
  } else if (st === 3) {
    // Burgwache: Schaller mit Sehschlitz und Federbusch, Plattenrock mit Nieten, geteilter Waffenrock, geflochtener Bart
    const rot = '#b23a30';
    const hell = '#ece2c8';
    const stahl = '#9aa4b0';
    F = bzKoerper(b, G, {
      k: 1.08, haut: '#cc946c', hose: '#4e4a48', stiefel: { f: '#4a3222', h: 0.2, metall: stahl }, hand: '#8e97a3', handSpitze: '#a9b2be', handG: 1.12, kante: 0.5, glanz: 0.3,
      rumpf: (u, v, i, j) => (j < 8 ? bzHell('#7c2e28', j % 2 ? 0.86 : 1) : '#6b7280'), aermel: [[-0.03, 0.074], [0.14, 0.084], [0.4, 0.068, -0.004], [0.52, 0.066, -0.006], [0.72, 0.06], [0.93, 0.044]], aermelF: bzMaschen('#7f8792')
    });
    // Nietenreihen auf dem Plattenrock
    for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; const p = F(shY - 0.075 - j * 0.062, a, 1, 0.006); A(ball(0), '#e0c890', { p, s: 0.0085, mat: 'face', shine: 1 }); }
    const vier = (u, v, i, j, a) => ((a > 0) === (v < 0.45) ? rot : hell);
    bzRock(b, F, G, hipY + 0.06, hipY - 0.13, [[0, Math.PI, 0, 18]], { k: 1.05, nv: 5, dazu: 0, f: bzMaschen('#78808b'), glanz: 0.5 });
    bzRock(b, F, G, hipY + 0.07, hipY - 0.27, [[0.36, 0.35, 0, 4, 0.008], [-0.36, 0.35, 0, 4, 0.008], [Math.PI, 0.7, 0, 8, 0.03]], { k: 1.14, dazu: 0.03, f: (u, v, i, j, a) => (j === 5 ? '#d9b45a' : vier(u, v, i, j, a)) });
    bzGuertel(b, F, hipY + 0.08, 0.027, '#3d2a1c', '#d9b45a', 0.176, 0.022);
    for (const s of [-1, 1]) {
      bzSchulter(b, G, s, { f: stahl, rand: '#d9b45a', n: 3, niete: '#e8d49a' });
      bzAermel(b, G, s, [[0.62, 0.07], [0.76, 0.069], [0.93, 0.052]], { nv: 3, falten: 0, kante: 0.6, f: (u, v, i, j) => (j === 0 ? '#d9b45a' : i % 3 ? stahl : bzHell(stahl, 0.8)), o: { shine: 1 } });
      bzSchiene(b, G, s, { f: stahl, rand: '#6d7682' });
    }
    // Schwert am Gürtel
    const Sw = bzAn(b, BH.hips, bzOrt([0.2, hipY - 0.02, -0.04], [-0.55, 0, 0.16]));
    Sw(gmQ(0.04, 0.34, 0.022), '#4a3222', { p: [0, -0.16, 0] });
    Sw(gmQ(0.046, 0.05, 0.028), '#d9b45a', { p: [0, -0.32, 0], shine: 1 });
    Sw(gmQ(0.13, 0.022, 0.026), '#d9b45a', { p: [0, 0.03, 0], shine: 1 });
    Sw(gmQ(0.024, 0.09, 0.024), '#3a2a20', { p: [0, 0.08, 0] });
    Sw(ball(0), '#d9b45a', { p: [0, 0.135, 0], s: 0.024, shine: 1 });
    bzKoecher(b, G, { f: '#5a2a24', rand: '#d9b45a', feder: rot, feder2: hell });
    // Bart unter dem Helm, zum Zopf gebunden
    bzGesicht(K, { haut: '#cc946c', mundlos: false, ernst: 0.05, dunkel: (v) => 0.5 + 0.4 * bzGlatt(0.4, 0.7, v) });
    bart('#a8562a', 0.45);
    schnauz('#b8652f', 0.45, 0.1);
    K(bzStrang([[0, -0.95, 0.95], [0.04, -1.35, 1.12], [0, -1.8, 1.08]], (t) => 0.15 - 0.07 * t, 0.12, [0, 0, 1], { n: 6, m: 5, f: (t, i) => bzHell('#a8562a', (Math.round(t * 5) + i) % 2 ? 1.12 : 0.85) }), null);
    K(cyl3(0.11, 0.11, 0.1, 7), '#d9b45a', { p: [0, -1.62, 1.1], shine: 1 });
    // Schaller: Glocke mit Grat, hinten lang ausgezogen, Visier spitz nach vorn
    const Q = [[0.02, 1.2], [0.5, 1.13], [0.86, 0.86], [1.06, 0.46], [1.12, 0.12], [1.16, -0.16], [1.2, -0.34]];
    const Hp = (u, v) => { const [q, y] = Q[Math.round(v * 6)]; const a = u * 6.283; const h = Math.max(0, -Math.cos(a)); const t = bzGlatt(0.5, 1, v); return [Math.sin(a) * q, y + 0.09 * Math.exp(-((Math.sin(a) * q) ** 2) * 40) * (1 - t) - 0.22 * h * t + 0.24 * Math.max(0, Math.cos(a)) * t, Math.cos(a) * q * (1.04 + 0.42 * h * h * t)]; };
    K(bzFlaeche(18, 6, Hp, { zu: true, kante: 0.4, ton: 0.04, f: (u, v, i, j) => (j === 5 ? '#d9b45a' : i === 8 || i === 9 ? bzHell(stahl, 1.12) : stahl), innen: '#3c4148' }), null, { shine: 1 });
    K(bzFlaeche(10, 4, (u, v) => { const a = (u * 2 - 1) * 1.35; const y = [0.42, 0.1, 0.06, -0.12, -0.42][Math.round(v * 4)]; const q = [1.13, 1.19, 1.19, 1.24, 1.02][Math.round(v * 4)]; return [Math.sin(a) * q * 0.98, y + 0.06 * Math.abs(a) * (v > 0.9 ? 1 : 0), Math.cos(a) * q * 1.02 + 0.2 * Math.exp(-a * a * 5) * [0.3, 0.7, 0.7, 1, 0.6][Math.round(v * 4)]]; }, { kante: 0.5, ton: 0.04, innen: '#2c3036', f: (u, v, i, j) => (j === 1 ? '#0e0c0c' : j === 2 ? bzHell(stahl, 1.1) : bzHell(stahl, i % 9 ? 0.96 : 0.75)) }), null, { shine: 1 });
    for (const s of [-1, 1]) { K(cyl3(0.12, 0.12, 0.08, 8), '#d9b45a', { p: [s * 1.12, 0.14, 0.26], r: [0, 0, Math.PI / 2], shine: 1 }); for (const y of [-0.16, -0.24]) for (const x of [0.32, 0.5]) K(gmQ(0.05, 0.05, 0.03), '#0e0c0c', { p: [s * x, y, 1.2 - x * 0.55], r: [0, s * 0.5, 0], mat: 'face' }); }
    bzKratzer(K, [[[0.3, 0.72, 0.86], [0.52, 0.56, 0.9]], [[0.36, 0.64, 0.92], [0.5, 0.5, 0.95]], [[-0.62, 0.3, 0.98], [-0.42, 0.38, 1.08]]], '#dfe5ec', 0.02);
    // Federbusch, schwingt mit (eigener Knochen)
    const P = bzAn(b, BH.tail);
    P(cyl3(0.018, 0.024, 0.05, 7), '#d9b45a', { p: [0, hc[1] + hr * 1.24, -0.01], shine: 1 });
    for (const [x, l, f, w] of [[-0.03, 0.2, rot, -0.24], [0.03, 0.19, hell, 0.24], [0, 0.25, rot, 0], [0.012, 0.21, hell, 0.1]]) P(bzStrang([[x * 0.4, hc[1] + hr * 1.32, -0.012], [x + w * 0.08, hc[1] + hr * 1.32 + l * 0.72, -0.05], [x * 1.6 + w * 0.22, hc[1] + hr * 1.32 + l * 0.86, -0.15], [x * 1.8 + w * 0.3, hc[1] + hr * 1.32 + l * 0.42, -0.25]], (t) => 0.034 * Math.sin(Math.PI * (0.12 + 0.8 * t)) + 0.004, 0.017, [1, 0, 0.2], { n: 5, m: 8, f: (t, i) => bzHell(f, i % 2 ? 1.05 : 0.82) }), null);
  } else if (st === 4) bzFestungswache(b, G, { K, A, bart, schnauz });
  else bzKoenigsgarde(b, G, { K, A, bart, schnauz });
  bzGewichte(b, G);
  return { rig: G.rig, joints: G.J, shX: G.shX, shY: G.shY, hipY, hc, hr, height: 1.6, zusatz: 'busch' };
}
// Stufe 4: schwarze Platten, darüber ein Wolfsfell – der Kopf des Wolfs sitzt über dem Helm, die Pfoten liegen auf der Brust
function bzFestungswache(b, G, { K, A, bart }) {
  const { hipY, shY, hc, hr } = G;
  const stahl = '#444a57';
  const hell = '#6d7686';
  const rot = '#a4262c';
  const fell = '#77716f';
  const fellH = '#b9b2a8';
  const F = bzKoerper(b, G, {
    k: 1.13, haut: '#c08a64', hose: '#2c2a2e', weit: 1.05, stiefel: { f: '#2b2422', h: 0.2, metall: hell, kappe: hell, g: 1.08 }, hand: '#4d5462', handSpitze: '#6d7686', handG: 1.18, kante: 0.55, glanz: 1,
    rumpf: (u, v, i, j) => (j >= 9 ? '#2b2422' : j === 8 ? rot : i === 8 || i === 9 ? bzHell(stahl, 1.28) : j === 5 ? bzHell(stahl, 0.72) : bzHell(stahl, i % 5 === 2 ? 0.86 : 1)),
    aermel: [[-0.03, 0.076], [0.14, 0.088], [0.4, 0.072, -0.004], [0.52, 0.068, -0.006], [0.72, 0.064], [0.93, 0.05]], aermelF: (u, v, i, j) => ((i + j) % 2 ? '#545a66' : '#444a55')
  });
  bzRock(b, F, G, hipY + 0.05, hipY - 0.3, [[0, 0.3, 0, 4], [Math.PI, 0.6, 0, 6]], { k: 1.08, dazu: 0.008, zack: 0.05, f: (u, v, i, j) => bzHell(rot, i % 2 ? 0.82 : 1) });
  // Schoßplatten, je drei Schienen links und rechts
  for (const s of [-1, 1]) for (let k = 2; k >= 0; k--) bzAn(b, BH.hips)(bzFlaeche(6, 2, (u, v) => {
    const a = s * (0.95 + (u * 2 - 1) * 0.68);
    const y = hipY + 0.05 - k * 0.062 - v * 0.085;
    const p = F(Math.max(hipY - 0.05, y), a, 1, 0.02 + (hipY + 0.05 - y) * 0.24);
    return [p[0], y - 0.012 * Math.cos((u - 0.5) * 5), p[2]];
  }, { um: s < 0, kante: 0.55, innen: '#23262d', f: (u, v, i, j) => (j ? (k === 2 ? rot : hell) : bzHell(stahl, k % 2 ? 0.86 : 1)) }), null, { shine: 1 });
  bzGuertel(b, F, hipY + 0.085, 0.03, '#2b2422', hell, 0.185, 0.02);
  for (const s of [-1, 1]) {
    bzSchulter(b, G, s, { f: stahl, rand: hell, n: 4, g: 1.16, niete: '#c9cfd9' });
    bzAermel(b, G, s, [[0.44, 0.079, -0.004], [0.5, 0.086, -0.012], [0.58, 0.078, -0.004]], { nv: 2, falten: 0, kante: 0.6, f: hell, o: { shine: 1 } });
    bzAermel(b, G, s, [[0.62, 0.074], [0.76, 0.075], [0.94, 0.058]], { nv: 4, falten: 0, kante: 0.6, f: (u, v, i, j) => (j === 0 || j === 3 ? hell : bzHell(stahl, i % 3 ? 1 : 0.82)), o: { shine: 1 } });
    bzSchiene(b, G, s, { f: stahl, rand: hell });
  }
  // Kampfspuren
  bzKratzer(A, [[[0.05, shY - 0.09, 0.166], [0.12, shY - 0.15, 0.16]], [[0.07, shY - 0.08, 0.164], [0.13, shY - 0.13, 0.155]], [[-0.13, shY - 0.17, 0.158], [-0.07, shY - 0.2, 0.172]]], '#8b94a4');
  // Axt am Gürtel
  const X = bzAn(b, BH.hips, bzOrt([-0.235, hipY + 0.02, 0.02], [0.12, 0.2, -0.1]));
  X(bzStrang([[0, 0.08, 0], [0, -0.34, 0]], 0.014, 0.014, [0, 0, 1], { n: 5, m: 2, f: '#5a3d28' }), null);
  X(bzFlaeche(6, 2, (u, v) => { const y = 0.06 + (0.5 - u) * (0.05 + 0.13 * v); return [-0.01 - 0.02 * v, y - 0.01, 0.015 + v * 0.1 + 0.02 * Math.sin(u * 3.14) * v]; }, { innen: '#7c8594', kante: 0.6, f: (u, v, i, j) => (j ? '#c3cad4' : '#7c8594') }), null, { shine: 1 });
  // Köcher unter dem Fell
  bzKoecher(b, G, { f: '#2b2422', rand: hell, feder: rot, feder2: '#d8d2c6', x: 0.09, w: -0.4 });
  // Gesicht im Helm: Augen im Dunkel, darunter ein mächtiger Bart
  bzGesicht(K, { haut: '#b98360', mundlos: true, dunkel: () => 0.6 });
  for (const s of [-1, 1]) bzAuge(K, s, { iris: '#8a98a8', w: 0.12 });
  bart('#4b4240', 0.78, 1.12);
  // Barbuta: Glocke bis zum Hals, vorn der T-Schlitz
  const Q = [[0.02, 1.24], [0.5, 1.17], [0.88, 0.9], [1.07, 0.48], [1.12, 0.18], [1.12, -0.08], [1.1, -0.45], [1.05, -0.8]];
  K(bzFlaeche(20, 7, (u, v) => {
    const [q, y] = Q[Math.round(v * 7)];
    const a = u * 6.283 - Math.PI;
    const vorn = Math.max(0, Math.cos(a));
    return [Math.sin(a) * q * (1 - 0.04 * vorn), y + 0.08 * Math.exp(-((Math.sin(a) * q) ** 2) * 40) * (v < 0.4 ? 1 : 0) - 0.1 * vorn * bzGlatt(0.8, 1, v), Math.cos(a) * q * (1.06 + 0.1 * Math.exp(-a * a * 12) * (v > 0.4 ? 1 : 0))];
  }, { zu: true, kante: 0.5, ton: 0.04, f: (u, v, i, j) => { const q = Math.abs(i - 9.5); return j === 4 && q < 3.6 ? '#0c0a0b' : j > 4 && q < 1 ? '#0c0a0b' : (j === 3 && q < 4) || (j > 4 && q < 2) || j === 6 ? hell : bzHell(stahl, i % 4 === 1 ? 0.88 : 1.04); } }), null, { shine: 1 });
  for (const s of [-1, 1]) K(gmQ(0.13, 0.055, 0.02), '#ffb45a', { p: [s * 0.36, 0.04, 1.13], r: [0, s * 0.33, s * 0.16], mat: 'glow' });
  bzKratzer(K, [[[0.5, 0.42, 1.0], [0.72, 0.62, 0.78]], [[0.44, 0.34, 1.06], [0.62, 0.52, 0.92]]], '#98a1b0', 0.02);
  // Wolfskopf: Schnauze über der Stirn, Zähne, Ohren, geschlossene Augen
  const Wf = [[1.72, 0.86, 0.16, 0.12], [1.62, 0.95, 0.27, 0.2], [1.34, 1.07, 0.35, 0.25], [1.02, 1.22, 0.46, 0.33], [0.72, 1.36, 0.7, 0.42], [0.25, 1.4, 0.92, 0.48], [-0.3, 1.26, 1.02, 0.55], [-0.8, 0.9, 1.0, 0.6], [-1.2, 0.3, 0.98, 0.5]];
  K(bzFlaeche(10, 8, (u, v, i, j) => {
    const [z, y, w, h] = Wf[j];
    const a = u * Math.PI;
    return [Math.cos(a) * w, y - 0.12 + Math.sin(a) * h, z + (j > 5 ? -0.25 * Math.sin(a) : 0)];
  }, { um: false, kante: 0.45, ton: 0.06, innen: '#4a2c2a', f: (u, v, i, j) => (j === 0 ? '#1d1a1a' : j < 3 ? (i > 2 && i < 7 ? bzHell(fell, 0.8) : fellH) : i === 4 || i === 5 ? bzHell(fell, 0.72) : i < 2 || i > 7 ? bzMix(fell, fellH, 0.4) : fell) }), null);
  for (const s of [-1, 1]) {
    K(bzStrang([[s * 0.52, 1.5, 0.42], [s * 0.74, 1.86, 0.34], [s * 0.84, 2.16, 0.22]], (t) => 0.22 * (1 - t * 0.93), 0.09, [0, 0, 1], { n: 4, m: 4, f: (t, i) => (i === 1 || i === 2 ? fell : '#4a4240') }), null);
    K(bzStrang([[s * 0.2, 1.42, 1.05], [s * 0.4, 1.36, 0.86]], 0.03, 0.03, [0, 1, 0], { n: 4, m: 1, f: '#1d1a1a' }), null, { mat: 'face' });
    for (const [x, y, z, l] of [[0.17, 0.82, 1.6, 0.2], [0.27, 0.9, 1.42, 0.11], [0.31, 0.95, 1.24, 0.12], [0.36, 1.03, 1.06, 0.1]]) K(bzStrang([[s * x, y, z], [s * x, y - l, z + 0.02]], (t) => 0.036 * (1 - t * 0.95), 0.036, [0, 0, 1], { n: 4, m: 1, f: '#efe6cf' }), null, { mat: 'face' });
  }
  K(bzFell((t, r) => { const s = t < 0.5 ? 1 : -1; const q = (t % 0.5) * 2; const y = 1.45 - q * 1.6; return [[s * (0.72 + 0.42 * Math.sin(q * 2.4)), y, 0.4 - q * 0.55 - r * 0.32], [s, 0.3, 0.3], [s * 0.42, -1, -0.45]]; }, 12, { l: 0.5, b: 0.2, f1: fell, f2: fellH, reihen: 2 }), null, { mat: 'face' });
  // Fell um die Schultern und den Rücken hinab
  A(bzFell((t, r) => { const a = t * 6.283; const v = [1, 0.7, 0.4][r]; const p = F(shY + 0.05 - v * 0.06, a, 1, 0.03 + 0.07 * v); return [[p[0] * (1 + 0.25 * v), shY + 0.115 - v * 0.09, p[2]], [Math.sin(a), 0.7, Math.cos(a)], [Math.sin(a) * 0.8, -0.8, Math.cos(a) * 0.8]]; }, 14, { l: 0.13, b: 0.05, f1: fell, f2: fellH, reihen: 3 }), null, { mat: 'face' });
  A(bzFlaeche(14, 3, (u, v) => { const a = u * 6.283; const p = F(shY + 0.05 - v * 0.06, a, 1, 0.02 + 0.07 * v); return [p[0] * (1 + 0.25 * v), shY + 0.13 - v * 0.1, p[2]]; }, { zu: true, f: bzHell(fell, 0.8) }), null);
  bzUmhang(b, G, F, { f: fell, innen: '#8d6a55', y1: 0.33, wirr: 0.16, breit: 2.3, muster: (u, v, i, j) => (i > 4 && i < 7 ? bzHell(fell, 0.7) : bzMix(fell, fellH, i < 2 || i > 9 ? 0.4 : 0.08 * (j % 3))) });
  bzAn(b, BH.cape)(bzFell((t, r) => { const a = Math.PI + (t - 0.5) * 2.3; const y = shY - 0.02 - r * 0.115; const p = F(Math.max(hipY - 0.02, y), a, 1, 0.055 + 0.02 * r); return [[p[0] * (1 + 0.04 * r), y, p[2] - 0.03 - 0.013 * r], [Math.sin(a), 0.2, Math.cos(a)], [Math.sin(a) * 0.12, -1, -0.15]]; }, 9, { l: 0.15, b: 0.062, f1: bzHell(fell, 0.86), f2: fellH, reihen: 5 }), null, { mat: 'face' });
  for (const s of [-1, 1]) {
    A(bzStrang([[s * 0.13, shY + 0.07, 0.1], [s * 0.135, shY - 0.05, 0.178], [s * 0.115, shY - 0.18, 0.19]], (t) => 0.034 + 0.012 * bzGlatt(0.7, 1, t), 0.02, [0, 0, 1], { n: 5, m: 6, f: (t, i) => bzMix(fell, fellH, t * 0.8) }), null);
    for (const x of [-0.022, 0, 0.022]) A(bzStrang([[s * 0.115 + x, shY - 0.18, 0.2], [s * 0.113 + x, shY - 0.215, 0.212]], (t) => 0.007 * (1 - 0.8 * t), 0.007, [0, 0, 1], { n: 4, m: 1, f: '#1d1a1a' }), null, { mat: 'face' });
  }
}
// Stufe 5: goldene Rüstung, Flügelhelm mit hohem Busch, Hermelin und königsblauer Umhang, Seelenstein auf der Brust
function bzKoenigsgarde(b, G, { K, A, schnauz }) {
  const { hipY, shY, hc, hr } = G;
  const gold = '#e2ae3c';
  const goldH = '#ffe08a';
  const goldD = '#a87420';
  const blau = '#2a55b8';
  const weiss = '#f0ece0';
  const F = bzKoerper(b, G, {
    k: 1.13, haut: '#e0ac86', hose: weiss, stiefel: { f: '#8a5a2a', h: 0.21, kappe: gold, stulpe: weiss, metall: goldH, g: 1.05 }, hand: gold, handSpitze: goldH, handG: 1.15, kante: 0.55, glanz: 1,
    rumpf: (u, v, i, j) => (j >= 9 ? blau : j === 8 ? goldD : i === 8 || i === 9 ? goldH : j === 1 ? goldH : bzHell(gold, i % 5 === 2 ? 0.86 : 1)),
    aermel: [[-0.03, 0.076], [0.14, 0.088], [0.4, 0.074, -0.004], [0.52, 0.07, -0.006], [0.72, 0.064], [0.93, 0.05]], aermelF: (u, v, i, j) => bzHell(j < 6 ? weiss : blau, i % 3 ? 1 : 0.86)
  });
  // Strahlen um den Seelenstein
  for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283; const l = k % 2 ? 0.036 : 0.052; A(bzStrang([[Math.sin(a) * 0.03, shY - 0.13 + Math.cos(a) * 0.03, 0.172], [Math.sin(a) * (0.03 + l), shY - 0.13 + Math.cos(a) * (0.03 + l), 0.168 - Math.abs(Math.sin(a)) * 0.012]], (t) => 0.011 * (1 - 0.85 * t), 0.008, [0, 0, 1], { n: 4, m: 1, f: k % 2 ? goldD : goldH }), null, { mat: 'face', shine: 1 }); }
  A(bzKristall(0.042, 0.03, '#46b8ff', '#d8f4ff'), null, { p: [0, shY - 0.123, 0.176], mat: 'glow' });
  A(torus3(0.032, 0.008, Math.PI * 2, 4, 9), goldH, { p: [0, shY - 0.13, 0.172], mat: 'face', shine: 1 });
  bzRock(b, F, G, hipY + 0.05, hipY - 0.3, [[0, 0.34, 0, 5], [Math.PI, 0.6, 0, 6]], { k: 1.08, dazu: 0.012, f: (u, v, i, j) => (j === 5 ? goldH : j === 4 ? [goldH, blau] : i === 0 || i === 4 ? gold : blau) });
  for (const s of [-1, 1]) for (let k = 2; k >= 0; k--) bzAn(b, BH.hips)(bzFlaeche(6, 2, (u, v) => {
    const a = s * (0.98 + (u * 2 - 1) * 0.62);
    const y = hipY + 0.05 - k * 0.06 - v * 0.082;
    const p = F(Math.max(hipY - 0.05, y), a, 1, 0.02 + (hipY + 0.05 - y) * 0.24);
    return [p[0], y - 0.012 * Math.cos((u - 0.5) * 5), p[2]];
  }, { um: s < 0, kante: 0.55, innen: goldD, f: (u, v, i, j) => (j ? (k === 2 ? blau : goldH) : bzHell(gold, k % 2 ? 0.86 : 1)) }), null, { shine: 1 });
  bzGuertel(b, F, hipY + 0.085, 0.03, '#7a4c1e', goldH, 0.188, 0.022);
  for (const s of [-1, 1]) {
    bzSchulter(b, G, s, { f: gold, rand: goldH, n: 4, g: 1.18, niete: weiss });
    bzAermel(b, G, s, [[0.44, 0.08, -0.004], [0.5, 0.089, -0.012], [0.58, 0.08, -0.004]], { nv: 2, falten: 0, kante: 0.6, f: goldH, o: { shine: 1 } });
    bzAermel(b, G, s, [[0.62, 0.076], [0.76, 0.077], [0.94, 0.06]], { nv: 4, falten: 0, kante: 0.6, f: (u, v, i, j) => (j === 0 || j === 3 ? goldH : bzHell(gold, i % 3 ? 1 : 0.82)), o: { shine: 1 } });
    bzSchiene(b, G, s, { f: gold, rand: goldH });
  }
  bzKoecher(b, G, { f: blau, rand: gold, feder: '#5a8ae8', feder2: weiss });
  // Umhang mit Hermelin am Saum
  bzUmhang(b, G, F, { f: blau, innen: '#c9a24a', y1: 0.1, breit: 2.4, muster: (u, v, i, j) => (j === 8 ? ((i * 7) % 3 ? weiss : '#2a2626') : j === 7 ? weiss : i === 0 || i === 11 ? goldH : j === 6 ? [goldH, blau] : bzHell(blau, i % 2 ? 0.84 : 1)) });
  const Z = bzAn(b, BH.cape, bzOrt([0, shY - 0.27, -0.276], [0.12, Math.PI, 0]));
  for (const s of [-1, 0, 1]) Z(bzStrang([[s * 0.04, -0.045, 0], [s * 0.085, 0.05, 0]], (t) => 0.016 * (1 - 0.5 * t), 0.006, [0, 0, 1], { n: 4, m: 1, f: goldH }), null, { mat: 'face', shine: 1 });
  Z(gmQ(0.13, 0.026, 0.012), goldH, { p: [0, -0.055, 0], mat: 'face', shine: 1 });
  // Hermelinkragen mit schwarzen Tupfen
  A(bzFlaeche(16, 4, (u, v) => { const a = u * 6.283; const p = F(shY + 0.05 - v * 0.07, a, 1, 0.03 + 0.05 * v); return [p[0] * (1 + 0.1 * v), shY + 0.145 - v * 0.15 + 0.012 * Math.sin(a * 6) * v, p[2]]; }, { zu: true, f: (u, v, i, j) => (j === 0 ? goldH : weiss) }), null);
  for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283 + 0.2; const v = k % 2 ? 0.45 : 0.8; const p = F(shY + 0.05 - v * 0.07, a, 1, 0.036 + 0.05 * v); A(bzStrang([[p[0] * (1 + 0.1 * v), shY + 0.15 - v * 0.15, p[2]], [p[0] * (1.02 + 0.1 * v), shY + 0.115 - v * 0.15, p[2] * 1.03]], (t) => 0.009 * (1 - 0.7 * t), 0.005, [Math.sin(a), 0.3, Math.cos(a)], { n: 4, m: 1, f: '#231f1f' }), null, { mat: 'face' }); }
  // Gesicht: gepflegter Bart unter den Wangenklappen
  bzGesicht(K, { haut: '#e0ac86', nase: 1.02, ernst: 0.03, dunkel: (v) => 0.72 + 0.28 * bzGlatt(0.2, 0.5, v) });
  for (const s of [-1, 1]) { bzAuge(K, s, { iris: '#3a6fc0' }); bzBraue(K, s, '#a9742c', { zorn: true }); }
  schnauz('#c48a3a', 0.4, 0.06);
  K(bzZotteln([-0.3, -0.12, 0.08, 0.27].map((x, i) => [[x, -0.8, 0.88 - Math.abs(x) * 0.4], [x * 0.5, -1, 0.35], [x, 0.1, 1], 0.42, 0.15, i % 2 ? '#a9742c' : '#c48a3a', '#e0ae5c']), { hinten: true }), null, { mat: 'face' });
  // Helm: Glocke mit Kamm, Nasenspange, Wangenklappen
  const Q = [[0.02, 1.26], [0.5, 1.18], [0.86, 0.92], [1.05, 0.54], [1.11, 0.24], [1.13, 0.12]];
  K(bzFlaeche(18, 5, (u, v) => { const [q, y] = Q[Math.round(v * 5)]; const a = u * 6.283; return [Math.sin(a) * q, y + 0.1 * Math.exp(-((Math.sin(a) * q) ** 2) * 30) * (1 - v) + 0.05 * Math.cos(a) * v, Math.cos(a) * q * 1.05]; }, { zu: true, kante: 0.45, ton: 0.03, f: (u, v, i, j) => (j === 4 ? goldH : j === 3 ? [goldD, gold] : i === 8 || i === 9 ? goldH : bzHell(gold, i % 4 === 1 ? 0.88 : 1)), innen: '#5a3d14' }), null, { shine: 1 });
  K(bzStrang([[0, 0.34, 1.2], [0, 0.02, 1.24], [0, -0.32, 1.32]], (t) => 0.075 + 0.05 * bzGlatt(0.6, 1, t), 0.04, [0, 0, 1], { n: 4, m: 4, f: goldH }), null, { shine: 1 });
  for (const s of [-1, 1]) {
    K(bzFlaeche(4, 4, (u, v) => { const w = 0.5 + u * 0.62; const y = 0.18 - v * 1.02; const q = 1.1 - 0.12 * v; return [s * Math.sin(w + 0.25 * v * (1 - u)) * q, y, Math.cos(w + 0.25 * v * (1 - u)) * q + 0.02]; }, { um: s < 0, kante: 0.5, innen: '#5a3d14', f: (u, v, i, j) => (i === 0 || j === 3 ? goldH : gold) }), null, { shine: 1 });
    // Flügel: fünf Federn je Seite, nach hinten oben gefächert
    [[0.2, 1.25], [0.55, 1.4], [0.9, 1.3], [1.25, 1.05], [1.6, 0.75]].forEach(([w, l], i) => {
      const d = [s * 0.3, Math.cos(w * 0.75), -Math.sin(w * 0.75)];
      const p0 = [s * 1.12, 0.28 - i * 0.05, 0.12 - i * 0.07];
      K(bzStrang([p0, [p0[0] + d[0] * l * 0.5, p0[1] + d[1] * l * 0.55, p0[2] + d[2] * l * 0.5], [p0[0] + d[0] * l * 0.8, p0[1] + d[1] * l, p0[2] + d[2] * l]], (t) => 0.15 * Math.sin(Math.PI * (0.18 + 0.74 * t)), 0.035, [1, 0, 0], { n: 4, m: 5, f: (t, j) => (t < 0.18 ? goldH : t > 0.8 ? '#7fb0ee' : bzHell(weiss, j % 2 ? 1 : 0.86)) }), null);
    });
    K(cyl3(0.2, 0.2, 0.1, 9), goldH, { p: [s * 1.13, 0.22, 0.1], r: [0, 0, Math.PI / 2], shine: 1 });
    K(ball(0), '#46b8ff', { p: [s * 1.2, 0.22, 0.1], s: 0.09, mat: 'glow' });
  }
  K(bzKristall(0.2, 0.1, '#46b8ff', '#d8f4ff'), null, { p: [0, 0.52, 1.13], r: [-0.25, 0, 0], mat: 'glow' });
  // hoher Busch auf eigenem Knochen
  const P = bzAn(b, BH.tail);
  P(cyl3(0.022, 0.03, 0.07, 8), goldH, { p: [0, hc[1] + hr * 1.32, -0.015], shine: 1 });
  for (const [x, l, f, w] of [[-0.04, 0.28, blau, -0.3], [0.04, 0.27, '#5a8ae8', 0.3], [0, 0.36, '#3a6fdc', 0], [0.015, 0.3, weiss, 0.12], [-0.015, 0.31, blau, -0.12]]) P(bzStrang([[x * 0.4, hc[1] + hr * 1.45, -0.016], [x + w * 0.06, hc[1] + hr * 1.45 + l * 0.75, -0.04], [x * 1.6 + w * 0.2, hc[1] + hr * 1.45 + l * 0.9, -0.17], [x * 1.8 + w * 0.3, hc[1] + hr * 1.45 + l * 0.3, -0.32]], (t) => 0.042 * Math.sin(Math.PI * (0.12 + 0.8 * t)) + 0.005, 0.02, [1, 0, 0.2], { n: 5, m: 8, f: (t, i) => bzHell(f, i % 2 ? 1.06 : 0.82) }), null);
}

// === Feuerturm: der Feuerhüter =============================================================================================
// Glühende Kohle: Klumpen aus dunklen und glühenden Flächen (leuchtet, Farben ohne Licht)
const bzKohle = (v) => geo3('bzkohle' + v, () => bzFlaeche(6, 4, (u, w, i, j) => { const a = u * 6.283; const p = (w * Math.PI); const r = Math.sin(p) * (0.85 + 0.3 * bzZufall(i % 6 * 3.1 + j * 7.7 + v)); return [Math.sin(a) * r, Math.cos(p) * 0.85, Math.cos(a) * r]; }, { zu: true, ton: 0, f: (u, w, i, j) => ['#2a1410', '#ff6a1c', '#ffb63a', '#8a2410', '#ff8a24', '#3a1610', '#d8431a'][Math.floor(bzZufall(i * 5.3 + j * 3.7 + v * 2) * 7)] }));
// Flamme: geschwungene Zunge, unten fast weiß, zur Spitze rot; die Seiten verschieden hell, damit sie nicht wie ein Kegel wirkt
const bzFlamme = (h, r, dreh = 0.9) => bzFlaeche(5, 7, (u, v, i, j) => {
  const t = 1 - v;
  const a = u * 6.283 + t * dreh * 1.6;
  const k = [0, 0.2, 0.42, 0.7, 0.94, 1, 0.72, 0][j];
  const s = Math.sin(t * 3.4) * 0.42 * dreh;
  return [Math.sin(a) * r * k + r * s, t * h, Math.cos(a) * r * k + r * 0.3 * Math.sin(t * 5)];
}, { zu: true, ton: 0, f: (u, v, i, j) => { const t = 1 - v + (i % 5) * 0.07 - 0.1; return t < 0.3 ? bzMix('#fff3b8', '#ffc83e', t / 0.3) : t < 0.62 ? bzMix('#ffc83e', '#ff7d1f', (t - 0.3) / 0.32) : bzMix('#ff7d1f', '#c42a14', (t - 0.62) / 0.38); } });
const BZ_GLUT = [null,
  { schuerze: '#8a5c36', hemd: '#8d7f68', bart: '#8f3a1a', spitze: '#ff9a3c', eisen: '#6d625a', rand: '#a58a62', hose: '#4b4038', haut: '#cf8f64' },
  { schuerze: '#7a4a2c', hemd: '#6e3a2c', bart: '#a8421a', spitze: '#ffb04a', eisen: '#6a6664', rand: '#b98a4e', hose: '#3f3632', haut: '#c4845c' },
  { schuerze: '#5f3a26', hemd: '#7d2f22', bart: '#7a2c14', spitze: '#ff8a2c', eisen: '#5c5f68', rand: '#c06a34', hose: '#352e2c', haut: '#b87850' },
  { schuerze: '#4a2c20', hemd: '#3a2622', bart: '#c4481a', spitze: '#ffc45a', eisen: '#45464e', rand: '#d8602a', hose: '#2a2524', haut: '#b0704a' },
  { schuerze: '#6b2418', hemd: '#3a1c18', bart: '#ff7a1e', spitze: '#ffe08a', eisen: '#e0a838', rand: '#ffe08a', hose: '#3a2420', haut: '#c98a60' }
];
function bzHueter(b, st) {
  const C = BZ_GLUT[st];
  const G = bzGeruest({
    legLen: 0.46, armLen: 0.44, shX: 0.262, hipX: 0.118, hr: 0.172, neckUp: -0.015, kopfZ: 0.015,
    zusatz: (q) => ({ [BH.tail]: [[0, q.shY + 0.17, -0.27], BH.chest], [BH.wingL]: [[0, q.shY + 0.12, 0.14], BH.head], [BH.wingR]: [[0, q.neckY + 0.31, 0.02], BH.head] })
  });
  const { hipY, shY, hc, hr } = G;
  const A = bzAn(b, BH.chest);
  const K = bzAn(b, BH.head, bzOrt(hc, [0, 0, 0], hr));
  const nackt = st !== 5;
  const russ = bzMix(C.haut, '#2a1c16', 0.45);
  const bauch = 0.048;
  const F = bzKoerper(b, G, {
    k: 1.24, bauch, weit: 1.18, haut: C.haut, hose: C.hose, hand: '#4a2f20', handSpitze: '#6b4630', handG: 1.24, kante: 0.4,
    stiefel: { f: '#33261f', h: 0.17, kappe: C.eisen, metall: C.rand, g: 1.16, riemen: [[0.1, 0.3], [0.165, -0.3]] },
    rumpf: (u, v, i, j) => (j < 2 && Math.abs(u - 0.5) < 0.12 ? C.haut : i % 3 === 1 ? bzHell(C.hemd, 0.86) : C.hemd),
    // hochgekrempelter Ärmel, nackter Arm mit Ruß, schwerer Stulpenhandschuh
    aermel: [[-0.03, 0.084], [0.13, 0.097], [0.24, 0.09], [0.34, 0.082, 0.004], [0.52, 0.071, -0.006], [0.64, 0.074], [0.7, 0.084], [0.93, 0.056]],
    aermelF: (u, v, i, j) => (j < 3 ? C.hemd : j === 3 ? bzHell(C.hemd, 0.72) : j < 8 ? (nackt ? (bzZufall(i * 3.3 + j * 5.1) > 0.72 ? russ : C.haut) : bzHell('#8a2a1c', i % 2 ? 0.9 : 1)) : j === 8 ? C.rand : bzHell('#4a2f20', i % 3 ? 1 : 0.84))
  });
  // --- Schürze: Latz und Schoß aus einem Stück, Nähte, Flicken, Brandlöcher mit glimmendem Rand
  const L = bzRinge([[shY + 0.02, 0.2, 0.13, 0.012], [shY - 0.1, 0.24, 0.185, 0.02], [hipY + 0.14, 0.232, 0.194, 0.028], [hipY, 0.238, 0.206, 0.03], [hipY - 0.12, 0.25, 0.214, 0.03], [hipY - 0.32, 0.266, 0.226, 0.03]]);
  const latz = (y) => (y > hipY + 0.14 ? 0.62 + 0.34 * bzGlatt(shY, hipY + 0.14, y) : 0.98);
  const S = (u, y, d = 0) => L(y, (u * 2 - 1) * latz(y), 1, d);
  A(bzFlaeche(9, 13, (u, v, i) => { const y = shY - 0.02 - v * (shY - 0.02 - (hipY - 0.3 - (i % 3 === 1 ? 0.03 : 0) * bzGlatt(0.8, 1, v))); return S(u, y, 0.004 * Math.sin(u * 17) * v); }, { kante: 0.35, ton: 0.04, innen: bzHell(C.schuerze, 0.45), f: (u, v, i, j) => (i === 0 || i === 8 || j === 0 ? bzHell(C.schuerze, 0.7) : j === 12 ? bzHell(C.schuerze, 0.5) : i % 4 === 2 ? bzHell(C.schuerze, 0.9) : C.schuerze) }), null, { shade: 0.15 });
  for (const s of [-1, 1]) {
    // Träger über die Schultern, Niete vorn
    const p = S(s > 0 ? 0.93 : 0.07, shY - 0.05, 0.008);
    A(bzStrang([p, [s * 0.155, shY + 0.075, 0.06], [s * 0.15, shY + 0.08, -0.05], [s * 0.09, shY - 0.1, -0.185], [-s * 0.06, hipY + 0.17, -0.18]], 0.021, 0.008, (t) => [0, Math.sin(Math.PI * Math.min(1, t * 1.5)) + 0.1, t < 0.45 ? 1 : -1], { n: 4, m: 10, f: bzHell(C.schuerze, 0.62) }), null);
    A(ball(0), C.rand, { p: [p[0], p[1], p[2] + 0.01], s: 0.02, shine: 1 });
  }
  // Nahtstiche, Tasche, Flicken
  for (let k = 0; k < 7; k++) for (const u of [0.13, 0.87]) A(gmQ(0.008, 0.018, 0.005), '#d9b98a', { p: S(u, shY - 0.1 - k * 0.085, 0.006), r: [0, (u * 2 - 1) * 0.9, 0], mat: 'face' });
  const Ta = S(0.72, hipY - 0.06, 0.012);
  A(bzFlaeche(4, 3, (u, v) => S(0.58 + u * 0.27, hipY - 0.005 - v * 0.115, 0.016 + 0.006 * Math.sin(u * 3.14)), { kante: 0.4, f: (u, v, i, j) => bzHell(C.schuerze, j ? 0.84 : 0.62), innen: '#2a1a12' }), null);
  A(gmQ(0.012, 0.13, 0.012), '#8d96a2', { p: [Ta[0] - 0.02, Ta[1] + 0.055, Ta[2]], r: [0, 0, 0.12], shine: 1 });
  A(gmQ(0.032, 0.03, 0.014), '#8d96a2', { p: [Ta[0] - 0.028, Ta[1] + 0.125, Ta[2]], r: [0, 0, 0.12], shine: 1, mat: 'face' });
  A(bzFlaeche(2, 2, (u, v) => S(0.2 + u * 0.18, hipY + 0.09 - v * 0.085, 0.008), { f: bzHell(C.schuerze, 1.25) }), null, { mat: 'face' });
  for (const [u, y, r0] of [[0.42, hipY - 0.2, 0.022], [0.3, hipY - 0.13, 0.013], [0.66, hipY - 0.24, 0.016], [0.55, shY - 0.2, 0.013]].slice(0, 2 + Math.min(2, st))) {
    const p = S(u, y, 0.005);
    const M = bzOrt(p, [0.1, (u * 2 - 1) * 0.9, 0]);
    A(gmScheibe(), '#ff7a2a', { m: M.clone().multiply(bzOrt([0, 0, 0], [Math.PI / 2, 0, 0], r0 * 1.25)), mat: 'glow' });
    A(gmScheibe(), '#1d120e', { m: M.clone().multiply(bzOrt([0, 0, 0.007], [Math.PI / 2, 0.4, 0], r0)), mat: 'face' });
  }
  // --- Gürtel aus Seil mit Zange und Hammer
  A(bzStrang(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * 6.283; const p = L(hipY + 0.05 + 0.006 * Math.sin(a * 3), a, 1, 0.012); return p; }), 0.018, 0.016, [0, 1, 0], { n: 5, m: 22, f: (t, i) => ((Math.round(t * 22) + i) % 2 ? '#c9a873' : '#94733f') }), null);
  const Z = bzAn(b, BH.hips, bzOrt([0.255, hipY - 0.02, 0.05], [0.1, 0.2, 0.08]));
  for (const s of [-1, 1]) Z(bzStrang([[0, 0.09, s * 0.03], [0, 0.0, s * 0.006], [0, -0.1, s * -0.024], [0, -0.21, s * -0.01]], 0.008, 0.009, [1, 0, 0], { n: 4, m: 5, f: C.eisen === '#e0a838' ? C.eisen : '#77797f' }), null, { shine: 0.8 });
  const Ha = bzAn(b, BH.hips, bzOrt([-0.258, hipY - 0.03, 0.03], [-0.12, 0, -0.06]));
  Ha(gmQ(0.024, 0.24, 0.024), '#8a6238', { p: [0, -0.06, 0] });
  Ha(gmQ(0.05, 0.058, 0.12), '#77797f', { p: [0, 0.07, 0], shine: 0.8 });

  // --- Kopf
  bzGesicht(K, { haut: C.haut, wange: '#c0603c', nase: 1.2, nb: 1.6, mundlos: true, kiefer: 1.1, dunkel: (v) => 0.72 + 0.28 * bzGlatt(0.1, 0.45, v) });
  for (const s of [-1, 1]) K(bzStrang([[s * 0.94, 0.1, 0.02], [s * 1.08, 0.0, -0.06], [s * 0.98, -0.22, 0.0]], 0.09, 0.05, [0, 0, 1], { n: 5, m: 3, f: C.haut }), null, { mat: 'face' });
  if (st === 1) for (const [x, y, w] of [[0.5, -0.24, 0.5], [-0.36, 0.42, -0.3], [-0.55, -0.3, 0.9]]) K(gmQ(0.3, 0.08, 0.02), '#4a3024', { p: [x, y, 0.93 - Math.abs(x) * 0.28], r: [0, x * 0.9, w], mat: 'face' });
  // Bart: dicke Locken in zwei Lagen, dazwischen Zotteln, die Spitzen glühen
  const glutBart = st >= 5;
  const Bt = glutBart ? bzAn(b, BH.wingL, bzOrt(hc, [0, 0, 0], hr)) : K;
  const mat = glutBart ? { mat: 'glow' } : {};
  for (const [n, y0, z0, w, l, d] of [[7, -0.52, 0.72, 0.84, 1.05, 0.2], [5, -0.74, 0.98, 0.56, 1.2, 0.21]]) for (let i = 0; i < n; i++) {
    const q = (i / (n - 1)) * 2 - 1;
    const z = bzZufall(i * 3.3 + n);
    const x = q * w;
    const y = y0 + 0.3 * q * q;
    const h = l * (0.82 + 0.3 * z) * (1 - 0.25 * q * q);
    const k = (z - 0.5) * 0.22;
    Bt(bzStrang([[x, y, z0 - 0.5 * q * q], [x * 1.16 + k, y - h * 0.42, z0 + 0.2 - 0.5 * q * q], [x * 1.12 - k, y - h * 0.78, z0 + 0.22 - 0.42 * q * q], [x * 1.02 + k * 1.4, y - h, z0 + 0.1 - 0.3 * q * q]], (t2) => d * (1 - 0.86 * t2 * t2), (t2) => d * 0.72 * (1 - 0.8 * t2 * t2), [0, 0, 1], { n: 4, m: 5, eck: 1, kante: 0.4, f: (t2, j2) => (glutBart ? bzMix(j2 % 2 ? '#d8431a' : '#ff8a24', '#fff0a0', t2 * 0.9) : bzMix(bzHell(C.bart, [1.12, 0.92, 0.7, 0.86][j2 % 4] * (0.88 + 0.2 * z)), C.spitze, bzGlatt(0.72, 1, t2))) }), null, mat);
  }
  K(bzStrang([[-0.92, 0.05, 0.12], [-0.8, -0.5, 0.52], [-0.42, -0.86, 0.86], [0, -0.96, 0.98], [0.42, -0.86, 0.86], [0.8, -0.5, 0.52], [0.92, 0.05, 0.12]], (t) => 0.13 + 0.16 * Math.sin(Math.PI * t), 0.14, [0, 0, 1], { n: 5, m: 12, f: bzHell(glutBart ? '#8a2410' : C.bart, 0.66) }), null);
  if (st < 3) {
    for (const s of [-1, 1]) K(bzStrang([[s * 0.02, -0.46, 1.12], [s * 0.3, -0.5, 1.05], [s * 0.62, -0.7, 0.86], [s * 0.78, -0.62, 0.72]], (t) => 0.12 * Math.sin(Math.PI * (0.25 + 0.7 * t)) + 0.012, 0.09, [0, 0, 1], { n: 5, m: 6, f: (t, i) => bzMix(bzHell(C.bart, i % 2 ? 1.1 : 0.85), C.spitze, bzGlatt(0.75, 1, t)) }), null);
    // geflochtene Bartzöpfe mit Eisenring (Stufe 2)
    if (st === 2) for (const s of [-1, 1]) {
      K(bzStrang([[s * 0.3, -1.05, 1.05], [s * 0.42, -1.6, 1.28], [s * 0.36, -2.15, 1.22]], (t) => 0.15 - 0.07 * t, 0.12, [0, 0, 1], { n: 6, m: 6, f: (t, i) => bzMix(bzHell(C.bart, (Math.round(t * 6) + i) % 2 ? 1.15 : 0.8), C.spitze, bzGlatt(0.7, 1, t)) }), null);
      K(cyl3(0.12, 0.12, 0.11, 7), C.rand, { p: [s * 0.4, -1.78, 1.27], shine: 1 });
    }
    // Lederkappe mit Naht und Ohrenklappen
    const kap = [[0.02, 1.13], [0.5, 1.05], [0.86, 0.78], [1.02, 0.44], [1.05, 0.26]];
    const leder = st === 1 ? '#6b4a30' : '#4a3226';
    K(bzFlaeche(14, 4, (u, v) => { const [q, y] = kap[Math.round(v * 4)]; const a = u * 6.283; return [Math.sin(a) * q * (1 + 0.03 * Math.sin(a * 4)), y - 0.06 * Math.max(0, -Math.cos(a)) * v * 2, Math.cos(a) * q * 1.03]; }, { zu: true, kante: 0.35, f: (u, v, i, j) => (j === 3 ? bzHell(leder, 0.7) : i % 4 === 1 ? bzHell(leder, 0.84) : bzZufall(i * 7 + j) > 0.85 ? '#2e2019' : leder) }), null);
    for (const s of [-1, 1]) K(bzFlaeche(3, 3, (u, v) => [s * (1.02 + 0.06 * Math.sin(v * 3) + 0.05), 0.34 - v * 0.82, 0.32 - u * 0.62 * (1 - 0.35 * v)], { um: s > 0 ? false : true, innen: '#2e2019', f: bzHell(leder, 0.92) }), null);
    // Schweißbrille: auf der Stirn (Stufe 1) oder vor den Augen, dann glühen die Gläser
    const yb = st === 1 ? 0.52 : 0.0;
    const zb = st === 1 ? 0.88 : 0.94;
    if (st === 1) for (const s of [-1, 1]) { bzAuge(K, s, { iris: '#7a4a1e', w: 0.05 }); bzBraue(K, s, C.bart, { zorn: true, d: 0.13 }); }
    K(bzStrang(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 6.283; return [Math.sin(a) * 1.07, yb - 0.02 - 0.1 * (1 - Math.cos(a)) * (st === 1 ? 0.6 : -0.3), Math.cos(a) * 1.05 - 0.02]; }), 0.075, 0.03, (t) => [Math.sin(t * 6.283), 0, Math.cos(t * 6.283)], { n: 4, m: 14, f: '#3a2418' }), null, { mat: 'face' });
    for (const s of [-1, 1]) {
      const M = bzOrt([s * 0.38, yb, zb], [st === 1 ? -0.42 : 0, s * 0.34, 0]);
      const Br = (g, f, o) => K(g, f, Object.assign({}, o, { m: M.clone().multiply(bzOrt(o.p || [0, 0, 0], o.r || [0, 0, 0], o.s || 1)), p: undefined, r: undefined, s: undefined }));
      Br(cyl3(0.29, 0.33, 0.24, 11), '#8a6a3a', { p: [0, 0, 0.06], r: [Math.PI / 2, 0, 0], shine: 1 });
      Br(cyl3(0.235, 0.235, 0.04, 11), st === 1 ? '#3b5a4a' : '#ff9a2c', { p: [0, 0, 0.19], r: [Math.PI / 2, 0, 0], mat: st === 1 ? 'face' : 'glow', shine: 1 });
      Br(gmQ(0.12, 0.04, 0.02), st === 1 ? '#a8d0bc' : '#fff0b0', { p: [-0.05, 0.08, 0.215], r: [0, 0, 0.6], mat: st === 1 ? 'face' : 'glow' });
      for (let k = 0; k < 4; k++) Br(ball(0), '#d8b878', { p: [Math.sin(k * 1.57 + 0.78) * 0.29, Math.cos(k * 1.57 + 0.78) * 0.29, 0.17], s: 0.035, mat: 'face', shine: 1 });
    }
    K(gmQ(0.16, 0.06, 0.08), '#6b4a30', { p: [0, yb, zb + 0.14], mat: 'face' });
  }
  if (st === 3 || st === 4) {
    // Schweißmaske aus Eisen (Stufe 3): gewölbt, genietet, zwei glühende Schlitze; Stufe 4 mit Ofengitter und Hörnern
    const E = C.eisen;
    const kal = [[0.02, 1.2], [0.52, 1.12], [0.9, 0.84], [1.08, 0.46], [1.12, 0.2]];
    K(bzFlaeche(16, 4, (u, v) => { const [q, y] = kal[Math.round(v * 4)]; const a = u * 6.283; return [Math.sin(a) * q, y - 0.3 * Math.max(0, -Math.cos(a)) * v, Math.cos(a) * q * 1.04]; }, { zu: true, kante: 0.45, ton: 0.06, innen: '#201c1c', f: (u, v, i, j) => (j === 3 ? C.rand : bzZufall(i * 4.7 + j * 3) > 0.86 ? '#7a4a34' : bzHell(E, i % 4 === 1 ? 0.84 : 1)) }), null, { shine: 1 });
    K(bzFlaeche(10, 6, (u, v) => { const a = (u * 2 - 1) * 1.45; const y = [0.42, 0.16, 0.0, -0.14, -0.44, -0.66, -0.8][Math.round(v * 6)]; const q = [1.12, 1.17, 1.18, 1.18, 1.16, 1.06, 0.92][Math.round(v * 6)]; return [Math.sin(a) * q, y + 0.12 * Math.abs(Math.sin(a)) * (v > 0.6 ? 1 : 0), Math.cos(a) * q * 1.05 + 0.1 * Math.exp(-a * a * 5)]; }, { kante: 0.5, ton: 0.06, innen: '#201c1c', f: (u, v, i, j) => (j === 0 || j === 5 ? C.rand : bzZufall(i * 6.1 + j * 2.7) > 0.85 ? '#7a4a34' : bzHell(E, i === 4 || i === 5 ? 1.18 : 0.98)) }), null, { shine: 1 });
    for (const s of [-1, 1]) {
      K(gmQ(0.46, 0.17, 0.05), '#140c0a', { p: [s * 0.42, 0.03, 1.2], r: [0, s * 0.42, s * 0.14], mat: 'face' });
      K(gmQ(0.37, 0.085, 0.04), '#ffa030', { p: [s * 0.42, 0.03, 1.23], r: [0, s * 0.42, s * 0.14], mat: 'glow' });
      K(gmQ(0.17, 0.045, 0.04), '#fff0b0', { p: [s * 0.38, 0.03, 1.255], r: [0, s * 0.42, s * 0.14], mat: 'glow' });
      K(cyl3(0.16, 0.16, 0.1, 8), C.rand, { p: [s * 1.12, 0.12, 0.18], r: [0, 0, Math.PI / 2], shine: 1 });
      for (const y of [0.28, -0.3, -0.52]) K(ball(0), '#c9b08a', { p: [s * 0.86, y, 0.78], s: 0.05, mat: 'face', shine: 1 });
    }
    // Atemgitter
    for (let k = 0; k < 4; k++) K(gmQ(0.05, 0.24, 0.05), st === 4 ? '#ff8a2a' : '#140c0a', { p: [-0.21 + k * 0.14, -0.42, 1.3 - Math.abs(k - 1.5) * 0.03], mat: st === 4 ? 'glow' : 'face' });
    if (st === 4) {
      for (const s of [-1, 1]) K(bzStrang([[s * 0.82, 0.62, 0.1], [s * 1.35, 0.78, 0.12], [s * 1.7, 1.22, 0.28], [s * 1.58, 1.72, 0.55]], (t) => 0.21 * (1 - 0.88 * t), (t) => 0.21 * (1 - 0.88 * t), [0, 0, 1], { n: 6, m: 8, kante: 0.5, f: (t, i) => (t > 0.86 ? '#ff8a2a' : bzHell(bzMix('#d8c7a4', '#5a4032', bzGlatt(0.35, 0.9, t)), Math.round(t * 8) % 2 ? 1 : 0.84)) }), null);
      K(gmQ(0.1, 0.62, 0.2), C.rand, { p: [0, 0.98, 0.42], r: [-0.72, 0, 0], shine: 1 });
    } else bzKratzer(K, [[[0.5, 0.36, 1.02], [0.74, 0.3, 0.88]], [[-0.7, -0.24, 0.96], [-0.5, -0.36, 1.06]]], '#a7adb8', 0.02);
  }
  if (st >= 5) {
    // goldene Flammenmaske: strenges Gesicht aus Blech, Flammenkrone, Bart aus Feuer
    const E = C.eisen;
    const kal = [[0.02, 1.18], [0.52, 1.1], [0.9, 0.84], [1.08, 0.46], [1.12, 0.14], [1.08, -0.3]];
    K(bzFlaeche(16, 5, (u, v) => { const [q, y] = kal[Math.round(v * 5)]; const a = u * 6.283; return [Math.sin(a) * q, y + 0.34 * Math.max(0, Math.cos(a)) * bzGlatt(0.6, 1, v), Math.cos(a) * q * 1.03]; }, { zu: true, kante: 0.45, ton: 0.03, innen: '#5a3d14', f: (u, v, i, j) => (j === 4 ? C.rand : bzHell(E, i % 4 === 1 ? 0.84 : 1)) }), null, { shine: 1 });
    K(bzFlaeche(10, 5, (u, v) => { const k = u * 2 - 1; const a = k * 1.4; const y = [0.5, 0.2, 0.02, -0.2, -0.46, -0.62][Math.round(v * 5)]; const q = [1.1, 1.17, 1.13, 1.16, 1.1, 1.0][Math.round(v * 5)]; const nas = Math.exp(-a * a * 26) * [0, 0.12, 0.16, 0.26, 0.05, 0][Math.round(v * 5)]; return [Math.sin(a) * q, y + 0.13 * Math.abs(Math.sin(a)) * (v < 0.3 ? 1 : 0.5), Math.cos(a) * q * 1.05 + nas]; }, { kante: 0.5, ton: 0.03, innen: '#5a3d14', f: (u, v, i, j) => (j === 0 ? C.rand : bzHell(E, i === 4 || i === 5 ? 1.16 : 0.95)) }), null, { shine: 1 });
    for (const s of [-1, 1]) {
      K(gmQ(0.44, 0.18, 0.05), '#2a0f08', { p: [s * 0.42, 0.08, 1.15], r: [0, s * 0.42, s * 0.24], mat: 'face' });
      K(gmQ(0.35, 0.1, 0.04), '#ffb63a', { p: [s * 0.42, 0.08, 1.18], r: [0, s * 0.42, s * 0.24], mat: 'glow' });
      K(gmQ(0.16, 0.05, 0.04), '#fff6cc', { p: [s * 0.37, 0.075, 1.205], r: [0, s * 0.42, s * 0.24], mat: 'glow' });
      K(bzStrang([[s * 0.1, 0.22, 1.24], [s * 0.42, 0.4, 1.14], [s * 0.86, 0.62, 0.82], [s * 1.12, 0.98, 0.6]], (t) => 0.1 * (1 - 0.8 * t), 0.06, [0, 0, 1], { n: 4, m: 6, f: C.rand }), null, { shine: 1 });
      K(cyl3(0.17, 0.17, 0.1, 8), C.rand, { p: [s * 1.12, 0.04, 0.06], r: [0, 0, Math.PI / 2], shine: 1 });
    }
    const Kr = bzAn(b, BH.wingR);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283 + 0.39; const g = k % 2 ? 0.8 : 1.1; Kr(bzFlamme(0.23 * g, 0.05, k % 2 ? 1 : -1), null, { p: [Math.sin(a) * 0.125, hc[1] + hr * 0.7, hc[2] + Math.cos(a) * 0.12], r: [Math.cos(a) * 0.22, a, -Math.sin(a) * 0.25], mat: 'glow' }); }
    Kr(bzFlamme(0.32, 0.075, 1), null, { p: [0, hc[1] + hr * 0.95, hc[2] - 0.01], mat: 'glow' });
  }

  // --- Schulterstück: ab Stufe 3 nur links (aus Kesselblech), ab Stufe 4 beide
  if (st >= 3) {
    bzSchulter(b, G, 1, { f: C.eisen, rand: C.rand, n: 3, g: 1.24, niete: '#d8c8a8' });
    if (st >= 4) bzSchulter(b, G, -1, { f: C.eisen, rand: C.rand, n: 3, g: 1.24, niete: '#d8c8a8' });
    else A(bzStrang([[0.2, shY + 0.02, 0.12], [0.02, shY - 0.07, 0.19], [-0.2, hipY + 0.2, 0.16], [-0.25, hipY + 0.12, 0.02]], 0.02, 0.008, [0, 0.2, 1], { n: 4, m: 7, f: '#3a2418' }), null);
  }
  // glühende Armreife
  for (const s of [-1, 1]) {
    const R = bzAn(b, s > 0 ? BH.armL : BH.armR);
    const y = shY - 0.4 * G.armLen;
    R(torus3(0.083, 0.014, Math.PI * 2, 4, 12), C.eisen, { p: [s * G.shX, y, 0.002], r: [Math.PI / 2, 0, 0], shine: 1 });
    if (st >= 2) R(torus3(0.084, 0.008, Math.PI * 2, 4, 12), '#ff8a2a', { p: [s * G.shX, y - 0.018, 0.002], r: [Math.PI / 2, 0, 0], mat: 'glow' });
  }
  if (st >= 4) {
    // Ofentür auf der Brust: hinter dem Gitter glüht es
    const M = bzOrt(S(0.5, shY - 0.155, 0.018), [-0.06, 0, 0]);
    A(gmQ(0.17, 0.15, 0.03), C.eisen, { parent: M, shine: 1 });
    A(gmQ(0.13, 0.11, 0.02), '#ff8a24', { parent: M, p: [0, 0, 0.012], mat: 'glow' });
    A(gmQ(0.08, 0.05, 0.02), '#ffe08a', { parent: M, p: [0, -0.02, 0.0135], mat: 'glow' });
    for (let k = 0; k < 4; k++) A(gmQ(0.012, 0.125, 0.014), bzHell(C.eisen, 0.7), { parent: M, p: [-0.048 + k * 0.032, 0, 0.024], mat: 'face', shine: 1 });
    for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) A(ball(0), C.rand, { parent: M, p: [x * 0.074, y * 0.064, 0.018], s: 0.012, mat: 'face', shine: 1 });
  }

  // --- Kiepe: eiserner Korb voll glühender Kohlen auf dem Rücken, mit Ofenrohr
  if (st >= 2) {
    const M = bzOrt([0, shY - 0.1, -0.29 - bauch * 0.4], [0.12, 0, 0]);
    const B = bzAn(b, BH.chest, M);
    const E = C.eisen;
    const rx = 0.15 + st * 0.006;
    const kr = [[0.12, 1.0], [0.05, 0.95], [-0.05, 0.9], [-0.15, 0.82], [-0.17, 0.4], [-0.172, 0]];
    const kp = (y, a, d) => { let q = 0; while (q < 2 && y < kr[q + 1][0]) q++; const [y0, k0] = kr[q]; const [y1, k1] = kr[q + 1]; const k = k0 + (k1 - k0) * Math.max(0, Math.min(1, (y0 - y) / (y0 - y1))); return [Math.sin(a) * (rx * k + d), y, Math.cos(a) * (rx * 0.78 * k + d)]; };
    B(bzFlaeche(10, 5, (u, v) => { const [y, k] = kr[Math.round(v * 5)]; const a = u * 6.283; return [Math.sin(a) * rx * k, y, Math.cos(a) * rx * 0.78 * k]; }, { zu: true, ton: 0, innen: '#2a120c', f: (u, v, i, j) => (j > 2 ? '#2a1a16' : ['#ff7a24', '#c8421a', '#ffae3c', '#8f2a14', '#ff8f2c'][Math.floor(bzZufall(i * 3.7 + j * 5.9) * 5)]) }), null, { mat: 'glow' });
    for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283 + 0.1; B(bzStrang([kp(0.135, a, 0.012), kp(0.03, a, 0.012), kp(-0.07, a, 0.012), kp(-0.155, a, 0.008)], 0.0165, 0.007, [Math.sin(a), 0, Math.cos(a)], { n: 4, m: 3, f: bzHell(E, k % 2 ? 0.82 : 1.05) }), null, { shine: 0.8 }); }
    for (const [y, h, f] of [[0.128, 0.017, C.rand], [0.0, 0.013, E], [-0.145, 0.018, C.rand]]) B(bzFlaeche(12, 2, (u, v) => kp(y + h * (1 - 2 * v), u * 6.283, 0.021), { zu: true, kante: 0.5, innen: y > 0.1 ? bzHell(f, 0.5) : null, f: (u, v, i, j) => bzHell(f, j ? 0.78 : 1) }), null, { shine: 0.8 });
    const Fl = bzAn(b, BH.tail);
    const q = new THREE.Vector3();
    [[0, 0.02, 0.06], [0.07, 0.03, 0.05], [-0.07, 0.02, 0.055], [0.03, 0.06, 0.05], [-0.035, 0.055, 0.045], [0, -0.05, 0.05], [0.09, -0.03, 0.04], [-0.09, -0.04, 0.042]].forEach(([x, z, r0], i) => B(bzKohle(i % 4), null, { p: [x, 0.115 + r0 * 0.35, z], s: r0, r: [i, i * 2, 0], mat: 'glow' }));
    [[0, 0.02, 0.2, 0.045], [0.062, -0.02, 0.14, 0.036], [-0.062, 0.03, 0.15, 0.036], [0.03, -0.05, 0.11, 0.03], [-0.045, -0.045, 0.12, 0.03]].slice(0, 2 + Math.min(3, st - 1)).forEach(([x, z, h, r0], i) => {
      q.set(x, 0.13, z).applyMatrix4(M);
      Fl(bzFlamme(h * (0.8 + st * 0.09), r0, i % 2 ? 1.2 : -1.2), null, { p: [q.x, q.y, q.z], mat: 'glow' });
    });
    if (st >= 3) {
      B(bzStrang([[rx * 0.86, -0.08, -0.03], [rx * 1.12, 0.05, -0.04], [rx * 1.1, 0.26, -0.05], [rx * 1.16, 0.34, -0.06]], 0.028, 0.028, [0, 0, 1], { n: 7, m: 6, f: (t, i) => bzHell(E, Math.round(t * 6) % 2 ? 1.05 : 0.82) }), null, { shine: 0.8 });
      B(cyl3(0.045, 0.036, 0.024, 8), C.rand, { p: [rx * 1.17, 0.37, -0.065], shine: 1 });
      B(cyl3(0.012, 0.05, 0.04, 8), E, { p: [rx * 1.17, 0.42, -0.065], shine: 1 });
    }
  }
  // --- Umhang ab Stufe 4: verkohlter Rand, der noch glimmt
  if (st >= 4) {
    bzUmhang(b, G, F, { f: st === 5 ? '#8f2016' : '#57211a', innen: '#2a100c', y1: 0.16, zack: 0.05, wirr: 0.06, breit: 2.2, muster: (u, v, i, j) => (j === 8 ? '#1d1210' : j === 7 ? [bzHell('#1d1210', 1), bzHell(st === 5 ? '#8f2016' : '#57211a', 0.8)] : bzHell(st === 5 ? '#8f2016' : '#57211a', i % 2 ? 0.82 : 1)) });
  }

  // --- Schürhaken in der rechten Faust
  const H = bzAn(b, BH.handR, bzOrt([-G.shX, shY - G.armLen, 0]));
  const zz = 0.078;
  H(bzStrang([[0, -0.24, zz], [0.004, 0.2, zz], [0, 0.72, zz]], 0.0135, 0.0135, [0, 0, 1], { n: 5, m: 4, f: (t) => bzMix('#5a5c64', '#ff6a1c', bzGlatt(0.72, 1, t)) }), null, { shine: 0.8 });
  H(bzStrang([[0, -0.13, zz], [0, 0.1, zz]], 0.021, 0.021, [0, 0, 1], { n: 6, m: 5, f: (t, i) => bzHell('#7a4c2a', Math.round(t * 5) % 2 ? 1 : 0.78) }), null);
  H(torus3(0.03, 0.008, Math.PI * 2, 4, 9), C.rand, { p: [0, -0.265, zz], shine: 1 });
  H(bzStrang([[0, 0.7, zz], [0, 0.82, zz], [0, 0.87, zz + 0.05], [0, 0.82, zz + 0.115]], (t) => 0.017 * (1 - 0.6 * t), (t) => 0.017 * (1 - 0.6 * t), [1, 0, 0], { n: 5, m: 7, f: (t) => bzMix('#ff7a24', '#ffe08a', t) }), null, { mat: 'glow' });
  H(bzStrang([[0, 0.8, zz], [0, 0.94, zz - 0.005]], (t) => 0.016 * (1 - 0.9 * t), (t) => 0.016 * (1 - 0.9 * t), [1, 0, 0], { n: 5, m: 2, f: '#ffc24a' }), null, { mat: 'glow' });
  bzGewichte(b, G);
  return { rig: G.rig, joints: G.J, shX: G.shX, shY: G.shY, hipY, hc, hr, height: 1.55, zusatz: 'glut' };
}
