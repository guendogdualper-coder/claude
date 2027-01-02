'use strict';
// Gewänder der schwebenden Bosse (seit 16.79): Herrinnen (bsSorc3), Lichs (bsLich3) und der Kantor. Kleider, Roben,
// Ärmel, Kapuzen und Umhänge sind Stoffbahnen mit gerechneten Falten statt glatter Kegel und Röhren; Kleid und Schleppe
// hängen an Beinen und Umhangknochen und schwingen beim Schweben nach. Körper, Gesichter und Haare kommen aus
// js/bosse3d-koerper.js.
//
// bgwStoff3(A, key, pt, o) baut jede Bahn: pt(u, v) → Grundform, o.falte(u, v) hebt den Stoff längs der Normalen
// (Kamm hell, Tal dunkel), o.gew(u, v, p) → Knochengewichte. Weitere Angaben: nu, nv Feinheit; zu (in u geschlossen);
// tief (Zahl oder Funktion); col, kamm, tal, innen (Farbe der Rückseite, fehlt sie, gibt es keine); ende/endeV/endeK
// (Verlauf zum Saum); fetzen (zerrissener Rand); borte {col, r, shine, unten, seiten, oben} (Kordel an den Kanten);
// hin (Punkt im Innern: davon weg ist außen); haut, glanz, glut(u, v); ton(u, v, f, c); schatten: 0 = keiner.

const BGW_TAU = Math.PI * 2;
// zerrissener Rand, rundum geschlossen (0 … 1)
const bgwRiss3 = (u, s = 0) => 0.5 * Math.abs(Math.sin(Math.PI * 9 * u + s)) + 0.3 * Math.abs(Math.sin(Math.PI * 17 * u + s * 2.3 + 1)) + 0.2 * (0.5 + 0.5 * Math.sin(BGW_TAU * 14 * u + s * 5));
// Saum eines Geists: lange, runde Zungen statt Zacken
const bgwZungen3 = (u, s = 0) => 0.68 * Math.pow(0.5 + 0.5 * Math.sin(BGW_TAU * 7 * u + 1.3 * Math.sin(BGW_TAU * 3 * u + s) + s), 1.4) + 0.32 * (0.5 + 0.5 * Math.sin(BGW_TAU * 12 * u + s * 3));
// Faltenwurf: breite, runde Kämme, schmale Täler (−0,9 … 1), rundum geschlossen
const bgwFalten3 = (n, s = 0, d = 0.6) => (u, v) => {
  const f = 0.62 * Math.sin(BGW_TAU * n * u + 1.1 * Math.sin(BGW_TAU * 2 * u + s) + d * v + s) + 0.38 * Math.sin(BGW_TAU * Math.round(n * 1.7) * u + 1.7 * Math.sin(BGW_TAU * 3 * u + s * 2) - d * 1.2 * v);
  return 1 - 1.9 * Math.pow(Math.max(0, 0.5 - 0.5 * f), 1.6);
};

