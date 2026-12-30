'use strict';
// ===== Geisterdrache des Schamanen in 3D (seit 16.92) =====
// Ersetzt den Drachen aus Lichtpunkten und Kegeln (drei-fx.js, seit 7.1): ein durchgehender, schlängelnder Leib mit
// Schuppen, hellem Bauch, Kamm und Schwanzquaste, dazu ein geformter Kopf mit Maul, Zähnen, Hörnern und Barteln.
// Drei Netze je Drache (Leib, Kopf, Unterkiefer) und einige Lichtflecken; die Formen entstehen einmal, der Leib
// wird je Bild aus der Flugbahn gebaut (24 Ringe). Farben: 'feuer' (Glutdrache) und 'blitz' (Blitzdrache).

const GDF_R = 24;
const GDF_M = 8;
const GDF_B = 7; // Glieder je Bartel
const GDF_FARB = {
  blitz: { rueck: '#1b3fd0', seite: '#3f8cff', bauch: '#d4f0ff', kamm: '#9fdcff', spitze: '#f4fcff', horn: '#e6f2ff', maul: '#1a1f6a', glut: '#4a9aff', funke: '#e0f4ff' },
  feuer: { rueck: '#a8201a', seite: '#ff6a24', bauch: '#ffe39a', kamm: '#ffb43c', spitze: '#fff4c8', horn: '#fff0cc', maul: '#5a0f10', glut: '#ff7a2a', funke: '#ffd34d' }
};
const gdfRgb = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const gdfMix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
function gdfMat() {
  const m = fx3Mat(null, true);
  m.blending = THREE.NormalBlending;
  m.depthWrite = true;
  return m;
}

