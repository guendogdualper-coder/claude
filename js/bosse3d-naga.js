'use strict';
// Naga-Bosse (seit 16.79): Vritra, Moormutter Veyla, Vethra, Naga-Königin Sseth und Maelis. Der Leib ist ein Stück von der
// Schwanzspitze bis zum Hals: am Boden breit und schwer aufliegend, vorn hebt er sich im Bogen, dreht sich dabei mit dem
// Bauch nach vorn und geht ohne Absatz in Hüfte und Taille über. Bauchschilder mit Stufen, Rautenmuster und Rückenkamm
// folgen der Kurve. Gesicht, Hände, Schmuck und Stoffe kommen aus js/bosse3d-koerper.js und js/bosse3d-gewand.js: Diese
// Hilfen rechnen mit den Knochen der Zweibeiner (BB3), bnaNr3 setzt sie auf das Skelett der Nagas (BN3) um.
// Vorher: senkrechtes Rohr mit aufgestecktem Oberkörper, Rauten und Kamm aus Klötzchen, Kugelkopf.

const BNA_NR3 = { 0: 0, 1: 9, 2: 10, 3: 11, 4: 12, 5: 13, 6: 14, 7: 15, 8: 16, 9: 17, 10: 18, 11: 19, 12: 20, 22: 21, 23: 21, 24: 22, 25: 22, 26: 11, 27: 9, 28: 23, 29: 24 };
function bnaNr3(A) {
  const f = (geo, col, o = {}) => {
    const si = geo.attributes.skinIndex;
    if (si) {
      let g = geo.userData.bnaNr;
      if (!g) {
        g = new THREE.BufferGeometry();
        for (const k in geo.attributes) g.setAttribute(k, k === 'skinIndex' ? new THREE.Float32BufferAttribute(Array.from(si.array, (v) => BNA_NR3[v] || 0), 4) : geo.attributes[k]);
        g.setIndex(geo.index);
        g.userData = Object.assign({}, geo.userData);
        geo.userData.bnaNr = g;
      }
      geo = g;
    }
    return A(geo, col, o.bone == null ? o : Object.assign({}, o, { bone: BNA_NR3[o.bone] || 0 }));
  };
  f.b = A.b;
  return f;
}