function bgwNetz3(pt, o, nu, nv, voll) {
  const W = (nu + 1) * (nv + 1), P = new Float32Array(W * 3), N = new Float32Array(W * 3), Fa = new Float32Array(W), U = new Float32Array(W), Va = new Float32Array(W);
  const E = 0.004, zu = o.zu, F = o.falte, tief = typeof o.tief === 'function' ? o.tief : (u, v) => (o.tief || 0) * (0.12 + 0.88 * v), m = o.hin || [0, 0, 0];
  if (!o.hin) {
    let n = 0;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const p = pt(i / 8, 0.1 + j * 0.4); m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; n++; }
    m[0] /= n; m[1] /= n; m[2] /= n;
  }
  const V = (i, j) => i * (nv + 1) + j;
  let vz = 0;
  const lose = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const k = V(i, j), u = i / nu, v0 = o.dicht ? Math.pow(j / nv, o.dicht) : j / nv, v = o.fetzen ? v0 * (1 - o.fetzen * (o.zungen ? bgwZungen3 : bgwRiss3)(u, o.sat || 0) * v0 * v0) : v0;
    const p = pt(u, v), a = pt(zu ? u - E : Math.max(0, u - E), v), b = pt(zu ? u + E : Math.min(1, u + E), v), c = pt(u, Math.max(0, v - E)), d = pt(u, Math.min(1, v + E));
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - c[0], wy = d[1] - c[1], wz = d[2] - c[2];
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const l = Math.hypot(nx, ny, nz), leer = l < 1e-9;
    if (leer) { nx = 0; ny = 0; nz = 0; lose.push(k); } else { nx /= l; ny /= l; nz /= l; }
    vz += nx * (p[0] - m[0]) + ny * (p[1] - m[1]) + nz * (p[2] - m[2]);
    const f = F ? F(u, v) : 0;
    P[k * 3] = p[0]; P[k * 3 + 1] = p[1]; P[k * 3 + 2] = p[2];
    N[k * 3] = nx; N[k * 3 + 1] = ny; N[k * 3 + 2] = nz;
    Fa[k] = f; U[k] = u; Va[k] = v;
  }
  const s = vz < 0 ? -1 : 1;
  // auf einen Punkt zusammengezogener Ring (Ärmelkuppe): Normale vom Innern weg, sonst bliebe das Dreieck schwarz
  for (const k of lose) { const x = P[k * 3] - m[0], y = P[k * 3 + 1] - m[1], z = P[k * 3 + 2] - m[2], l = Math.hypot(x, y, z) || 1; N[k * 3] = (x / l) * s; N[k * 3 + 1] = (y / l) * s; N[k * 3 + 2] = (z / l) * s; }
  if (F) for (let k = 0; k < W; k++) { const h = Fa[k] * tief(U[k], Va[k]) * s; P[k * 3] += N[k * 3] * h; P[k * 3 + 1] += N[k * 3 + 1] * h; P[k * 3 + 2] += N[k * 3 + 2] * h; }
  // Normalen des gefalteten Stoffs
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const k = V(i, j), a = V(i > 0 ? i - 1 : zu ? nu - 1 : 0, j) * 3, b = V(i < nu ? i + 1 : zu ? 1 : nu, j) * 3, c = V(i, Math.max(0, j - 1)) * 3, d = V(i, Math.min(nv, j + 1)) * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[d] - P[c], wy = P[d + 1] - P[c + 1], wz = P[d + 2] - P[c + 2];
    const nx = (uy * wz - uz * wy) * s, ny = (uz * wx - ux * wz) * s, nz = (ux * wy - uy * wx) * s, l = Math.hypot(nx, ny, nz);
    if (l > 1e-9) { N[k * 3] = nx / l; N[k * 3 + 1] = ny / l; N[k * 3 + 2] = nz / l; }
    else { N[k * 3] *= s; N[k * 3 + 1] *= s; N[k * 3 + 2] *= s; }
  }
  const dick = o.dick == null ? 0.007 : o.dick, pos = [], nor = [], cl = [], si = [], sw = [], ha = [], sh = [], idx = [];
  const c0 = new THREE.Color(o.col || '#888888'), ck = new THREE.Color(o.kamm || lighter(o.col || '#888888', 0.2)), ct = new THREE.Color(o.tal || darker(o.col || '#888888', 0.45)), ce = o.ende ? new THREE.Color(o.ende) : null, ci = o.innen ? new THREE.Color(o.innen) : null, cb = o.borte ? new THREE.Color(o.borte.col) : null, c = new THREE.Color();
  const hs = o.haut == null ? 0.7 : o.haut;
  const farbe = (k) => {
    const f = Fa[k], v = Va[k];
    c.copy(c0).lerp(f > 0 ? ck : ct, Math.min(1, Math.abs(f)) * (0.35 + 0.65 * Math.min(1, v * 1.8)) * (f > 0 ? 0.62 : 0.95));
    if (ce) c.lerp(ce, hautStufe3(o.endeV == null ? 0.5 : o.endeV, 1, v) * (o.endeK || 0.8));
    c.multiplyScalar(0.8 + 0.2 * (1 - 0.6 * v) + 0.12 * f);
    if (o.ton) o.ton(U[k], v, f, c);
    if (!voll && cb && ((o.borte.unten !== 0 && Va[k] > 0.93) || (o.borte.seiten && !zu && (U[k] < 0.02 || U[k] > 0.98)))) c.lerp(cb, 0.8);
  };
  const G = [];
  for (let k = 0; k < W; k++) G.push(o.gew(U[k], Va[k], [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]]).map((q) => q.slice()));
  const seiten = o.nurForm ? (zu ? [1] : [1, -1]) : ci ? [1, -1] : [1];
  for (const q of seiten) {
    const base = pos.length / 3;
    for (let k = 0; k < W; k++) {
      const t = q > 0 ? 0 : -dick;
      pos.push(P[k * 3] + N[k * 3] * t, P[k * 3 + 1] + N[k * 3 + 1] * t, P[k * 3 + 2] + N[k * 3 + 2] * t);
      nor.push(N[k * 3] * q, N[k * 3 + 1] * q, N[k * 3 + 2] * q);
      if (q > 0 || !ci) farbe(k);
      else { c.copy(ci).multiplyScalar(0.85 - 0.18 * Fa[k]); if (ce) c.lerp(ce, 0.5 * hautStufe3(0.7, 1, Va[k])); }
      cl.push(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b));
      aelPushW3(si, sw, G[k]);
      ha.push(Math.round(255 * hs), o.glut && q > 0 ? Math.round(255 * o.glut(U[k], Va[k])) : 0, 0, 255);
      sh.push(Math.round(255 * (o.glanz || 0)));
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = base + V(i, j), b = base + V(i + 1, j), d = base + V(i + 1, j + 1), e = base + V(i, j + 1);
      if (q * s > 0) idx.push(a, b, d, a, d, e); else idx.push(a, d, b, a, e, d);
    }
  }
  // Kordel an den Kanten
  if (voll && cb) {
    const B = o.borte, r = B.r || 0.012, R = 4, zeilen = [];
    if (B.unten !== 0) zeilen.push([Array.from({ length: nu + (zu ? 0 : 1) }, (_, i) => V(i, nv)), zu]);
    if (B.oben) zeilen.push([Array.from({ length: nu + (zu ? 0 : 1) }, (_, i) => V(i, 0)), zu]);
    if (B.seiten && !zu) for (const i of [0, nu]) zeilen.push([Array.from({ length: nv + 1 }, (_, j) => V(i, j)), 0]);
    for (const [L, rund] of zeilen) {
      const base = pos.length / 3, n = L.length;
      for (let e = 0; e < n; e++) {
        const k = L[e], a = L[rund ? (e + n - 1) % n : Math.max(0, e - 1)], b = L[rund ? (e + 1) % n : Math.min(n - 1, e + 1)];
        let tx = P[b * 3] - P[a * 3], ty = P[b * 3 + 1] - P[a * 3 + 1], tz = P[b * 3 + 2] - P[a * 3 + 2];
        const l = Math.hypot(tx, ty, tz) || 1;
        tx /= l; ty /= l; tz /= l;
        const nx = N[k * 3], ny = N[k * 3 + 1], nz = N[k * 3 + 2], qx = ty * nz - tz * ny, qy = tz * nx - tx * nz, qz = tx * ny - ty * nx;
        for (let i = 0; i < R; i++) {
          const w = (i / R) * BGW_TAU + 0.785, x = Math.cos(w), y = Math.sin(w), vx = nx * x + qx * y, vy = ny * x + qy * y, vz2 = nz * x + qz * y;
          pos.push(P[k * 3] + vx * r - nx * dick * 0.5, P[k * 3 + 1] + vy * r - ny * dick * 0.5, P[k * 3 + 2] + vz2 * r - nz * dick * 0.5);
          nor.push(vx, vy, vz2);
          c.copy(cb).multiplyScalar(0.86 + 0.2 * x);
          cl.push(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b));
          aelPushW3(si, sw, G[k]);
          ha.push(0, 0, 0, 255);
          sh.push(Math.round(255 * (B.shine == null ? 0.8 : B.shine)));
        }
      }
      for (let e = 0; e < (rund ? n : n - 1); e++) for (let i = 0; i < R; i++) {
        const a = base + e * R + i, b = base + e * R + ((i + 1) % R), d = base + ((e + 1) % n) * R + i, f = base + ((e + 1) % n) * R + ((i + 1) % R);
        idx.push(a, b, d, b, f, d);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  g.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(ha), 4, true));
  g.setAttribute('shine', new THREE.BufferAttribute(new Uint8Array(sh), 1, true));
  g.setIndex(idx);
  return g;
}
function bgwStoff3(A, key, pt, o) {
  const fern = GEO3_LOD < 1, nu = Math.max(6, Math.round((o.nu || 24) * (fern ? 0.5 : 1))), nv = Math.max(2, Math.round((o.nv || 8) * (fern ? 0.5 : 1)));
  A(geo3('bgw:' + key + ':' + nu + ',' + nv, () => bgwNetz3(pt, o, nu, nv, !fern)), null, { ao: 0, noShadow: true, mat: o.mat });
  if (fern || o.schatten === 0) return;
  const mu = Math.max(6, Math.round(nu * 0.4)), mv = Math.max(2, Math.round(nv * 0.5));
  A(geo3('bgw:' + key + ':schatten', () => bgwNetz3(pt, Object.assign({}, o, { borte: null, innen: null, nurForm: 1, haut: 0 }), mu, mv, false)), '#000000', { mat: 'shadow', ao: 0 });
}