// --- Kopf und Unterkiefer (Schnauze nach +z, links = +x) ----------------------------------------------------------
function gdfKopfGeo(pal, kiefer) {
  const F = GDF_FARB[pal], R = gdfRgb(F.rueck), S = gdfRgb(F.seite), BA = gdfRgb(F.bauch), H = gdfRgb(F.horn), K = gdfRgb(F.kamm), MA = gdfRgb(F.maul), SP = gdfRgb(F.spitze);
  const p = [], c = [];
  const tri = (a, b, d, fa, fb = fa, fd = fa) => { p.push(...a, ...b, ...d); c.push(...fa, ...fb, ...fd); };
  // Hülle aus Ringen [z, halbe Breite, Mitte y, Höhe oben, Höhe unten]; Farbe nach Lage (oben Rücken, unten Bauch)
  const N = 10;
  const huelle = (Q, farbe) => {
    const V = Q.map(([z, w, y, o, u]) => Array.from({ length: N }, (_, j) => {
      const a = (j / N) * Math.PI * 2, sn = Math.sin(a);
      return [Math.cos(a) * w * (1 - 0.12 * Math.abs(sn)), y + sn * (sn > 0 ? o : u), z];
    }));
    for (let i = 0; i + 1 < V.length; i++) for (let j = 0; j < N; j++) {
      const k = (j + 1) % N, f = farbe(i, j), g = farbe(i, k), f2 = farbe(i + 1, j), g2 = farbe(i + 1, k);
      tri(V[i][j], V[i + 1][j], V[i + 1][k], f, f2, g2);
      tri(V[i][j], V[i + 1][k], V[i][k], f, g2, g);
    }
    const e = V[V.length - 1], m = [0, Q[Q.length - 1][2], Q[Q.length - 1][0] + 0.012];
    for (let j = 0; j < N; j++) tri(e[j], m, e[(j + 1) % N], farbe(V.length - 1, j));
  };
  const zahn = (x, y, z, l, d) => {
    const s = 0.016, t = [x * 1.02, y + l * d, z + 0.012];
    const a = [x - s, y, z - s], b = [x + s, y, z - s], e = [x, y, z + s * 1.4];
    tri(a, t, b, SP); tri(b, t, e, SP); tri(e, t, a, SP);
  };
  const schuppe = (i, j) => 0.86 + 0.24 * (((i * 7 + j * 5) % 4) / 3);
  if (kiefer) {
    huelle([[-0.02, 0.125, -0.02, 0.012, 0.055], [0.1, 0.105, -0.02, 0.01, 0.05], [0.22, 0.078, -0.016, 0.01, 0.042], [0.33, 0.062, -0.01, 0.01, 0.036], [0.39, 0.034, 0, 0.008, 0.02]],
      (i, j) => { const o = Math.sin((j / N) * Math.PI * 2); return o > 0.3 ? MA : gdfMix(S, BA, bwKlemm(-o, 0, 1)).map((v) => v * schuppe(i, j)); });
    for (const x of [-1, 1]) for (const [z, w, l] of [[0.35, 0.046, 0.062], [0.28, 0.062, 0.045], [0.2, 0.076, 0.04]]) zahn(x * w, 0, z, l, 1);
    // Kinnbart
    for (const x of [-0.5, 0, 0.5]) tri([x * 0.05 - 0.02, -0.04, 0.27], [x * 0.12, -0.17 - 0.03 * (x ? 0 : 1), 0.13], [x * 0.05 + 0.02, -0.04, 0.22], K, SP, K);
  } else {
    huelle([[-0.34, 0.125, -0.01, 0.13, 0.12], [-0.2, 0.17, 0.015, 0.15, 0.11], [-0.06, 0.195, 0.04, 0.155, 0.075], [0.05, 0.16, 0.045, 0.12, 0.05], [0.16, 0.108, 0.035, 0.075, 0.034], [0.28, 0.088, 0.034, 0.058, 0.03], [0.38, 0.084, 0.044, 0.066, 0.034], [0.455, 0.045, 0.036, 0.034, 0.022]],
      (i, j) => { const o = Math.sin((j / N) * Math.PI * 2); return (o >= 0 ? gdfMix(S, R, o) : i > 2 ? gdfMix(S, MA, -o) : gdfMix(S, BA, -o)).map((v) => v * schuppe(i, j)); });
    for (const x of [-1, 1]) {
      for (const [z, w, l] of [[0.41, 0.058, 0.075], [0.33, 0.074, 0.048], [0.25, 0.08, 0.055], [0.17, 0.092, 0.042]]) zahn(x * w, 0.012, z, l, -1);
      // Braue: kräftiger Wulst über dem Auge, läuft nach hinten in einen Dorn aus
      const b = [[x * 0.09, 0.115, 0.14], [x * 0.165, 0.125, 0.03], [x * 0.1, 0.19, 0.02], [x * 0.23, 0.2, -0.17]];
      tri(b[0], b[1], b[2], S, K, R); tri(b[1], b[3], b[2], K, SP, R); tri(b[0], b[2], b[1], S, R, K);
      // Nüster
      tri([x * 0.03, 0.105, 0.4], [x * 0.066, 0.092, 0.41], [x * 0.05, 0.12, 0.35], MA);
      // Horn: geschwungen nach hinten oben, fünfkantig
      const W = [[0.085, 0.15, -0.1, 0.04], [0.135, 0.25, -0.22, 0.036], [0.19, 0.33, -0.37, 0.029], [0.225, 0.365, -0.53, 0.02], [0.225, 0.42, -0.69, 0.002]];
      for (let i = 0; i + 1 < W.length; i++) for (let j = 0; j < 5; j++) {
        const e = (q, m) => { const a = (m / 5) * Math.PI * 2; return [x * (q[0] + Math.cos(a) * q[3]), q[1] + Math.sin(a) * q[3], q[2]]; };
        const f = gdfMix(H, S, 0.45 * (1 - i / 3)).map((v) => v * (0.78 + 0.1 * j)), g = gdfMix(H, S, 0.45 * (1 - (i + 1) / 3)).map((v) => v * (0.78 + 0.1 * j));
        tri(e(W[i], j), e(W[i + 1], j), e(W[i + 1], j + 1), f, g, g);
        tri(e(W[i], j), e(W[i + 1], j + 1), e(W[i], j + 1), f, g, f);
      }
      // Backenfächer: vier Strahlen mit Haut dazwischen
      const A = [x * 0.165, 0.04, -0.14], T = [[0.3, 0.24, -0.36], [0.37, 0.12, -0.44], [0.355, -0.01, -0.44], [0.27, -0.12, -0.36]].map((q) => [x * q[0], q[1], q[2]]);
      for (let i = 0; i < 3; i++) {
        const m = [(T[i][0] + T[i + 1][0]) * 0.43, (T[i][1] + T[i + 1][1]) * 0.45, (T[i][2] + T[i + 1][2]) * 0.44];
        tri(A, T[i], m, S, SP, K); tri(A, m, T[i + 1], S, K, SP);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  return g;
}

// --- Leib: Ringe, Rückenkamm, Bauchkamm am Schwanz und zwei Barteln in einem Netz ---------------------------------
const GDF_V0 = GDF_R * GDF_M; // erster Punkt des Rückenkamms
const GDF_V1 = GDF_V0 + GDF_R * 2; // Bauchkamm
const GDF_V2 = GDF_V1 + GDF_R * 2; // Barteln
const GDF_VN = GDF_V2 + 2 * GDF_B * 2;
function gdfLeibGeo() {
  const g = new THREE.BufferGeometry(), ix = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(GDF_VN * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(GDF_VN * 4), 4).setUsage(THREE.DynamicDrawUsage));
  for (let i = 0; i + 1 < GDF_R; i++) for (let j = 0; j < GDF_M; j++) {
    const a = i * GDF_M + j, b = i * GDF_M + ((j + 1) % GDF_M);
    ix.push(a, b, a + GDF_M, b, b + GDF_M, a + GDF_M);
  }
  const band = (v, n) => { for (let i = 0; i + 1 < n; i++) { const a = v + i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } };
  band(GDF_V0, GDF_R);
  band(GDF_V1, GDF_R);
  band(GDF_V2, GDF_B);
  band(GDF_V2 + GDF_B * 2, GDF_B);
  g.setIndex(ix);
  return g;
}
for (const pal of Object.keys(GDF_FARB)) {
  FX3_EIGEN['gdfKopf_' + pal] = () => new THREE.Mesh(fx3Geo('gdfKopf_' + pal, () => gdfKopfGeo(pal, false)), gdfMat());
  FX3_EIGEN['gdfKiefer_' + pal] = () => new THREE.Mesh(fx3Geo('gdfKiefer_' + pal, () => gdfKopfGeo(pal, true)), gdfMat());
}
FX3_EIGEN.gdfLeib = () => { const o = new THREE.Mesh(gdfLeibGeo(), gdfMat()); o.frustumCulled = false; return o; };

const _gdfP = Array.from({ length: GDF_R + 2 }, () => new THREE.Vector3());
const _gdfT = new THREE.Vector3(), _gdfS = new THREE.Vector3(), _gdfU = new THREE.Vector3(), _gdfV = new THREE.Vector3(), _gdfC = new THREE.Vector3();
const _gdfM = new THREE.Matrix4(), _gdfQ = new THREE.Quaternion(), _gdfK = new THREE.Quaternion();
const GDF_X = new THREE.Vector3(1, 0, 0);
const GDF_PAL = {};
// Dicke des Leibs: schlanker Hals, kräftige Brust, langer Schwanz (s = 0 am Kopf … 1 an der Spitze)
const gdfDick = (s) => (0.115 + 0.06 * Math.sin(Math.PI * Math.min(1, s / 0.46))) * Math.pow(1 - s, 0.72) + 0.006;

FX3_DRAW.dragon3 = function (h, e) {
  const pal = GDF_FARB[e.pal] ? e.pal : 'feuer', F = GDF_FARB[pal];
  const C = GDF_PAL[pal] || (GDF_PAL[pal] = { rueck: gdfRgb(F.rueck), seite: gdfRgb(F.seite), bauch: gdfRgb(F.bauch), kamm: gdfRgb(F.kamm), spitze: gdfRgb(F.spitze) });
  const t = game.time - e.start, nach = Math.max(0, t - e.fly), sz = (e.size || 1) * 1.5;
  const dx = e.tx - e.x, dz = e.ty - e.y, L = hyp(dx, dz) || 1;
  const weg = Math.max(1.2, L * U3 * 1.12), lang = 3.3 * sz, dq = lang / weg / (GDF_R - 1);
  // nach dem Aufprall schießt der Rest des Leibs ins Ziel hinein
  const u = t <= e.fly ? t / e.fly : 1 + (nach / 0.18) * dq * (GDF_R - 1);
  if (nach >= 0.2) return;
  const at = (q, out) => {
    q = bwKlemm(q, 0, 1);
    const side = Math.sin(q * Math.PI * 3 + 0.6) * 26 * (1 - q * 0.85);
    return out.set((e.x + dx * q - dz / L * side) * U3, 0.95 + Math.sin(Math.PI * q) * 1.7 - 0.25 * q, (e.y + dz * q + dx / L * side) * U3);
  };
  // Mittellinie: Flugbahn, darauf eine Welle, die nach hinten durch den Leib läuft
  for (let i = 0; i <= GDF_R + 1; i++) {
    const s = (i - 1) / (GDF_R - 1), q = u - (i - 1) * dq, P = _gdfP[i];
    at(q, P);
    if (q > 0 && q < 1) {
      const w = 0.17 * sz * Math.min(1, Math.max(0, s) * 2.2) * Math.min(1, (1 - q) * 6);
      P.x += -dz / L * w * Math.sin(t * 15 - i * 0.62);
      P.z += dx / L * w * Math.sin(t * 15 - i * 0.62);
      P.y += 0.6 * w * Math.sin(t * 11 - i * 0.5 + 1);
    }
  }
  const leib = fx3Take(h, 'gdfLeib'), pos = leib.geometry.attributes.position.array, col = leib.geometry.attributes.color.array;
  const cam = V3.camera.position;
  const punkt = (v, x, y, z, f, k, a) => {
    pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
    col[v * 4] = f[0] * k; col[v * 4 + 1] = f[1] * k; col[v * 4 + 2] = f[2] * k; col[v * 4 + 3] = a;
  };
  for (let i = 0; i < GDF_R; i++) {
    const s = i / (GDF_R - 1), P = _gdfP[i + 1], q = u - i * dq;
    _gdfT.subVectors(_gdfP[i], _gdfP[i + 2]);
    if (_gdfT.lengthSq() < 1e-8) _gdfT.set(dx, 0, dz);
    _gdfT.normalize();
    _gdfS.set(_gdfT.z, 0, -_gdfT.x).normalize();
    _gdfU.crossVectors(_gdfT, _gdfS);
    // noch nicht aus der Hand bzw. schon im Ziel: der Ring ist auf einen Punkt geschrumpft
    const da = bwStufe(0, 0.05, q) * (1 - bwStufe(0.985, 1.01, q)), r = gdfDick(s) * sz * da, alt = 1 - 0.55 * s * s;
    _gdfV.subVectors(cam, P).normalize();
    for (let j = 0; j < GDF_M; j++) {
      const a = (j / GDF_M) * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a);
      const nx = _gdfS.x * cs + _gdfU.x * sn, ny = _gdfU.y * sn + _gdfS.y * cs, nz = _gdfS.z * cs + _gdfU.z * sn;
      // Farbe: Rücken dunkel, Flanke satt, Bauch hell; am Rand der Silhouette leuchtet es
      const f = sn > 0 ? gdfMix(C.seite, C.rueck, sn) : gdfMix(C.seite, C.bauch, Math.min(1, -sn * 1.2));
      const rand = Math.pow(1 - Math.abs(nx * _gdfV.x + ny * _gdfV.y + nz * _gdfV.z), 2.2);
      const k = (0.84 + 0.3 * ((i + j) & 1)) * (sn < -0.6 ? 0.9 + 0.2 * (i & 1) : 1);
      punkt(i * GDF_M + j, P.x + nx * r, P.y + ny * r * 1.08, P.z + nz * r, gdfMix(f, C.spitze, 0.62 * rand), k, alt);
    }
    // Rückenkamm: gezackt, vorn eine Mähne, am Schwanz eine Quaste; flattert im Flugwind
    const quast = bwStufe(0.78, 0.97, s), hoch = ((i & 1 ? 1 : 0.36) * (0.27 * (1 - s) + 0.1) + 0.24 * quast * (i & 1 ? 1 : 0.7)) * sz * da;
    const flat = 0.09 * sz * Math.sin(t * 19 - i * 0.9) * da, zur = hoch * 0.62;
    for (let b = 0; b < 2; b++) {
      const v = (b ? GDF_V1 : GDF_V0) + i * 2, d = b ? -1 : 1, hh = b ? hoch * quast : hoch, g0 = r * 0.92 * d;
      punkt(v, P.x + _gdfU.x * g0, P.y + _gdfU.y * g0, P.z + _gdfU.z * g0, b ? C.bauch : C.seite, 1, alt);
      punkt(v + 1, P.x + _gdfU.x * (g0 + hh * d) - _gdfT.x * zur * (b ? quast : 1) + _gdfS.x * flat, P.y + _gdfU.y * (g0 + hh * d) - _gdfT.y * zur * (b ? quast : 1), P.z + _gdfU.z * (g0 + hh * d) - _gdfT.z * zur * (b ? quast : 1) + _gdfS.z * flat, i & 1 ? C.spitze : C.kamm, 1, alt * 0.8);
    }
  }
  // Kopf: folgt der Bahn, wiegt mit der Welle; das Maul geht zum Ziel hin weit auf und schnappt zu
  const maul = t <= e.fly ? 0.34 + 0.5 * bwStufe(0.45, 0.9, u) + 0.05 * Math.sin(t * 21) : 0.84 * (1 - bwStufe(0, 0.07, nach));
  const kopf = bwStufe(0, 0.08, t) * (1 - bwStufe(0.04, 0.12, nach));
  _gdfT.subVectors(_gdfP[0], _gdfP[3]);
  if (_gdfT.lengthSq() < 1e-8) _gdfT.set(dx, 0, dz);
  _gdfT.normalize();
  _gdfS.set(_gdfT.z, 0, -_gdfT.x).normalize();
  _gdfU.crossVectors(_gdfT, _gdfS);
  _gdfQ.setFromRotationMatrix(_gdfM.makeBasis(_gdfS, _gdfU, _gdfT));
  _gdfC.copy(_gdfP[1]).addScaledVector(_gdfT, 0.2 * sz);
  if (kopf > 0.01) {
    const g = sz * 1.12 * kopf, K = fx3Take(h, 'gdfKopf_' + pal), J = fx3Take(h, 'gdfKiefer_' + pal);
    K.position.copy(_gdfC);
    K.quaternion.copy(_gdfQ).multiply(_gdfK.setFromAxisAngle(GDF_X, -0.3 * maul));
    K.scale.setScalar(g);
    J.position.copy(_gdfC).addScaledVector(_gdfU, -0.035 * g).addScaledVector(_gdfT, -0.06 * g);
    J.quaternion.copy(_gdfQ).multiply(_gdfK.setFromAxisAngle(GDF_X, 0.55 * maul));
    J.scale.setScalar(g);
    K.material.opacity = J.material.opacity = 1;
    for (const sd of [-1, 1]) {
      const eye = fx3Take(h, 'sprite');
      eye.position.set(sd * 0.165, 0.085, 0.06).applyQuaternion(K.quaternion).multiplyScalar(g).add(_gdfC);
      eye.scale.set(0.2 * g, 0.2 * g, 1);
      fx3Map(eye, 'spark');
      fx3Color(eye, '#ffffff', 1);
    }
    // Glut im Rachen
    const glut = fx3Take(h, 'sprite');
    glut.position.copy(_gdfC).addScaledVector(_gdfT, 0.32 * g).addScaledVector(_gdfU, -0.03 * g);
    glut.scale.set(0.62 * g * maul, 0.62 * g * maul, 1);
    fx3Map(glut, 'disc');
    fx3Color(glut, F.spitze, 0.55 + 0.25 * Math.sin(t * 40));
  }
  // Barteln: zwei lange Fäden von der Schnauze, vom Fahrtwind nach hinten gezogen
  for (let b = 0; b < 2; b++) {
    const sd = b ? -1 : 1;
    for (let i = 0; i < GDF_B; i++) {
      const s = i / (GDF_B - 1), v = GDF_V2 + b * GDF_B * 2 + i * 2, w = 0.016 * sz * (1 - s) * kopf + 0.001;
      const a = 0.09 + 0.34 * Math.sqrt(s) + 0.07 * s * Math.sin(t * 17 - s * 5 + b * 2), y = 0.05 + 0.1 * Math.sin(s * 3) + 0.08 * s * Math.sin(t * 14 - s * 6 + b), z = 0.46 - 1.25 * s;
      const x = sd * a * sz * kopf, yy = y * sz * kopf, zz = z * sz * kopf;
      const X = _gdfC.x + _gdfS.x * x + _gdfU.x * yy + _gdfT.x * zz, Y = _gdfC.y + _gdfS.y * x + _gdfU.y * yy + _gdfT.y * zz, Z = _gdfC.z + _gdfS.z * x + _gdfU.z * yy + _gdfT.z * zz;
      punkt(v, X, Y + w, Z, C.kamm, 1, 1 - 0.6 * s);
      punkt(v + 1, X, Y - w, Z, C.spitze, 1, 1 - 0.6 * s);
    }
  }
  leib.geometry.attributes.position.needsUpdate = true;
  leib.geometry.attributes.color.needsUpdate = true;
  leib.material.opacity = 1;
  leib.position.set(0, 0, 0);
  // Schein um den Leib und Funken, die sich lösen
  for (let i = 0; i < 7; i++) {
    const n = Math.min(GDF_R, 1 + i * 3), q = u - (n - 1) * dq;
    if (q <= 0 || q >= 1) continue;
    const o = fx3Take(h, 'sprite'), s = (1.05 - 0.09 * i) * sz;
    o.position.copy(_gdfP[n]);
    o.scale.set(s, s, 1);
    fx3Map(o, 'disc');
    fx3Color(o, F.glut, 0.34 - 0.03 * i);
    const f = fx3Take(h, 'sprite'), w = (t * 3 + i * 0.37) % 1;
    f.position.set(_gdfP[n].x + Math.sin(i * 7 + t * 9) * 0.34 * sz * w, _gdfP[n].y + (e.pal === 'blitz' ? Math.cos(i * 3 + t * 31) * 0.4 : -0.5 * w + 0.1) * sz * 0.6, _gdfP[n].z + Math.cos(i * 5 + t * 7) * 0.34 * sz * w);
    f.scale.setScalar(0.2 * (1 - w * 0.6));
    fx3Map(f, 'spark');
    fx3Color(f, F.funke, 1 - w);
  }
};