// Weg des Leibs von der Schwanzspitze bis zum Hals: [x, y, z, halbe Breite, Bauch, Rücken]. Am Boden halb um den
// Körper gelegt, die Spitze vorn; ab y 0,9 die Maße des Oberkörpers
const BNA_WEG3 = [
  [0.4, 0.02, 0.86, 0.006, 0.005, 0.006], [0.56, 0.032, 0.68, 0.028, 0.022, 0.028], [0.74, 0.05, 0.42, 0.052, 0.042, 0.052], [0.88, 0.07, 0.1, 0.078, 0.062, 0.078], [0.93, 0.088, -0.26, 0.102, 0.08, 0.102], [0.84, 0.104, -0.62, 0.124, 0.096, 0.124],
  [0.6, 0.12, -0.93, 0.144, 0.112, 0.144], [0.25, 0.134, -1.12, 0.163, 0.126, 0.163], [-0.13, 0.148, -1.14, 0.18, 0.14, 0.18], [-0.47, 0.16, -0.98, 0.195, 0.152, 0.195], [-0.68, 0.172, -0.67, 0.208, 0.164, 0.208], [-0.7, 0.182, -0.3, 0.218, 0.174, 0.216],
  [-0.53, 0.2, 0.02, 0.224, 0.188, 0.22], [-0.27, 0.272, 0.21, 0.222, 0.2, 0.216], [-0.07, 0.42, 0.262, 0.212, 0.198, 0.205], [0, 0.61, 0.215, 0.2, 0.188, 0.19], [0, 0.79, 0.125, 0.194, 0.176, 0.178], [0, 0.95, 0.045, 0.2, 0.166, 0.17],
  [0, 1.08, 0.005, 0.202, 0.156, 0.162], [0, 1.18, 0.004, 0.182, 0.14, 0.144], [0, 1.28, 0.012, 0.152, 0.12, 0.118], [0, 1.38, 0.021, 0.148, 0.114, 0.106], [0, 1.5, 0.03, 0.174, 0.138, 0.116], [0, 1.62, 0.036, 0.198, 0.138, 0.127], [0, 1.72, 0.036, 0.2, 0.108, 0.119], [0, 1.8, 0.037, 0.155, 0.084, 0.095], [0, 1.87, 0.041, 0.082, 0.067, 0.071]
];
// Maße des Oberkörpers für Schmuck und Mieder (bkoStuetz3)
const BNA_REIHEN3 = BNA_WEG3.slice(17).map((p) => [p[1], p[2], p[3], p[4], p[5]]);
let _bnaW = null;
function bnaWeg3() { return _bnaW || (_bnaW = bnaWegAus3(BNA_WEG3, BS_NAGA_J3)); }
// Weg aus einer Tabelle W wie BNA_WEG3 und den Gelenkmaßen J; eigen(Weg): eigene Gewichte (mobs3d-nagas.js)
function bnaWegAus3(W, J, eigen) {
  const n = W.length, K = new THREE.CatmullRomCurve3(W.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
  const N = 520, S = new Float32Array(N + 1), P = [], v = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { K.getPoint(i / N, v); P.push([v.x, v.y, v.z]); if (i) S[i] = S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]); }
  const L = S[N], tS = (s) => { let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] > s) b = m; else a = m; } return (a + Math.max(0, Math.min(1, (s - S[a]) / (S[b] - S[a] || 1)))) / N; };
  const nah = (p) => { let k = 0, d = 1e9; P.forEach((q, i) => { const e = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (e < d) { d = e; k = i; } }); return S[k]; };
  const mass = (c, t) => { const f = t * (n - 1), i = Math.min(n - 2, Math.floor(f)), x = f - i, a = W[Math.max(0, i - 1)][c], b = W[i][c], d = W[i + 1][c], e = W[Math.min(n - 1, i + 2)][c]; return b + 0.5 * x * (d - a + x * (2 * a - 5 * b + 4 * d - e + x * (3 * (b - d) + e - a))); };
  const G = J.coil.slice(0, 7).map(nah).concat([nah([0, 1.1, 0]), nah([0, J.waistY, 0.02]), nah([0, J.chestY, 0.03]), nah([0, J.neckY, 0.05])]);
  const kn = [BN3.n0, BN3.n1, BN3.n2, BN3.n3, BN3.n4, BN3.n5, BN3.n6, BN3.n7, BN3.pelvis, BN3.spine, BN3.chest, BN3.neck];
  const Q = {
    // sBo … sHo: dort richtet sich der Leib auf
    L, G, tS, sBo: G[5] + 0.1, sHo: G[7] - 0.35,
    s: (y) => nah([0, y, 0.02]),
    // Gewichte nach der Weglänge: in der Mitte eines Glieds trägt es allein, am Gelenk je zur Hälfte
    gew(s) {
      let j = 0;
      while (j < 11 && s > G[j]) j++;
      const a = j ? G[j - 1] : 0, b = j < 11 ? G[j] : L + 0.2, r = Math.max(0, Math.min(1, (s - a) / (b - a)));
      if (r < 0.5) { const q = j ? 0.5 * (1 - hautStufe3(0, 0.5, r)) : 0; return [[kn[j], 1 - q], [kn[Math.max(0, j - 1)], q]]; }
      const q = j < 11 ? 0.5 * hautStufe3(0.5, 1, r) : 0;
      return [[kn[j], 1 - q], [kn[Math.min(11, j + 1)], q]];
    },
    // Ring an der Stelle s: Mitte p, Richtung T (zum Hals), Rücken B, Seite X (+x), Maße, h (0 am Boden … 1 aufrecht)
    ring(s) {
      const t = tS(s), e = 0.004, a = K.getPoint(Math.max(0, t - e)), b = K.getPoint(Math.min(1, t + e)), m = K.getPoint(t), T = bgwNorm3([b.x - a.x, b.y - a.y, b.z - a.z]), h = hautStufe3(Q.sBo, Q.sHo, s);
      const r = [0, 1 - h, -h], q = r[0] * T[0] + r[1] * T[1] + r[2] * T[2], B = bgwNorm3([r[0] - q * T[0], r[1] - q * T[1], r[2] - q * T[2]]);
      return { p: [m.x, m.y, m.z], T, B, X: [B[1] * T[2] - B[2] * T[1], B[2] * T[0] - B[0] * T[2], B[0] * T[1] - B[1] * T[0]], w: Math.max(0.004, mass(3, t)), f: Math.max(0.004, mass(4, t)), k: Math.max(0.004, mass(5, t)), h };
    }
  };
  return eigen ? Object.assign(Q, eigen(Q)) : Q;
}
// Punkt auf dem Leib: f Winkel um den Leib (0 Rückenmitte, ±π Bauch, + = Seite X), hub Abstand zur Haut
function bnaAuf3(R, f, hub = 0) {
  const s = Math.sin(f), c = Math.cos(f), d = c > 0 ? R.k : R.f * (R.h < 1 ? 1 - 0.12 * (1 - R.h) * s * s : 1), n = bgwNorm3([0, 1, 2].map((i) => (R.X[i] * s) / R.w + (R.B[i] * c) / d));
  return { p: [0, 1, 2].map((i) => R.p[i] + R.X[i] * s * R.w + R.B[i] * c * d + n[i] * hub), n };
}
// Leib in einem Stück. C: scale, scaleTop, scaleD, mark, skin, skinTop, bauch. o.flicken: unregelmäßige Flecken statt Rauten;
// moos: Moospolster; W, name, m, ns, shX: eigener Weg, dessen Name, Feinheit und Schulterbreite (mobs3d-nagas.js)
function bnaLeib3(A, id, C, o) {
  const fern = GEO3_LOD < 1, W = o.W || bnaWeg3(), m = o.m || (fern ? 10 : 22), ns = o.ns || (fern ? 40 : 84), shX = o.shX || BS_NAGA_J3.shX;
  const netz = (ns, m, form) => {
    const pos = [], cl = [], si = [], sw = [], ha = [], sh = [], idx = [], c = new THREE.Color();
    const cS = new THREE.Color(C.scale), cT = new THREE.Color(C.scaleTop), cD = new THREE.Color(C.scaleD), cM = new THREE.Color(C.mark), cB = new THREE.Color(C.bauch), cH = new THREE.Color(C.skin), cHt = new THREE.Color(C.skinTop), cR = new THREE.Color(darker(C.bauch, 0.45));
    const sB = W.s(1.12), sT = W.s(1.42), st = [];
    // Moospolster auf dem Rücken (o.moos: [dunkel, hell]), leicht erhaben
    const cMo = o.moos ? [new THREE.Color(o.moos[0]), new THREE.Color(o.moos[1])] : null, cX = new THREE.Color();
    const moos = (s, a, w) => hautStufe3(0.53, 0.64, gdrRausch3(s * 3.4 + 11, a * 1.4 + 20, 7) * 0.66 + 0.34 * gdrRausch3(s * 13, a * 5, 9)) * hautStufe3(1.7, 1.1, w) * hautStufe3(0.35, 0.7, s);
    for (let j = 0; j < ns; j++) { st.push([(j / ns) * W.L, 0]); if (!form) st.push([((j + 0.8) / ns) * W.L, 1]); }
    st.push([W.L, 0]);
    st.forEach(([s, q]) => {
      const R = W.ring(s), G = W.gew(s), hu = hautStufe3(sB - 0.1, sT, s), dick = Math.min(R.w, R.k), stufe = form || fern ? 0 : 0.05 * dick * q;
      // Raute: Mitte 0 … 1 Rand, längs des Rückens
      const Ld = 0.36, z = s / Ld, rz = Math.abs(2 * (z - Math.floor(z)) - 1), nr = Math.floor(z);
      for (let i = 0; i < m; i++) {
        const f = (i / m) * BGW_TAU, a = f > Math.PI ? f - BGW_TAU : f, w = Math.abs(a), bauch = hautStufe3(1.98, 2.16, w), mo = o.moos && !form ? moos(s, a, w) : 0, P = bnaAuf3(R, a, stufe * bauch + 0.012 * mo);
        pos.push(P.p[0], P.p[1], P.p[2]);
        // Halbe Schultern tragen die Haut am Armansatz mit
        const y = P.p[1], hs = R.h > 0.99 && y > 1.5 ? 0.6 * hautStufe3(0.5, 1, Math.abs(P.p[0]) / shX) * hautStufe3(1.58, 1.74, y) : 0;
        aelPushW3(si, sw, hs > 0 ? G.map(([b, g]) => [b, g * (1 - hs)]).concat([[P.p[0] > 0 ? 23 : 24, hs]]) : G);
        if (form) { cl.push(0, 0, 0); ha.push(0, 0, 0, 255); sh.push(0); continue; }
        const ra = gdrRausch3(P.p[0] * 5, P.p[1] * 5, P.p[2] * 5) - 0.5, ra2 = gdrRausch3(P.p[0] * 14, P.p[1] * 14, P.p[2] * 14) - 0.5;
        c.copy(cD).lerp(cS, hautStufe3(0.1, 0.8, w)).lerp(cT, 0.75 * hautStufe3(0.8, 1.9, w));
        const d = rz * 0.95 + w / 0.98 + 0.28 * ra, fl = o.flicken ? hautStufe3(0.12, -0.3, ra + 0.3 * ra2 + 0.06 * Math.sin(s * 5 + a * 2)) : 0;
        if (o.flicken) c.lerp(cD, 0.75 * fl * (1 - hu)).lerp(cM, 0.5 * (1 - hu) * hautStufe3(0.02, 0.34, ra + 0.35 * ra2) * hautStufe3(1.9, 1.2, w));
        else if (hu < 1) {
          if (d < 1.12) c.lerp(cD, 0.8 * (1 - hu) * hautStufe3(1.14, 1.0, d));
          c.lerp(cM, 0.85 * (1 - hu) * hautStufe3(0.94, 0.8, d) * (0.8 + 0.5 * ra2));
          // kleine Punkte an den Flanken zwischen den Rauten
          c.lerp(cM, 0.55 * (1 - hu) * hautStufe3(0.32, 0.18, Math.hypot((1 - rz) * 0.9, (w - 1.42) * 1.5)) * (nr % 2 ? 1 : 0.6));
        }
        c.lerp(cT, 0.12 + 0.3 * ra2);
        // Oberkörper: Haut vorn und an den Seiten, Schuppen am Rücken
        c.lerp(cH, hu * hautStufe3(0.5, 1.3, w)).lerp(cHt, 0.5 * hu * hautStufe3(0.9, 1.7, w));
        // Bauchschilder: hell, dunkle Fuge unter jeder Stufe
        const bk = bauch * (1 - 0.35 * hautStufe3(sT, sT + 0.3, s));
        c.lerp(cB, 0.92 * bk).lerp(cR, bk * (q || fern ? 0 : 0.62) + 0.55 * (hautStufe3(1.86, 1.98, w) - hautStufe3(2.06, 2.16, w)) * (1 - 0.5 * hu));
        if (mo > 0) c.lerp(cX.copy(cMo[0]).lerp(cMo[1], hautStufe3(-0.25, 0.3, ra2)), 0.9 * mo);
        // am Boden unten dunkler
        c.multiplyScalar((1 - 0.3 * (1 - R.h) * hautStufe3(1.7, 2.5, w)) * (0.95 + 0.1 * ra));
        cl.push(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b));
        ha.push(Math.round(255 * (1 - 0.7 * mo) * (0.9 * (1 - bauch) * (1 - 0.55 * hu * hautStufe3(0.6, 1.3, w)) + 0.12 * bauch)), 0, 0, 255);
        sh.push(Math.round(255 * (0.34 - 0.12 * bauch)));
      }
    });
    const nR = st.length;
    for (let j = 0; j < nR - 1; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + ((i + 1) % m); idx.push(a, b + m, b, a, a + m, b + m); }
    // Schwanzspitze schließen
    const sp = W.ring(0), z = pos.length / 3;
    pos.push(sp.p[0] - sp.T[0] * 2 * sp.w, sp.p[1] - sp.T[1] * 2 * sp.w, sp.p[2] - sp.T[2] * 2 * sp.w);
    cl.push(cl[0], cl[1], cl[2]);
    aelPushW3(si, sw, W.gew(0));
    ha.push(0, 0, 0, 255);
    sh.push(0);
    for (let i = 0; i < m; i++) idx.push((i + 1) % m, z, i);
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
  };
  A(geo3('bna:leib:' + id + ':' + GEO3_LOD, () => netz(ns, m, 0)), null, { ao: 0, noShadow: true });
  if (!fern) A(geo3('bna:leibschatten' + (o.name || ''), () => netz(o.name ? 26 : 38, 8, 1)), '#000000', { mat: 'shadow', ao: 0 });
}
// Kamm auf der Rückenlinie: flache, nach hinten geneigte Zacken, groß am Rücken, klein zur Spitze; o: von, bis (Weglänge), k
// Größe, spitz, breit
function bnaKamm3(A, id, C, o = {}) {
  const W = o.W || bnaWeg3(), fern = GEO3_LOD < 1, von = o.von == null ? 0.7 : o.von, bis = o.bis == null ? W.s(1.5) : o.bis;
  bgwGefieder3(A, 'bna:' + id + ':kamm', (E) => {
    const F = { feather: C.crest, featherTip: C.kammTop || C.mark, featherB: C.crest };
    for (let s = von, i = 0; s < bis; i++) {
      const R = W.ring(s), l = (o.k || 1) * (0.03 + 0.62 * R.k) * (0.9 + 0.2 * bkoZufall3(i + 7)) * (1 - 0.45 * hautStufe3(bis - 0.5, bis, s)) * (o.W ? 1 : 1 - 0.62 * Math.exp(-(((s - 4.95) / 0.36) ** 2))), P = bnaAuf3(R, 0, -0.012);
      bgwFeder3(E, P.p, [R.B[0] - R.T[0] * 0.85, R.B[1] - R.T[1] * 0.85, R.B[2] - R.T[2] * 0.85], R.X, l, l * (o.breit || 0.34) * (fern ? 1.4 : 1), { m: 3, spitz: o.spitz == null ? 0.9 : o.spitz, krumm: 0, seit: 0.18, farbe: bgwFederFarbe3(F, 0.95 + 0.12 * bkoZufall3(i), 0.8, 0.3), gew: () => W.gew(s), haut: 0.3, glanz: 0.35 });
      s += l * (o.dicht || 1) * (fern ? 0.95 : 0.52);
    }
  }, fern ? { mat: 'face' } : {});
}
// Kobrahaube: wächst schmal aus dem Rücken, wird hinter den Schultern breit und schließt über dem Kopf; der Rand wölbt sich
// nach vorn. Vorn Rippen und Querschilder, hinten Schuppen mit der Brillenzeichnung. o: b halbe Breite, rippen, bogen
// (Rand gewellt wie eine Flosse), zeichen (0 keine)
function bnaHaube3(A, id, C, o = {}) {
  const b = o.b || 0.47, y0 = 1.4, y1 = o.y1 || 2.5, n = o.rippen || 9, fe = o.fein || 1, T = [[BN3.hoodL, 0], [BN3.neck, 0], [BN3.head, 0], [BN3.chest, 0], [BN3.spine, 0]];
  const breit = (v) => { const q = Math.max(0, (v - 0.6) / 0.4); return (0.05 + (b - 0.05) * Math.pow(hautStufe3(0.04, 0.64, v), 1.1)) * Math.sqrt(Math.max(0, 1 - 0.975 * q * q)); };
  const rippe = (e, v) => Math.sin(BGW_TAU * n * (v + 0.09 * e * e)), hoehe = (v) => y0 + (y1 - y0) * v;
  const pt = (h) => (u, v) => {
    const e = 2 * u - 1, w = breit(v), k = w / b, be = o.bogen ? 1 - o.bogen * (0.5 - 0.5 * rippe(e, v)) * e * e * hautStufe3(0.2, 0.45, v) : 1, x = e * w * be;
    return [x, hoehe(v) + 0.05 * e * e * k * hautStufe3(0.3, 0.7, v), -0.103 - 0.055 * hautStufe3(0.1, 0.5, v) + 0.17 * hautStufe3(0.66, 1, v) * (1 - 0.4 * e * e) + 0.2 * e * e * k * k - h];
  };
  const gew = (u, v) => {
    const e = 2 * u - 1, y = hoehe(v), h = 0.95 * Math.pow(Math.abs(e), 1.2) * hautStufe3(0.12, 0.46, v), t = hautStufe3(1.72, 1.98, y), k = 0.65 * hautStufe3(1.98, 2.3, y), s = 1 - hautStufe3(1.44, 1.62, y);
    T[0][0] = e > 0 ? BN3.hoodL : BN3.hoodR; T[0][1] = h; T[1][1] = (1 - h) * t * (1 - k); T[2][1] = (1 - h) * t * k; T[3][1] = (1 - h) * (1 - t) * (1 - s); T[4][1] = (1 - h) * (1 - t) * s;
    return T;
  };
  const F = (c) => new THREE.Color(c), cK = F(C.hoodEdge), cD = F(C.scaleD), cB = F(C.bauch), cF = F(darker(C.bauch, 0.5)), cT = F(C.scaleTop);
  // Augenflecken: dunkle Mitte in der Haut, darum ein erhabener Ring (unten)
  const fleck = (x, y, c) => { const d = Math.hypot((x - 0.25) / 0.84, y - 2.15); c.lerp(cD, 0.85 * hautStufe3(0.12, 0.03, d)); };
  const M = { nu: Math.round(28 * fe), nv: Math.round(30 * fe), gew, schatten: 0, dick: 0.012 }, tief = (u, v) => 0.009 * hautStufe3(0.15, 0.6, Math.abs(2 * u - 1)) * hautStufe3(0.15, 0.4, v);
  bgwStoff3(A, 'bna:' + id + ':haube', pt(0), Object.assign({}, M, {
    hin: [0, 2, -1.4], haut: 0.45, glanz: 0.3, col: C.hood, kamm: lighter(C.hood, 0.22), tal: darker(C.hood, 0.42),
    falte: (u, v) => rippe(2 * u - 1, v) * hautStufe3(0.2, 0.42, Math.abs(2 * u - 1)), tief,
    ton: (u, v, f, c) => {
      const e = Math.abs(2 * u - 1);
      c.lerp(cK, 0.85 * hautStufe3(0.5, 1, e) * (0.75 + 0.25 * f) * hautStufe3(0.2, 0.5, v));
      if (o.zeichen !== 0) fleck(e * breit(v), hoehe(v), c);
      // Mitte wie der Bauch: Querschilder
      const m = 1 - hautStufe3(0.17, 0.26, e);
      if (m > 0) c.lerp(cB, 0.85 * m).lerp(cF, 0.6 * m * hautStufe3(0.35, 0.9, Math.sin(BGW_TAU * 13 * v)));
    },
    borte: { col: C.hoodEdge, r: 0.012, unten: 1, seiten: 1, shine: 0.3 }
  }));
  bgwStoff3(A, 'bna:' + id + ':haubenruecken', pt(0.016), Object.assign({}, M, {
    hin: [0, 2, 1.4], haut: 0.95, glanz: 0.3, col: C.scale, kamm: C.scaleTop, tal: C.scaleD,
    falte: (u, v) => -rippe(2 * u - 1, v) * hautStufe3(0.2, 0.42, Math.abs(2 * u - 1)), tief,
    ton: (u, v, f, c) => {
      const e = Math.abs(2 * u - 1);
      c.lerp(cT, 0.7 * hautStufe3(0.1, 0.8, e)).lerp(cK, 0.6 * hautStufe3(0.78, 1, e) * hautStufe3(0.3, 0.5, v)).lerp(cD, 0.55 * (1 - hautStufe3(0.02, 0.2, e)) * hautStufe3(0.1, 0.3, v));
      if (o.zeichen !== 0) fleck(e * breit(v), hoehe(v), c);
    }
  }));
  if (o.zeichen !== 0) for (const s of [-1, 1]) for (const h of GEO3_LOD < 1 ? [0.024] : [0.024, -0.008]) {
    const uv = (z) => { const w = z * BGW_TAU, v = (2.15 + 0.115 * Math.sin(w) - y0) / (y1 - y0); return [0.5 + (0.5 * s * (0.25 + 0.092 * Math.cos(w))) / breit(v), v]; };
    bkoZug3(A, 'bna:' + id + ':ring' + s + h, Array.from({ length: 13 }, (_, i) => pt(h)(...uv(i / 12))), (z) => 0.0105 * (1 + 0.2 * Math.sin(z * 60)), 22, 5, { col: (z) => mixColor(C.mark, lighter(C.mark, 0.3), 0.5 + 0.5 * Math.sin(z * 60)), gew: (z) => gew(...uv(z)), haut: 0.5, shine: 0.3, noShadow: true, mat: 'face' });
  }
  if (GEO3_LOD >= 1) A(geo3('bna:haubenschatten' + b, () => bgwNetz3((u, v) => { const e = 2 * u - 1; return [e * breit(v), hoehe(v), -0.15 + 0.16 * e * e]; }, { nurForm: 1, hin: [0, 2, -1.4], haut: 0, gew }, 8, 8, false)), '#000000', { mat: 'shadow', ao: 0 });
}
// Kobra, die aus der Schulter wächst: pts Weg vom Ansatz bis zum Kopf, blick Richtung des Kopfs; wiegt sich mit der Haube
function bnaKobra3(A, key, sx, pts, blick, C) {
  const fern = GEO3_LOD < 1, hb = sx > 0 ? BN3.hoodL : BN3.hoodR, um = (v) => [[BN3.chest, 1 - 0.75 * v], [hb, 0.75 * v]], K = pts[pts.length - 1], d = bgwNorm3(blick), q = bgwNorm3([d[2], 0, -d[0]]), h = [d[1] * q[2] - d[2] * q[1], d[2] * q[0] - d[0] * q[2], d[0] * q[1] - d[1] * q[0]].map((v) => -v), o3 = h[1] < 0 ? h.map((v) => -v) : h;
  const an = (a, b, c) => [0, 1, 2].map((i) => K[i] + q[i] * a + o3[i] * b + d[i] * c);
  bkoZug3(A, key + ':hals', pts.concat([an(0, 0.012, 0.02)]), (v) => 0.044 * (1 - 0.32 * v), 16, 8, { col: (v, a) => mixColor(C.scaleTop, Math.abs(Math.sin(v * 34)) > 0.8 ? C.mark : C.scale, 0.5 + 0.5 * Math.sin(a)), gew: um, haut: 0.8, shine: 0.3 });
  // gespreizte Haube hinter dem Kopf
  if (!fern) bgwStoff3(A, key + ':kragen', (u, v) => { const e = 2 * u - 1, w = 0.088 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 0.8))), 0.6); return an(e * w, 0.045 - 0.2 * v, -0.016 + 0.03 * e * e - 0.03 * v); }, { nu: 10, nv: 8, hin: an(0, -0.1, -0.6), tief: 0, haut: 0.4, glanz: 0.3, dick: 0.008, col: C.hood, kamm: C.hood, tal: C.hood, innen: C.scale, schatten: 0, mat: 'face', ton: (u, v, f, c) => { const e = Math.abs(2 * u - 1); c.lerp(new THREE.Color(C.hoodEdge), 0.8 * hautStufe3(0.45, 1, e)); if (e < 0.3) c.lerp(new THREE.Color(C.bauch), 0.8 * (Math.sin(v * 50) > 0 ? 1 : 0.55)); }, gew: () => um(1) });
  // Kopf: flacher Keil mit breitem Hinterkopf, Unterkiefer, Augen, Fänge
  bkoZug3(A, key + ':kopf', [an(0, 0.012, -0.03), an(0, 0.02, 0.012), an(0, 0.016, 0.058), an(0, 0.004, 0.098), an(0, 0, 0.112)], [0.02, 0.041, 0.037, 0.024, 0.008], 10, 9, { col: (v, a) => mixColor(C.scaleTop, C.scale, 0.5 + 0.5 * Math.sin(a * 2)), gew: () => um(1), haut: 0.7, shine: 0.35 });
  for (const e of [-1, 1]) {
    A(ball(6), C.eye, { bone: hb, p: an(e * 0.029, 0.031, 0.052), s: [0.009, 0.009, 0.009], mat: 'glow', noShadow: true });
    if (!fern) bsSpike3(A, 0.03, 0.0055, C.tooth, an(e * 0.013, -0.008, 0.086), [o3[0] * -1 + d[0] * 0.25, o3[1] * -1 + d[1] * 0.25, o3[2] * -1 + d[2] * 0.25], { bone: hb, seg: 4, noShadow: true, mat: 'face', haut: 0 });
  }
  if (!fern) bkoZug3(A, key + ':zunge', [an(0, -0.006, 0.1), an(0, -0.012, 0.135), an(0.008, -0.004, 0.165)], (v) => 0.0035 * (1 - 0.6 * v), 5, 4, { col: () => '#a8203a', gew: () => um(1), haut: 0, mat: 'face', noShadow: true });
}
// Dreizack: Schaft längs z durch die Hand G, drei geschwungene Zinken mit Widerhaken
function bnaDreizack3(A, id, G, C) {
  const um = () => [[BN3.haR, 1]], p = (x, y, z) => [G[0] + x, G[1] + y, G[2] + z], me = { gew: um, haut: 0, shine: 1, col: (v, a) => mixColor(C.goldD, C.gold, 0.5 + 0.5 * Math.sin(a + 0.8)) };
  bkoZug3(A, id + ':schaft', [p(0, 0, -0.72), p(0, 0, 0.2), p(0, 0, 1.12)], (v) => 0.022 * (1 + 0.06 * Math.sin(v * 110)) * (v < 0.02 ? 0.5 : 1), 26, 7, { col: (v, a) => mixColor(C.wood, lighter(C.wood, 0.4), 0.5 + 0.5 * Math.sin(a + v * 55)), gew: um, haut: 0, schatten: [3, 4] });
  for (const z of [-0.7, -0.13, 0.13, 1.08]) A(cyl3(1, 1, 1, 12), C.gold, { bone: BN3.haR, p: p(0, 0, z), r: [Math.PI / 2, 0, 0], s: [0.031, 0.03, 0.031], shine: 1, haut: 0, noShadow: true });
  // Zinken: schmaler Hals, dann eine Lanzenspitze
  const spitz = (r) => (v) => r * (v < 0.55 ? 0.72 - 0.2 * v : v < 0.68 ? 0.61 + 0.62 * hautStufe3(0.55, 0.68, v) : 1.23 * Math.pow(Math.max(0, (1 - v) / 0.32), 0.85)) + 0.001;
  bkoZug3(A, id + ':mitte', [p(0, 0, 1.08), p(0, 0, 1.26), p(0, 0, 1.44), p(0, 0, 1.64)], spitz(0.03), 20, 8, Object.assign({ platt: 0.62 }, me, { schatten: [5, 4] }));
  for (const s of [-1, 1]) bkoZug3(A, id + ':zinke' + s, [p(0, 0, 1.13), p(s * 0.07, 0, 1.125), p(s * 0.13, 0, 1.19), p(s * 0.125, 0, 1.31), p(s * 0.135, 0, 1.41), p(s * 0.15, 0, 1.54)], spitz(0.026), 24, 8, Object.assign({}, me, { schatten: [5, 4] }));
  A(ball(10), C.glow, { bone: BN3.haR, p: p(0, 0, 1.13), s: [0.034, 0.03, 0.034], mat: 'glow', noShadow: true });
}
// Rundschild am linken Unterarm: gewölbt, mit Strahlen (o.muschel: Rippen bis zum gewellten Rand)
function bnaSchild3(A, id, m, R, C, o = {}) {
  const N = o.muschel ? 11 : 16, um = () => [[BN3.foL, 1]], cG = new THREE.Color(C.gold), cD = new THREE.Color(C.goldD), cE = new THREE.Color(C.gem2);
  bgwStoff3(A, 'bna:' + id + ':schild', (u, v) => {
    const a = u * BGW_TAU, r = R * v * (o.muschel ? 1 + 0.05 * Math.cos(a * N) * v * v : 1);
    return [m[0] + 0.075 * (1 - v * v) + 0.02, m[1] + Math.cos(a) * r, m[2] + Math.sin(a) * r];
  }, {
    zu: 1, nu: 44, nv: 8, hin: [m[0] - 1, m[1], m[2]], dick: 0.02, haut: 0, glanz: 1, col: C.gold, kamm: C.gold, tal: C.goldD, innen: darker(C.goldD, 0.4),
    falte: (u, v) => (o.muschel ? Math.cos(u * BGW_TAU * N) : Math.pow(Math.abs(Math.cos(u * Math.PI * N)), 6) * 2 - 1) * hautStufe3(0.3, 0.45, v) * (o.muschel ? 1 : 1 - hautStufe3(0.78, 0.84, v)), tief: () => 0.005,
    ton: (u, v, f, c) => { if (v > 0.3 && v < 0.4) c.lerp(cE, 0.85); else if (v > 0.84) c.lerp(cG, 0.7); else c.lerp(cD, 0.3 * (1 - v)); },
    borte: { col: C.gold, r: 0.014, shine: 1 }, gew: um
  });
  bgwBrosche3(A, [m[0] + 0.1, m[1], m[2]], [1, 0, 0], 0.045, { trim: C.goldD, gem: C.glow, gemTop: '#ffffff' }, BN3.foL);
}
// Sichelklinge (längs z, Schneide nach unten): Griff mit Ringen, geschwungenes Blatt, leuchtende Schneide
const BNA_SICHEL3 = (() => {
  // Mittellinie: erst gerade, dann im Bogen nach unten; Breite läuft spitz aus
  const m = [], n = 16;
  let z = 0.1, y = 0, w = 0.12;
  for (let i = 0; i <= n; i++) { const t = i / n; m.push([z, y, 0.046 * (1 + 0.55 * Math.sin(Math.PI * Math.min(1, t * 1.25))) * Math.pow(1 - t, 0.62), w]); w -= 0.05 + 0.16 * t; z += 0.052 * Math.cos(w); y += 0.052 * Math.sin(w); }
  const seite = (s) => m.map(([z0, y0, b, a]) => [z0 - Math.sin(a) * b * s, y0 + Math.cos(a) * b * s]);
  return { oben: seite(1), unten: seite(-1), spitze: [m[n][0], m[n][1]] };
})();
function bnaSichel3(A, id, sx, G, C) {
  const hb = sx > 0 ? BN3.haL : BN3.haR, um = () => [[hb, 1]], K = BNA_SICHEL3;
  bkoZug3(A, id + ':griff' + sx, [[G[0], G[1], G[2] - 0.15], [G[0], G[1], G[2]], [G[0], G[1], G[2] + 0.13]], (v) => 0.021 * (1 + 0.12 * Math.sin(v * 40)) * (v < 0.08 ? 1.5 : 1), 14, 7, { col: (v) => (v < 0.09 || v > 0.92 ? C.gold : mixColor(C.wood, lighter(C.wood, 0.35), 0.5 + 0.5 * Math.sin(v * 40))), gew: um, haut: 0, shine: 0.4 });
  A(bsBlade3('bna-sichel', K.oben.concat(K.unten.slice(0, -1).reverse()), 0.02, 0.007), C.blade, { bone: hb, p: G, top: C.bladeTop, shine: 1, haut: 0 });
  bkoZug3(A, id + ':schneide' + sx, K.unten.slice(2).map(([z, y]) => [G[0], G[1] + y - 0.004, G[2] + z]), (v) => 0.0085 * (1 - 0.5 * v), 14, 5, { col: (v) => mixColor(C.glow, '#ffffff', 0.35 * v), gew: um, haut: 0, mat: 'glow', noShadow: true });
}
// Leuchtpilz: Stiel, Hut, Lamellenschein
function bnaPilz3(A, p, n, r, C, bone) {
  const q = (h) => [p[0] + n[0] * h * r, p[1] + n[1] * h * r, p[2] + n[2] * h * r];
  if (GEO3_LOD >= 1) pointAt3(A, cyl3(0.7, 1, 1, 6), C.bone, q(0.7), n, { bone, s: [r * 0.28, r * 1.6, r * 0.28], noShadow: true, haut: 0, mat: 'face' });
  pointAt3(A, lathe3('bna:pilz', [[0, 0.62], [0.42, 0.56], [0.8, 0.32], [1, 0], [0.92, -0.08], [0.5, 0.06], [0, 0.1]], GEO3_LOD < 1 ? 6 : 11), C.glow, q(1.5), n, { bone, s: [r, r, r], mat: 'glow', noShadow: true });
}