// ------------------------------------------------------------------------------------------------------------
// Teile eines Gewands
// ------------------------------------------------------------------------------------------------------------
// Gewichte eines langen Rocks: vorn mit den Beinen, hinten mit dem Umhang (c2), oben am Becken
const bgwRockGew3 = (y1, y0) => {
  const T = [[BB3.thL, 0], [BB3.thR, 0], [BB3.c2, 0], [BB3.pelvis, 0]];
  return (u, v, p) => {
    const t = hautStufe3(0.04, 1, (y1 - p[1]) / (y1 - y0)), l = hautStufe3(-0.16, 0.16, p[0]), h = hautStufe3(-0.02, -0.34, p[2]);
    T[0][1] = 0.6 * t * l * (1 - 0.7 * h); T[1][1] = 0.6 * t * (1 - l) * (1 - 0.7 * h); T[2][1] = 0.5 * t * h; T[3][1] = 1 - T[0][1] - T[1][1] - T[2][1];
    return T;
  };
};
// Rock oder Mantel: T Weiten nach Höhe [[y, cz, halbe Breite, vorn, hinten], …] (aufsteigend), o.y1 oben, o.y0 unten,
// o.spalt(v) halber Öffnungswinkel vorn (Mantel, sonst geschlossen), o.schleppe hinten länger, o.k Weite, o.plus Abstand
function bgwRock3(A, key, T, o) {
  const y1 = o.y1, y0 = o.y0, k = o.k || 1, sl = o.schleppe || 0, pl = o.plus || 0;
  const pt = (u, v) => {
    const sp = o.spalt ? o.spalt(v) : 0, a = o.spalt ? sp + u * (BGW_TAU - 2 * sp) : Math.PI + u * BGW_TAU, y = y1 + (y0 - y1) * v, ca = Math.cos(a), t = 0.5 + 0.5 * ca;
    const f = bkoStuetz3(T, y, 3), h = bkoStuetz3(T, y, 4), z = sl * v * v * v * Math.pow(Math.max(0, -ca), 1.5);
    const q = pl * hautStufe3(0, 0.25, v);
    return [Math.sin(a) * (bkoStuetz3(T, y, 2) * k + q), y, bkoStuetz3(T, y, 1) + ca * ((h + (f - h) * hautStufe3(0.3, 0.7, t)) * k + q) - z];
  };
  bgwStoff3(A, key, pt, Object.assign({ zu: o.spalt ? 0 : 1, nu: 56, nv: 12, falte: bgwFalten3(o.n || 9, o.sat || 0), tief: 0.03, gew: bgwRockGew3(y1, y0), hin: [0, (y0 + y1) / 2, 0] }, o));
}
// Trompetenärmel: an der Schulter geschlossen, am Unterarm weit; die hintere Seite hängt durch, wenn der Arm nach vorn
// geht. o.r Weiten [Schulter, Ellbogen, Öffnung], o.weit wie tief er hängt, o.bis Anteil des Unterarms
function bgwAermel3(A, key, sx, P, J, o) {
  const Q = P[sx], [ub, fb] = bsArmB3(sx), H = bkoHalb3(J)[sx > 0 ? 0 : 1], r = o.r || [0.1, 0.095, 0.15], bis = o.bis || 0.86, weit = o.weit == null ? 1.6 : o.weit;
  const D = [Q.W[0] - Q.S[0], Q.W[1] - Q.S[1], Q.W[2] - Q.S[2]], l = Math.hypot(...D), d = D.map((v) => v / l), kopf = r[0] * (o.kuppe || 0.95);
  const ex = [1 - d[0] * d[0], -d[0] * d[1], -d[0] * d[2]], lx = Math.hypot(...ex);
  for (let c = 0; c < 3; c++) ex[c] /= lx;
  const ez = [d[1] * ex[2] - d[2] * ex[1], d[2] * ex[0] - d[0] * ex[2], d[0] * ex[1] - d[1] * ex[0]], vz = ez[2] < 0 ? -1 : 1;
  const pt = (u, v) => {
    // v bis 0,42 Oberarm, danach Unterarm
    const a = u * BGW_TAU, ob = v < 0.42, t = ob ? v / 0.42 : (v - 0.42) / 0.58, A0 = ob ? Q.S : Q.E, B0 = ob ? Q.E : Q.W, q = ob ? t : t * bis;
    const ca = Math.cos(a), sa = Math.sin(a), h = Math.max(0, -ca), rk = v < 0.14 ? Math.sqrt(Math.max(0, 1 - (1 - v / 0.14) ** 2)) : 1;
    const w = (ob ? r[0] + (r[1] - r[0]) * hautStufe3(0.1, 1, t) + (o.puff || 0) * Math.exp(-(((t - 0.22) / 0.26) ** 2)) : r[1] + (r[2] - r[1]) * Math.pow(t, 1.35)) * rk, rz = w * (1 + weit * h * (ob ? 0 : Math.pow(t, 1.5)));
    const hoch = v < 0.14 ? kopf * (1 - rk) + 0.012 : 0, vor = ob ? 0 : (0.16 * h - 0.05 * Math.max(0, ca)) * t * t * (o.spitz == null ? 1 : o.spitz);
    return [0, 1, 2].map((c) => A0[c] + (B0[c] - A0[c]) * q - d[c] * hoch + d[c] * vor + ex[c] * sa * w + ez[c] * vz * ca * rz);
  };
  const T = [[H, 0], [ub, 0], [fb, 0]];
  bgwStoff3(A, key + ':aermel' + sx, pt, Object.assign({
    zu: 1, nu: 22, nv: 14, dicht: 1.4, falte: bgwFalten3(5, 1.3 + sx, 1.6), tief: (u, v) => 0.004 + 0.024 * hautStufe3(0.3, 1, v) + 0.01 * Math.exp(-(((v - 0.42) / 0.08) ** 2)),
    gew: (u, v) => { const e = hautStufe3(0.34, 0.5, v), s = 0.55 * (1 - hautStufe3(0.02, 0.2, v)); T[0][1] = s; T[1][1] = (1 - s) * (1 - e); T[2][1] = (1 - s) * e; return T; },
    hin: bsLerp3(Q.S, Q.W, 0.5)
  }, o));
}
// Umhang: hängt hinten an den Schultern, unten am Umhangknochen; o.T Weiten des Kleids darunter (hält Abstand),
// o.breit halber Öffnungswinkel, o.sX halbe Schulterbreite, o.schleppe hinten länger
function bgwUmhang3(A, key, o) {
  const w = o.breit || 1.2, sX = o.sX || 0.24, y1 = o.y1 || 1.86, y0 = o.y0 == null ? 0.06 : o.y0, zS = o.zS == null ? -0.11 : o.zS, weit = o.weit || 0.56, sl = o.schleppe || 0, rs = sX / Math.sin(w);
  const T = [[BB3.chest, 0], [BB3.c1, 0], [BB3.c2, 0]];
  bgwStoff3(A, key + ':umhang', (u, v) => {
    const e = 2 * u - 1, a = e * w, R = rs + (weit - rs) * Math.pow(v, 0.85), y = y1 - v * (y1 - y0) - 0.05 * e * e * (1 - v), h = Math.min(1, v * 1.7), c = Math.cos(a);
    let z = zS * (1 - 0.6 * h) - c * R * (0.18 + 0.62 * h);
    // Abstand zum Kleid
    if (o.T) { const q = -c * (bkoStuetz3(o.T, y, 4) * 1.04 + 0.085 + (o.kleidSchleppe || 0) * Math.max(0, (1.28 - y) / 1.2) ** 3); if (y < 1.3 && z > q) z = q; }
    return [Math.sin(a) * R, y, z - sl * v * v * v * c];
  }, Object.assign({
    nu: 28, nv: 12, falte: bgwFalten3(5, 0.7), tief: (u, v) => 0.045 * (0.12 + 0.88 * v), hin: [0, 1, 0.4],
    gew: (u, v) => { const t = Math.min(1, v * 2.6); T[0][1] = 1 - t; T[1][1] = t * (1 - v); T[2][1] = t * v; return T; }
  }, o));
}
// Kapuze: Haube mit rundem Rand vorn, Zipfel hinten; darunter die Gugel, die auf Schultern und Brust liegt
function bgwKapuze3(A, key, K0, KS, J, o) {
  const vor = o.vor == null ? 0.18 : o.vor;
  bgwStoff3(A, key + ':kapuze', (u, v) => {
    // u rund um das Gesicht (0 unten, 0,5 oben), v vom Rand vorn nach hinten
    const th = (u - 0.5) * BGW_TAU, ct = Math.cos(th), st = Math.sin(th), ob = Math.max(0, ct), un = Math.max(0, -ct);
    const f0 = 0.98 - 0.24 * ob + 0.2 * un, ph = f0 + (Math.PI - 0.02 - f0) * v, sp = Math.sin(ph), cp = Math.cos(ph);
    const zipf = Math.exp(-(((ph - 2.25) / 0.42) ** 2)) * Math.pow(ob, 1.4), lip = Math.exp(-v * 16) * 0.05;
    return [K0[0] + st * sp * (1.17 + 0.2 * un + lip) * KS, K0[1] + (ct * sp * (1.4 + 0.42 * un + lip) + 0.03 + 0.16 * zipf) * KS, K0[2] + (cp * 1.42 - 0.06 + vor * ob * (1 - v) + 0.06 * un - 0.42 * zipf) * KS];
  }, Object.assign({ nu: 30, nv: 11, falte: bgwFalten3(7, 0.4, 1.2), tief: (u, v) => KS * 0.055 * hautStufe3(0.02, 0.5, v) * (1 - 0.8 * hautStufe3(0.75, 1, v)), gew: () => [[BB3.head, 1]], hin: K0, innen: darker(o.col, 0.62), borte: { col: o.rand, r: 0.075 * KS, unten: 0, oben: 1 } }, o, { fetzen: 0, ende: null }));
  if (o.gugel !== 0) bgwGugel3(A, key, K0, KS, J, o);
}
// Gugel: Ring vom Hals auf Schultern und Brust (unter der Kapuze oder allein als Schulterkragen)
function bgwGugel3(A, key, K0, KS, J, o) {
  const H = bkoHalb3(J), sX = J.shX, y1 = K0[1] - 0.72 * KS, y0 = J.shY - (o.gugelL || 0.22), T = [[BB3.neck, 0], [BB3.chest, 0], [H[0], 0], [H[1], 0]];
  // o.schulter: der Kragen fällt um dieses Maß über die Schultern, Ärmelansatz und Umhang verschwinden darunter (v, halbe Breite, Höhe)
  const w = o.schulter || 0, M = w ? [[0, 0.92 * KS, y1], [0.2, 0.62 * sX, J.shY + 0.136], [0.42, sX, J.shY + 0.112], [0.6, sX + 0.66 * w, J.shY + 0.052], [0.76, sX + w, J.shY - 0.04], [1, sX + 1.16 * w, y0]] : null;
  if (M) T.push([bsArmB3(1)[0], 0], [bsArmB3(-1)[0], 0]);
  bgwStoff3(A, key + ':gugel', (u, v) => {
    const a = Math.PI + u * BGW_TAU, t = Math.pow(v, 0.8), eck = M ? 1 - 0.24 * v : 1, rund = (q) => Math.sign(q) * Math.pow(Math.abs(q), eck), sa = rund(Math.sin(a)), ca = rund(Math.cos(a)), vo = Math.max(0, ca);
    return [sa * (M ? bkoStuetz3(M, v, 1) : 0.92 * KS + (sX * 1.16 - 0.92 * KS) * hautStufe3(0, 0.75, v)), (M ? bkoStuetz3(M, v, 2) : y1 + (y0 - y1) * (0.35 * v + 0.65 * v * v)) - 0.07 * vo * vo * t, J.headZ * 0.6 - 0.02 + ca * (0.98 * KS + (0.235 + 0.055 * Math.max(0, -ca) - 0.98 * KS) * hautStufe3(0, 0.7, v)) * (1 + 0.06 * vo)];
  }, {
    zu: 1, nu: 34, nv: M ? 10 : 7, falte: bgwFalten3(8, 2.1), tief: (u, v) => 0.004 + 0.016 * v, fetzen: o.fetzen ? 0.35 : 0, sat: 3, col: o.col, kamm: o.kamm, tal: o.tal, ende: o.ende, endeV: 0.6, haut: o.haut, glanz: o.glanz,
    borte: o.fetzen ? null : { col: o.rand, r: 0.013 }, hin: [0, J.shY - 0.25, 0],
    gew: (u, v, p) => { const h = M ? 0.92 * hautStufe3(0.3, 0.82, Math.abs(p[0]) / sX) : 0.75 * hautStufe3(0.35, 1, Math.abs(p[0]) / sX), n = (1 - hautStufe3(0, 0.45, v)) * (1 - h); T[0][1] = n; T[1][1] = 1 - n - h; T[2][1] = p[0] > 0 ? h : 0; T[3][1] = p[0] > 0 ? 0 : h;
      // hebt sich der Arm, rutscht der Kragen außen mit hoch
      if (M) { const g = 0.5 * hautStufe3(0.8, 1.25, Math.abs(p[0]) / sX), l = p[0] > 0; T[1][1] *= 1 - g; T[l ? 2 : 3][1] *= 1 - g; T[l ? 4 : 5][1] = g; T[l ? 5 : 4][1] = 0; }
      return T;
    }
  });
}
// Stehkragen: steht vom Halsansatz auf, vorn offen, hinter dem Kopf am höchsten; o.zacken gezackter Rand
function bgwKragen3(A, key, J, o) {
  const w = o.w || 2.25, h = o.h || 0.2, weit = o.weit == null ? 0.07 : o.weit;
  bgwStoff3(A, key + ':kragen', (u, v) => {
    const a = Math.PI + (u - 0.5) * 2 * w, hi = 0.5 - 0.5 * Math.cos(a), z = o.zacken ? 0.3 * Math.abs(Math.sin((u - 0.5) * Math.PI * 7)) : 0;
    const R = 0.082 + weit * Math.pow(v, 1.5) * (0.45 + 0.55 * hi);
    return [Math.sin(a) * R * 1.14, J.shY + 0.03 + 0.045 * hi + v * h * (0.3 + 0.7 * Math.pow(hi, 1.2)) * (1 - z * (0.3 + 0.7 * hi)), J.headZ - 0.01 + Math.cos(a) * R * 0.95];
  }, Object.assign({ nu: 28, nv: 5, tief: 0, hin: [0, J.shY + 0.1, J.headZ + 0.02], gew: (u, v) => [[BB3.chest, 1 - 0.35 * v], [BB3.neck, 0.35 * v]], haut: 0.3, glanz: 0.2, borte: { col: o.rand, r: 0.009, seiten: 1 }, schatten: 0 }, o));
}
// Gürtel: flaches Band um die Taille, vorn etwas tiefer
function bgwGurt3(A, key, T, y, o) {
  const h = o.h || 0.07, k = o.k || 1.05, b = o.bone || BB3.spine;
  bgwStoff3(A, key + ':gurt', (u, v) => {
    const a = Math.PI + u * BGW_TAU, ca = Math.cos(a), yy = y + h * (0.5 - v) - (o.tiefer || 0.03) * Math.max(0, ca) ** 2, q = k * (1 + 0.05 * Math.sin(v * Math.PI)), pl = o.plus || 0;
    return [Math.sin(a) * (bkoStuetz3(T, yy, 2) * q + pl), yy, bkoStuetz3(T, yy, 1) + ca * (bkoStuetz3(T, yy, ca > 0 ? 3 : 4) * q + pl)];
  }, Object.assign({ zu: 1, nu: 26, nv: 2, gew: () => [[b, 1]], hin: [0, y, 0], haut: 0, glanz: 0.7, schatten: 0 }, o));
}
// Mieder: eng anliegend vom Hals bis zur Taille, darunter braucht es keinen Leib
function bgwMieder3(A, key, rows, o) {
  const y1 = o.y1, y0 = o.y0, H = o.H, sX = o.sX;
  const T = [[BB3.spine, 0], [BB3.chest, 0], [H[0], 0], [H[1], 0]];
  bgwStoff3(A, key + ':mieder', (u, v) => {
    const a = Math.PI + u * BGW_TAU, ca = Math.cos(a), y = y1 + (y0 - y1) * v, t = 0.5 + 0.5 * ca, f = bkoStuetz3(rows, y, 3), h = bkoStuetz3(rows, y, 4);
    return [Math.sin(a) * bkoStuetz3(rows, y, 2), y, bkoStuetz3(rows, y, 1) + ca * (h + (f - h) * hautStufe3(0.25, 0.75, t))];
  }, Object.assign({
    zu: 1, nu: 32, nv: 16, hin: [0, 1.55, 0], haut: 0.35, glanz: 0.16,
    // Falten laufen zur Taille hin zusammen
    falte: (u, v) => Math.sin(BGW_TAU * 11 * u + 1.2 * Math.sin(BGW_TAU * 2 * u)) * hautStufe3(0.5, 0.95, v), tief: 0.006,
    gew: (u, v, p) => { const t = hautStufe3(1.34, 1.6, p[1]), h = 0.7 * hautStufe3(0.5, 1, Math.abs(p[0]) / sX) * hautStufe3(1.6, 1.74, p[1]); T[0][1] = 1 - t; T[1][1] = t - h; T[2][1] = p[0] > 0 ? h : 0; T[3][1] = p[0] > 0 ? 0 : h; return T; }
  }, o));
}
// Hals und Unterarm in Hautfarbe (der Rest steckt im Stoff)
function bgwHals3(A, key, K0, KS, J, C) {
  bkoZug3(A, key + ':hals', [[0, J.shY + 0.02, J.headZ * 0.4 - 0.005], [0, J.neckY - 0.01, J.headZ * 0.6 - 0.005], [0, K0[1] - 0.55 * KS, K0[2] - 0.16 * KS]], (v) => KS * (0.62 - 0.12 * v + 0.16 * Math.exp(-v * 9)), 6, 10, { col: (v, a) => mixColor(C.skin, darker(C.skin, 0.35), 0.25 + 0.45 * v), gew: (v) => [[BB3.neck, 1 - 0.4 * v], [v < 0.4 ? BB3.chest : BB3.head, 0.4 * v]], haut: 0.3, noShadow: true });
}
function bgwUnterarm3(A, key, sx, P, C, r0, r1) {
  const Q = P[sx], [, fb, h] = bsArmB3(sx), d = bsLerp3(Q.E, Q.W, 0.32);
  bkoZug3(A, key + ':unterarm' + sx, [Q.E, d, bsLerp3(Q.E, Q.W, 0.7), Q.W, bsLerp3(Q.W, Q.Hd, 0.12)], [r0 * 0.9, r0, r0 * 0.8, r1, r1], 8, 9, { col: (v, a) => mixColor(C.skin, C.skinTop, 0.3 + 0.3 * Math.sin(a)), gew: (v) => { const t = hautStufe3(0.72, 1, v); return [[fb, 1 - 0.6 * t], [h, 0.6 * t]]; }, haut: 0.35, noShadow: true });
}
// langes Haar als Bahn mit Strähnen: liegt am Hinterkopf an, fällt über Nacken und Rücken; o.lang Länge ab dem Nacken
function bgwHaar3(A, key, K0, KS, C, o = {}) {
  const L = o.lang || 0.7, v0 = 0.34, weit = o.weit || 0.2, yN = K0[1] - 0.3 * KS, T = [[BB3.head, 0], [BB3.neck, 0], [BB3.chest, 0], [BB3.c1, 0]], hell = new THREE.Color(C.hairTop || lighter(C.hair, 0.35)), glut = C.hairGlow ? new THREE.Color(C.hairGlow) : null;
  bgwStoff3(A, key + ':haar', (u, v) => {
    const e = 2 * u - 1;
    if (v < v0) {
      const t = v / v0, ph = 0.12 + t * 1.72, a = e * 1.72, R = (1.09 + 0.06 * Math.sin(t * Math.PI)) * KS;
      return [K0[0] + Math.sin(a) * Math.sin(ph) * R, K0[1] + Math.cos(ph) * 1.13 * R, K0[2] - 0.08 * KS - Math.cos(a) * Math.sin(ph) * R];
    }
    const t = (v - v0) / (1 - v0), g = hautStufe3(0, 0.42, t), a = e * (1.72 - 0.62 * g), rx = 1.06 * KS + (weit - 1.06 * KS) * g - 0.05 * t * t, rz = 1.08 * KS + ((o.tief1 || 0.235) - 1.08 * KS) * g;
    return [K0[0] + Math.sin(a) * rx, yN - 0.012 - t * L * (1 - 0.1 * e * e), (K0[2] - 0.08 * KS) * (1 - g) - 0.02 * g - Math.cos(a) * rz - 0.03 * Math.sin(t * 5)];
  }, Object.assign({
    nu: 34, nv: 15, falte: (u, v) => 0.62 * Math.sin(BGW_TAU * 8 * u + 1.4 * Math.sin(v * 6 + u * 9)) + 0.38 * Math.sin(BGW_TAU * 15 * u + 2 * v), tief: (u, v) => 0.004 + 0.016 * hautStufe3(0.2, 0.6, v), hin: [0, K0[1] - 0.3, K0[2] + 0.05],
    col: C.hair, kamm: C.hairTop || lighter(C.hair, 0.4), tal: darker(C.hair, 0.5), innen: darker(C.hair, 0.55), fetzen: 0.32, sat: 1.7, haut: 0.12, glanz: 0.35, schatten: 0,
    ton: (u, v, f, c) => { const m = gdrRausch3(u * 34, v * 2.2, 3); c.multiplyScalar(0.86 + 0.28 * m); c.lerp(hell, 0.35 * hautStufe3(0.62, 0.8, m)); if (glut) c.lerp(glut, 0.85 * hautStufe3(0.45, 1, v + 0.18 * (m - 0.5))); },
    gew: (u, v) => { const t = hautStufe3(v0 * 0.9, 0.78, v), c = 0.3 * hautStufe3(0.6, 1, v); T[0][1] = 1 - t; T[1][1] = 0; T[2][1] = t - c; T[3][1] = c; return T; }
  }, o.stoff || {}));
}
// gewellte Strähnen, die neben dem Gesicht über die Brust fallen; o.innen: kommen unter einer Kapuze hervor
function bgwLocken3(A, key, K0, KS, rows, C, o = {}) {
  const L = o.lang || 0.55, hell = C.hairTop || lighter(C.hair, 0.4), glut = C.hairGlow;
  for (const sx of [-1, 1]) for (let i = 0; i < (GEO3_LOD < 1 ? 1 : 2); i++) {
    const y0 = 1.8, f = (y) => bkoStuetz3(rows, y, 1) + bkoStuetz3(rows, y, 3), x = 0.1 + 0.035 * i, pts = o.innen
      ? [[sx * 0.6 * KS, K0[1] + 0.45 * KS, K0[2] + 0.62 * KS], [sx * (0.84 + 0.05 * i) * KS, K0[1] - 0.35 * KS, K0[2] + 0.72 * KS]]
      : [[sx * 0.7 * KS, K0[1] + 0.78 * KS, K0[2] + 0.2 * KS], [sx * 1.03 * KS, K0[1] + 0.1 * KS, K0[2] + (0.26 - 0.2 * i) * KS]];
    const n = 4, z = o.vor || 0.03;
    for (let k = 0; k <= n; k++) { const y = y0 - (L * k * (1 - 0.14 * i)) / n; pts.push([sx * (x + 0.022 * Math.sin(k * 2.1 + i * 2)), y, f(Math.min(1.72, y)) + z + 0.012 * Math.cos(k * 1.9 + i) - (k ? 0 : 0.015)]); }
    bkoZug3(A, key + ':locke' + sx + i, pts.map((p) => [K0[0] + p[0], p[1], p[2]]), (v) => KS * (0.25 - 0.05 * i) * (0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.8))) * Math.pow(1 - v, 0.55) + 0.002, 22, 7, {
      col: (v, a) => { const c = mixColor(C.hair, hell, 0.5 + 0.5 * Math.sin(a * 3 + v * 16)); return glut ? mixColor(c, glut, 0.8 * hautStufe3(0.68, 1, v)) : c; }, platt: 0.6, haut: 0.12, shine: 0.35, noShadow: true,
      gew: (v) => { const t = hautStufe3(0.12, 0.42, v); return [[BB3.head, 1 - t], [BB3.chest, t]]; }
    });
  }
}
// Spiegelscherbe: geschliffene, längliche Platte mit Lichtstreif, in einem schmalen Rahmen
function bgwSpiegel3(A, p, dreh, w, h, C, bone) {
  const g = geo3('bgw:spiegel' + C.mirror + C.gem, () => {
    const R = [[0, -1], [0.62, -0.42], [1, 0.12], [0.55, 0.72], [0, 1], [-0.55, 0.72], [-1, 0.12], [-0.62, -0.42]], pos = [], cl = [], c0 = new THREE.Color(C.gem), c1 = new THREE.Color(C.mirror), c = new THREE.Color();
    const ton = (x, y, s) => { const t = x * 0.55 + y * 0.45 + 0.1; c.copy(c0).multiplyScalar(0.72).lerp(c1, s > 0 ? hautStufe3(-0.75, 0.5, t) : 0.4); if (s > 0 && Math.abs(t - 0.28) < 0.12) c.setRGB(1, 1, 1); cl.push(c.r, c.g, c.b); };
    for (const s of [1, -1]) for (let k = 0; k < 8; k++) {
      const a = R[k], b = R[(k + 1) % 8], T = [[0, 0, 0.34 * s], [a[0] * 0.8, a[1] * 0.8, 0.3 * s], [b[0] * 0.8, b[1] * 0.8, 0.3 * s], [a[0], a[1], 0], [b[0], b[1], 0]];
      for (const D of [[0, 1, 2], [1, 3, 2], [2, 3, 4]]) for (const i of s > 0 ? D : [D[0], D[2], D[1]]) { pos.push(...T[i]); ton(T[i][0], T[i][1], s); }
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.computeVertexNormals();
    return G;
  });
  A(g, null, { bone, p, r: dreh, s: [w, h, 0.03], shine: 1, ao: 0, haut: 0, mat: 'face' });
  if (GEO3_LOD < 1) return;
  A(geo3('bgw:spiegelrand', () => tubeProfile3([[0, -1], [0.62, -0.42], [1, 0.12], [0.55, 0.72], [0, 1], [-0.55, 0.72], [-1, 0.12], [-0.62, -0.42], [0, -1]].map(([x, y]) => [x * 1.02, y * 1.02, 0]), Array(9).fill(0.08), 24, 4)), C.trim, { bone, p, r: dreh, s: [w, h, w], shine: 1, haut: 0, noShadow: true, mat: 'face' });
}
// Brustkorb unter dem offenen Gewand: Rippenpaare, Brustbein, Schlüsselbeine, darin die leuchtende Seele; m Mitte, k Größe
function bgwBrustkorb3(A, key, m, k, C, bone) {
  const fern = GEO3_LOD < 1, B = [[0.11, 0.1], [0.15, 0.128], [0.172, 0.142], [0.178, 0.145], [0.168, 0.13], [0.145, 0.105]], pt = (x, y, z) => [m[0] + x * k, m[1] + y * k, m[2] + z * k], um = () => [[bone, 1]];
  A(ball(10), '#08060c', { bone, p: pt(0, -0.02, -0.02), s: [0.16 * k, 0.27 * k, 0.09 * k], noShadow: true, haut: 0, mat: 'face' });
  A(ball(10), C.glow, { bone, p: pt(0, 0.02, 0.055), s: [0.05 * k, 0.075 * k, 0.045 * k], mat: 'glow', noShadow: true });
  const o = { gew: um, haut: 0.4, shine: 0.2, noShadow: true };
  for (const sx of [-1, 1]) {
    B.forEach(([w, z], i) => {
      if (fern && i % 2) return;
      const y = 0.2 - i * 0.078;
      bkoZug3(A, key + ':rippe' + sx + i, [pt(sx * w * 0.9, y + 0.035, -0.04), pt(sx * w, y + 0.012, 0.03), pt(sx * w * 0.84, y - 0.022, z * 0.76), pt(sx * w * 0.42, y - 0.046, z * 0.98), pt(sx * 0.022, y - (i < 4 ? 0.036 : 0.07), z)], (v) => k * (0.0175 - 0.004 * v), 9, 6, Object.assign({ col: (v, a) => mixColor(C.bone, C.boneTop, 0.5 + 0.5 * Math.cos(a)) }, o));
    });
    bkoZug3(A, key + ':schluessel' + sx, [pt(sx * 0.02, 0.225, 0.095), pt(sx * 0.1, 0.243, 0.085), pt(sx * 0.17, 0.236, 0.02)], (v) => k * 0.015 * (1 + 0.4 * v), 7, 6, Object.assign({ col: () => C.bone }, o));
  }
  bkoZug3(A, key + ':brustbein', [pt(0, 0.225, 0.1), pt(0, 0.1, 0.143), pt(0, -0.05, 0.152), pt(0, -0.15, 0.13)], (v) => k * (0.034 - 0.014 * v + 0.006 * Math.sin(v * 22)), 10, 6, Object.assign({ col: (v) => mixColor(C.bone, C.boneTop, 0.6 - 0.4 * v), platt: 0.55 }, o));
}
// Knochenarm: Elle und Speiche, Handwurzel, Mittelhand und Finger mit Gliedern; griff: Faust um den Stab, der längs z läuft
function bgwKnochenarm3(A, key, sx, P, C, griff, dk = 1) {
  const Q = P[sx], [, fb, h] = bsArmB3(sx), fern = GEO3_LOD < 1, G = bsLerp3(Q.W, Q.Hd, 0.5), um = () => [[h, 1]], kc = (v, a) => mixColor(C.bone, C.boneTop, 0.5 + 0.5 * Math.cos(a)), o = { haut: 0.35, shine: 0.2, noShadow: true };
  const d = [Q.Hd[0] - Q.W[0], Q.Hd[1] - Q.W[1], Q.Hd[2] - Q.W[2]], l = Math.hypot(...d);
  for (let c = 0; c < 3; c++) d[c] /= l;
  for (const q of [-1, 1]) bkoZug3(A, key + ':elle' + sx + q, [[Q.E[0], Q.E[1], Q.E[2] + q * 0.014], [Q.E[0] + (Q.W[0] - Q.E[0]) * 0.5 + 0.012 * q, Q.E[1] + (Q.W[1] - Q.E[1]) * 0.5, Q.E[2] + (Q.W[2] - Q.E[2]) * 0.5 + q * 0.024], [Q.W[0], Q.W[1], Q.W[2] + q * 0.017]], (v) => dk * 0.0155 * (1 + 0.55 * Math.exp(-((v / 0.12) ** 2)) + 0.45 * Math.exp(-(((1 - v) / 0.1) ** 2))), 9, 6, Object.assign({ col: kc, gew: (v) => { const t = 0.6 * hautStufe3(0.7, 1, v); return [[fb, 1 - t], [h, t]]; } }, o));
  A(ball(8), C.bone, { bone: h, p: bsLerp3(Q.W, Q.Hd, 0.06), s: [0.03 * dk, 0.026 * dk, 0.038 * dk], top: C.boneTop, noShadow: true });
  // Gelenke als Verdickungen, das letzte Glied läuft als Kralle spitz zu
  const glied = (r, n) => (v) => (v > 0.985 ? 0.001 : dk * r * (0.72 + 0.55 * Math.pow(Math.abs(Math.cos(v * n * Math.PI)), 5)) * (1 - 0.3 * v) * (v > 0.8 ? Math.pow((1 - v) / 0.2, 0.7) : 1));
  const col = (v, a) => (v > 0.84 ? mixColor(kc(v, a), C.iron, hautStufe3(0.84, 0.94, v)) : kc(v, a));
  for (let k = 0; k < (fern ? 3 : 4); k++) {
    const q = fern ? k * 1.5 : k, z = (q - 1.5) * 0.029, L = 1 - 0.1 * Math.abs(q - 1.3);
    const pts = griff
      ? [[0.25, 1.35], [1.05, 0.5], [1.08, -0.55], [0.1, -1.18], [-0.98, -0.55], [-0.85, 0.5]].map(([x, y], i) => [G[0] + sx * x * 0.05, G[1] + y * 0.05, G[2] + z * (i ? 1.15 : 0.6)])
      : [[0.02, 0, 0], [0.33, 0.008, 0.004], [0.66, 0.012, 0.02], [0.92, -0.004, 0.05], [1.12, -0.03, 0.062]].map(([t, x, v], i) => { const s = t * L * 0.2; return [Q.W[0] + d[0] * s + sx * x, Q.W[1] + d[1] * s, Q.W[2] + d[2] * s + v + z * (0.6 + 0.32 * i)]; });
    bkoZug3(A, key + ':finger' + sx + k, pts, glied(0.0155, 4), 15, 6, Object.assign({ col, gew: um }, o));
  }
  bkoZug3(A, key + ':daumen' + sx, griff
    ? [[0.1, 1.2, 0.02], [-0.55, 1.1, 0.058], [-1.12, 0.25, 0.066], [-0.75, -0.7, 0.06]].map(([x, y, z]) => [G[0] + sx * x * 0.05, G[1] + y * 0.05, G[2] + z])
    : [[Q.W[0], Q.W[1] - 0.01, Q.W[2] + 0.025], [Q.W[0] - sx * 0.02, Q.W[1] + d[1] * 0.06, Q.W[2] + 0.07], [Q.W[0] - sx * 0.032, Q.W[1] + d[1] * 0.12, Q.W[2] + 0.092]], glied(0.017, 3), 11, 6, Object.assign({ col, gew: um }, o));
}
// Edelstein in einer Fassung
function bgwBrosche3(A, p, n, r, C, bone) {
  pointAt3(A, geo3('bgw:fassung' + (GEO3_LOD < 1 ? 'f' : ''), () => { const g = new THREE.TorusGeometry(1, 0.24, 5, GEO3_LOD < 1 ? 8 : 16); g.rotateX(Math.PI / 2); return g; }), C.trim, p, n, { bone, s: [r, r, r], shine: 1, noShadow: true, haut: 0 });
  pointAt3(A, ball(8), C.gem, p, n, { bone, s: [r * 0.86, r * 0.5, r * 0.86], top: C.gemTop, topK: 0.7, shine: 1, noShadow: true, haut: 0 });
}
// ------------------------------------------------------------------------------------------------------------
// Federn: Kiel und Fahne, einzeln gelegt wie Dachziegel (Harpyien); alle Federn einer Gruppe in einem Netz
// ------------------------------------------------------------------------------------------------------------
const bgwNorm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const BGW_FT3 = { 2: [0, 0.58, 1], 3: [0, 0.36, 0.78, 1], 4: [0, 0.22, 0.58, 0.86, 1], 6: [0, 0.1, 0.34, 0.6, 0.8, 0.93, 1] };
const _gfC = new THREE.Color();
// Eine Feder: p Ansatz, d Richtung, n Oberseite, l Länge, w halbe Breite. o: krumm (biegt sich zur Unterseite), seit
// (Schwung in der Fläche), schmal (±1: diese Seite trägt die schmale Fahne), spitz (0 rund … 1 spitz), m Abschnitte,
// zwei (0: nur Oberseite), farbe(t, s, u, c) (längs, quer -1…1, Seite 1 oben / -1 unten), gew(t);
// leicht: für die ferne Fassung sechs Ecken ohne Kiel (Wurzel, zwei Paare, Spitze) – vier Dreiecke je Seite
const bgwLeichtI3 = (E, a, oben) => { if (oben) E.idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 4, a + 1, a + 4, a + 3, a + 3, a + 4, a + 5); else E.idx.push(a, a + 1, a + 2, a + 1, a + 4, a + 2, a + 1, a + 3, a + 4, a + 3, a + 5, a + 4); };
function bgwFeder3(E, p, d, n, l, w, o) {
  const T = BGW_FT3[o.m || 4], m = T.length - 1, kr = (o.krumm || 0) * l, se = (o.seit || 0) * l, sp = 2.6 - 1.5 * (o.spitz == null ? 0.4 : o.spitz);
  d = bgwNorm3(d);
  const q = n[0] * d[0] + n[1] * d[1] + n[2] * d[2], N = bgwNorm3([n[0] - d[0] * q, n[1] - d[1] * q, n[2] - d[2] * q]);
  const X = [d[1] * N[2] - d[2] * N[1], d[2] * N[0] - d[0] * N[2], d[0] * N[1] - d[1] * N[0]];
  if (o.leicht) {
    const b2 = 0.86 - 0.42 * (o.spitz == null ? 0.4 : o.spitz);
    for (const u of o.zwei === 0 ? [1] : [1, -1]) {
      const base = E.pos.length / 3;
      for (const [t, i, b] of [[0, 0, 0], [0.42, -1, 1], [0.42, 1, 1], [0.8, -1, b2], [0.8, 1, b2], [1, 0, 0]]) {
        const k = (2 * kr * t) / l, x = se * t * t + i * b * w * (o.schmal && i === o.schmal ? 0.5 : 1), h = -kr * t * t, f = bgwNorm3([N[0] + d[0] * k + X[0] * i * 0.4 * u, N[1] + d[1] * k + X[1] * i * 0.4 * u, N[2] + d[2] * k + X[2] * i * 0.4 * u]);
        E.pos.push(p[0] + d[0] * l * t + X[0] * x + N[0] * h, p[1] + d[1] * l * t + X[1] * x + N[1] * h, p[2] + d[2] * l * t + X[2] * x + N[2] * h);
        E.nor.push(f[0] * u, f[1] * u, f[2] * u);
        o.farbe(t, i || 1, u, _gfC);
        E.cl.push(Math.min(1, _gfC.r), Math.min(1, _gfC.g), Math.min(1, _gfC.b));
        aelPushW3(E.si, E.sw, o.gew(t));
        E.ha.push(o.haut ? Math.round(255 * o.haut) : 0, 0, 0, 255);
        E.sh.push(o.glanz == null ? 60 : Math.round(255 * o.glanz));
      }
      bgwLeichtI3(E, base, u > 0);
    }
    return;
  }
  for (const u of o.zwei === 0 ? [1] : [1, -1]) {
    const base = E.pos.length / 3;
    for (let j = 0; j <= m; j++) {
      const t = T[j], b = w * (0.24 + 0.76 * hautStufe3(-0.05, 0.36, t)) * (t < 0.6 ? 1 : Math.max(0.05, Math.pow(1 - Math.pow((t - 0.6) / 0.4, sp), 0.75)));
      const G = o.gew(t);
      // Biegung: die Oberseite kippt mit
      const k = (2 * kr * t) / l, M = bgwNorm3([N[0] + d[0] * k, N[1] + d[1] * k, N[2] + d[2] * k]);
      for (let i = -1; i <= 1; i++) {
        const x = se * t * t + i * b * (o.schmal && i === o.schmal ? 0.5 : 1), h = (i ? 0 : 0.17 * b) - kr * t * t;
        E.pos.push(p[0] + d[0] * l * t + X[0] * x + N[0] * h, p[1] + d[1] * l * t + X[1] * x + N[1] * h, p[2] + d[2] * l * t + X[2] * x + N[2] * h);
        const f = bgwNorm3([M[0] + X[0] * i * 0.5 * u, M[1] + X[1] * i * 0.5 * u, M[2] + X[2] * i * 0.5 * u]);
        E.nor.push(f[0] * u, f[1] * u, f[2] * u);
        o.farbe(t, i, u, _gfC);
        E.cl.push(Math.min(1, _gfC.r), Math.min(1, _gfC.g), Math.min(1, _gfC.b));
        aelPushW3(E.si, E.sw, G);
        E.ha.push(o.haut ? Math.round(255 * o.haut) : 0, 0, 0, 255);
        E.sh.push(o.glanz == null ? 60 : Math.round(255 * o.glanz));
      }
    }
    for (let j = 0; j < m; j++) for (let i = 0; i < 2; i++) {
      const a = base + j * 3 + i, e = a + 3;
      if (u > 0) E.idx.push(a, a + 1, e + 1, a, e + 1, e); else E.idx.push(a, e + 1, a + 1, a, e, e + 1);
    }
  }
}
// Gruppe von Federn als ein Netz: f(E) legt sie mit bgwFeder3; o wie bei Bake3.add (mat 'face' = ohne Umriss)
function bgwGefieder3(A, key, f, o = {}) {
  A(geo3('bgw:gefieder:' + key + ':' + GEO3_LOD, () => {
    const E = { pos: [], nor: [], cl: [], si: [], sw: [], ha: [], sh: [], idx: [] }, g = new THREE.BufferGeometry();
    f(E);
    g.setAttribute('position', new THREE.Float32BufferAttribute(E.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(E.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(E.cl, 3));
    g.setAttribute('skinIndex', new THREE.Float32BufferAttribute(E.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(E.sw, 4));
    g.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(E.ha), 4, true));
    g.setAttribute('shine', new THREE.BufferAttribute(new Uint8Array(E.sh), 1, true));
    g.setIndex(E.idx);
    return g;
  }), null, Object.assign({ ao: 0, noShadow: true }, o));
}
// Farbe einer Feder: von der Wurzel zur Spitze, heller Kiel, die Unterseite in C.featherB; hell: Schwankung je Feder
function bgwFederFarbe3(C, hell = 1, spitze = 0.8, ab = 0.45) {
  const a = new THREE.Color(C.feather), e = new THREE.Color(C.featherTip), b = new THREE.Color(C.featherB || C.feather), w = new THREE.Color('#ffffff');
  return (t, i, u, c) => { c.copy(u > 0 ? a : b).lerp(e, spitze * hautStufe3(ab, 1, t)); if (!i) c.lerp(w, 0.16); c.multiplyScalar(hell * (i ? 0.95 : 1.05) * (0.8 + 0.2 * hautStufe3(0, 0.3, t))); };
}
// Federflügel: Arm und Hand unter kleinen Deckfedern, darunter Arm- und Handschwingen, jede einzeln; k Größe.
// Knochen: w1 Schulter bis Handgelenk, w2 Hand (J.wing Ansatz, BS_BAT_W2 Handgelenk)
function bgwFluegel3(A, id, sx, J, C, k) {
  const [b1, b2] = bsWingB3(sx), fern = GEO3_LOD < 1, m = (v) => [sx * v[0], v[1], v[2]];
  const W1 = J.wing, W2 = bsAdd3(W1, BS_BAT_W2), EL = bsAdd3(W1, [0.4, 0.06, -0.15]), F = bsAdd3(W2, [0.55 * k, 0.12 * k, -0.17 * k]);
  const K = new THREE.CatmullRomCurve3([W1, EL, W2, F].map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), v = new THREE.Vector3();
  const arm = (s) => { K.getPoint(s < 0.55 ? ((0.1 + 0.9 * (s / 0.55)) * 2) / 3 : 2 / 3 + ((s - 0.55) / 0.45) / 3, v); return [v.x, v.y, v.z]; };
  // Vorderkante: die Flughaut spannt sich von der Schulter zum Handgelenk
  const kante = (s) => { if (s >= 0.55) return arm(s); const t = s / 0.55, p = bsLerp3(W1, W2, 0.08 + 0.92 * t), h = Math.sin(t * Math.PI); return [p[0], p[1] + 0.035 * h, p[2] + 0.03 * h]; };
  const S0 = [0, 0.25, 0.55, 0.75, 0.9, 1], D0 = [[0.08, -1, -0.26], [0.2, -1, -0.34], [0.52, -0.95, -0.52], [0.95, -0.62, -0.56], [1.25, -0.12, -0.5], [1.35, 0.26, -0.42]].map(bgwNorm3), L0 = [0.42, 0.58, 0.76, 0.93, 1.03, 0.98];
  const stelle = (s) => { let i = 0; while (i < 4 && s > S0[i + 1]) i++; return [i, hautStufe3(0, 1, (s - S0[i]) / (S0[i + 1] - S0[i])) * 0.5 + 0.5 * ((s - S0[i]) / (S0[i + 1] - S0[i]))]; };
  const richt = (s) => { const [i, t] = stelle(s); return bgwNorm3(bsLerp3(D0[i], D0[i + 1], t)); }, lang = (s) => { const [i, t] = stelle(s); return (L0[i] + (L0[i + 1] - L0[i]) * t) * k; };
  const oben = [-0.335, 0.32, -0.885], gew = (s, t) => { const h = hautStufe3(0.48, 0.66, s), q = 0.5 * (1 - hautStufe3(0, 0.3, s)) * t; return [[BB3.chest, q], [b1, (1 - q) * (1 - h)], [b2, (1 - q) * h]]; };
  const rnd = (i) => bkoZufall3(i * 7 + (sx > 0 ? 3 : 91));
  // --- Arm und Hand, Flughaut ---
  bkoZug3(A, id + ':fluegelarm' + sx, [0, 0.14, 0.3, 0.45, 0.6, 0.8, 1].map((s) => m(arm(s))), (t) => 0.078 * (1 - 0.72 * t) + 0.012 * Math.exp(-(((t - 0.55) / 0.08) ** 2)), 16, 8, { col: (t, a) => mixColor(C.feather, C.featherB || C.feather, 0.5 + 0.5 * Math.sin(a)), gew: (t) => gew(0.1 + 0.9 * t, 0), haut: 0.3 });
  const bahn = (tief) => (u, w) => { const s = 0.02 + 0.97 * u, L = kante(s), B = arm(s), d = richt(s), l = lang(s) * tief, q = w < 0.4 ? bsLerp3(L, B, w / 0.4) : bsAdd3(B, [d[0] * l * ((w - 0.4) / 0.6), d[1] * l * ((w - 0.4) / 0.6), d[2] * l * ((w - 0.4) / 0.6)]); return m(q); };
  const hin = m(bsAdd3(arm(0.5), [0.3 * k, -0.1, 0.8]));
  bgwStoff3(A, id + ':flughaut' + sx, bahn(0.36), { nu: 20, nv: 5, hin, dick: 0.012, col: C.feather, kamm: C.feather, tal: C.feather, innen: C.featherB || C.feather, ende: C.featherTip, endeV: 0.7, endeK: 0.3, haut: 0.25, tief: 0, schatten: 0, gew: (u, w) => gew(0.02 + 0.97 * u, w) });
  if (!fern) A(geo3('bgw:' + id + ':fluegelschatten' + sx, () => bgwNetz3(bahn(0.94), { nurForm: 1, hin, haut: 0, gew: (u, w) => gew(0.02 + 0.97 * u, w) }, 12, 3, false)), '#000000', { mat: 'shadow', ao: 0 });
  // --- Schwungfedern: Armschwingen innen, Handschwingen außen, an der Spitze mit Lücken dazwischen ---
  const n = fern ? 17 : 21, no = (d, q) => { const x = [d[1] * oben[2] - d[2] * oben[1], d[2] * oben[0] - d[0] * oben[2], d[0] * oben[1] - d[1] * oben[0]]; return [oben[0] + x[0] * q, oben[1] + x[1] * q, oben[2] + x[2] * q]; };
  bgwGefieder3(A, id + ':schwingen' + sx, (E) => {
    for (let i = 0; i < n; i++) {
      const s = i / (n - 1), r = rnd(i), d = richt(s), l = lang(s) * (0.97 + 0.07 * r), p = bsAdd3(arm(s), [oben[0] * (i % 2) * 0.007, oben[1] * (i % 2) * 0.007, oben[2] * (i % 2) * 0.007]);
      const hand = hautStufe3(0.55, 0.85, s);
      bgwFeder3(E, m(p), m([d[0], d[1] + (r - 0.5) * 0.05, d[2]]), m(no(d, 0.16)), l, (0.072 - 0.012 * hand) * k * (fern ? 1.22 : 1), { m: 6, leicht: fern, krumm: 0.09 - 0.12 * hand, seit: -sx * 0.07 * (1 - 0.4 * hand), schmal: sx, spitz: 0.25 + 0.5 * hand, farbe: bgwFederFarbe3(C, 0.93 + 0.14 * r, 0.92, 0.42), gew: (t) => gew(s, t) });
    }
  });
  // --- Deckfedern in Reihen, oben und unten ---
  const deck = (E, nz, ort, L, b, seite, hub, hell, sp) => {
    for (let i = 0; i < nz; i++) {
      const s = 0.015 + (0.955 * (i + (sp ? 0.5 : 0))) / nz, r = rnd(i + nz * 13), d = richt(s), q = ort(s), z = seite * ((typeof hub === 'function' ? hub(s) : hub) + 0.004 * (i % 2)), p = [q[0] + oben[0] * z, q[1] + oben[1] * z, q[2] + oben[2] * z];
      const e = no(d, 0.12 * seite), ab = seite * 0.05;
      bgwFeder3(E, m(p), m([d[0] - oben[0] * ab, d[1] - oben[1] * ab, d[2] - oben[2] * ab]), m([e[0] * seite, e[1] * seite, e[2] * seite]), L * lang(s) * (0.93 + 0.14 * r), b * k, { m: 3, leicht: fern, zwei: 0, krumm: 0.05, spitz: 0.1, farbe: bgwFederFarbe3(seite > 0 ? C : { feather: C.featherB || C.feather, featherTip: C.featherTip }, hell * (0.94 + 0.12 * r), 0.45, 0.35), gew: (t) => gew(s, t * 0.4) });
    }
  };
  const mitte = (s) => bsLerp3(kante(s), arm(s), 0.45), dick = (s) => 0.078 * (1 - 0.72 * s) + 0.004, rand = (s) => bsLerp3(kante(s), arm(s), 0.12);
  bgwGefieder3(A, id + ':deck' + sx, (E) => {
    if (fern) {
      deck(E, 12, arm, 0.46, 0.088, 1, 0.022, 1.0, 0);
      deck(E, 11, arm, 0.44, 0.092, -1, 0.02, 0.98, 0);
      deck(E, 11, mitte, 0.29, 0.082, 1, 0.045, 1.06, 1);
      deck(E, 12, arm, 0.24, 0.07, 1, dick, 1.1, 0);
      deck(E, 10, arm, 0.24, 0.08, -1, dick, 1.08, 0);
      return;
    }
    deck(E, 17, arm, 0.46, 0.066, 1, 0.022, 1.0, 0);
    deck(E, 17, arm, 0.44, 0.066, -1, 0.02, 0.98, 0);
    deck(E, 16, mitte, 0.29, 0.058, 1, 0.045, 1.06, 1);
    deck(E, 14, mitte, 0.25, 0.058, -1, 0.04, 1.04, 1);
    deck(E, 16, arm, 0.24, 0.05, 1, dick, 1.1, 0);
    deck(E, 16, arm, 0.21, 0.05, -1, dick, 1.08, 0);
    deck(E, 15, rand, 0.17, 0.046, 1, (s) => dick(s) * 0.7, 1.14, 1);
    deck(E, 15, rand, 0.15, 0.046, -1, (s) => dick(s) * 0.7, 1.12, 1);
  }, { mat: 'face' });
}