// Dicke des Arms von der Schulter bis zum Handgelenk
const BNA_ARM3 = (v) => { const R = [0.05, 0.062, 0.064, 0.058, 0.053, 0.047, 0.044, 0.047, 0.043, 0.036, 0.031, 0.031], f = v * (R.length - 1), i = Math.min(R.length - 2, Math.floor(f)); return R[i] + (R[i + 1] - R[i]) * hautStufe3(0, 1, f - i); };
function bsNaga3(b, id, V) {
  const R0 = adder(b, null), A = bnaNr3(R0), J = BS_NAGA_J3, fern = GEO3_LOD < 1, H = bkoHalb3(J), hb = BB3.head, { rig, P } = BS_NAGA_R3, W = bnaWeg3(), T = BNA_REIHEN3;
  const C = Object.assign({ bauch: mixColor(V.skinTop, '#efe2bc', 0.5), trim: V.gold, gem: V.glow, gemTop: '#ffffff' }, V);
  bkoHaut3(b, { C: Object.assign({ hautArt: 'schuppen', hautMass: 2.6, hautKraft: 0.75 }, C), hautStd: 0 });
  // --- Schlangenleib, Kamm, Schwanzspitze ---
  bnaLeib3(R0, id, C, { flicken: V.moss || V.rot });
  bnaKamm3(R0, id, C, V.flosse ? { k: 1.35, breit: 0.55, spitz: 0.35 } : V.rot ? { k: 1.25, breit: 0.2, spitz: 1 } : V.moss ? { k: 0.6, breit: 0.6, spitz: 0.5 } : {});
  const sp = W.ring(0.16), bo = (s) => W.gew(s)[0][0];
  if (V.flosse) bgwGefieder3(R0, 'bna:' + id + ':fluke', (E) => { for (const s of [-1, 1]) for (let k = 0; k < (fern ? 1 : 3); k++) bgwFeder3(E, sp.p, [-sp.T[0] + sp.X[0] * s * (0.35 + 0.35 * k), 0.12 - 0.05 * k, -sp.T[2] + sp.X[2] * s * (0.35 + 0.35 * k)], [0, 1, 0], 0.42 - 0.08 * k, 0.085, { m: 4, spitz: 0.6, krumm: -0.08, seit: s * 0.12, farbe: bgwFederFarbe3({ feather: C.scaleTop, featherTip: C.hoodEdge, featherB: C.scale }, 1, 1, 0.2), gew: () => [[BN3.n0, 1]], glanz: 0.4 }); });
  else if (!V.moss) for (let k = 0; k < 4; k++) { const R = W.ring(0.14 + k * 0.055), r = R.w * 1.18; pointAt3(R0, geo3('bgw:fassung' + (fern ? 'f' : ''), () => { const g = new THREE.TorusGeometry(1, 0.24, 5, fern ? 8 : 16); g.rotateX(Math.PI / 2); return g; }), k % 2 ? C.goldD : C.gold, R.p, R.T, { bone: BN3.n0, s: [r, r * 1.3, r], shine: 1, noShadow: true, haut: 0 }); }
  // --- Arme, Hände ---
  const K0 = [0, 2.078, 0.064], KS = 0.114, AH = bnaNr3(bsLocal3(b, K0, 0, 0, 0, KS));
  for (const sx of [-1, 1]) {
    const [ub, fb, hd] = bsArmB3(sx), Q = P[sx], hs = H[sx > 0 ? 0 : 1], vE = 0.545, vW = 0.965;
    // Arm in einem Stück: runde Schulter, Schuppen laufen am Oberarm aus, das Gewicht wechselt weich im Ellbogen
    bkoZug3(A, 'bna:' + id + ':arm' + sx, [[Q.S[0] - sx * 0.088, Q.S[1] - 0.012, Q.S[2]], [Q.S[0] - sx * 0.028, Q.S[1] - 0.006, Q.S[2]], [Q.S[0] + sx * 0.014, Q.S[1] - 0.05, Q.S[2] - 0.002], bsLerp3(Q.S, Q.E, 0.42), bsLerp3(Q.S, Q.E, 0.8), Q.E, bsLerp3(Q.E, Q.W, 0.3), bsLerp3(Q.E, Q.W, 0.7), Q.W, bsLerp3(Q.W, Q.Hd, 0.14)],
      (v) => BNA_ARM3(v), 26, 10, {
        col: (v, a) => { const z = Math.abs(((v * 10 + 0.25 * Math.sin(a * 2)) % 1) - 0.5); return mixColor(z < 0.12 ? C.mark : mixColor(C.scale, C.scaleTop, 0.5 + 0.5 * Math.sin(a)), mixColor(C.skin, C.skinTop, 0.4 + 0.3 * Math.sin(a)), hautStufe3(0.2, 0.44, v)); },
        gew: (v) => { const s = 0.72 * (1 - hautStufe3(0.04, 0.22, v)), e = hautStufe3(vE - 0.07, vE + 0.07, v), h = 0.6 * hautStufe3(vW - 0.1, 1, v); return [[hs, s], [ub, (1 - s) * (1 - e)], [fb, (1 - s) * e * (1 - h)], [hd, (1 - s) * e * h]]; }, haut: 0.7, shine: 0.25, schatten: [9, 5] });
    bsHand3(A, sx, P, 0.052, C.skin, { neu: 1, C, top: C.skinTop, claw: V.moss || V.rot ? C.tooth : C.goldD, clawL: 0.04 });
    if (!V.moss) {
      bkoStulpe3(A, fb, bsLerp3(Q.E, Q.W, 0.42), bsLerp3(Q.E, Q.W, 0.93), 0.05, 0.041, { col: C.gold, top: C.gold, kante: C.goldD, shine: 1, haut: 0 });
      // Oberarmreif
      const o = bsLerp3(Q.S, Q.E, 0.6), d = [Q.E[0] - Q.S[0], Q.E[1] - Q.S[1], Q.E[2] - Q.S[2]];
      pointAt3(A, geo3('bgw:fassung' + (fern ? 'f' : ''), () => { const g = new THREE.TorusGeometry(1, 0.24, 5, fern ? 8 : 16); g.rotateX(Math.PI / 2); return g; }), C.gold, o, d, { bone: ub, s: [0.052, 0.06, 0.052], shine: 1, noShadow: true, haut: 0 });
    }
    // Flossen bzw. Dornen am Unterarm
    if (!fern && (V.flosse || V.rot)) bgwGefieder3(A, 'bna:' + id + ':armflosse' + sx, (E) => { for (let i = 0; i < 6; i++) { const t = 0.08 + i * 0.13, c = bsLerp3(Q.E, Q.W, t); bgwFeder3(E, [c[0] + sx * 0.012, c[1], c[2] - 0.04], [sx * 0.3, 0.25, -1], [sx, 0.1, 0.3], (0.17 - 0.016 * Math.abs(i - 1)) * (V.rot ? 0.75 : 1), V.rot ? 0.014 : 0.04, { m: 3, spitz: V.rot ? 1 : 0.4, krumm: 0.1, farbe: bgwFederFarbe3({ feather: C.scaleTop, featherTip: V.rot ? C.gold : C.hoodEdge, featherB: C.scale }, 1, 1, 0.3), gew: () => [[fb, 1]] }); } });
  }
  // --- Mieder und Schmuck ---
  const eng = T.map((r) => [r[0], r[1], r[2] + 0.013, r[3] + 0.015, r[4] + 0.013]), auf = (a, y, k = 1) => { const ca = Math.cos(a), f = bkoStuetz3(eng, y, 3), h = bkoStuetz3(eng, y, 4); return [Math.sin(a) * bkoStuetz3(eng, y, 2) * k, y, bkoStuetz3(eng, y, 1) + ca * (h + (f - h) * hautStufe3(0.25, 0.75, 0.5 + 0.5 * ca)) * k]; };
  const GM = [[BB3.spine, 0], [BB3.chest, 0], [H[0], 0], [H[1], 0]], leib = (u, v, p) => { const t = hautStufe3(1.34, 1.6, p[1]), h = 0.6 * hautStufe3(0.5, 1, Math.abs(p[0]) / J.shX) * hautStufe3(1.6, 1.74, p[1]); GM[0][1] = 1 - t; GM[1][1] = t - h; GM[2][1] = p[0] > 0 ? h : 0; GM[3][1] = p[0] > 0 ? 0 : h; return GM; };
  const mc = V.moss ? C.wood : V.rot ? '#3a3620' : C.goldD, mt = V.moss ? lighter(C.wood, 0.25) : V.rot ? '#5a5430' : C.gold;
  bgwStoff3(A, 'bna:' + id + ':mieder', (u, v) => { const a = Math.PI + u * BGW_TAU, ca = Math.cos(a), y0 = 1.375 - 0.085 * Math.pow(Math.max(0, ca), 5) + 0.02 * Math.abs(Math.sin(a)); return auf(a, 1.79 + (y0 - 1.79) * v, 1 + 0.02 * Math.exp(-(((v - 1) / 0.06) ** 2))); }, {
    zu: 1, nu: 36, nv: 12, hin: [0, 1.55, 0], haut: V.moss ? 0.3 : 1, glanz: V.moss ? 0.1 : V.rot ? 0.3 : 0.85, col: mc, kamm: mt, tal: darker(mc, 0.4),
    falte: V.moss ? (u, v) => Math.sin(BGW_TAU * 17 * u + 2 * Math.sin(v * 5 + u * 20)) : () => 0, tief: V.moss ? 0.006 : 0,
    ton: (u, v, f, c) => c.lerp(new THREE.Color(mt), 0.55 * hautStufe3(0.2, 0.9, 0.5 + 0.5 * Math.cos((u - 0.5) * BGW_TAU)) * (1 - 0.6 * v)), borte: { col: V.rot ? C.gold : mt, r: 0.008, shine: V.moss ? 0.1 : 1 }, gew: leib
  });
  const steine = { trim: C.gold, gem: C.glow, gemTop: '#ffffff' }, stein2 = { trim: C.gold, gem: C.gem2, gemTop: '#ffffff' };
  if (!V.moss) {
    // Halskragen: liegt auf Brust und Schultern, Reihen aus Gold und Stein
    const c2 = new THREE.Color(mixColor(C.gem2, C.goldD, 0.3)), cG = new THREE.Color(C.gold), cD = new THREE.Color(darker(C.goldD, 0.3));
    bgwStoff3(A, 'bna:' + id + ':kragen', (u, v) => { const a = Math.PI + u * BGW_TAU, ca = Math.cos(a), y = 1.868 - v * (0.066 + 0.085 * ca * ca), p = auf(a, y, 1.07); return [p[0], y + 0.012, p[2] + 0.004 * ca]; }, {
      zu: 1, nu: 40, nv: 8, hin: [0, 1.7, 0], tief: 0, haut: 0, glanz: 1, col: C.gold, kamm: C.gold, tal: C.gold, dick: 0.01, schatten: 0,
      ton: (u, v, f, c) => { const r = v * 3.2, z = r - Math.floor(r), k = Math.floor(r); if (k === 1) c.copy(c2).multiplyScalar(0.6 + 0.4 * Math.abs(Math.sin(u * Math.PI * 34))); else c.copy(cG).multiplyScalar(0.82 + 0.18 * Math.abs(Math.sin(u * Math.PI * 34))); if (z < 0.12) c.lerp(cD, 0.7); },
      borte: { col: C.gold, r: 0.009, oben: 1, shine: 1 }, gew: leib
    });
    if (!fern) for (let k = -3; k <= 3; k++) { const a = k * 0.24, p = auf(a, 1.722 + 0.012 * Math.abs(k), 1.08); bgwBrosche3(A, p, [Math.sin(a), 0.1, Math.cos(a)], k ? 0.0135 : 0.024, k ? stein2 : steine, BB3.chest); }
    // Gürtel mit Schurz aus Schuppenblättern, die um die Hüfte liegen
    bgwGurt3(A, 'bna:' + id, T, 1.165, { h: 0.055, k: 1.03, plus: 0.018, tiefer: 0.04, bone: BB3.pelvis, col: C.goldD, kamm: C.gold, glanz: 1, borte: { col: C.gold, r: 0.0075, oben: 1, shine: 1 } });
    bgwBrosche3(A, [0, 1.122, 0.182], [0, 0, 1], 0.033, steine, BB3.pelvis);
    bgwGefieder3(R0, 'bna:' + id + ':schurz', (E) => {
      for (const [r, l, y] of fern ? [[0, 0.3, 1.12]] : [[0, 0.3, 1.09], [1, 0.2, 1.125]]) { const nz = fern ? 10 : 18; for (let i = 0; i < nz; i++) { const a = ((i + r / 2) / nz) * BGW_TAU, q = auf(a, y - 0.035 * Math.max(0, Math.cos(a)), 1.04), vo = Math.max(0, Math.cos(a)), hi = Math.max(0, -Math.cos(a)); bgwFeder3(E, q, [Math.sin(a) * 0.12, -1, Math.cos(a) * 0.1 + 0.32 * vo + 0.28 * hi], [Math.sin(a), 0.1, Math.cos(a)], l * (1 + 0.35 * Math.pow(vo, 6)), fern ? 0.07 : 0.042, { m: 3, zwei: 1, spitz: 0.55, krumm: 0.05, farbe: bgwFederFarbe3(r ? { feather: C.gold, featherTip: C.goldD, featherB: C.goldD } : { feather: C.goldD, featherTip: mixColor(C.goldD, C.gem2, 0.6), featherB: C.goldD }, 0.94 + 0.12 * bkoZufall3(i + r * 31), 0.8, 0.45), gew: (t) => [[BN3.pelvis, 1 - 0.6 * t], [BN3.n7, 0.6 * t]], glanz: V.rot ? 0.25 : 0.9 }); } }
    });
  }
  // --- Kopf ---
  bgwHals3(A, 'bna:' + id, K0, KS, J, C);
  const ort = bkoKopf3(R0, 'frau', K0, KS, C, { nr: (k) => BNA_NR3[k], haar: C.hair, haut: 0.3, muskel: 0.35, glanz: 0.2, lippe: mixColor(C.skin, V.moss || V.rot ? '#1e2a18' : '#5a1a3a', 0.5) });
  bkoAugen3(AH, ort, C.eye, { s: 0.112, wut: 0.3, p: BKO_AUGEN.frau, dunkel: '#0a0c10' });
  const wo = (x, y, z) => { const q = ort(x, y, z); return [K0[0] + q[0] * KS, K0[1] + q[1] * KS, K0[2] + q[2] * KS]; };
  for (const sx of [-1, 1]) {
    // Schlitzpupille (auch fern: jedes Augenteil hat einen eigenen Knochen, beide Netze brauchen gleich viele)
    const E = BKO_AUGEN.frau, e = ort(sx * E[0], E[1], E[2]);
    AH(ball(6), '#0a0c10', { eye: 1, bone: hb, p: [e[0], e[1], e[2] + 0.085], s: [0.018, 0.064, 0.02], noShadow: true, mat: 'face' });
    if (fern) continue;
    // Brauen, Fangzähne
    bkoZug3(A, 'bna:' + id + ':braue' + sx, [wo(sx * 0.13, 0.255, 0.97), wo(sx * 0.36, 0.36, 0.9), wo(sx * 0.62, 0.35, 0.66)], (v) => KS * 0.038 * Math.sin(Math.PI * (0.15 + 0.8 * v)), 7, 5, { col: () => C.scaleD, gew: () => [[hb, 1]], haut: 0, mat: 'face', noShadow: true });
    bsSpike3(A, KS * 0.17, KS * 0.026, C.tooth, wo(sx * 0.14, -0.495, 0.955), [0, -1, 0.05], { bone: hb, seg: 5, noShadow: true, mat: 'face', haut: 0 });
  }
  if (V.moss) bnaMoor3(A, R0, id, C, { K0, KS, P, T, eng, auf, leib, W, ort: wo });
  else bnaPracht3(A, R0, id, C, V, { K0, KS, P, W, steine, stein2, ort: wo, bo });
  return bsRes3(id, rig, J, 2.5, V.worldH);
}
// Haube, Locken, Krone, Waffen der vier Kobra-Herrinnen
function bnaPracht3(A, R0, id, C, V, o) {
  const { K0, KS, P, W, steine, stein2 } = o, fern = GEO3_LOD < 1, hb = BB3.head, um = () => [[hb, 1]];
  bnaHaube3(R0, id, C, V.flosse ? { rippen: 11, bogen: 0.16, zeichen: 0, b: 0.5 } : V.rot ? { bogen: 0.12, rippen: 7 } : {});
  bgwLocken3(A, 'bna:' + id, K0, KS, BNA_REIHEN3, C, { lang: 0.46, vor: 0.05 });
  // Reif mit Stirnstein
  const ring = (k, y, r) => Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * BGW_TAU; return [Math.sin(a) * KS * k, K0[1] + KS * (y - 0.12 * Math.cos(a)), K0[2] - 0.03 * KS + Math.cos(a) * KS * (k + 0.05) + r]; });
  bkoZug3(A, 'bna:' + id + ':reif', ring(1.03, 0.66, 0), () => 0.0145, 30, 6, { col: (v, a) => mixColor(C.goldD, C.gold, 0.5 + 0.5 * Math.sin(a * 2)), gew: um, haut: 0, shine: 1, noShadow: true, mat: 'face' });
  bgwBrosche3(A, [0, K0[1] + KS * 0.58, K0[2] + KS * 1.07], [0, 0.12, 1], 0.021, steine, hb);
  const krone = (a, y = 0.67, k = 1.05) => [Math.sin(a) * KS * k, K0[1] + KS * (y - 0.12 * Math.cos(a)), K0[2] - 0.03 * KS + Math.cos(a) * KS * (k + 0.04)];
  if (V.headdress) {
    // Fächer aus Schuppenblättern hinter dem Reif, Steine an den Spitzen
    bgwGefieder3(A, 'bna:' + id + ':faecher', (E) => {
      for (const [m, l, w, z, C2] of fern ? [[5, 0.36, 0.09, -0.01, 0]] : [[9, 0.37, 0.056, -0.015, 0], [8, 0.23, 0.044, 0.012, 1]]) for (let i = 0; i < m; i++) { const a = ((i + 0.5) / m - 0.5) * 2.7; bgwFeder3(E, [Math.sin(a) * KS * 0.75, K0[1] + KS * (0.42 + 0.42 * Math.cos(a)), K0[2] - 0.1 * KS + z], [Math.sin(a), Math.cos(a) * 0.95 + 0.1, -0.16 + z * 4], [0, 0.1, 1], l * (0.82 + 0.18 * Math.cos(a)), w, { m: 4, spitz: V.flosse ? 0.15 : 0.7, krumm: -0.05, farbe: bgwFederFarbe3(C2 ? { feather: C.goldD, featherTip: C.gem2, featherB: C.goldD } : { feather: C.gold, featherTip: V.flosse ? C.gem2 : C.gold, featherB: C.goldD }, i % 2 ? 0.92 : 1.04, 0.7, 0.5), gew: um, glanz: 0.9 }); }
    });
    if (!fern) for (let i = 0; i < 9; i += 2) { const a = ((i + 0.5) / 9 - 0.5) * 2.7, l = 0.3 * (0.82 + 0.18 * Math.cos(a)); bgwBrosche3(A, [Math.sin(a) * (KS * 0.75 + l), K0[1] + KS * (0.42 + 0.42 * Math.cos(a)) + Math.cos(a) * 0.95 * l + 0.1 * l, K0[2] - 0.1 * KS - 0.16 * l + 0.012], [0, 0.1, 1], 0.014, i % 4 ? stein2 : steine, hb); }
  } else {
    // Zacken: Gold (Vritra) bzw. Knochensplitter (Vethra)
    const n = fern ? 5 : 9;
    for (let i = 0; i < n; i++) { const a = ((i / (n - 1)) * 2 - 1) * 1.75, p = krone(a), h = (V.rot ? 0.12 + 0.1 * bkoZufall3(i + 3) : 0.1 + 0.05 * (i % 2)) * (1 - 0.18 * Math.abs(a)), x = Math.sin(a), z = Math.cos(a); bkoZug3(A, 'bna:' + id + ':zacke' + i, [p, [p[0] + x * 0.012, p[1] + h * 0.5, p[2] + z * 0.02], [p[0] + x * (V.rot ? 0.05 : 0.03), p[1] + h, p[2] + z * 0.012]], (v) => 0.0165 * Math.pow(1 - v, 0.75) + 0.001, 7, 6, { col: (v, a2) => mixColor(darker(C.goldD, 0.25), C.gold, 0.45 + 0.45 * Math.sin(a2) + 0.2 * v), platt: V.rot ? 1 : 0.7, gew: um, haut: 0, shine: V.rot ? 0.3 : 1, noShadow: true, mat: 'face' }); }
  }
  if (V.rot) {
    // Brutbeulen auf Rücken und Schwanz, Rippenbögen über dem Mieder
    const beule = (p, n, r, bone) => { pointAt3(R0, ball(10), C.sac, p, n, { bone, s: [r, r * 0.8, r], top: C.sacTop, topK: 0.6, shine: 0.7, noShadow: true, haut: 0.1 }); pointAt3(R0, ball(8), C.glow, [p[0] + n[0] * r * 0.62, p[1] + n[1] * r * 0.62, p[2] + n[2] * r * 0.62], n, { bone, s: [r * 0.42, r * 0.26, r * 0.42], mat: 'glow', noShadow: true }); };
    for (let i = 0; i < (fern ? 7 : 17); i++) { const s = (fern ? 1.3 + i * 0.5 : 1.0 + i * 0.215), R = W.ring(s), f = 0.55 * (i % 2 ? 1 : -1) * (0.6 + 0.8 * bkoZufall3(i)), q = bnaAuf3(R, f, 0); beule(q.p, q.n, R.k * (0.2 + 0.2 * bkoZufall3(i + 11)), o.bo(s)); }
    for (const [x, y, r] of [[0.1, 1.66, 0.05], [-0.09, 1.6, 0.044], [0.02, 1.5, 0.052]]) beule([x, y, -0.09], [x, 0.1, -1], r, BN3.chest);
    for (let k = 0; k < (fern ? 2 : 4); k++) for (const sx of [-1, 1]) { const y = 1.66 - k * (fern ? 0.13 : 0.068), pt = (a, h) => { const q = bsTorsoAt3(BNA_REIHEN3, y + h, a, 1); const l = Math.hypot(q[0], q[2] - 0.03) || 1; return [q[0] * (1 + 0.03 / l), q[1], 0.03 + (q[2] - 0.03) * (1 + 0.03 / l)]; }; bkoZug3(A, 'bna:' + id + ':rippe' + sx + k, [pt(sx * 2.5, 0.05), pt(sx * 1.9, 0.045), pt(sx * 1.25, 0.02), pt(sx * 0.6, -0.02), pt(sx * 0.16, -0.045)], (v) => 0.013 * (1 - 0.45 * v), 12, 6, { col: (v, a) => mixColor(C.goldD, C.gold, 0.6 + 0.4 * Math.sin(a)), gew: () => [[y > 1.52 ? BB3.chest : BB3.spine, 1]], haut: 0, shine: 0.3, noShadow: true }); }
  } else if (!V.headdress) {
    // Vritra: vier Kobras aus den Schultern
    for (const sx of [-1, 1]) [
      [[0.09, 1.72, -0.1], [0.3, 1.93, -0.2], [0.5, 2.1, -0.15], [0.56, 2.24, -0.03], [0.5, 2.36, 0.07], [0.45, 2.41, 0.13]],
      [[0.12, 1.7, -0.09], [0.34, 1.76, -0.16], [0.53, 1.79, -0.08], [0.61, 1.88, 0.04], [0.57, 1.99, 0.12], [0.53, 2.04, 0.17]]
    ].forEach((w, i) => { if (fern && i) return; bnaKobra3(R0, 'bna:' + id + ':kobra' + i + sx, sx, w.map((p) => [sx * p[0], p[1], p[2]]), [sx * (0.3 + 0.4 * i), -0.12, 1], C); });
  }
  // --- Waffen ---
  const G = (sx) => bsLerp3(P[sx].W, P[sx].Hd, 0.55);
  if (V.trident) {
    bnaDreizack3(R0, 'bna:' + id, G(-1), C);
    const m = bsLerp3(P[1].E, P[1].W, 0.62);
    bnaSchild3(R0, id, [m[0] + 0.055, m[1], m[2] + 0.01], 0.215, C, { muschel: V.flosse });
  } else for (const sx of [-1, 1]) bnaSichel3(R0, 'bna:' + id, sx, G(sx), C);
}
// Moormutter Veyla: Schilfhaar, Wurzelgeweih mit Leuchtpilzen, Umhang und Rock aus Moos und Blättern, Stab mit Schädellaterne
function bnaMoor3(A, R0, id, C, o) {
  const { K0, KS, P, W, auf, leib } = o, fern = GEO3_LOD < 1, hb = BB3.head, um = () => [[hb, 1]], rinde = (v, a) => mixColor(darker(C.wood, 0.25), lighter(C.wood, 0.3), 0.5 + 0.5 * Math.sin(a * 3 + v * 9));
  bgwHaar3(A, 'bna:' + id, K0, KS, C, { lang: 0.78, weit: 0.21, tief1: 0.225 });
  bgwLocken3(A, 'bna:' + id, K0, KS, BNA_REIHEN3, C, { lang: 0.62, vor: 0.035 });
  // Geweih aus Wurzeln
  for (const sx of [-1, 1]) {
    const Z = [[[0.05, 2.17, 0.05], [0.13, 2.27, 0.02], [0.2, 2.38, -0.03], [0.25, 2.52, -0.06], [0.34, 2.66, -0.03]], [[0.16, 2.32, 0], [0.26, 2.36, 0.05], [0.35, 2.44, 0.07]], [[0.23, 2.46, -0.05], [0.17, 2.57, -0.05], [0.16, 2.68, -0.01]], [[0.28, 2.58, -0.05], [0.37, 2.6, -0.02], [0.44, 2.67, 0.01]]];
    Z.forEach((z, i) => { if (fern && i === 3) return; bkoZug3(A, 'bna:' + id + ':wurzel' + sx + i, z.map((p) => [sx * p[0], p[1], p[2]]), (v) => (i ? 0.0165 : 0.03) * (1 - 0.72 * v) * (1 + 0.14 * Math.sin(v * 23 + i)) + 0.002, i ? 9 : 16, 7, { col: rinde, gew: um, haut: 0, shine: 0.1, noShadow: i > 0 }); const e = z[z.length - 1]; bnaPilz3(A, [sx * e[0], e[1] - 0.004, e[2]], [sx * 0.25, 0.95, 0.1], 0.026 + 0.008 * (i % 2), C, hb); });
  }
  // Blätter und Moos: Schulterumhang, Rock, Flecken auf dem Leib
  const M = [C.mossC, lighter(C.mossC, 0.22), C.hair, mixColor(C.mossC, C.wood, 0.4)], blatt = (i) => { const q = bkoZufall3(i * 5 + 2), f = M[Math.floor(q * 3.99)]; return bgwFederFarbe3({ feather: f, featherTip: lighter(f, 0.3), featherB: darker(f, 0.3) }, 0.85 + 0.3 * bkoZufall3(i), 0.7, 0.3); };
  bgwGefieder3(A, 'bna:' + id + ':umhang', (E) => {
    for (const [r, m, l, y] of fern ? [[0, 12, 0.3, 1.83]] : [[0, 24, 0.34, 1.77], [1, 22, 0.27, 1.82], [2, 19, 0.2, 1.865]]) for (let i = 0; i < m; i++) { const z = bkoZufall3(i + r * 40), a = ((i + r / 3) / m) * BGW_TAU, h = Math.max(0, -Math.cos(a)), s = Math.abs(Math.sin(a)), q = auf(a, y + 0.012 * s, 1.03); q[0] *= 1 + 0.3 * s * (1 - r * 0.3); bgwFeder3(E, q, [Math.sin(a) * (0.55 + 0.3 * s) + 0.2 * (z - 0.5), -1, Math.cos(a) * 0.4 - 0.12 * h], [Math.sin(a), 0.5, Math.cos(a)], l * (0.8 + 0.45 * z + 0.5 * h), fern ? 0.08 : 0.042, { m: 3, spitz: 0.6, krumm: 0.12, seit: 0.12 * (z - 0.5), farbe: blatt(i + r * 50), gew: () => leib(0, 0, q) }); }
  }, fern ? {} : {});
  bgwGefieder3(R0, 'bna:' + id + ':rock', (E) => {
    for (const [r, m, l, y] of fern ? [[0, 12, 0.36, 1.18]] : [[0, 24, 0.44, 1.13], [1, 22, 0.3, 1.18]]) for (let i = 0; i < m; i++) { const z = bkoZufall3(i + r * 60 + 9), a = ((i + r / 2) / m) * BGW_TAU, q = auf(a, y, 1.03), vo = Math.max(0, Math.cos(a)); bgwFeder3(E, q, [Math.sin(a) * 0.16 + 0.12 * (z - 0.5), -1, Math.cos(a) * 0.12 + 0.3 * vo], [Math.sin(a), 0.1, Math.cos(a)], l * (0.75 + 0.5 * z), fern ? 0.07 : 0.032, { m: 3, spitz: 0.9, krumm: 0.03, seit: 0.1 * (z - 0.5), farbe: blatt(i + r * 70 + 200), gew: (t) => [[BN3.pelvis, 1 - 0.6 * t], [BN3.n7, 0.6 * t]] }); }
  });
  bkoZug3(A, 'bna:' + id + ':ranke', Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * BGW_TAU; return auf(a, 1.19 + 0.02 * Math.sin(i * 2.6), 1.08); }), (v) => 0.016 * (1 + 0.25 * Math.sin(v * 60)), 34, 6, { col: rinde, gew: () => [[BB3.pelvis, 1]], haut: 0, noShadow: true });
  // Moosbüschel auf dem Rücken, Algenfäden über den Flanken
  const moos = (i) => { const f = [C.mossC, darker(C.mossC, 0.25), mixColor(C.mossC, C.hair, 0.5)][i % 3]; return bgwFederFarbe3({ feather: f, featherTip: lighter(f, 0.16), featherB: darker(f, 0.35) }, 0.8 + 0.3 * bkoZufall3(i), 0.6, 0.5); };
  bgwGefieder3(R0, 'bna:' + id + ':moos', (E) => {
    for (let i = 0; i < (fern ? 10 : 30); i++) {
      const s = 0.95 + 3.9 * ((i + bkoZufall3(i + 5)) / (fern ? 10 : 30)), R = W.ring(s), f0 = 1.1 * (bkoZufall3(i + 131) - 0.5) * 2, n = fern ? 3 : 7;
      for (let k = 0; k < n; k++) { const q = bnaAuf3(R, f0 + 0.1 * (bkoZufall3(k + i * 7) - 0.5), -0.008), w = (k / n) * BGW_TAU + i, z = 0.55 + 0.5 * bkoZufall3(k + i * 3), dx = Math.cos(w) * z, dt = Math.sin(w) * z; bgwFeder3(E, q.p, [0, 1, 2].map((c) => q.n[c] * 0.75 + R.X[c] * dx + R.T[c] * dt), q.n, 0.055 + 0.05 * bkoZufall3(k * 5 + i), fern ? 0.03 : 0.014, { m: 2, spitz: 0.8, krumm: 0.3, zwei: 0, farbe: moos(k + i), gew: () => W.gew(s), glanz: 0.05 }); }
    }
    for (let i = 0; i < (fern ? 12 : 44); i++) {
      const s = 1.0 + 3.7 * ((i + bkoZufall3(i + 55)) / (fern ? 12 : 44)), R = W.ring(s), sx = i % 2 ? 1 : -1, f = sx * (0.35 + 0.5 * bkoZufall3(i + 71)), q = bnaAuf3(R, f, 0.004), r = bnaAuf3(R, f + sx * 0.25, 0.004), l = R.w * (0.7 + 0.7 * bkoZufall3(i + 13));
      bgwFeder3(E, q.p, [0, 1, 2].map((c) => r.p[c] - q.p[c] + 0.012 * R.T[c] * (bkoZufall3(i) - 0.5)), q.n, l, fern ? 0.02 : 0.011, { m: 4, spitz: 0.9, krumm: 0.45, seit: 0.15 * (bkoZufall3(i + 3) - 0.5), zwei: 0, farbe: moos(i + 1), gew: () => W.gew(s), glanz: 0.1 });
    }
  }, { mat: 'face' });
  for (let i = 0; i < (fern ? 3 : 9); i++) { const s = 1.5 + i * (fern ? 1.0 : 0.36), R = W.ring(s), q = bnaAuf3(R, 0.7 * (i % 2 ? 1 : -1) * (0.5 + 0.6 * bkoZufall3(i + 3)), -0.004); bnaPilz3(R0, q.p, bgwNorm3([q.n[0], q.n[1] + 0.6, q.n[2]]), 0.03 + 0.02 * bkoZufall3(i), C, W.gew(s)[0][0]); }
  // Stab mit Schädellaterne, in eigenen Koordinaten (y den Stab hinauf, z zum Gesicht der Laterne); er liegt wie jede
  // Waffe längs z in der Hand
  const G = bsLerp3(P[-1].W, P[-1].Hd, 0.55), hr = BN3.haR, uh = () => [[hr, 1]], ST = bsLocal3(A.b, G, Math.PI / 2, 0, 0, 1);
  bkoZug3(ST, 'bna:' + id + ':stab', [[0.015, -0.78, 0.02], [-0.012, -0.4, 0.008], [0, 0, 0], [-0.016, 0.42, -0.01], [0.02, 0.78, 0], [0, 0.93, 0]], (v) => 0.025 * (1 + 0.12 * Math.sin(v * 47)) * (0.75 + 0.35 * v) * (v < 0.02 ? 0.3 : 1), 30, 7, { col: rinde, gew: uh, haut: 0, schatten: [5, 4] });
  for (const s of [-1, 1]) bkoZug3(ST, 'bna:' + id + ':gabel' + s, [[0, 0.9, 0], [s * 0.085, 0.95, 0.012], [s * 0.125, 1.06, 0.01], [s * 0.08, 1.2, 0], [s * 0.02, 1.26, 0.01]], (v) => 0.019 * (1 - 0.7 * v) + 0.002, 14, 6, { col: rinde, gew: uh, haut: 0, noShadow: true });
  const Z = { skin: C.bone, skinTop: lighter(C.bone, 0.3), skinD: darker(C.bone, 0.4) }, oS = bkoKopf3(ST, 'schaedel', [0, 1.05, 0.005], 0.066, Z, { klein: 1, nr: () => hr, haut: 0 });
  const SH = bsLocal3(A.b, [G[0], G[1] - 0.005, G[2] + 1.05], Math.PI / 2, 0, 0, 0.066);
  bkoHoehlen3(SH, oS, C.glow, 0, hr);
  ST(ball(8), C.glow, { bone: hr, p: [0, 0.972, 0.01], s: [0.03, 0.036, 0.03], mat: 'glow', noShadow: true });
}
